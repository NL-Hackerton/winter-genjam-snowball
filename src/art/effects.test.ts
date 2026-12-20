import { expect, test, vi } from 'vitest'
import low from '../../docs/traces/banquet-low.json'
import { portion } from '../sim/campaign'
import { GROWTH_MS, HIT_STOP_MS } from '../sim/constants'
import { advanceFrame, readyOrder, step, type Frame, type OrderState } from '../sim/order'
import { banquet, diner } from '../sim/routes'
import { FlightEffects } from './effects'
import { ballX } from './fountain'

test('one floor hit stops for exactly 60 ms, then shakes for 120 ms without catching up', () => {
  const effects = new FlightEffects()
  const sample = vi.fn((tick: number) => tick === 0)
  let frame: Frame = { order: readyOrder(), accumulator: 0 }
  function advance(ms: number) {
    effects.advance(ms)
    frame = advanceFrame(frame, ms, sample, {
      hitStopMs: HIT_STOP_MS, onTick: effects.emit.bind(effects),
    }, diner)
  }

  advance(950)
  expect(frame.order).toMatchObject({ tick: 57, hit: true, vy: -180 })
  const burst = effects.steam
  expect(burst).toMatchObject({ hit: true, x: ballX, y: 500 })
  for (let ms = 0; ms < 60; ms++) {
    expect(frame).toMatchObject({ accumulator: 0, stopMs: 60 - ms })
    expect(effects.shake).toEqual({ x: 0, y: 0 })
    advance(1)
  }
  expect(sample).toHaveBeenCalledTimes(57)
  expect(frame.accumulator).toBe(0)
  for (let ms = 0; ms < 120; ms++) {
    const { x, y } = effects.shake
    expect(Math.hypot(x, y)).toBeGreaterThan(0)
    expect(Math.hypot(x, y)).toBeLessThanOrEqual(4)
    expect(frame.order.tick).toBe(57 + Math.floor(ms * 60 / 1000))
    advance(1)
  }
  expect(effects.shake).toEqual({ x: 0, y: 0 })
  expect(effects.steam).toBe(burst)
  expect(effects.hits).toBe(1)
  expect(frame.order.tick).toBe(64)
  advance(380)
  expect(effects.steam).toBeUndefined()
  expect(frame.order.tick).toBe(87)
})

test('a long frame only spends the time outside hit-stop and emits at the ceiling once', () => {
  const effects = new FlightEffects()
  effects.advance(1000)
  const frame = advanceFrame({ order: readyOrder(), accumulator: 0 }, 1000, () => true, {
    hitStopMs: HIT_STOP_MS, onTick: effects.emit.bind(effects),
  })
  expect(effects.hits).toBe(1)
  expect(effects.steam).toMatchObject({ hit: true, x: ballX, y: 60 })
  expect(frame.order.tick).toBe(56)
  expect(frame.accumulator).toBe(400)
  expect(effects.shake).toEqual({ x: 0, y: 0 })
})

test('a side hit bursts on the flame edge and a lethal hit emits only one burst', () => {
  const effects = new FlightEffects()
  const hit = step({ ...readyOrder(), phase: 'running', tick: 85, grams: 8, y: 420 }, false, undefined, diner)
  expect(hit.phase).toBe('melted')
  effects.emit(false, hit, 0)
  expect(effects.hits).toBe(1)
  expect(effects.steam).toMatchObject({ x: ballX + 300 - hit.distance, y: hit.y, hit: true })
})

test('thrust sprays down while draft and drift powder move inward, then expire', () => {
  const effects = new FlightEffects()
  const launch = step(readyOrder(), true)
  effects.emit(true, launch, 0)
  expect(effects.powder.length).toBeGreaterThan(0)
  for (const p of effects.powder) {
    expect(p.kind).toBe('jet')
    expect(p.y).toBeGreaterThan(launch.y)
    expect(p.dy).toBeGreaterThan(0)
  }
  for (const [tick, y] of [[390, 330], [1629, 420]]) {
    effects.advance(300)
    expect(effects.powder).toHaveLength(0)
    const packed = step({ ...launch, tick, y, distance: tick * 200 / 60 }, false, undefined, diner)
    expect(packed.recovery?.grams).toBeGreaterThan(0)
    effects.emit(false, packed, 0)
    expect(effects.powder.length).toBeGreaterThan(0)
    for (const p of effects.powder) {
      expect(p.kind).toBe('pack')
      expect(p.x * p.dx + p.y * p.dy).toBeLessThan(0)
    }
  }
})

test('effects on and off replay the same Banquet course, inputs and serving', () => {
  function replay(enabled: boolean) {
    const route = structuredClone(banquet)
    const effects = new FlightEffects()
    let frame: Frame = { order: readyOrder(), accumulator: 0 }
    const inputs: boolean[] = []
    const sample = (tick: number) => {
      inputs.push(low.inputs[tick])
      return low.inputs[tick]
    }
    const observer = enabled ? { hitStopMs: HIT_STOP_MS, onTick: effects.emit.bind(effects) } : undefined
    for (let ms = 0; ms < 46000 && !portion(frame.order); ms += 25) {
      effects.advance(25)
      frame = advanceFrame(frame, 25, sample, observer, route)
    }
    expect(effects.hits).toBe(enabled ? low.measurements.hits : 0)
    expect(inputs).toEqual(low.inputs)
    expect(frame.order).toEqual(low.finalState)
    return { route, score: portion(frame.order) }
  }
  expect(replay(true)).toEqual(replay(false))
})

test('a draft pulses once at the crossing and expires while still packing', () => {
  const effects = new FlightEffects()
  let state: OrderState = { ...readyOrder(99.8), phase: 'running', tick: 390, distance: 1300, y: 430 }
  const coast = () => {
    const next = step(state, false, undefined, diner)
    effects.emit(false, next, 0, state)
    return next
  }
  state = coast()
  expect(effects.growth).toBeUndefined()
  state = coast()
  expect(state.grams).toBeGreaterThan(100)
  expect(effects.growth).toEqual({ born: 0, text: '+0.3 g' })
  effects.advance(GROWTH_MS - 1)
  coast()
  expect(effects.growth?.born).toBe(0)
  effects.advance(1)
  expect(effects.growth).toBeUndefined()
})

test.each([[60, '+25 g'], [90, '+25 g'], [149.7, '+0.3 g']])('each drift pulses with the amount packed at %s g', (grams, text) => {
  const effects = new FlightEffects()
  const before = { ...readyOrder(Number(grams)), phase: 'running' as const, tick: 1629, y: 420 }
  const packed = step(before, false, undefined, diner)
  effects.emit(false, packed, 10, before)
  expect(effects.growth).toEqual({ born: -10, text })
  effects.advance(100)
  effects.emit(false, step(packed, false, undefined, diner), 0, packed)
  expect(effects.growth?.born).toBe(-10)
})
