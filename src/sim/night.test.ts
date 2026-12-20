import { expect, test } from 'vitest'
import { DEFAULT_TUNING } from './constants'
import { sectionKit } from './course'
import {
  bestNight, finishNightLeg, nextNightLeg, nightRoute, practiceLast, startNight, type NightShift,
} from './night'
import { radius, readyOrder, step } from './order'

test('seeds 0–99 repeat the seven exact variants between two flat ends', () => {
  const { F, L, highFlames, H, D, S, P } = sectionKit
  const variants = [L, highFlames, H, D, S, P, sectionKit['X+']]
  const layouts = new Set<string>()
  for (let seed = 0; seed < 100; seed++) {
    const route = nightRoute(seed, 1)
    expect(route).toEqual(nightRoute(seed, 1))
    expect(route.length).toBe(9000)
    const sections = route.sections.map(({ kind, x, length }) => ({
      kind, length,
      regions: route.regions.filter(r => r.left >= x && r.left < x + length)
        .map(({ kind, left, right, top, bottom }) => ({ kind, left: left - x, right: right - x, top, bottom })),
    }))
    expect(sections[0]).toEqual(F)
    expect(sections.at(-1)).toEqual(F)
    expect(sections.slice(1, -1)).toHaveLength(variants.length)
    expect(sections.slice(1, -1)).toEqual(expect.arrayContaining(variants))
    layouts.add(JSON.stringify(sections))
  }
  expect(layouts.size).toBeGreaterThan(1)
  expect(nightRoute(2026, 2).regions).not.toEqual(nightRoute(2026, 1).regions)
  console.log('Distinct first legs:', layouts.size)
})

function finish(shift: NightShift, grams: number) {
  const order = { ...shift.frame.order, grams, tick: 2700, distance: shift.route.length }
  return finishNightLeg({
    ...shift, frame: { order: { ...order, phase: grams ? 'finished' : 'melted' }, accumulator: 0 },
  })
}

test.each([
  [0.1, 1, 60], [42.4, 42, 60], [60.5, 61, 61], [124.6, 125, 125], [150, 150, 150],
])('banks %s g once as %s g and flies at %s g', (grams, served, start) => {
  const first = startNight(0)
  expect(first.frame.order).toEqual(readyOrder(100))
  const caught = finish(first, grams)
  expect(finishNightLeg(caught)).toBe(caught)
  expect(caught.score).toEqual({ served: 1, total: served })
  const next = nextNightLeg(caught)
  expect(nextNightLeg(next)).toBe(next)
  expect(next.score).toEqual(caught.score)
  expect(next.route).toEqual(nightRoute(0, 2))
  const order = next.frame.order
  expect(order).toEqual(readyOrder(start))
  expect(radius(order.grams)).toBeCloseTo(10 + 22 * Math.sqrt(start / 100), 12)
  const mass = 0.55 + 0.45 * start / 100
  expect(step(order, true, undefined, next.route).vy).toBeCloseTo((720 - 2200 / mass) / 60, 12)
})

test('100 full flights bank the actual catches and leave customer 101 ready', () => {
  let night = startNight(2026)
  let total = 0
  let start = 100
  const stats = { activeTicks: 0, heldTicks: 0, hits: 0, gramsGained: 0, gramsLost: 0, finalGrams: 0 }
  for (let customer = 1; customer <= 100; customer++) {
    const { route } = night
    expect(route.number).toBe(customer)
    expect(night.frame.order.grams).toBe(start)
    let order = night.frame.order
    let held = false
    // Use the practiced controller with a high split and a dip for the drift.
    for (const section of route.sections) {
      const target = section.kind === 'split' ? 180 : section.kind === 'drift' ? 410
        : section.kind === 'draft' ? 380 : 280
      for (let tick = 0; tick < 300; tick++) {
        if (order.tick % 6 === 0) held = order.y + 0.15 * order.vy >= target
        const before = order.grams
        order = step(order, held, undefined, route)
        stats.activeTicks++
        if (held) stats.heldTicks++
        if (order.hit) stats.hits++
        const gain = order.recovery?.grams ?? 0
        stats.gramsGained += gain
        stats.gramsLost += before + gain - order.grams
      }
    }
    expect(order.phase, `customer ${customer} at tick ${order.tick}`).toBe('finished')
    expect(order.tick).toBe(2700)
    stats.finalGrams = order.grams
    const served = Math.max(1, Math.round(order.grams))
    total += served
    start = Math.max(60, Math.min(150, served))
    night = nextNightLeg(finishNightLeg({ ...night, frame: { order, accumulator: 0 } }))
    expect(night.score).toEqual({ served: customer, total })
  }
  expect(night.status).toBe('ranked')
  expect(night.route.number).toBe(101)
  console.log({ course: night.route.name, seed: night.route.seed, tuning: DEFAULT_TUNING, ...stats, ...night.score })
})

test('first melt closes ranking and a new shift clears the streak', () => {
  const second = nextNightLeg(finish(startNight(2026), 125))
  const melted = finish(second, 0)
  expect(melted.status).toBe('receipt')
  expect(melted.score).toEqual({ served: 1, total: 125 })
  expect(nextNightLeg(melted)).toBe(melted)
  expect(finishNightLeg(melted)).toBe(melted)
  const fresh = startNight(7)
  expect(fresh.score).toEqual({ served: 0, total: 0 })
  expect(fresh.route).toEqual(nightRoute(7, 1))
  expect(fresh.frame.order).toEqual(readyOrder(100))
})

test('flight, catch and receipt retries restore the same leg and close ranking permanently', () => {
  const second = nextNightLeg(finish(startNight(2026), 42))
  const order = step(second.frame.order, true, undefined, second.route)
  const flying = { ...second, frame: { order, accumulator: 500 } }
  for (const source of [flying, finish(flying, 125), finish(flying, 0)]) {
    const practice = practiceLast(source)
    expect(practice.status).toBe('practice')
    expect(practice.route).toEqual(nightRoute(2026, 2))
    expect(practice.frame).toEqual({ order: readyOrder(60), accumulator: 0 })
    expect(practice.score).toEqual({ served: source.status === 'caught' ? 2 : 1,
      total: source.status === 'caught' ? 167 : 42 })
    for (const grams of [0, 150]) {
      const ended = finish(practice, grams)
      expect(ended.status).toBe('receipt')
      expect(ended.score).toBe(source.score)
      expect(nextNightLeg(ended)).toBe(ended)
      expect(practiceLast(ended)).toEqual(practice)
    }
  }
})

test('night best ranks streak length before grams', () => {
  const best = { served: 2, total: 140 }
  expect(bestNight(best, { served: 1, total: 150 })).toBe(best)
  expect(bestNight(best, { ...best })).toBe(best)
  expect(bestNight(best, { served: 2, total: 141 }).total).toBe(141)
  expect(bestNight(best, { served: 3, total: 100 }).served).toBe(3)
})
