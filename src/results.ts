import { customer } from './art/customer'
import { button, contains, type Button } from './art/hud'
import { box, cream, fire, headline, label, labelWidth, mint, path, peach, plum, star, type Pen } from './art/ink'
import type { Point } from './controls'
import { orderResult, receipt, type Shift } from './sim/campaign'
import { campaign } from './sim/routes'

export type MenuAction = 'retry' | 'settle' | 'again' | 'resume' | 'title'
export type Screen = 'result' | 'pause' | 'title'

function paper(c: Pen, top: number, bottom: number) {
  box(c, 240, top + 7, 496, bottom - top + 6, plum, 6)
  box(c, 232, top, 496, bottom - top, cream)
  for (let x = 232; x < 728; x += 16) {
    path(c, `M${x} ${top + 1}l8 -8l8 8ZM${x} ${bottom - 1}l8 8l8 -8Z`, cream)
  }
}

function drawReceipt(c: Pen, bill: NonNullable<ReturnType<typeof receipt>>) {
  paper(c, 49, 484)
  const stamp = bill.won ? 'WIN' : 'LOSS'
  const color = bill.won ? mint : fire
  const lines = [`Shift receipt · ${stamp}`, 'ORDER SERVED BEST']
  label(c, 'Shift receipt', 405, 103, 18, plum, true)
  c.save()
  c.translate(626, 106)
  c.rotate(-0.12)
  box(c, -69, -33, 138, 66, plum, 10)
  box(c, -65, -29, 130, 58, color, 7)
  headline(c, stamp, 0, -2, 23, bill.won ? cream : peach)
  c.restore()
  for (const y of [152, 308, 375]) {
    for (let x = 265; x < 695; x += 12) box(c, x, y, 6, 2, plum)
  }
  label(c, 'Order', 302, 177, 12, plum)
  label(c, 'Served', 535, 177, 12, plum)
  label(c, 'Best', 650, 177, 12, plum)
  campaign.forEach(({ name }, i) => {
    const y = 212 + i * 36
    const served = `${bill.portions[i]} g`
    const best = `${bill.bests[i]} g`
    label(c, name, 270 + labelWidth(name, 14) / 2, y, 14, plum)
    label(c, served, 535, y, 14, plum)
    label(c, best, 650, y, 14, plum)
    lines.push(`${name} ${served} ${best}`)
  })
  const total = `TOTAL ${bill.total} g`
  const count = `${bill.served} of ${campaign.length} served`
  label(c, total, 375, 342, 16, plum, true)
  label(c, count, 598, 342, 13, plum)
  lines.push('', `${total} ${count}`)
  return lines
}

export function showMenu(c: Pen, shift: Shift, screen: Screen) {
  const bill = receipt(shift)
  const result = orderResult(shift)
  const actions: (Button & { action: MenuAction })[] = []
  const add = (action: MenuAction, text: string, x: number, y: number, width: number) =>
    actions.push({ action, text, x, y, width, height: 48 })
  let lines: string[]
  box(c, 0, 0, 960, 540, plum + '88')
  if (bill) {
    lines = drawReceipt(c, bill)
    add('again', 'Play Again [Space]', 480, 425, 314)
  } else {
    paper(c, 137, 399)
    if (screen === 'pause') {
      lines = ['Paused']
      label(c, lines[0], 480, 195, 28, plum, true)
      add('resume', 'Resume [Space]', 480, 272, 268)
      add('retry', 'Retry [R]', 384, 342, 176)
      add('title', 'Title [T]', 576, 342, 176)
    } else if (screen === 'title') {
      lines = ['A Snowball in Hell']
      headline(c, lines[0], 480, 219, 20, fire)
      add('again', 'Start [Space]', 480, 316, 252)
    } else if (result) {
      const route = campaign[shift.portions.length]
      customer(c, route.number, 843, 303, 0.81, result.grams > 0)
      lines = [
        `${result.grams ? 'Served' : 'Melted'} · ${result.grams} g`,
        `${route.name}   /   Best ${result.best} g`,
      ]
      label(c, lines[0], 480, 208, 24, plum, true)
      label(c, lines[1], 480, 268, 14, plum)
      add('settle', result.last ? 'Finish [Space]' : 'Next [Space]', 574, 342, 242)
      add('retry', 'Retry [R]', 354, 342, 166)
    } else {
      throw new Error('Expected an order result or receipt')
    }
  }
  for (const side of [-1, 1]) {
    star(c, 480 + side * 265, bill ? 115 : 176, 14, peach)
    star(c, 480 + side * 284, bill ? 96 : 157, 8, cream)
  }
  for (const b of actions) button(c, b, b === actions[0] ? mint : peach, 14)
  return {
    screen,
    primary: actions[0].action,
    description: [...lines, ...actions.map(b => b.text)].join('\n'),
    actionAt(point: Point) {
      return actions.find(b => contains(b, point))?.action
    },
  }
}
