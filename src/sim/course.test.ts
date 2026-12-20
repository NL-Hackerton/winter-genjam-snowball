import { expect, test } from 'vitest'
import { MAX_G } from './constants'
import { compileCourse, pipe, sectionKit, touchesRect, type Section } from './course'
import { advanceFrame, radius, readyOrder, step, type OrderState } from './order'

const { F, L, highFlames, H, D, S, P, X, foundryGate, banquetGate } = sectionKit
const lowDrift = sectionKit['X+']

test.each<[Section, (string | number)[][]]>([
  [F, []],
  [L, [['heat', 300, 650, 405, 500]]],
  [highFlames, [['heat', 300, 650, 330, 500]]],
  [H, [['heat', 300, 650, 60, 215]]],
  [D, [['draft', 300, 700, 245, 480]]],
  [S, [['drift', 450, 550, 395, 435]]],
  [sectionKit.banquetDrifts, [['drift', 450, 550, 395, 435], ['drift', 100, 200, 260, 300]]],
  [P, [['heat', 420, 580, 60, 205], ['heat', 420, 580, 355, 500]]],
  [pipe(320), [['heat', 420, 580, 60, 245], ['heat', 420, 580, 395, 500]]],
  [foundryGate, [['heat', 420, 580, 60, 185], ['heat', 420, 580, 295, 500]]],
  [banquetGate, [['heat', 420, 580, 60, 160], ['heat', 420, 580, 270, 355]]],
  [X, [['heat', 200, 800, 245, 355], ['draft', 300, 700, 390, 480]]],
  [lowDrift, [
    ['heat', 200, 800, 245, 355], ['draft', 300, 700, 390, 480], ['drift', 300, 400, 420, 450],
  ]],
])('starter geometry %#: leaves both seams open to the largest ball', (template, expected) => {
  const course = compileCourse([template])
  expect(course.length).toBe(1000)
  expect(course.regions.map(r => [r.kind, r.left, r.right, r.top, r.bottom])).toEqual(expected)
  for (const region of course.regions) {
    expect(region.left).toBeGreaterThan(radius(MAX_G))
    expect(course.length - region.right).toBeGreaterThan(radius(MAX_G))
  }
})

test('offsets sum actual lengths and repeated patches get distinct, repeatable IDs', () => {
  const sequence = [{ ...F, length: 625 }, S, lowDrift, S, lowDrift]
  const course = compileCourse(sequence)
  expect(course.length).toBe(4625)
  expect(course.sections.map(s => s.x)).toEqual([0, 625, 1625, 2625, 3625])
  expect(new Set(course.sections.map(s => s.id)).size).toBe(5)
  const patches = course.regions.filter(r => r.kind === 'drift')
  expect(patches.map(r => [r.left, r.right])).toEqual([
    [1075, 1175], [1925, 2025], [3075, 3175], [3925, 4025],
  ])
  expect(new Set(patches.map(r => r.id)).size).toBe(4)
  expect(course.regions[1]).toMatchObject({ kind: 'heat', left: 1825, right: 2425, top: 245, bottom: 355 })
  expect(course.regions[2]).toMatchObject({ kind: 'draft', left: 1925, right: 2325, top: 390, bottom: 480 })
  expect(compileCourse(sequence)).toEqual(course)
})

test('circle contact includes tangent sides and corners but excludes near misses', () => {
  const [flame] = compileCourse([L]).regions
  expect(touchesRect(268, 410, 32, flame)).toBe(true)
  expect(touchesRect(267.999, 410, 32, flame)).toBe(false)
  // The corner at (300, 405) is 15 px across and 20 px down.
  expect(touchesRect(285, 385, 25, flame)).toBe(true)
  expect(touchesRect(285, 384.999, 25, flame)).toBe(false)
})

// Coast to x=500 in the first section with zero vertical motion and exact post-melt grams.
function atCenter(section: Section, y: number, grams = 100) {
  const state = { ...readyOrder(), phase: 'running', tick: 149, y, vy: -12, grams: grams + 0.65 / 60 } as const
  return step(state, false, undefined, compileCourse([section]))
}

test('the same center clears a pipe at 25 g but touches at 100 g after melt', () => {
  expect(atCenter(P, 237, 25)).toMatchObject({ hit: false, grams: 25 })
  expect(atCenter(P, 237, 100)).toMatchObject({ hit: true, grams: 92, vy: 180 })
  expect(atCenter(P, 237.001, 100).hit).toBe(false)
  expect(atCenter(P, 323, 100)).toMatchObject({ hit: true, grams: 92, vy: -180 })
})

test('heat kicks toward the opening or nearer divider exit, and cold regions do not burn', () => {
  expect(atCenter(L, 410).vy).toBe(-180)
  expect(atCenter(H, 200).vy).toBe(180)
  expect(atCenter(X, 290).vy).toBe(-180)
  expect(atCenter(X, 300).vy).toBe(-180)
  expect(atCenter(X, 310).vy).toBe(180)
  for (const section of [F, D, S, X]) expect(atCenter(section, 420).hit).toBe(false)
})

test('a flame and the floor touching together cost one hit with one cooldown', () => {
  expect(atCenter(L, 468)).toMatchObject({
    distance: 500, hit: true, grams: 92, vy: -180, nextHitTick: 194,
  })
})

test('uninterrupted rectangle contact burns only on ticks 0 and 45', () => {
  // Extend the flame to spawn for this test only. Keep clear of both outer bounds.
  const course = compileCourse([{ ...highFlames, regions: [{ ...highFlames.regions[0], left: 0 }] }])
  let state: OrderState = { ...readyOrder(), y: 380, phase: 'running' }
  const hits: number[] = []
  for (let tick = 0; tick <= 45; tick++) {
    state = step(state, false, undefined, course)
    expect(touchesRect(state.distance, state.y, radius(state.grams), course.regions[0])).toBe(true)
    expect(state.y + radius(state.grams)).toBeLessThan(500)
    if (state.hit) hits.push(tick)
  }
  expect(hits).toEqual([0, 45])
  expect(state.grams).toBeCloseTo(100 - 16 - 46 * 0.65 / 60, 10)
  expect(state.nextHitTick).toBe(90)
})

test('frame stepping uses the compiled world offsets and finish distance', () => {
  const course = compileCourse([F, H])
  const order = { ...readyOrder(), phase: 'running', tick: 389, y: 200 } as const
  const frame = advanceFrame({ order, accumulator: 0 }, 1000 / 60, () => false, undefined, course)
  expect(frame.order).toMatchObject({ distance: 1300, hit: true, vy: 180 })
  const finish = step({ ...order, tick: 599 }, false, undefined, course)
  expect(finish).toMatchObject({ phase: 'finished', distance: 2000, hit: false })
})
