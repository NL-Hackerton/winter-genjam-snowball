import { delivery } from './art/customer'
import { button, contains, ghostText, soundText, type Button } from './art/hud'
import { box, cream, fire, headline, label, labelWidth, mint, path, peach, plum, star, type Pen } from './art/ink'
import { nightButton, setting, titleArt, titleLines } from './art/title'
import type { Point } from './controls'
import { orderResult, portion, receipt, type Shift } from './sim/campaign'
import type { NightScore, NightShift } from './sim/night'
import { snowLoss } from './sim/order'
import { campaign } from './sim/routes'

export type MenuAction = 'retry' | 'settle' | 'again' | 'resume' | 'title' | 'night'
export type Screen = 'result' | 'pause' | 'gapPause' | 'title'

function paper(c: Pen, top: number, bottom: number) {
  box(c, 240, top + 7, 496, bottom - top + 6, plum, 6)
  box(c, 232, top, 496, bottom - top, cream)
  for (let x = 232; x < 728; x += 16) {
    path(c, `M${x} ${top + 1}l8 -8l8 8ZM${x} ${bottom - 1}l8 8l8 -8Z`, cream)
  }
}

function drawReceipt(c: Pen, bill: NonNullable<ReturnType<typeof receipt>>) {
  paper(c, 49, 506)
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
  for (const y of [152, 308, 366]) {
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

function drawNightReceipt(c: Pen, night: NightShift, best: NightScore) {
  paper(c, 49, 484)
  const lines = [
    'Night Shift', `Seed ${night.route.seed}`,
    `Streak ${night.score.served} · ${night.score.total} g`,
    `Best ${best.served} · ${best.total} g`,
  ]
  headline(c, lines[0], 480, 106, 27, fire)
  label(c, lines[1], 480, 162, 14, plum)
  for (const y of [196, 316]) {
    for (let x = 265; x < 695; x += 12) box(c, x, y, 6, 2, plum)
  }
  label(c, lines[2], 480, 235, 17, plum, true)
  label(c, lines[3], 480, 281, 14, plum)
  return lines
}

export function showMenu(c: Pen, shift: Shift, screen: Exclude<Screen, 'title'>, best?: NightScore, night?: NightShift, progress = 1) {
  const bill = night ? undefined : receipt(shift)
  const result = orderResult(shift)
  const actions: (Button & { action: MenuAction })[] = []
  const add = (action: MenuAction, text: string, x: number, y: number, width: number) =>
    actions.push({ action, text, x, y, width, height: 48 })
  let lines: string[]
  box(c, 0, 0, 960, 540, plum + '88')
  if (night?.status === 'receipt') {
    lines = drawNightReceipt(c, night, best!)
    const grams = portion(night.frame.order)!
    delivery(c, night.route.number, night.frame.order.y, grams, progress)
    if (grams) {
      lines.push(`Practice · ${grams} g`)
      label(c, 'Practice', 116, 264, 15, mint)
      label(c, `${Math.floor(grams * progress)} g`, 116, 305, 21, cream, true)
    }
    add('night', 'New Shift [Space]', 480, 366, 300)
    add('retry', 'Practice Last [R]', 390, 437, 264)
    add('title', 'Title [T]', 622, 437, 156)
  } else if (bill) {
    lines = drawReceipt(c, bill)
    add('night', 'Night Shift [Space]', 480, 405, 314)
    add('again', 'Play Again [R]', 390, 469, 264)
    add('title', 'Title [T]', 622, 469, 156)
  } else {
    paper(c, 137, 399)
    if (screen === 'pause' || screen === 'gapPause') {
      lines = [screen === 'gapPause' ? 'Paused: the game lost a moment' : 'Paused']
      label(c, lines[0], 480, 195, screen === 'gapPause' ? 13 : 28, plum, true)
      add('resume', 'Resume [Space]', 480, 272, 268)
      if (night?.status === 'ranked') {
        add('retry', 'End streak & practice [R]', 408, 342, 312)
        add('title', 'Title [T]', 640, 342, 130)
      } else {
        add('retry', 'Retry [R]', 384, 342, 176)
        add('title', 'Title [T]', 576, 342, 176)
      }
    } else if (night?.status === 'caught') {
      const grams = portion(night.frame.order)!
      delivery(c, night.route.number, night.frame.order.y, grams, progress)
      lines = [
        `Served · ${grams} g`,
        `Streak ${night.score.served} · ${night.score.total} g`,
      ]
      label(c, `Served · ${Math.floor(grams * progress)} g`, 480, 185, 24, plum, true)
      label(c, lines[1], 480, 228, 14, plum)
      add('settle', 'Next [Space]', 480, 282, 242)
      add('retry', 'End streak & practice [R]', 480, 348, 390)
    } else if (result) {
      const route = campaign[shift.portions.length]
      delivery(c, route.number, shift.frame.order.y, result.grams, progress)
      const outcome = result.grams ? 'Served' : 'Melted'
      lines = [
        `${outcome} · ${result.grams} g`,
        `${route.name}   /   Best ${result.best} g`,
      ]
      const next = result.last ? 'Finish' : 'Next'
      label(c, `${outcome} · ${Math.floor(result.grams * progress)} g`, 480, 178, 24, plum, true)
      label(c, lines[1], 480, 219, 14, plum)
      const bank = `${next} banks ${result.kept} g`
      lines.push(bank)
      label(c, bank, 480, result.grams ? 270 : 286, 14, plum, true)
      if (result.grams) {
        add('settle', `${next} [Space]`, 574, 342, 242)
        add('retry', 'Retry [R]', 354, 342, 166)
      } else {
        const { hits, heat, thrust, melt } = snowLoss(shift.frame)
        const losses = `Heat x${hits} -${heat} g · Thrust -${thrust} g · Melt -${melt} g`
        lines.push(losses)
        label(c, losses, 480, 251, 11, plum)
        add('retry', 'Retry [R]/[Space]', 369, 342, 222)
        add('settle', `${next} [Enter]`, 599, 342, 206)
      }
    } else {
      throw new Error('Expected an order result or receipt')
    }
  }
  const longPaper = bill || night?.status === 'receipt'
  for (const side of [-1, 1]) {
    star(c, 480 + side * 265, longPaper ? 115 : 176, 14, peach)
    star(c, 480 + side * 284, longPaper ? 96 : 157, 8, cream)
  }
  for (const b of actions) button(c, b, b === actions[0] ? mint : peach, Math.min(14, (b.width - 24) / b.text.length))
  return menu(screen, actions, lines)
}

type MenuButton = Button & { action: MenuAction | 'mute' | 'ghost' | 'fullscreen' }

export function showTitle(c: Pen, time: number, best: NightScore | undefined, muted: boolean, ghost: boolean | undefined,
  fullscreen: 'on' | 'off' | 'unavailable') {
  titleArt(c, time)
  const actions: MenuButton[] = [
    { action: 'again', text: 'Start [Space]', x: 480, y: 294, width: 360, height: 52 },
  ]
  button(c, actions[0], mint, 20)
  const lines = [...titleLines]
  const night = nightButton(c, best)
  if (best) actions.push({ ...night, action: 'night' })
  else lines.push(night.text)
  const offset = fullscreen === 'unavailable' ? 135 : 0
  const sound: MenuButton = { action: 'mute', text: soundText(muted),
    x: 228 + offset, y: 30, width: 214, height: 44 }
  setting(c, sound, muted ? 'muted' : 'sound', muted ? peach : mint)
  actions.push(sound)
  const ghostX = 462 + offset
  if (ghost === undefined) {
    label(c, ghostText(ghost), ghostX, 30, 13, cream)
    lines.push(ghostText(ghost))
  } else {
    const toggle: MenuButton = { action: 'ghost', text: ghostText(ghost), x: ghostX, y: 30, width: 214, height: 44 }
    setting(c, toggle, 'ghost', ghost ? mint : peach)
    actions.push(toggle)
  }
  if (fullscreen !== 'unavailable') {
    const toggle: MenuButton = { action: 'fullscreen', text: fullscreen === 'on' ? 'Exit full [F]' : 'Fullscreen [F]',
      x: 714, y: 30, width: 250, height: 44 }
    setting(c, toggle, 'fullscreen', fullscreen === 'on' ? mint : peach)
    actions.push(toggle)
  }
  return menu('title', actions, lines)
}

function menu(screen: Screen, actions: MenuButton[], lines: string[]) {
  return {
    screen,
    actions,
    primary: actions[0].action,
    offers: (action: MenuButton['action']) => actions.some(b => b.action === action),
    description: [...lines, ...actions.map(b => b.text)].join('\n'),
    actionAt(point: Point) {
      return actions.find(b => contains(b, point))?.action
    },
  }
}
