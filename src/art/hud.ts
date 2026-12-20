import type { Point } from '../controls'
import { servedCount, type Shift } from '../sim/campaign'
import { CEILING_Y, NIGHT_MIN_G, SHAKE_PX, START_G } from '../sim/constants'
import type { NightShift } from '../sim/night'
import { radius, type OrderState } from '../sim/order'
import { campaign, diner, flat, type Route } from '../sim/routes'
import { ballX } from './fountain'
import { box, cream, dot, fire, headline, label, labelWidth, mint, path, peach, plum, star, type Pen } from './ink'

export interface Button {
  x: number
  y: number
  width: number
  height: number
  text: string
}

export const retry: Button = { x: 73, y: 24, width: 126, height: 40, text: 'Retry [R]' }
export const pause: Button = { x: 875, y: 24, width: 144, height: 40, text: 'Pause [Esc]' }
export const readyPause = { ...pause, x: 198, width: 116 }
export const mute: Button = { x: 759, y: 24, width: 64, height: 40, text: '' }

// The pause slot is free on the ready screen and menus.
export function ghostText(visible?: boolean) {
  return visible === undefined ? 'No ghost yet' : visible ? 'Ghost on [G]' : 'Ghost off [G]'
}

export function ghostButton(c: Pen, visible?: boolean) {
  const text = ghostText(visible)
  if (visible === undefined) label(c, text, pause.x, pause.y, 10, cream)
  else button(c, { ...pause, text }, visible ? mint : peach, 10)
}

export function soundText(muted: boolean) {
  return muted ? 'Muted [M]' : 'Sound on [M]'
}

export function soundButton(c: Pen, muted: boolean) {
  button(c, mute, muted ? peach : mint)
  c.save()
  c.translate(mute.x, mute.y)
  path(c, 'M-24 -5H-19L-11 -12V12L-19 5H-24Z', plum)
  if (muted) path(c, 'M-5 -5L5 5M5 -5L-5 5', '', plum, 3)
  else path(c, 'M-5 -5Q0 0 -5 5M0 -9Q9 0 0 9', '', plum, 2.5)
  label(c, 'M', 18, 1, 12, plum)
  c.restore()
}

export function contains(b: Button, p: Point) {
  return Math.abs(b.x - p.x) <= b.width / 2 && Math.abs(b.y - p.y) <= b.height / 2
}

export function button(c: Pen, b: Button, color: string, size = 12) {
  const { x, y, width, height, text } = b
  const left = x - width / 2
  const top = y - height / 2
  box(c, left - 3, top - 3, width + 6, height + 9, plum, 12)
  box(c, left, top, width, height, color, 9)
  box(c, left + 6, top + 3, width - 12, 2, cream + '88', 1)
  const lines = text.split('\n')
  lines.forEach((line, i) => label(c, line, x, y + 1 + (i - (lines.length - 1) / 2) * (size + 5), size, plum))
}

export function snowMeter({ grams, y, recovery }: OrderState) {
  const snow = radius(grams)
  const ring = radius(START_G)
  const offset = Math.max(snow, ring) + 22
  const above = y - offset
  return {
    snow, ring, text: `${Math.max(grams > 0 ? 1 : 0, Math.round(grams))} g`, x: ballX,
    y: Math.round(above - 15 < CEILING_Y + SHAKE_PX ? y + offset : above),
    flash: grams > START_G && !!recovery?.grams,
  }
}

export function scoop(c: Pen, snow: number, wince = false) {
  dot(c, 0, 0, snow + 2.5, plum)
  dot(c, 0, 0, snow, cream)
  c.save()
  const ring = radius(START_G)
  c.scale(snow / ring, snow / ring)
  path(c, 'M-27 1Q-17 26 11 22Q-17 36 -27 1', mint)
  if (wince) {
    path(c, 'M-5 -10L4 -5L-5 0M21 -10L12 -5L21 0M3 12Q8 5 14 12', '', plum, 3)
  } else {
    for (const eye of [1, 16]) {
      dot(c, eye, -4, 3.8, plum, 6.8)
      dot(c, eye - 1, -7, 1.2, cream)
    }
    path(c, 'M4 7Q9 13 14 6', '', plum, 2.5)
  }
  dot(c, -8, 4, 5, peach, 2.8)
  star(c, -14, -13, 7, mint)
  c.restore()
}

export function snowball(c: Pen, state: OrderState, wince = false) {
  const { snow, ring, text, x, y, flash } = snowMeter(state)
  c.save()
  c.translate(x, state.y)
  scoop(c, snow, wince)

  // At the Diner peak only 0.62 px of snow clears the ring. Keep all the
  // ink inside the 100% circle once the serving grows beyond it.
  c.beginPath()
  c.arc(0, 0, ring, 0, 2 * Math.PI)
  if (snow > ring) c.clip()
  c.lineCap = 'butt'
  c.setLineDash([6, 2 * Math.PI * ring / 20 - 6])
  c.strokeStyle = plum
  c.lineWidth = snow > ring ? 5 : 3
  c.stroke()
  c.strokeStyle = flash ? mint : snow > ring ? plum : cream
  c.lineWidth = flash ? 2.5 : 1.5
  c.stroke()
  c.restore()

  c.save()
  c.resetTransform() // The serving follows height, never the world's shake.
  box(c, x - 43, y - 15, 86, 30, plum, 10)
  label(c, text, x, y, 15, state.grams > START_G ? mint : cream)
  c.restore()
}

export function countdown(c: Pen, count: number) {
  box(c, 395, 208, 170, 124, plum, 25)
  label(c, 'Resuming', 480, 235, 14, cream)
  headline(c, String(count), 480, 281, 42, mint)
}

function progress(route: Route, distance: number) {
  const index = route.sections.findIndex(s => distance < s.x + s.length)
  const count = route.sections.length
  const section = index < 0 ? count : index + 1
  return { name: `Order ${route.number} · ${route.name}`, step: `${section}/${count}` }
}

export function hud(c: Pen, route: Route, shift: Shift | NightShift) {
  const state = shift.frame.order
  const { name, step } = progress(route, state.distance)
  const night = 'status' in shift ? shift : undefined
  const served = 'portions' in shift && route !== flat ? servedCount(shift) : undefined
  const ranked = night?.status === 'ranked'
  const restart = ranked ? { ...retry, text: 'End streak\n& practice' } : retry
  button(c, restart, peach, ranked ? 11 : 12)
  button(c, pause, peach)
  const title = night?.status === 'practice' ? 'Practice' : 'Night Shift'
  const order = night ? `${title} · ${route.number}` : name
  label(c, order, 348, served === undefined ? 25 : 14, 12, cream)
  if (served !== undefined) label(c, `Served ${served}/${campaign.length}`, 348, 36, 12, mint)
  label(c, step, 691, 25, 14, cream)
  for (const [i, section] of route.sections.entries()) {
    const x = 482 + i * 20
    const fraction = Math.max(0, Math.min(1, (state.distance - section.x) / section.length))
    box(c, x, 19, 16, 12, cream + '40', 3)
    if (fraction) box(c, x, 19, 16 * fraction, 12, mint, 3)
  }
  return [`In flight · ${order}`, liftHint, pause.text, ranked ? 'End streak & practice [R]' : retry.text].join('\n')
}

export const goal = ['Serve 2 of 3 orders to win.', 'Grams left = score.']

const routeTips = [
  'Coast low through mint drafts to grow',
  'Release early under the striped heat',
  'Low lane: grow in the draft under the table, then take the low gate',
]
const warning = 'Top and bottom edges are hot'
const liftHint = 'Hold to lift · Release to coast'

function routeTip(c: Pen, route: Route) {
  const tip = routeTips[route.number - 1]
  const half = labelWidth(tip, 13) / 2
  const y = route === diner ? 432 : 446
  box(c, 480 - half - 36, y - 23, 2 * half + 72, route === diner ? 74 : 46, plum, 22)
  for (const side of [-1, 1]) star(c, 480 + side * (half + 18), y, 9, mint)
  label(c, tip, 480, y, 13, cream)
  if (route === diner) label(c, warning, 480, y + 28, 13, peach)
}

export function ready(c: Pen, route: Route, night?: NightShift) {
  headline(c, 'A Snowball in Hell', 480, 24, 16)
  for (const side of [-1, 1]) {
    star(c, 480 + side * 192, 25, 11, peach)
    star(c, 480 + side * 215, 25, 6, mint)
  }
  c.save()
  if (route.number === 3) c.translate(0, -42)
  const x = 448
  box(c, 245, 133, 406, night ? 284 : 238, plum, 38)
  const order = `Order ${route.number}`
  const name = night?.status === 'practice' ? 'Practice' : route.name
  const lines = [`Ready · ${order} · ${name}`]
  const half = night ? 106 : 63
  box(c, x - half, 151, half * 2, 30, fire, 15)
  label(c, order, x, 166, 14, cream)
  for (const side of [-1, 1]) {
    star(c, x + side * (half + 28), 166, 12, peach)
    star(c, x + side * (half + 52), 166, 6, mint)
  }
  if (night) {
    headline(c, name, x, 213, 26)
    const seed = `Seed ${route.seed}`
    const rules = night.status === 'practice'
      ? ['Catch or melt, you return', 'to the receipt.', 'Your score stays the same.']
      : ['A melt or retry ends the streak ·', 'next leg starts with your', `last serving (min ${NIGHT_MIN_G} g)`]
    label(c, seed, x, 251, 14, peach)
    rules.forEach((line, i) => label(c, line, x, 288 + i * 24, 11, cream))
    lines.push(seed, rules.join(' '))
  } else if (route === flat) {
    headline(c, route.name, x, 250, 28)
  } else {
    headline(c, route.name, x, 221, route.name.length > 9 ? 28 : 34)
    label(c, goal[0], x, 268, 13, cream)
    label(c, goal[1], x, 295, 13, peach)
    lines.push(goal.join(' '), routeTips[route.number - 1])
    if (route === diner) lines.push(warning)
  }
  label(c, liftHint, x, night ? 381 : 338, 12, mint)
  c.restore()
  if (!night && route !== flat) routeTip(c, route)
  button(c, readyPause, peach, 10)
  lines.push(liftHint, readyPause.text, 'Title [T]')
  return lines.join('\n')
}
