import Phaser from 'phaser'
import { CEILING_Y, FLOOR_Y, SECTION_LENGTH, START_RADIUS, START_Y, TICK_HZ } from './sim/constants'
import { order1, readyOrder, step } from './sim/order'

const plum = 0x291632
const peach = 0xffb66b
const cream = 0xfff5dc
const ballX = 180
const stripeSpacing = 40

class FlatStretch extends Phaser.Scene {
  private order = readyOrder()
  private launch = false
  private accumulator = 0
  private track!: Phaser.GameObjects.Graphics
  private label!: Phaser.GameObjects.Text
  private prompt!: Phaser.GameObjects.Text
  private heading!: Phaser.GameObjects.Text

  create() {
    const { width, height } = this.scale
    const bounds = this.add.graphics().fillStyle(0xf04b37)
    bounds.fillRect(0, 0, width, CEILING_Y)
    bounds.fillRect(0, FLOOR_Y, width, height - FLOOR_Y)

    this.track = this.add.graphics()
    this.track.lineStyle(10, peach)
    for (let x = -stripeSpacing; x < width + stripeSpacing; x += stripeSpacing) {
      this.track.lineBetween(x, CEILING_Y - 22, x + 20, CEILING_Y - 4)
      this.track.lineBetween(x, FLOOR_Y + 22, x + 20, FLOOR_Y + 4)
    }

    this.add.circle(ballX, START_Y, START_RADIUS, cream)
    for (const offset of [4, 14]) this.add.circle(ballX + offset, START_Y - 3, 2.5, plum)

    this.label = this.add.text(width / 2, 20, '', {
      font: 'bold 18px monospace', color: '#291632', letterSpacing: 2,
    }).setOrigin(0.5)
    this.heading = this.add.text(width / 2, START_Y - 30, 'The Diner', {
      font: 'bold italic 64px Georgia, serif', color: '#FFF5DC',
    }).setOrigin(0.5)
    this.prompt = this.add.text(width / 2, START_Y + 36, 'Press Space, click or tap to start', {
      font: 'bold 22px sans-serif', color: '#62EAD6',
    }).setOrigin(0.5)

    this.input.keyboard?.addKey('SPACE').once(Phaser.Input.Keyboard.Events.DOWN, () => {
      this.launch = true
    })
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      if (pointer.primaryDown) this.launch = true
    })
    this.drawOrder()
  }

  update(_time: number, delta: number) {
    if (this.order.phase === 'finished' || (this.order.phase === 'ready' && !this.launch)) return

    // Accumulate in thousandths of a tick, discarding all time spent waiting.
    this.accumulator += delta * TICK_HZ
    while (this.accumulator >= 1000) {
      this.order = step(this.order, this.launch)
      this.launch = false
      this.accumulator -= 1000
    }
    this.drawOrder()
  }

  private drawOrder() {
    const { phase, tick, distance } = this.order
    this.game.canvas.dataset.tick = String(tick)
    this.track.x = -(distance % stripeSpacing)
    const count = order1.sections.length
    const section = Math.min(count, Math.floor(distance / SECTION_LENGTH) + 1)
    this.label.setText(`ORDER ${order1.number}   /   FLAT ${section} OF ${count}`)
    this.heading.setVisible(phase !== 'running')
    this.prompt.setVisible(phase === 'ready')
    if (phase === 'finished') this.heading.setText('Finish')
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
  scene: [FlatStretch],
})
