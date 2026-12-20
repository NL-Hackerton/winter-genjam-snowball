import { expect, test } from 'vitest'
import recovery from '../../docs/traces/diner-recovery.json'
import { ghostY, matchingGhost, recordGhost, type Ghost } from './ghost'
import { nightRoute } from './night'
import { advanceFrame, readyOrder, step } from './order'
import { banquet, diner, flat, foundry } from './routes'

function fly(previous?: Ghost, changeAt = Infinity) {
  const order = readyOrder()
  const replay = recordGhost(diner, order, previous)
  const { order: result } = advanceFrame({ order, accumulator: 0 }, 45000,
    tick => tick >= changeAt || recovery.inputs[tick], {
      onTick: (_, state) => replay.onTick(state),
    }, diner)
  return { result, best: replay.best }
}

const best = fly().best!

test('samples launch and every sixth active tick through the catch, even in one long frame', () => {
  const expected = [280]
  let order = readyOrder()
  for (const held of recovery.inputs) {
    order = step(order, held, undefined, diner)
    if (order.tick % 6 === 0) expected.push(order.y)
  }
  expect(best.samples).toHaveLength(451)
  expect(best.samples).toEqual(expected)
  expect(best.served).toBe(62)
})

test('interpolates by world distance between samples 20 px apart and stops at the endpoints', () => {
  expect(ghostY(best.samples, -1)).toBeUndefined()
  expect(ghostY(best.samples, 0)).toBe(280)
  expect(ghostY(best.samples, 20)).toBe(best.samples[1])
  expect(ghostY(best.samples, 30)).toBeCloseTo((best.samples[1] + best.samples[2]) / 2, 12)
  expect(ghostY(best.samples, 9000)).toBe(recovery.finalState.y)
  expect(ghostY(best.samples, 9001)).toBeUndefined()
})

test('only a higher rounded catch replaces the trace, including on retry', () => {
  const lower = fly(undefined, 2565)
  expect(lower.best?.served).toBe(42)
  expect(fly(lower.best).best).toEqual(best)
  expect(fly(best, 2565).best).toBe(best)
  const tie = fly(best, 2699)
  expect(tie.result.grams).not.toBe(recovery.finalState.grams)
  expect(Math.round(tie.result.grams)).toBe(best.served)
  expect(tie.best).toBe(best)
  const melt = fly(best, 0)
  expect(melt.result.phase).toBe('melted')
  expect(melt.best).toBe(best)
  expect(fly(undefined, 0).best).toBeUndefined()
})

test('requires a matching course, order, seed, rules version and starting serving', () => {
  expect(matchingGhost(JSON.parse(JSON.stringify(best)), diner, 100)).toEqual(best)
  expect(matchingGhost(best, flat, 100)).toBeUndefined()
  expect(matchingGhost(best, { ...diner, number: 2 }, 100)).toBeUndefined()
  expect(matchingGhost(best, { ...diner, seed: 2027 }, 100)).toBeUndefined()
  expect(matchingGhost({ ...best, version: best.version + 1 }, diner, 100)).toBeUndefined()
  expect(matchingGhost(best, diner, 125)).toBeUndefined()
})

test.each([foundry, banquet])('rejects old $name geometry and keeps Diner records', route => {
  const old = { ...best, version: 1 }
  expect(matchingGhost(old, diner, 100)).toBe(old)
  const previous = { ...old, course: route.name, order: route.number }
  expect(matchingGhost(previous, route, 100)).toBeUndefined()
  const current = { ...previous, version: 2 }
  expect(matchingGhost(current, route, 100)).toBe(current)
})

test('rejects malformed, incomplete and unsuccessful saved traces', () => {
  for (const saved of [null, {}, { ...best, served: 0 }, { ...best, served: 151 },
    { ...best, samples: best.samples.slice(1) }, { ...best, samples: [280, null, ...best.samples.slice(2)] }]) {
    expect(matchingGhost(saved, diner, 100)).toBeUndefined()
  }
})

test('a night practice replay matches only that leg and original carry', () => {
  const route = nightRoute(2026, 2)
  let order = readyOrder(125)
  const run = recordGhost(route, order)
  let held = false
  for (let tick = 0; tick < 2700; tick++) {
    if (tick % 6 === 0) held = order.y + 0.15 * order.vy >= 280
    order = step(order, held, undefined, route)
    run.onTick(order)
  }
  expect(run.best?.startingGrams).toBe(125)
  expect(recordGhost(route, readyOrder(125), run.best).best).toBe(run.best)
  expect(recordGhost(route, readyOrder(124), run.best).best).toBeUndefined()
  expect(recordGhost(nightRoute(2026, 3), readyOrder(125), run.best).best).toBeUndefined()
})
