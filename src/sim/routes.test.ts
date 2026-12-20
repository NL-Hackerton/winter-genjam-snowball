import { expect, test } from 'vitest'
import recovery from '../../docs/traces/diner-recovery.json'
import low from '../../docs/traces/banquet-low.json'
import high from '../../docs/traces/banquet-high.json'
import { flyBot } from './bots'
import { FLOOR_Y } from './constants'
import { compileCourse, draft, heatDirection, pipe, sectionKit, split } from './course'
import { radius, readyOrder, step } from './order'
import { banquet, campaign, diner, foundry, type Route } from './routes'
import { replayTrace } from './trace'

test('campaign orders compile all nine sections and their variants in sequence', () => {
  const { F, L, highFlames, H, D, S, banquetDrifts } = sectionKit
  const sequences = [
    [L, D, D, L, F, S, F, L, F],
    [draft(470), highFlames, H, D, pipe(320, 170), S, H, pipe(240, 110), F],
    [highFlames, H, split(320, true), pipe(330), D, banquetDrifts, split(320), pipe(215, 110, 355), F],
  ]
  expect(campaign.map(r => r.name)).toEqual(['The Diner', 'The Foundry', 'The Banquet'])
  campaign.forEach((route, i) => {
    expect(route.number).toBe(i + 1)
    expect(route.length).toBe(9000)
    expect(route).toMatchObject(compileCourse(sequences[i]))
  })
})

function measure(bot: 'beginner' | 'practiced', route: Route) {
  const { course, seed, tuning, measurements, finalState } = flyBot(bot, route)
  const meltTick = finalState.phase === 'melted' ? finalState.tick : null
  console.log({ bot, course, seed, tuning, ...measurements, meltTick })
  expect(seed).toBe(2026)
  return finalState
}

function catchGrams(bot: 'beginner' | 'practiced', route: Route) {
  const finalState = measure(bot, route)
  expect(finalState).toMatchObject({ phase: 'finished', tick: 2700, distance: 9000 })
  return finalState.grams
}

test('the unchanged flat controllers meet both unrounded Diner budgets', () => {
  const beginner = catchGrams('beginner', diner)
  const practiced = catchGrams('practiced', diner)
  expect(beginner).toBeGreaterThanOrEqual(30)
  expect(practiced - beginner).toBeGreaterThanOrEqual(5)
})

test('the unchanged Foundry controllers serve at least 15 g and reward practice', () => {
  const practiced = catchGrams('practiced', foundry)
  const beginner = catchGrams('beginner', foundry)
  expect(beginner).toBeGreaterThanOrEqual(15)
  expect(practiced - beginner).toBeGreaterThanOrEqual(5)
})

test('the unchanged Banquet controllers serve at least 10 g and reward practice', () => {
  const beginner = catchGrams('beginner', banquet)
  const practiced = catchGrams('practiced', banquet)
  expect(beginner).toBeGreaterThanOrEqual(10)
  expect(practiced - beginner).toBeGreaterThanOrEqual(5)
})

test.each([
  { route: diner, saved: recovery, path: 'Diner recovery' },
  { route: banquet, saved: low, path: 'Banquet low' },
  { route: banquet, saved: high, path: 'Banquet high' },
])('$path reproduces the saved inputs from six-tick targets and replays to the catch', ({ route, saved }) => {
  const { heightTargets, ...trace } = saved
  expect(flyBot('practiced', route, heightTargets)).toEqual(trace)
  expect(replayTrace(trace)).toEqual(trace)
  expect(trace.finalState).toMatchObject({ phase: 'finished', tick: 2700, distance: 9000 })
  console.log({ course: trace.course, seed: trace.seed, tuning: trace.tuning, heightTargets, ...trace.measurements })
})

// Index by elapsed active ticks, including the ready state at zero.
function path(route: Route, inputs: boolean[]) {
  const states = [readyOrder()]
  for (const held of inputs) states.push(step(states[states.length - 1], held, undefined, route))
  return states
}

test('the first crossing above 100 g is inside Diner draft two by 20 seconds', () => {
  const states = path(diner, recovery.inputs)
  const { crossingTick, peakGrams, draftTicks, gramsGained } = recovery.measurements
  expect(states.findIndex(s => s.grams > 100)).toBe(crossingTick)
  expect(crossingTick).toBeGreaterThan(690)
  expect(crossingTick).toBeLessThanOrEqual(810)
  expect(crossingTick).toBeLessThanOrEqual(1200)
  expect(states[crossingTick - 1].grams).toBeLessThanOrEqual(100)
  expect(states[crossingTick].recovery?.draftId).toBe('draft-3-1')
  expect(peakGrams).toBe(Math.max(...states.map(s => s.grams)))
  expect(Object.values(draftTicks)).toEqual([77, 89])
  expect(gramsGained).toBeCloseTo((77 + 89) * 8 / 60, 10)
})

test.each([
  { lane: 'low', saved: low },
  { lane: 'high', saved: high },
])('Banquet packs at least 110 g under the first divider and takes the $lane finish', ({ lane, saved }) => {
  const states = path(banquet, saved.inputs)
  const between = (left: number, right: number) => states.filter(s => s.distance >= left && s.distance <= right)
  const packed = between(2200, 2800).filter(s => s.y - radius(s.grams) > 355)
  expect(Math.max(...packed.map(s => s.grams))).toBeGreaterThanOrEqual(110)
  const split = between(6200, 6800)
  const gate = between(7420, 7580)
  expect(split.length).toBeGreaterThan(0)
  expect(gate.length).toBeGreaterThan(0)
  if (lane === 'low') {
    expect(split.every(s => s.y > 355)).toBe(true)
    expect(gate.every(s => s.y - radius(s.grams) > 355 && s.y + radius(s.grams) < FLOOR_Y)).toBe(true)
  } else {
    expect(split.every(s => s.y < 245)).toBe(true)
    expect(gate.every(s => s.y - radius(s.grams) > 160 && s.y + radius(s.grams) < 270)).toBe(true)
  }
})

test('both final openings are 110 px and the Banquet bypass fits the larger ball', () => {
  for (const route of [foundry, banquet]) {
    const [upper, lower] = route.regions.filter(r => r.left === 7420)
    expect(lower.top - upper.bottom).toBe(110)
  }
  // Freeze mass and height so different lift and melt cannot change the path.
  function sweep(y: number, grams: number) {
    const r = radius(grams)
    const contacts = []
    for (let x = 7370; x <= 7630; x++) {
      if (heatDirection(banquet, x, y, r) || y + r >= FLOOR_Y) contacts.push(x)
    }
    return contacts
  }
  expect(sweep(194, 100)).toEqual([])
  expect(sweep(194, 140)).toContain(7500)
  expect(sweep(420, 140)).toEqual([])
})
