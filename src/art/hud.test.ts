import { beforeEach, expect, test, vi } from 'vitest'
import recovery from '../../docs/traces/diner-recovery.json'
import { showMenu, showTitle } from '../results'
import { startShift } from '../sim/campaign'
import { CEILING_Y, FLOOR_Y, TICK_HZ } from '../sim/constants'
import { practiceLast, startNight } from '../sim/night'
import { radius, readyOrder, step } from '../sim/order'
import { campaign, diner } from '../sim/routes'
import { FlightEffects } from './effects'
import { ballX, ghostPath } from './fountain'
import { hud, pause, ready, retry, snowball } from './hud'
import { box, copyLine, cream, dot, label, labelWidth, mint, palette, type Pen } from './ink'

// Record the commands sent to the drawing primitives, without loading a browser.
vi.mock('./ink', async importOriginal => ({
  ...await importOriginal<typeof import('./ink')>(),
  label: vi.fn(), copyLine: vi.fn(), headline: vi.fn(), box: vi.fn(), path: vi.fn(), dot: vi.fn(), star: vi.fn(),
}))

const ring = vi.fn()
const strokes: string[] = []
const pen = {
  save() {}, restore() {}, rect() {}, rotate() {}, translate() {}, resetTransform() {}, scale() {}, clip() {}, beginPath() {}, setLineDash() {},
  arc: ring, stroke() { strokes.push(pen.strokeStyle as string) },
} as unknown as Pen

beforeEach(() => {
  vi.clearAllMocks()
  strokes.length = 0
})

test('the fountain uses the five design colors', () => {
  expect(palette).toEqual({
    plum: '#291632', fire: '#F04B37', peach: '#FFB66B', mint: '#62EAD6', cream: '#FFF5DC',
  })
})

test('ghost dots straddle the ball at distance 30, halfway between two samples', () => {
  ghostPath(pen, [280, 260, 250, 270], 30)
  const dots = vi.mocked(dot).mock.calls.filter(call => call[4] === mint)
  expect(dots.map(([, x, y]) => [x - ballX, y])).toEqual([
    [-30, 280], [-20, 270], [-10, 260], [0, 255], [10, 250], [20, 260], [30, 270],
  ])
})

test('ghost dots keep a plum outline and stay visible out to both ends of the path', () => {
  const opacity: number[] = []
  const brush = {
    ...pen,
    get globalAlpha() { return opacity.at(-1) ?? 1 },
    set globalAlpha(value: number) { opacity.push(value) },
  }
  ghostPath(brush, Array(26).fill(280), 160)
  expect(Math.min(...opacity)).toBeGreaterThanOrEqual(0.4)
  expect(Math.max(...opacity)).toBe(1)
  expect(dot).toHaveBeenCalledWith(brush, ballX, 280, 4.5, palette.plum)
  expect(dot).toHaveBeenCalledWith(brush, ballX, 280, 3, mint)
})

test.each([0.01, 1, 25, 100, 150])('draws the collision circle, reference and label at %s g', grams => {
  snowball(pen, { ...readyOrder(), grams })
  expect(dot).toHaveBeenCalledWith(pen, 0, 0, radius(grams), cream)
  expect(ring).toHaveBeenCalledWith(0, 0, 32, 0, 2 * Math.PI)
  expect(label).toHaveBeenCalledWith(pen, `${Math.max(1, grams)} g`, 180, expect.any(Number),
    15, grams > 100 ? mint : cream)
})

test('Diner draft two draws cream outside the mint ring and shows the rounded grams at the crossing', () => {
  let state = readyOrder()
  for (const held of recovery.inputs.slice(0, 20 * TICK_HZ)) {
    state = step(state, held, undefined, diner)
    if (state.grams > 100) break
  }
  expect(state.tick).toBe(recovery.measurements.crossingTick)
  expect(state.recovery?.draftId).toBe('draft-3-1')
  snowball(pen, state)
  const snow = vi.mocked(dot).mock.calls.find(call => call[4] === cream)!
  expect(snow[3]).toBeGreaterThan(ring.mock.calls[0][2])
  expect(strokes.at(-1)).toBe(mint)
  expect(vi.mocked(label).mock.calls[0][1]).toBe('100 g')
})

test('a pickup shows the gain beside an expanding mint ring', () => {
  const effects = new FlightEffects()
  const before = { ...readyOrder(60), phase: 'running' as const, tick: 1629, y: 420 }
  const packed = step(before, false, undefined, diner)
  effects.emit(false, packed, 0, before)
  effects.draw(pen, packed)
  expect(label).toHaveBeenCalledWith(pen, '+25 g', expect.any(Number), expect.any(Number), 15, mint)
  expect(strokes.at(-1)).toBe(mint)
  const initial = ring.mock.lastCall![2]
  effects.advance(300)
  effects.draw(pen, packed)
  expect(ring.mock.lastCall![2]).toBeGreaterThan(initial)
})

test('all flight labels, controls and progress segments fit the 960 × 540 HUD', () => {
  for (const route of campaign) {
    for (const [i, section] of route.sections.entries()) {
      vi.clearAllMocks()
      const shift = { ...startShift(), portions: [63, 0].slice(0, route.number - 1) }
      shift.frame.order.distance = section.x
      hud(pen, route, shift)
      const labels = vi.mocked(label).mock.calls
      expect(labels.map(call => call[1])).toEqual([
        retry.text, pause.text, `Order ${route.number} · ${route.name}`, route === diner ? 'Served 0/3' : 'Served 1/3', `${i + 1}/9`,
      ])
      expect(labels[3][3] - labels[2][3]).toBeGreaterThan(labels[2][4])
      for (const [, text, x, y, size] of labels) {
        const half = labelWidth(text, size) / 2
        expect(x - half).toBeGreaterThanOrEqual(0)
        expect(x + half).toBeLessThanOrEqual(960)
        expect(y - size).toBeGreaterThanOrEqual(0)
        expect(y + size).toBeLessThan(CEILING_Y)
      }
      for (const [, x, y, w, h] of vi.mocked(box).mock.calls) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0)
        expect(x + w).toBeLessThanOrEqual(960)
        expect(y + h).toBeLessThanOrEqual(CEILING_Y)
      }
    }
  }
})

test('grams stay inside the playfield and clear of the ring at both bounds', () => {
  for (const grams of [0.01, 1, 25, 100, 150]) {
    for (const y of [CEILING_Y + radius(grams), 130, 150, FLOOR_Y - radius(grams)]) {
      snowball(pen, { ...readyOrder(), grams, y })
      const [, x, top, w, h] = vi.mocked(box).mock.lastCall!
      expect(x + w / 2).toBe(ballX)
      expect(top).toBeGreaterThanOrEqual(CEILING_Y + 4)
      expect(top + h).toBeLessThan(FLOOR_Y)
      expect(Math.abs(top + h / 2 - y)).toBeGreaterThan(Math.max(radius(grams), 32) + h / 2 + 4)
      expect(labelWidth(vi.mocked(label).mock.lastCall![1], 15)).toBeLessThan(w)
    }
  }
})

test('the displayed portion counts up while the final score and both result buttons stay available', () => {
  const shift = startShift()
  shift.frame.order = { ...readyOrder(), phase: 'finished', grams: 41.8 }
  for (const progress of [0, 0.5, 1]) {
    vi.clearAllMocks()
    const menu = showMenu(pen, shift, 'result', undefined, undefined, progress)
    expect(vi.mocked(label).mock.calls[0][1]).toBe(`Served · ${42 * progress} g`)
    expect(menu.description).toMatch(/^Served · 42 g/)
    expect(menu.actionAt({ x: 354, y: 342 })).toBe('retry')
    expect(menu.actionAt({ x: 574, y: 342 })).toBe('settle')
    expect(shift.portions).toEqual([])
  }
})

const goal = 'Serve 2 of 3 orders to win. Grams left = score.'

test.each([
  [0, 'Coast low through mint drafts to grow'],
  [1, 'Release early under the striped heat'],
  [2, 'Low lane: grow in the draft under the table, then take the low gate'],
] as const)('campaign ready card %i fits its route tip between the customer and floor', (index, tip) => {
  ready(pen, campaign[index])
  const labels = vi.mocked(label).mock.calls
  expect(labels.map(call => call[1])).toContain('Hold to lift · Release to coast')
  expect(labels.some(call => call[1] === 'Top and bottom edges are hot')).toBe(index === 0)
  const [, text, x, y, size] = labels.find(call => call[1] === tip)!
  const half = labelWidth(text, size) / 2
  expect(x - half).toBeGreaterThan(0)
  expect(x + half).toBeLessThan(960)
  expect(y - size).toBeGreaterThan(392)
  expect(y + size).toBeLessThan(FLOOR_Y)
})

test('ready explains campaign scoring or the seeded night rules', () => {
  const text = () => vi.mocked(label).mock.calls.map(call => call[1]).join(' ')
  ready(pen, diner)
  expect(text()).toContain(goal)
  vi.clearAllMocks()
  const night = startNight(2026)
  ready(pen, night.route, night)
  expect(text()).toContain('Seed 2026 A melt or retry ends the streak · next leg starts with your last serving (min 60 g)')
  expect(text()).not.toContain(goal)
  hud(pen, night.route, night)
  expect(text()).not.toContain('Served')
})

test('practice draws and announces the return to the unchanged receipt', () => {
  const practice = practiceLast(startNight(2026))
  const description = ready(pen, practice.route, practice)
  const drawn = vi.mocked(label).mock.calls.map(call => call[1]).join(' ')
  for (const text of [drawn, description]) {
    expect(text).toContain('Seed 2026')
    expect(text).toContain('Catch or melt, you return to the receipt. Your score stays the same.')
    expect(text).not.toMatch(/ends the streak|next leg/)
  }
})

test('a melt explains gross costs and makes retry primary without dropping the kept portion', () => {
  const shift = startShift([90, 0, 0])
  shift.slotBest = 63
  shift.frame = {
    order: { ...readyOrder(0), phase: 'melted', tick: 1260 }, accumulator: 0, heldTicks: 300, hits: 13,
  }
  const menu = showMenu(pen, shift, 'result')
  expect(menu.description).toContain('Heat x13 -104 g · Thrust -12 g · Melt -14 g')
  expect(menu.description).toContain('Next banks 63 g')
  expect(menu.primary).toBe('retry')
  expect(menu.actionAt({ x: 574, y: 342 })).toBe('settle')
  expect(menu.actionAt({ x: 354, y: 342 })).toBe('retry')
})

test.each([false, true])('draws the exact theme and keeps every title action in reach (night %s)', unlocked => {
  const best = unlocked ? { served: 0, total: 0 } : undefined
  const menu = showTitle(pen, 0.5, best, false, true, 'off')
  const theme = "Theme: snowball, as in 'a snowball's chance in hell'. Your snowball is your cargo and your fuel."
  expect(vi.mocked(copyLine).mock.calls.map(call => call[1]).join(' ')).toBe(theme)
  expect(menu.description.split('\n')[1]).toBe(theme)
  expect(menu.description).toContain(goal)
  expect(vi.mocked(label).mock.calls.map(call => call[1])).toContain(goal)
  expect(menu.offers('night')).toBe(unlocked)
  expect(menu.primary).toBe('again')
  expect(menu.actions.map(b => b.action)).toEqual([
    'again', ...(unlocked ? ['night'] : []), 'mute', 'ghost', 'fullscreen',
  ])
  for (const { x, y, width, height, action } of menu.actions) {
    const left = x - width / 2
    const top = y - height / 2
    expect(Math.min(left, top)).toBeGreaterThanOrEqual(0)
    expect(left + width).toBeLessThanOrEqual(960)
    expect(top + height).toBeLessThanOrEqual(540)
    expect(box).toHaveBeenCalledWith(pen, left, top, width, height, expect.any(String), expect.any(Number))
    expect(menu.actionAt({ x: left + 1, y: top + 1 })).toBe(action)
    expect(menu.actionAt({ x: left + width - 1, y: top + height - 1 })).toBe(action)
  }
})

test('a fresh embedded title shows a ghost status and omits unavailable controls', () => {
  const menu = showTitle(pen, 0, undefined, false, undefined, 'unavailable')
  expect(menu.description).toContain('No ghost yet')
  expect(menu.description).not.toMatch(/Window only|Fullscreen|Ghost (on|off)/)
  expect(menu.actionAt({ x: 597, y: 30 })).toBeUndefined()
  expect(menu.actionAt({ x: 714, y: 30 })).toBeUndefined()
})

test('the locked Night Shift shows its rule without a shortcut or tap target', () => {
  const menu = showTitle(pen, 0, undefined, false, undefined, 'off')
  const rule = 'Finish the 3 orders to unlock'
  expect(vi.mocked(label).mock.calls.map(call => call[1])).toEqual(expect.arrayContaining(['Night Shift', rule]))
  expect(menu.description).toContain(`Night Shift locked\n${rule}`)
  expect(menu.description).not.toContain('[N]')
  expect(menu.actionAt({ x: 480, y: 368 })).toBeUndefined()
})

test.each([
  [0, 0, '0 customers · 0 g'],
  [1, 49, '1 customer · 49 g'],
  [100, 3905, '100 customers · 3905 g'],
] as const)('the unlocked title draws and announces the best streak of %i', (served, total, score) => {
  const menu = showTitle(pen, 0, { served, total }, false, undefined, 'off')
  const detail = `Best streak: ${score}`
  expect(menu.description).toContain(`Night Shift [N]\n${detail}`)
  expect(menu.description).not.toContain('unlock')
  const night = menu.actions.find(b => b.action === 'night')!
  const size = vi.mocked(label).mock.calls.find(call => call[1] === detail)![4]
  expect(labelWidth(detail, size)).toBeLessThan(night.width)
  expect(menu.actionAt(night)).toBe('night')
})

test.each([[63, 0, 56], [0, 0, 0]])('campaign receipt for %i + %i + %i offers Night Shift first', (...portions) => {
  const menu = showMenu(pen, { ...startShift(portions), portions }, 'result')
  expect(menu.primary).toBe('night')
  expect(menu.description).toContain('Night Shift [Space]\nPlay Again [R]\nTitle [T]')
  expect(menu.actionAt({ x: 480, y: 405 })).toBe('night')
  expect(menu.actionAt({ x: 390, y: 469 })).toBe('again')
})

test.each([
  ['gapPause', 'Paused: the game lost a moment'],
  ['pause', 'Paused'],
] as const)('%s draws and announces the correct pause heading', (screen, heading) => {
  const menu = showMenu(pen, startShift(), screen)
  expect(menu.description.split('\n')[0]).toBe(heading)
  expect(menu.primary).toBe('resume')
  const [, text, , , size, , bold] = vi.mocked(label).mock.calls[0]
  expect(text).toBe(heading)
  expect(labelWidth(text, size, bold)).toBeLessThan(496)
})
