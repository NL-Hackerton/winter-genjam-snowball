import { expect, test } from 'vitest'
import { compileCourse, sectionKit } from './course'
import { readyOrder, step, type OrderState } from './order'

const draft = compileCourse([sectionKit.D])
const patches = compileCourse([sectionKit.S, sectionKit.S])

function running(tick: number, y: number, grams = 100): OrderState {
  return { ...readyOrder(), phase: 'running', tick, distance: tick * 200 / 60, y, grams }
}

test('draft lift and packing use the center at tick start, even while the rim overlaps', () => {
  const entry = step(running(89, 280), false, undefined, draft)
  expect(entry).toMatchObject({ distance: 300, vy: 12 })
  expect(entry.grams).toBeCloseTo(100 - 0.65 / 60, 12)
  const inside = step(entry, false, undefined, draft)
  expect(inside.vy).toBe(12 + (720 - 960) / 60)
  expect(inside.grams).toBeCloseTo(entry.grams + (8 - 0.65) / 60, 12)

  const exit = step(running(209, 280), false, undefined, draft)
  expect(exit).toMatchObject({ distance: 700, vy: -4 })
  const outside = step(exit, false, undefined, draft)
  expect(outside.vy).toBe(8)
  expect(outside.grams).toBeCloseTo(exit.grams - 0.65 / 60, 12)
})

test('rising out of the top stops the draft on the next tick', () => {
  const exit = step(running(100, 245.01), false, undefined, draft)
  expect(exit.y).toBeLessThan(245)
  expect(exit.vy).toBe(-4)
  const outside = step(exit, false, undefined, draft)
  expect(outside.vy).toBe(8)
  expect(outside.grams).toBeCloseTo(exit.grams - 0.65 / 60, 12)
})

test('one second in a draft packs 8 g before passive and powered melt', () => {
  for (const heldTicks of [0, 1]) {
    let state = running(90, 420)
    for (let i = 0; i < 60; i++) state = step(state, i < heldTicks, undefined, draft)
    expect(state.grams).toBeCloseTo(100 + 8 - 0.65 - heldTicks * 2.4 / 60, 10)
    if (!heldTicks) expect(state.vy).toBe(720 - 960)
  }
})

test('drift contact uses the moved circle and awards 25 g once per patch per attempt', () => {
  // At x=450 the post-melt 21 px circle just touches the top of the patch.
  const start = { ...running(134, 374, 25 + 0.65 / 60), vy: -12 }
  const first = step(start, false, undefined, patches)
  expect(first).toMatchObject({ distance: 450, grams: 50 })
  expect(step({ ...start, y: 373.99 }, false, undefined, patches).grams).toBe(25)
  const repeat = step(first, false, undefined, patches)
  expect(repeat.grams).toBeCloseTo(50 - 0.65 / 60, 12)
  const second = step({ ...repeat, tick: 434, distance: 434 * 200 / 60 }, false, undefined, patches)
  expect(second.grams).toBeCloseTo(repeat.grams - 0.65 / 60 + 25, 12)
  expect(step(start, false, undefined, patches)).toEqual(first)
})

test('both sources cap at 150 g and a capped pickup is still consumed', () => {
  expect(step(running(90, 420, 149.99), false, undefined, draft).grams).toBe(150)
  const full = step(running(134, 420, 145), false, undefined, patches)
  expect(full.grams).toBe(150)
  expect(step(full, false, undefined, patches).grams).toBeCloseTo(150 - 0.65 / 60, 12)
})

test('the larger circle after a low-lane pickup hits the divider on the same tick', () => {
  // The divider is 33.5 px away, between the radii at 100 g and 125 g.
  const start = { ...running(89, 388.5, 100 + 0.65 / 60), vy: -12 }
  const plain = step(start, false, undefined, compileCourse([sectionKit.X]))
  const packed = step(start, false, undefined, compileCourse([sectionKit['X+']]))
  expect(plain).toMatchObject({ hit: false, grams: 100 })
  expect(packed).toMatchObject({ hit: true, grams: 117, vy: 180 })
})

test('melt takes priority over a drift, and zero snow cannot restart in a draft', () => {
  const lost = step(running(134, 420, 0.65 / 60), false, undefined, patches)
  expect(lost).toMatchObject({ phase: 'melted', grams: 0, distance: 450 })
  expect(step(lost, true, undefined, patches)).toBe(lost)
  expect(step(running(90, 420, 0), false, undefined, draft)).toMatchObject({
    phase: 'melted', grams: 0,
  })
})
