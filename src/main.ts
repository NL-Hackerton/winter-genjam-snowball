import Phaser from 'phaser'
import { bindControls, type Point } from './controls'
import { showMenu, type MenuAction } from './results'
import { resolveResult, startShift } from './sim/campaign'
import { CEILING_Y, FLOOR_Y, START_G, START_Y } from './sim/constants'
import { advanceFrame, radius } from './sim/order'
import { campaign, flat } from './sim/routes'
import { setupTuning } from './tuning'

const tuningMode = new URLSearchParams(location.search).has('tune')
if (tuningMode) document.querySelector<HTMLFormElement>('#tuning')!.hidden = false

const plum = 0x291632
const peach = 0xffb66b
const cream = 0xfff5dc
const regionColors = { heat: 0xf04b37, draft: 0x62ead6, drift: cream }
const ballX = 180
const stripeSpacing = 40

class Flight extends Phaser.Scene {
  private shift = startShift()
  private menu?: ReturnType<typeof showMenu>
  private panel?: ReturnType<typeof setupTuning>
  private controls!: ReturnType<typeof bindControls>
  private resumedAt?: number
  private retryButton!: Phaser.GameObjects.Text
  private pauseButton!: Phaser.GameObjects.Text
  private ball!: Phaser.GameObjects.Graphics
  private track!: Phaser.GameObjects.Graphics
  private regions!: Phaser.GameObjects.Graphics
  private label!: Phaser.GameObjects.Text
  private prompt!: Phaser.GameObjects.Text
  private heading!: Phaser.GameObjects.Text

  private get route() {
    return tuningMode ? flat : campaign[this.shift.portions.length]
  }

  create() {
    const { width, height } = this.scale
    const bounds = this.add.graphics().fillStyle(regionColors.heat)
    bounds.fillRect(0, 0, width, CEILING_Y)
    bounds.fillRect(0, FLOOR_Y, width, height - FLOOR_Y)

    this.track = this.add.graphics()
    this.track.lineStyle(10, peach)
    for (let x = -stripeSpacing; x < width + stripeSpacing; x += stripeSpacing) {
      this.track.lineBetween(x, CEILING_Y - 22, x + 20, CEILING_Y - 4)
      this.track.lineBetween(x, FLOOR_Y + 22, x + 20, FLOOR_Y + 4)
    }

    this.regions = this.add.graphics()

    this.ball = this.add.graphics({ x: ballX })
    this.ball.fillStyle(cream).fillCircle(0, 0, radius(START_G))
    this.ball.fillStyle(plum)
    for (const offset of [4, 14]) this.ball.fillCircle(offset, -3, 2.5)

    this.label = this.add.text(width / 2, 20, '', {
      font: 'bold 18px monospace', color: '#291632', letterSpacing: 2,
    }).setOrigin(0.5)
    this.heading = this.add.text(width / 2, START_Y - 30, '', {
      font: 'bold italic 64px Georgia, serif', color: '#FFF5DC',
    }).setOrigin(0.5)
    this.prompt = this.add.text(width / 2, START_Y + 36, 'Hold to lift · Release to coast', {
      font: 'bold 22px sans-serif', color: '#62EAD6',
    }).setOrigin(0.5)

    if (tuningMode) {
      this.panel = setupTuning(this.game.canvas, () => {
        this.closeMenu()
        this.shift = startShift()
        this.drawReady()
      })
    }
    const button = (x: number, label: string) => this.add.text(x, CEILING_Y / 2, label, {
      font: 'bold 18px monospace', color: '#291632', backgroundColor: '#FFB66B',
      padding: { x: 14, y: 12 },
    }).setOrigin(0.5)
    this.retryButton = button(80, 'Retry [R]')
    this.pauseButton = button(width - 90, 'Pause [Esc]')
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
    if (point && this.pauseButton.visible && this.pauseButton.getBounds().contains(point.x, point.y)) {
      this.pause()
      return false
    }
    if (point && this.retryButton.visible && this.retryButton.getBounds().contains(point.x, point.y)) {
      this.choose('retry')
      return false
    }
    return true
  }

  private pause() {
    this.controls.clear()
    this.shift.frame.accumulator = 0
    if (this.menu || this.shift.frame.order.phase !== 'running') return
    this.retryButton.setVisible(false)
    this.pauseButton.setVisible(false)
    this.menu = showMenu(this, this.shift, 'pause')
  }

  private closeMenu() {
    this.controls.clear()
    this.menu?.destroy()
    this.menu = undefined
  }

  private choose(action: MenuAction) {
    this.closeMenu()
    if (action === 'resume') {
      this.retryButton.setVisible(true)
      this.pauseButton.setVisible(true)
      this.resumedAt = performance.now()
      return
    }
    if (action === 'title') {
      this.menu = showMenu(this, this.shift, 'title')
      return
    }
    this.panel?.retry()
    this.shift = action === 'again' ? startShift(this.shift.bests) : resolveResult(this.shift, action)
    if (this.shift.portions.length === campaign.length) {
      this.label.setVisible(false)
      this.menu = showMenu(this, this.shift, 'result')
    } else {
      this.drawReady()
    }
  }

  private drawReady() {
    this.resumedAt = undefined
    const { dataset } = this.game.canvas
    dataset.seed = String(this.route.seed)
    dataset.portions = JSON.stringify(this.shift.portions)
    this.label.setVisible(true)
    this.heading.setText(this.route.name)
    this.regions.clear()
    for (const { kind, left, right, top, bottom } of this.route.regions) {
      this.regions.fillStyle(regionColors[kind]).fillRect(left, top, right - left, bottom - top)
    }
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
    this.panel?.draw(this.shift.frame.order)
    const { phase, tick, distance, y, grams } = this.shift.frame.order
    this.game.canvas.dataset.state = JSON.stringify(this.shift.frame.order)
    this.game.canvas.dataset.order = String(route.number)
    this.game.canvas.dataset.tick = String(tick)
    this.game.canvas.dataset.y = String(y)
    this.game.canvas.dataset.grams = String(grams)
    this.ball.y = y
    this.ball.setVisible(grams > 0).setScale(radius(grams) / radius(START_G))
    this.track.x = -(distance % stripeSpacing)
    this.regions.x = ballX - distance
    const count = route.sections.length
    const index = route.sections.findIndex(s => distance < s.x + s.length)
    const section = index < 0 ? count - 1 : index
    const kind = route.sections[section].kind.toUpperCase()
    this.label.setText(`ORDER ${route.number}   /   ${kind} ${section + 1} OF ${count}`)
    this.heading.setVisible(phase === 'ready')
    this.prompt.setVisible(phase === 'ready')
    this.retryButton.setVisible(phase === 'running')
    this.pauseButton.setVisible(phase === 'running')
    if (phase === 'finished' || phase === 'melted') {
      this.controls.clear()
      if (this.panel) this.heading.setVisible(true).setText(phase === 'finished' ? 'Finish' : 'Melted')
      else this.menu = showMenu(this, this.shift, 'result')
    }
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
