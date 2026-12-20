import { expect, test } from 'vitest'
import * as tuning from './constants'
import { advanceFrame, radius, readyOrder, snowLoss, step } from './order'
import { flat } from './routes'

const running = { ...readyOrder(), phase: 'running' } as const

test('the tuning course has nine distinct flat sections totaling 9,000 px', () => {
  expect(flat.number).toBe(1)
  expect(flat.sections).toHaveLength(9)
  expect(new Set(flat.sections.map(s => s.id)).size).toBe(9)
  for (const section of flat.sections) {
    expect(section).toMatchObject({ kind: 'flat', length: 1000 })
  }
  expect(flat.length).toBe(9000)
})

test('waiting costs nothing and the first press powers tick zero', () => {
  let state = readyOrder()
  for (let i = 0; i < 600; i++) state = step(state, false)
  expect(state).toEqual(readyOrder())
  expect(state).toMatchObject({ phase: 'ready', tick: 0, distance: 0, y: 280, vy: 0, grams: 100 })

  const launch = step(state, true)
  const vy = (720 - 2200) / 60
  expect(launch).toMatchObject({ phase: 'running', tick: 1, distance: 200 / 60 })
  expect(launch.vy).toBeCloseTo(vy, 12)
  expect(launch.y).toBeCloseTo(280 + vy / 60, 12)
  expect(launch.grams).toBeCloseTo(100 - (0.65 + 2.4) / 60, 12)
})

test('coasting integrates gravity with the new velocity and only costs passive melt', () => {
  const coast = step({ ...running, vy: -30 }, false)
  const vy = -30 + 720 / 60
  expect(coast.vy).toBe(vy)
  expect(coast.y).toBeCloseTo(280 + vy / 60, 12)
  expect(coast.grams).toBeCloseTo(100 - 0.65 / 60, 12)
})

test('more snow increases radius and reduces lift using the mass before melt', () => {
  expect(radius(25)).toBe(21)
  expect(radius(100)).toBe(32)
  const light = step({ ...running, grams: 25 }, true)
  const heavy = step({ ...running, grams: 150 }, true)
  expect(light.vy).toBeCloseTo((720 - 2200 / (0.55 + 0.45 * 0.25)) / 60, 12)
  expect(heavy.vy).toBeCloseTo((720 - 2200 / (0.55 + 0.45 * 1.5)) / 60, 12)
  expect(light.vy).toBeLessThan(heavy.vy)
})

test.each([
  { held: true, speed: -260, cost: 3.05 },
  { held: false, speed: 260, cost: 0.65 },
])('speed is capped at $speed before movement and melt still applies', ({ held, speed, cost }) => {
  const state = step({ ...running, vy: speed }, held)
  expect(state.vy).toBe(speed)
  expect(state.y).toBeCloseTo(280 + speed / 60, 12)
  expect(state.grams).toBeCloseTo(100 - cost / 60, 12)
})

test.each([
  { y: 60 + 21, kick: 180 },
  { y: 500 - 21, kick: -180 },
])('tangency at y=$y after melt damages once and kicks inward', ({ y, kick }) => {
  // Gravity cancels the initial velocity and melt leaves exactly 25 g.
  const start = { ...running, y, vy: -12, grams: 25 + 0.65 / 60 }
  const hit = step(start, false)
  expect(hit).toMatchObject({ hit: true, nextHitTick: 45, grams: 17, vy: kick, distance: 200 / 60 })
  const clear = step({ ...start, y: y + Math.sign(kick) * 0.001 }, false)
  expect(clear).toMatchObject({ hit: false, grams: 25 })
})

test('the floor keeps the ball inside during grace and burns again at tick 45', () => {
  let state = step({ ...running, y: 468 }, false)
  expect(state.hit).toBe(true)
  for (let tick = 1; tick < 45; tick++) {
    state = step(state, false)
    expect(state.hit).toBe(false)
    expect(state.y).toBeLessThanOrEqual(500 - radius(state.grams))
  }
  expect(state.grams).toBeCloseTo(100 - 8 - 45 * 0.65 / 60, 10)
  expect(step(state, false)).toMatchObject({ hit: true, nextHitTick: 90, vy: -180 })
})

test('the ceiling also clamps during grace without a second kick or damage', () => {
  const state = step({ ...running, y: 92, vy: -260, nextHitTick: 45 }, true)
  expect(state.y).toBeCloseTo(60 + radius(state.grams), 12)
  expect(state).toMatchObject({ hit: false, vy: 0, nextHitTick: 45 })
  expect(state.grams).toBeCloseTo(100 - 3.05 / 60, 12)
})

test('melt at zero stops before a hot contact and freezes the order', () => {
  const lost = step({ ...running, grams: 0.65 / 60, y: 490 }, false)
  expect(lost).toMatchObject({ phase: 'melted', tick: 1, grams: 0, hit: false })
  expect(step(lost, true)).toBe(lost)
})

test('a lethal hit ends the order even on the last tick', () => {
  const lost = step({ ...running, tick: 2699, grams: 8, y: 490 }, false)
  expect(lost).toMatchObject({ phase: 'melted', tick: 2700, grams: 0, hit: true })
  expect(step(lost, false)).toBe(lost)
})

test('scrolling ends at the far edge of the ninth flat', () => {
  let state = readyOrder()
  for (let i = 0; i < 2700; i++) state = step(state, state.y >= 280 && state.vy >= 0)
  expect(state).toMatchObject({ phase: 'finished', tick: 2700, distance: 9000 })
  expect(step(state, true)).toBe(state)
})

test('30, 60 and 120 FPS reproduce the same flight with input sampled per tick', () => {
  const inputs = Array.from({ length: 360 }, (_, tick) => tick % 97 < 55)
  let expected = readyOrder()
  let hits = 0
  for (const held of inputs) {
    expected = step(expected, held)
    if (expected.hit) hits++
  }
  expect(expected.tick).toBe(inputs.length)
  expect(hits).toBeGreaterThan(0)
  const heldTicks = inputs.filter(Boolean).length
  expect(expected.grams).toBeCloseTo(100 - (0.65 * inputs.length + 2.4 * heldTicks) / 60 - 8 * hits, 10)
  for (const fps of [30, 60, 120]) {
    let frame = { order: readyOrder(), accumulator: 0 }
    for (let i = 0; i < fps * 6; i++) {
      frame = advanceFrame(frame, 1000 / fps, tick => inputs[tick])
    }
    expect(frame.order).toEqual(expected)
    expect(snowLoss(frame)).toEqual({ hits, heat: hits * 8, thrust: 9, melt: 4 })
  }
  console.log({
    course: '9 × flat', tuning: { ...tuning }, seed: flat.seed, activeTicks: expected.tick,
    heldTicks, hits, gramsGained: 0, gramsLost: tuning.START_G - expected.grams,
    finalGrams: expected.grams,
  })
})
