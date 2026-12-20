import Phaser from 'phaser'
import { customer } from './art/customer'
import { backBar, course } from './art/fountain'
import { contains, hud, pause, ready, retry, snowball } from './art/hud'
import { headline, plum } from './art/ink'
import { bindControls, type Point } from './controls'
import { showMenu, type MenuAction, type Screen } from './results'
import { resolveResult, startShift } from './sim/campaign'
import { advanceFrame } from './sim/order'
import { campaign, flat } from './sim/routes'
import { setupTuning } from './tuning'

const tuningMode = new URLSearchParams(location.search).has('tune')
if (tuningMode) document.querySelector<HTMLFormElement>('#tuning')!.hidden = false

class Flight extends Phaser.Scene {
  private shift = startShift()
  private menu?: ReturnType<typeof showMenu>
  private panel?: ReturnType<typeof setupTuning>
  private controls!: ReturnType<typeof bindControls>
  private resumedAt?: number
  private surface!: Phaser.Textures.CanvasTexture
  private bar!: HTMLCanvasElement

  private get route() {
    return tuningMode ? flat : campaign[this.shift.portions.length]
  }

  create() {
    const { width, height } = this.scale
    this.bar = backBar()
    this.surface = this.textures.createCanvas('fountain', width, height)!
    this.surface.context.lineCap = this.surface.context.lineJoin = 'round'
    this.add.image(0, 0, this.surface).setOrigin(0)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.textures.remove('fountain'))

    if (tuningMode) {
      this.panel = setupTuning(this.game.canvas, () => {
        this.closeMenu()
        this.shift = startShift()
        this.drawReady()
      })
    }
    this.controls = bindControls(this, {
      press: point => this.press(point),
      pause: () => this.pause(),
      shortcut: code => {
        if (code === 'Escape') {
          if (this.menu?.primary === 'resume') this.choose('resume')
          else this.pause()
        } else if (code === 'KeyR' && this.menu?.primary !== 'again'
          && this.shift.frame.order.phase !== 'ready') {
          this.choose('retry')
        } else if (code === 'KeyT' && this.menu?.primary === 'resume') {
          this.choose('title')
        }
      },
    })
    this.drawReady()
  }

  private press(point?: Point) {
    if (this.menu) {
      const action = point ? this.menu.actionAt(point) : this.menu.primary
      if (action) this.choose(action)
      return false
    }
    if (point && this.shift.frame.order.phase === 'running') {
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
    this.shift.frame.accumulator = 0
    if (this.menu || this.shift.frame.order.phase !== 'running') return
    this.openMenu('pause')
  }

  private openMenu(screen: Screen) {
    const c = this.surface.context
    if (screen === 'pause') {
      course(c, this.bar, this.route, this.shift.frame.order)
      snowball(c, this.shift.frame.order)
    } else c.drawImage(this.bar, 0, 0)
    this.menu = showMenu(c, this.shift, screen)
    this.game.canvas.setAttribute('aria-label', this.menu.description)
    this.surface.refresh()
  }

  private closeMenu() {
    this.controls.clear()
    this.game.canvas.removeAttribute('aria-label')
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
      this.openMenu('title')
      return
    }
    this.panel?.retry()
    this.shift = action === 'again' ? startShift(this.shift.bests) : resolveResult(this.shift, action)
    if (this.shift.portions.length === campaign.length) {
      this.openMenu('result')
    } else {
      this.drawReady()
    }
  }

  private drawReady() {
    this.resumedAt = undefined
    const { dataset } = this.game.canvas
    dataset.seed = String(this.route.seed)
    dataset.portions = JSON.stringify(this.shift.portions)
    this.drawOrder()
  }

  update(time: number, delta: number) {
    if (this.menu) return
    const { phase } = this.shift.frame.order
    if (phase !== 'running' && !(phase === 'ready' && this.controls.active)) return

    // The first frame can span a suspended tab. Only count time since Resume.
    if (this.resumedAt !== undefined) {
      delta = Math.min(delta, Math.max(0, time - this.resumedAt))
      this.resumedAt = undefined
    }
    this.shift.frame = advanceFrame(this.shift.frame, delta, this.controls.sample, this.panel?.run, this.route)
    this.drawOrder()
  }

  private drawOrder() {
    const { route } = this
    const state = this.shift.frame.order
    this.panel?.draw(state)
    const { phase, tick, y, grams } = state
    const { dataset } = this.game.canvas
    dataset.state = JSON.stringify(state)
    dataset.order = String(route.number)
    dataset.tick = String(tick)
    dataset.y = String(y)
    dataset.grams = String(grams)
    const c = this.surface.context
    if (phase === 'finished' || phase === 'melted') {
      this.controls.clear()
      if (!this.panel) return this.openMenu('result')
    }
    course(c, this.bar, route, state)
    if (grams > 0) snowball(c, state)
    if (phase === 'running') hud(c, route, state)
    else if (phase === 'ready') {
      ready(c, route)
      if (!this.panel) {
        if (route.number === 3) customer(c, route.number, 795, 229, 0.98)
        else customer(c, route.number, 795, 293, 1.1)
      }
    } else headline(c, phase === 'finished' ? 'Finish' : 'Melted', 480, 272, 32)
    this.surface.refresh()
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
