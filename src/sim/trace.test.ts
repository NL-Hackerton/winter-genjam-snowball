import { expect, test } from 'vitest'
import { DEFAULT_TUNING, TICK_HZ } from './constants'
import { advanceFrame, readyOrder, step } from './order'
import { recordFlight, replayTrace } from './trace'

const custom = { GRAVITY: 600, THRUST: 1800, PASSIVE_MELT: 0.4, THRUST_MELT: 1.8 }

test('custom flight settings apply to powered and coast ticks without changing defaults', () => {
  const launch = step(readyOrder(), true, custom)
  expect(launch.vy).toBe(-20)
  expect(launch.grams).toBeCloseTo(100 - 2.2 / 60, 12)
  const coast = step(launch, false, custom)
  expect(coast.vy).toBe(-10)
  expect(coast.grams).toBeCloseTo(100 - 2.6 / 60, 12)
  expect(recordFlight().tuning).toEqual(DEFAULT_TUNING)
  expect(step(readyOrder(), true).vy).toBeCloseTo((720 - 2200) / 60, 12)
})

test('a JSON export of all nine flats replays twice with identical events and finish state', () => {
  const run = recordFlight(custom)
  let frame = { order: readyOrder(), accumulator: 0 }
  // Hold into the ceiling once, then use the flat finish test's pulse pattern.
  for (let i = 0; i < 2700; i++) {
    const { y, vy } = frame.order
    frame = advanceFrame(frame, 1000 / TICK_HZ, tick => tick < 60 || (y >= 280 && vy >= 0), run)
  }
  const trace = JSON.parse(JSON.stringify(run.snapshot()))
  expect(trace).toMatchObject({
    course: '9 × flat', seed: 2026, tuning: custom,
    finalState: { phase: 'finished', tick: 2700, distance: 9000 },
  })
  expect(trace.finalState).toEqual(frame.order)
  expect(trace.inputs).toHaveLength(2700)
  expect(trace.events[0].type).toBe('hit')
  expect(trace.events.at(-1)).toEqual({ tick: 2699, type: 'finished' })
  expect(trace.measurements).toEqual({
    activeTicks: 2700, heldTicks: trace.inputs.filter(Boolean).length,
    hits: trace.events.length - 1, gramsGained: 0, gramsLost: 100 - frame.order.grams,
    finalGrams: frame.order.grams,
  })
  expect(replayTrace(trace)).toEqual(trace)
  expect(replayTrace(trace)).toEqual(trace)
  console.log({ course: trace.course, tuning: trace.tuning, seed: trace.seed, ...trace.measurements })
})

test('only active ticks are recorded, including a melt partway through a frame', () => {
  const run = recordFlight({ ...custom, PASSIVE_MELT: 2100 })
  let frame = { order: readyOrder(), accumulator: 0 }
  frame = advanceFrame(frame, 100, () => false, run)
  expect(run.snapshot().inputs).toEqual([])
  frame = advanceFrame(frame, 100, tick => tick === 0, run)
  advanceFrame(frame, 100, () => true, run)
  const trace = run.snapshot()
  expect(trace.inputs).toEqual([true, false, false])
  expect(trace.events).toEqual([{ tick: 2, type: 'melted' }])
  expect(trace.measurements).toMatchObject({ heldTicks: 1, gramsLost: 100, finalGrams: 0 })
  expect(replayTrace(trace)).toEqual(trace)
})
