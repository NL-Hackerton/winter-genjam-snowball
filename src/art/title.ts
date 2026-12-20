import { customer } from './customer'
import type { NightScore } from '../sim/night'
import { goal, scoop, type Button } from './hud'
import { box, copyLine, cream, dot, fire, headline, label, mint, path, peach, plum, star, type Pen } from './ink'

const icons = {
  sound: 'M-12 -4H-8L-2 -10V10L-8 4H-12ZM3 -4Q7 0 3 4M7 -8Q15 0 7 8',
  muted: 'M-12 -4H-8L-2 -10V10L-8 4H-12ZM4 -4L12 4M12 -4L4 4',
  ghost: 'M-10 10V-1A10 10 0 0 1 10 -1V10L5 6L0 10L-5 6ZM-3 -3V0M3 -3V0',
  fullscreen: 'M-11 -4V-10H-5M5 -10H11V-4M11 4V10H5M-5 10H-11V4',
}

export function setting(c: Pen, b: Button, icon: keyof typeof icons, color: string) {
  const left = b.x - b.width / 2
  box(c, left, b.y - b.height / 2, b.width, b.height, color + '24', 10)
  c.save()
  c.translate(left + 24, b.y)
  path(c, icons[icon], '', color, 2.8)
  c.restore()
  label(c, b.text, b.x + 17, b.y, 13, color)
}

const theme = [
  "Theme: snowball, as in 'a snowball's chance in hell'.",
  'Your snowball is your cargo and your fuel.',
]
export const titleLines = ['A Snowball in Hell', theme.join(' '), goal.join(' ')]

export function nightButton(c: Pen, best?: NightScore): Button {
  const title = best ? 'Night Shift [N]' : 'Night Shift'
  const detail = best
    ? `Best streak: ${best.served} customer${best.served === 1 ? '' : 's'} · ${best.total} g`
    : 'Finish the 3 orders to unlock'
  const x = 480, y = 368, width = 360, height = 70
  const left = x - width / 2, top = y - height / 2
  box(c, left - 3, top - 3, width + 6, height + 9, plum, 12)
  box(c, left, top, width, height, peach, 9)
  if (best) {
    box(c, left + 6, top + 3, width - 12, 2, cream + '88', 1)
  } else {
    box(c, left + 2, top + 2, width - 4, height - 4, plum, 7)
    // A closed padlock replaces the shortcut while the button is disabled.
    c.save()
    c.translate(x - 101, y - 13)
    path(c, 'M-6 -2V-6A6 6 0 0 1 6 -6V-2', '', peach, 3)
    box(c, -10, -3, 20, 14, peach, 3)
    dot(c, 0, 3, 2, plum)
    c.restore()
  }
  label(c, title, best ? x : x + 16, y - 13, 17, best ? plum : peach)
  label(c, detail, x, y + 15, Math.min(12, (width - 22) / detail.length), best ? plum : cream)
  return { x, y, width, height, text: `${title}${best ? '' : ' locked'}\n${detail}` }
}

export function plume(c: Pen, time: number) {
  c.save()
  c.translate(157, 226 + 10 * Math.sin(time * 3))
  // Loop the flakes independently of flight ticks and the course seed.
  for (let i = 0; i < 76; i++) {
    const age = (time * 1.3 + i / 76) % 1
    const x = -18 - 58 * age + Math.sin(i * 43) * (12 + 60 * age)
    const y = 56 + 119 * age
    const r = (1 - age) * (6 + 5 * Math.cos(i * 7)) + 1
    if (i % 7 === 0) star(c, x, y, r * 2, cream)
    else dot(c, x, y, r, i % 3 ? mint : cream)
  }
  c.rotate(-0.19 + 0.07 * Math.sin(time * 3))
  scoop(c, 74)
  c.restore()
}

export function titleSign(c: Pen, time: number) {
  // A two-tier soda fountain sign above the counter.
  box(c, 213, 77, 534, 116, plum, 58)
  box(c, 264, 109, 432, 151, plum, 68)
  const trim = 'M308 182H270A47 47 0 0 1 270 88H690A47 47 0 0 1 690 182H652M678 183Q677 248 621 248H339Q283 248 282 183'
  path(c, trim, '', fire, 8)
  path(c, trim, '', peach, 2)
  headline(c, 'A Snowball', 480, 135, 38)
  headline(c, 'in Hell', 480, 207, 42, peach)
  for (const side of [-1, 1]) {
    star(c, 480 + side * 178, 205, 10, mint)
    star(c, 480 + side * 274, 90, 13 + 4 * Math.sin(time * 3), cream)
    star(c, 480 + side * 296, 81, 7, peach)
  }
}

export function titleArt(c: Pen, time: number) {
  titleSign(c, time)
  plume(c, time)
  customer(c, 1, 803, 313, 1.22, undefined, 0.15 * Math.sin(time * 5))
  box(c, 0, 414, 960, 126, plum)
  box(c, 0, 415, 960, 5, peach)
  for (let x = 0; x < 960; x += 40) {
    box(c, x, 516, 20, 12, fire + '66')
    box(c, x + 20, 528, 20, 12, fire + '66')
  }
  label(c, goal.join(' '), 480, 438, 15, peach)
  copyLine(c, theme[0], 465, cream)
  copyLine(c, theme[1], 494, mint)
}
