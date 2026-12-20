import Phaser from 'phaser'
import { showResults, type ResultAction } from './results'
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
  private results?: ReturnType<typeof showResults>
  private panel?: ReturnType<typeof setupTuning>
  private pressed = false
  private space?: Phaser.Input.Keyboard.Key
  private pointer?: Phaser.Input.Pointer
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
        this.shift = startShift()
        this.drawReady()
      })
    }
    this.space = this.input.keyboard?.addKey('SPACE')
    this.space?.on(Phaser.Input.Keyboard.Events.DOWN, () => {
      if (this.results) this.choose(this.results.primary)
      else this.pressed = true
    })
    this.input.keyboard?.addKey('R').on(Phaser.Input.Keyboard.Events.DOWN, () => {
      if (this.results?.primary === 'settle') this.choose('retry')
    })
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      if (!pointer.primaryDown) return
      if (this.results) {
        const action = this.results.actionAt(pointer)
        if (action) this.choose(action)
        return
      }
      // The second click of a double-click on Next must not launch the next order.
      if (this.shift.frame.order.phase === 'ready' && pointer.event instanceof MouseEvent
        && pointer.event.detail > 1) return
      if (this.panel) this.game.canvas.focus()
      this.pointer = pointer
      this.pressed = true
    })
    this.drawReady()
  }

  private choose(action: ResultAction) {
    this.results?.destroy()
    this.results = undefined
    this.shift = action === 'again' ? startShift(this.shift.bests) : resolveResult(this.shift, action)
    if (this.shift.portions.length === campaign.length) {
      this.label.setVisible(false)
      this.results = showResults(this, this.shift)
    } else {
      this.drawReady()
    }
  }

  private drawReady() {
    this.pressed = false
    this.pointer = undefined
    this.label.setVisible(true)
    this.heading.setText(this.route.name)
    this.regions.clear()
    for (const { kind, left, right, top, bottom } of this.route.regions) {
      this.regions.fillStyle(regionColors[kind]).fillRect(left, top, right - left, bottom - top)
    }
    this.drawOrder()
  }

  update(_time: number, delta: number) {
    const { phase } = this.shift.frame.order
    if (phase !== 'running' && !(phase === 'ready' && this.pressed)) return

    this.shift.frame = advanceFrame(this.shift.frame, delta, () => {
      // Keep a tap that began and ended between ticks for exactly one step.
      // Phaser reuses the mouse pointer for presses on the tuning form.
      const onCanvas = this.pointer?.primaryDown && this.pointer.downElement === this.game.canvas
      const held = this.pressed || this.space?.isDown || onCanvas
      this.pressed = false
      return Boolean(held)
    }, this.panel?.run, this.route)
    this.drawOrder()
  }

  private drawOrder() {
    const { route } = this
    this.panel?.draw(this.shift.frame.order)
    const { phase, tick, distance, y, grams } = this.shift.frame.order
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
    if (phase === 'finished' || phase === 'melted') {
      if (this.panel) this.heading.setVisible(true).setText(phase === 'finished' ? 'Finish' : 'Melted')
      else this.results = showResults(this, this.shift)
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
  audio: { noAudio: true },
  scene: [Flight],
})
