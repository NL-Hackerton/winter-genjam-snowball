import Phaser from 'phaser'
import { customer } from './art/customer'
import { FlightEffects } from './art/effects'
import { backBar, course, ghostPath, lowLaneGuide } from './art/fountain'
import { contains, ghostButton, hud, mute, pause, ready, retry, snowball, soundButton } from './art/hud'
import { headline, plum } from './art/ink'
import { Soundtrack } from './audio/soundtrack'
import { createSink } from './audio/synth'
import { bindControls, type Point } from './controls'
import { readCampaignGhost, saveCampaignGhost } from './ghostStorage'
import { readNightBest, saveNightBest } from './nightStorage'
import { readPreference, savePreference } from './preferences'
import { showMenu, showTitle, type MenuAction, type Screen } from './results'
import { receipt, resolveResult, startShift } from './sim/campaign'
import { HIT_STOP_MS, MAX_FRAME_MS, PAUSE_GAP_MS, RESULT_GUARD_MS, SERVE_MS } from './sim/constants'
import { recordGhost } from './sim/ghost'
import { bestNight, finishNightLeg, nextNightLeg, practiceLast, startNight, type NightShift } from './sim/night'
import { advanceFrame } from './sim/order'
import { banquet, campaign, flat } from './sim/routes'
import { setupTuning } from './tuning'

const params = new URLSearchParams(location.search)
const tuningMode = params.has('tune')
if (tuningMode) document.querySelector<HTMLFormElement>('#tuning')!.hidden = false

class Flight extends Phaser.Scene {
  private campaignGhosts = campaign.map(route => tuningMode ? undefined : readCampaignGhost(route))
  private shift = startShift(this.campaignGhosts.map(ghost => ghost?.served ?? 0))
  private replay?: ReturnType<typeof recordGhost>
  private retrying = false
  private showGhost = readPreference('showGhost')
  private night?: NightShift
  private nightBest = tuningMode ? undefined : readNightBest()
  private menu?: ReturnType<typeof showMenu>
  private panel?: ReturnType<typeof setupTuning>
  private controls!: ReturnType<typeof bindControls>
  private resumedAt?: number
  private resultAt?: number
  private animatingResult = false
  private titleTime = 0
  private fullscreenDenied = false
  private surface!: Phaser.Textures.CanvasTexture
  private bars = campaign.map(route => backBar(route.number))
  private bar = this.bars[0]
  private effects?: FlightEffects
  private audio = new Soundtrack(createSink(), readPreference('muted'))

  private get route() {
    return tuningMode ? flat : this.night?.route ?? campaign[this.shift.portions.length]
  }

  private get activeShift() {
    return this.night ?? this.shift
  }

  create() {
    const { width, height } = this.scale
    this.surface = this.textures.createCanvas('fountain', width, height)!
    this.surface.context.lineCap = this.surface.context.lineJoin = 'round'
    this.add.image(0, 0, this.surface).setOrigin(0)
    const hide = () => {
      this.audio.setSuspended(true)
    }
    const show = () => {
      this.audio.setSuspended(this.menu?.screen === 'pause')
    }
    this.game.events.on(Phaser.Core.Events.HIDDEN, hide)
    this.game.events.on(Phaser.Core.Events.VISIBLE, show)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.HIDDEN, hide)
      this.game.events.off(Phaser.Core.Events.VISIBLE, show)
      this.textures.remove('fountain')
      this.audio.stop()
    })

    if (tuningMode) {
      this.panel = setupTuning(this.game.canvas, () => {
        this.closeMenu()
        this.audio.stopPulse()
        this.shift = startShift()
        this.drawReady()
      })
    }
    this.controls = bindControls(this, {
      press: point => this.press(point),
      touchEnd: () => this.audio.gesture(),
      pause: () => this.pause(),
      shortcut: code => {
        if (code === 'KeyM') return this.toggleMute()
        this.audio.gesture()
        if (code === 'KeyF' && this.menu?.screen === 'title') {
          void this.toggleFullscreen()
        } else if (code === 'KeyG' && !tuningMode) {
          this.toggleGhost()
        } else if (code === 'Escape') {
          if (this.menu?.primary === 'resume') this.choose('resume')
          else this.pause()
        } else if (code === 'KeyR' && (this.menu ? this.menu.offers('retry')
          : this.activeShift.frame.order.phase !== 'ready')) {
          this.choose('retry')
        } else if (code === 'Enter' && this.menu?.primary === 'retry' && this.menu.offers('settle')) {
          this.choose('settle')
        } else if (code === 'KeyT' && this.menu?.offers('title')) {
          this.choose('title')
        } else if (code === 'KeyN' && this.menu?.offers('night')) {
          this.choose('night')
        }
      },
    })
    if (tuningMode) this.drawReady()
    else this.openMenu('title')
  }

  private async toggleFullscreen() {
    // Use the promise directly so a denied request never escapes as a page error.
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.fullscreenEnabled) await this.game.canvas.parentElement!.requestFullscreen()
      this.fullscreenDenied = false
    } catch {
      this.fullscreenDenied = true
    }
  }

  private press(point?: Point) {
    const action = point ? this.menu?.actionAt(point) : this.menu?.primary
    const title = this.menu?.screen === 'title'
    if (action === 'mute' || (point && !title && contains(mute, point))) {
      this.toggleMute()
      return false
    }
    this.audio.gesture()
    if (action === 'ghost' || (point && this.canTapGhost && contains(pause, point))) {
      this.toggleGhost()
      return false
    }
    if (this.menu) {
      if (!point && this.resultAt !== undefined && performance.now() - this.resultAt < RESULT_GUARD_MS) {
        return false
      }
      if (action === 'fullscreen') return () => { void this.toggleFullscreen() }
      if (action) this.choose(action)
      return false
    }
    if (point && this.activeShift.frame.order.phase === 'running') {
      if (contains(pause, point)) {
        this.pause()
        return false
      }
      if (contains(retry, point)) {
        this.choose('retry')
        return false
      }
    }
    return true
  }

  private pause() {
    this.controls.clear()
    this.activeShift.frame.accumulator = 0
    if (this.menu || this.activeShift.frame.order.phase !== 'running') return
    this.audio.setSuspended(true)
    this.openMenu('pause')
  }

  private toggleMute() {
    this.audio.toggleMute()
    savePreference('muted', this.audio.muted)
    if (this.menu) this.openMenu(this.menu.screen)
    else this.drawOrder()
  }

  private get canTapGhost() {
    return !tuningMode && this.menu?.screen !== 'title' && (!!this.menu || this.activeShift.frame.order.phase === 'ready')
  }

  private toggleGhost() {
    this.showGhost = !this.showGhost
    savePreference('showGhost', this.showGhost)
    if (this.menu) this.openMenu(this.menu.screen)
    else this.drawOrder()
  }

  private refresh() {
    if (this.menu?.screen !== 'title') soundButton(this.surface.context, this.audio.muted)
    if (this.canTapGhost) ghostButton(this.surface.context, this.showGhost)
    this.surface.refresh()
  }

  private openMenu(screen: Screen) {
    const c = this.surface.context
    if (screen === 'title') {
      if (this.menu?.screen !== 'title') {
        this.titleTime = 0
        this.game.canvas.dataset.tick = '0'
      }
      c.drawImage(this.bars[0], 0, 0)
      const fullscreen = document.fullscreenElement ? 'on'
        : document.fullscreenEnabled && !this.fullscreenDenied ? 'off' : 'unavailable'
      const menu = showTitle(c, this.titleTime, !!this.nightBest, this.audio.muted, this.showGhost, fullscreen)
      return this.display(menu)
    }
    if (screen === 'pause' || this.resultAt !== undefined) this.drawWorld()
    else c.drawImage(this.bar, 0, 0)
    const progress = this.resultAt === undefined ? 1 : Math.min(1, (performance.now() - this.resultAt) / SERVE_MS)
    this.animatingResult = progress < 1
    this.display(showMenu(c, this.shift, screen, this.nightBest, this.night, progress))
  }

  private display(menu: ReturnType<typeof showMenu>) {
    if (menu.description !== this.menu?.description) this.game.canvas.setAttribute('aria-label', menu.description)
    this.menu = menu
    this.refresh()
  }

  private closeMenu() {
    this.controls.clear()
    this.game.canvas.removeAttribute('aria-label')
    if (this.menu?.screen === 'pause') this.audio.setSuspended(document.hidden)
    this.resultAt = undefined
    this.menu = undefined
  }

  private choose(action: MenuAction) {
    this.closeMenu()
    if (action === 'resume') {
      this.drawOrder()
      this.resumedAt = performance.now()
      return
    }
    if (action === 'title') {
      this.night = undefined
      this.replay = undefined
      this.shift = startShift(this.shift.bests)
      this.openMenu('title')
      return
    }
    this.retrying = action === 'retry'
    this.panel?.retry()
    if (action === 'retry') this.audio.retry()
    if (action === 'night') {
      this.night = startNight(crypto.getRandomValues(new Uint32Array(1))[0])
      return this.drawReady()
    }
    if (this.night) {
      this.night = action === 'retry' ? practiceLast(this.night) : nextNightLeg(this.night)
      return this.drawReady()
    }
    this.shift = action === 'again' ? startShift(this.shift.bests) : resolveResult(this.shift, action)
    const bill = receipt(this.shift)
    if (bill) {
      if (!this.nightBest) {
        this.nightBest = { served: 0, total: 0 }
        saveNightBest(this.nightBest)
      }
      this.audio.receipt(bill.won)
      this.effects = undefined
      this.openMenu('result')
    } else {
      this.drawReady()
    }
  }

  private drawReady() {
    if (!tuningMode) {
      // Only practice keeps the last night leg. Even a repeated seed starts fresh.
      let previous = this.campaignGhosts[this.shift.portions.length]
      if (this.night) previous = this.night.status === 'practice' ? this.replay?.best : undefined
      this.replay = recordGhost(this.route, this.activeShift.frame.order, previous)
    }
    this.bar = this.bars[(this.route.number - 1) % this.bars.length]
    this.effects = params.get('effects') === 'off' ? undefined : new FlightEffects()
    this.resumedAt = undefined
    const { dataset } = this.game.canvas
    dataset.seed = String(this.route.seed)
    dataset.portions = JSON.stringify(this.night ? [] : this.shift.portions)
    dataset.mode = this.night?.status ?? 'campaign'
    this.drawOrder()
  }

  update(time: number, delta: number) {
    if (this.menu?.screen === 'title') {
      this.titleTime += Math.min(delta, MAX_FRAME_MS) / 1000
      return this.openMenu('title')
    }
    const active = this.activeShift
    const { phase } = active.frame.order
    if (phase === 'melted' || phase === 'finished') {
      if (this.resultAt !== undefined && this.animatingResult) {
        this.effects?.advance(delta)
        this.openMenu('result')
      } else if (this.panel && this.effects?.steam) {
        this.effects.advance(delta)
        this.drawOrder()
      }
      return
    }
    if (this.menu || (phase === 'ready' && !this.controls.active)) return

    // The first frame can span a suspended tab. Only count time since Resume.
    if (this.resumedAt !== undefined) {
      delta = Math.min(delta, Math.max(0, time - this.resumedAt))
      this.resumedAt = undefined
    }
    if (phase === 'running' && delta > PAUSE_GAP_MS) return this.pause()
    delta = Math.min(delta, MAX_FRAME_MS)
    this.effects?.advance(delta)
    const run = this.panel?.run
    let previous = active.frame.order
    active.frame = advanceFrame(active.frame, delta, this.controls.sample, {
      tuning: run?.tuning,
      hitStopMs: this.effects && HIT_STOP_MS,
      onTick: (held, state, remainingMs) => {
        this.audio.tick(held, previous, state)
        previous = state
        run?.onTick(held, state)
        const improved = this.replay?.onTick(state)
        if (improved && !this.night) {
          this.campaignGhosts[this.shift.portions.length] = improved
          saveCampaignGhost(improved)
        }
        this.effects?.emit(held, state, remainingMs)
      },
    }, this.route)
    if (this.night && (active.frame.order.phase === 'finished' || active.frame.order.phase === 'melted')) {
      this.night = finishNightLeg(this.night)
      this.game.canvas.dataset.mode = this.night.status
      if (this.night.status === 'caught') {
        const best = bestNight(this.nightBest!, this.night.score)
        if (best !== this.nightBest) {
          this.nightBest = best
          saveNightBest(best)
        }
      } else {
        this.audio.receipt(false)
      }
    }
    this.drawOrder()
  }

  private drawWorld() {
    const c = this.surface.context
    const state = this.activeShift.frame.order
    const offset = this.effects?.shake
    c.save()
    if (offset && (offset.x || offset.y)) {
      c.fillStyle = plum
      c.fillRect(0, 0, c.canvas.width, c.canvas.height)
      c.translate(offset.x, offset.y)
    }
    course(c, this.bar, this.route, state)
    if (this.route === banquet && !this.retrying && state.phase === 'running') lowLaneGuide(c, state.distance)
    if (this.showGhost && this.replay?.best && state.phase === 'running') {
      ghostPath(c, this.replay.best.samples, state.distance)
    }
    this.effects?.draw(c, state)
    if (state.grams > 0 && this.resultAt === undefined) snowball(c, state, !!this.effects && state.hit)
    c.restore()
  }

  private drawOrder() {
    const { route } = this
    const state = this.activeShift.frame.order
    this.panel?.draw(state)
    const { phase, tick, y, grams } = state
    const { dataset } = this.game.canvas
    dataset.state = JSON.stringify(state)
    dataset.order = String(route.number)
    dataset.tick = String(tick)
    dataset.y = String(y)
    dataset.grams = String(grams)
    dataset.hits = String(this.activeShift.frame.hits ?? 0)
    const c = this.surface.context
    if (phase === 'finished' || phase === 'melted') {
      this.controls.clear()
      if (!this.panel) {
        this.resultAt ??= performance.now()
        return this.openMenu('result')
      }
    }
    this.drawWorld()
    if (phase === 'running') hud(c, route, this.activeShift)
    else if (phase === 'ready') {
      ready(c, route, this.night)
      if (!this.panel) {
        if (route.number === 3) customer(c, route.number, 795, 229, 0.98)
        else customer(c, route.number, 795, 293, 1.1)
      }
    } else headline(c, phase === 'finished' ? 'Finish' : 'Melted', 480, 272, 32)
    this.refresh()
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  scale: {
    parent: 'game',
    width: 960,
    height: 540,
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  backgroundColor: plum,
  fps: { smoothStep: false },
  input: false, // Native Pointer Events provide capture and cancellation for mouse and touch.
  audio: { noAudio: true },
  scene: [Flight],
})
