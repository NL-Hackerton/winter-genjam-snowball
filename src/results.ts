import type Phaser from 'phaser'
import type { Point } from './controls'
import { orderResult, receipt, type Shift } from './sim/campaign'
import { campaign } from './sim/routes'

export type MenuAction = 'retry' | 'settle' | 'again' | 'resume' | 'title'

export function showMenu(scene: Phaser.Scene, shift: Shift, screen: 'result' | 'pause' | 'title') {
  const bill = receipt(shift)
  const result = orderResult(shift)
  const x = scene.scale.width / 2
  const ink = '#291632'
  const paper = scene.add.rectangle(x, 275, 520, bill ? 396 : 264, 0xfff5dc)
  const heading = scene.add.text(x, bill ? 128 : 206, '', {
    font: 'bold italic 42px Georgia, serif', color: ink,
  }).setOrigin(0.5)
  const details = scene.add.text(x, bill ? 264 : 270, '', {
    font: 'bold 22px monospace', color: ink, lineSpacing: 9,
  }).setOrigin(0.5)
  const button = (x: number, y: number, label: string, backgroundColor: string) =>
    scene.add.text(x, y, label, {
      font: 'bold 20px monospace', backgroundColor, color: ink,
      padding: { x: 22, y: 15 },
    }).setOrigin(0.5)

  let retry: Phaser.GameObjects.Text | undefined
  let primary: Phaser.GameObjects.Text
  let title: Phaser.GameObjects.Text | undefined
  let action: MenuAction
  if (screen === 'pause') {
    heading.setText('Paused')
    primary = button(x, 272, 'Resume [Space]', '#62EAD6')
    retry = button(x - 96, 342, 'Retry [R]', '#FFB66B')
    title = button(x + 96, 342, 'Title [T]', '#FFB66B')
    action = 'resume'
  } else if (screen === 'title') {
    heading.setText('A Snowball in Hell')
    primary = button(x, 316, 'Start [Space]', '#62EAD6')
    action = 'again'
  } else if (bill) {
    action = 'again'
    const row = (name: string, portion: string, best: string) =>
      name.padEnd(15) + portion.padStart(7) + best.padStart(9)
    heading.setText(`Shift receipt · ${bill.won ? 'WIN' : 'LOSS'}`)
    details.setText([
      row('ORDER', 'SERVED', 'BEST'),
      ...campaign.map(({ name }, i) => row(name, `${bill.portions[i]} g`, `${bill.bests[i]} g`)),
      '',
      `TOTAL   ${bill.total} g     ${bill.served} of ${campaign.length} served`,
    ])
    primary = button(x, 415, 'Play Again [Space]', '#62EAD6')
  } else if (result) {
    action = 'settle'
    heading.setText(`${result.grams ? 'Served' : 'Melted'} · ${result.grams} g`)
    details.setText(`${campaign[shift.portions.length].name}   /   Best ${result.best} g`)
    retry = button(x - 126, 342, 'Retry [R]', '#FFB66B')
    primary = button(x + 94, 342, result.last ? 'Finish [Space]' : 'Next [Space]', '#62EAD6')
  } else {
    throw new Error('Expected an order result or receipt')
  }

  const canvas = scene.game.canvas
  const buttons = title ? [primary, retry, title] : [retry, primary]
  canvas.setAttribute('aria-label', [heading, details, ...buttons]
    .map(object => object?.text).filter(Boolean).join('\n'))
  return {
    primary: action,
    actionAt({ x, y }: Point): MenuAction | undefined {
      if (title?.getBounds().contains(x, y)) return 'title'
      if (retry?.getBounds().contains(x, y)) return 'retry'
      if (primary.getBounds().contains(x, y)) return action
    },
    destroy() {
      canvas.removeAttribute('aria-label')
      for (const object of [paper, heading, details, ...buttons]) object?.destroy()
    },
  }
}
