import { expect, test } from 'vitest'
import { portion, receipt, resolveResult, startShift, type Shift } from './campaign'
import { PASSIVE_MELT, SCROLL_SPEED, TICK_HZ } from './constants'
import { step } from './order'
import { campaign } from './routes'

function finish(shift: Shift, gramsBeforeLastTick: number): Shift {
  const route = campaign[shift.portions.length]
  const order = step({
    ...shift.frame.order, phase: 'running', tick: 2699, distance: route.length - SCROLL_SPEED / TICK_HZ,
    grams: gramsBeforeLastTick,
  }, false, undefined, route)
  expect(order).toMatchObject({ tick: 2700, distance: 9000 })
  return { ...shift, frame: { order, accumulator: 0 } }
}

test.each([
  { grams: 0, phase: 'melted', served: 0 },
  { grams: 0.001, phase: 'finished', served: 1 },
  { grams: 42.49, phase: 'finished', served: 42 },
  { grams: 42.5, phase: 'finished', served: 43 },
])('with $grams g left on the finish tick the portion is $served g', ({ grams, phase, served }) => {
  const result = finish(startShift(), grams + PASSIVE_MELT / TICK_HZ)
  expect(result.frame.order.phase).toBe(phase)
  expect(result.frame.order.grams).toBeCloseTo(grams, 12)
  expect(portion(result.frame.order)).toBe(served)
  expect(resolveResult(result, 'settle').portions).toEqual([served])
})

test.each([
  ['000', false], ['001', false], ['010', false], ['100', false],
  ['011', true], ['101', true], ['110', true], ['111', true],
] as const)('pattern %s plays all three orders and win is %s', (pattern, won) => {
  let shift = startShift()
  for (const success of pattern) {
    expect(receipt(shift)).toBeUndefined()
    expect(shift.frame.order).toMatchObject({ phase: 'ready', tick: 0, grams: 100 })
    expect(resolveResult(shift, 'settle')).toBe(shift)
    const result = finish(shift, success === '1' ? 150 : PASSIVE_MELT / TICK_HZ)
    shift = resolveResult(result, 'settle')
    expect(resolveResult(shift, 'settle')).toBe(shift)
  }
  const portions = [...pattern].map(bit => Number(bit) * 150)
  const served = portions.filter(Boolean).length
  expect(receipt(shift)).toMatchObject({ portions, served, total: served * 150, won })
  if (pattern === '111') expect(receipt(shift)?.total).toBe(450)
})

test('retry discards the pending portion and the receipt sums only the three displayed portions', () => {
  let shift = resolveResult(finish(startShift(), 42.4), 'settle')
  const foundry = finish(shift, 80)
  expect(foundry.portions).toEqual([42])
  shift = resolveResult(foundry, 'retry')
  expect(shift.portions).toEqual([42])
  expect(shift.frame.order).toMatchObject({ phase: 'ready', grams: 100, tick: 0 })
  shift = resolveResult(finish(shift, PASSIVE_MELT / TICK_HZ), 'settle')
  shift = resolveResult(finish(shift, 56.4), 'settle')
  expect(receipt(shift)).toEqual({
    portions: [42, 0, 56], bests: [42, 80, 56], served: 2, total: 98, won: true,
  })
  expect(resolveResult(shift, 'retry')).toBe(shift)
  expect(startShift(shift.bests).portions).toEqual([])
})

test('a flight retry clears the whole attempt while preserving the route, portions and bests', () => {
  const ready = resolveResult(finish(startShift(), 42), 'settle')
  const flying: Shift = {
    ...ready,
    frame: {
      accumulator: 960,
      order: {
        phase: 'running', tick: 1640, distance: 5466, y: 405, vy: -180, grams: 74,
        claimedDrifts: ['drift-6-1'], recovery: { grams: 25 }, hit: true, nextHitTick: 1684,
      },
    },
  }
  expect(resolveResult(flying, 'settle')).toBe(flying)
  expect(resolveResult(flying, 'retry')).toStrictEqual(ready)
})
