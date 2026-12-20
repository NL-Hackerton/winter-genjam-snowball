import { afterAll, beforeEach, expect, test, vi } from 'vitest'
import recovery from '../../docs/traces/diner-recovery.json'
import { readyOrder, step, type OrderState } from '../sim/order'
import { diner } from '../sim/routes'
import { Soundtrack } from './soundtrack'

// Keep both synthesizers and the production playback code. Stub only the
// Web Audio sink so a test can read samples at either side of a loop boundary.
const active = new Set<Voice>()
class Voice {
  buffer!: AudioBuffer
  loop = false
  onended?: () => void
  connect() {}
  start() { active.add(this) }
  stop() {
    active.delete(this)
    this.onended?.()
  }
  sample(frame: number) {
    const samples = this.buffer.getChannelData(0)
    return samples[this.loop ? frame % samples.length : frame] ?? 0
  }
}

vi.stubGlobal('AudioContext', class {
  suspend() { return Promise.resolve() }
  resume() { return Promise.resolve() }
  createBufferSource() { return new Voice() }
  createBuffer(count: number, length: number) {
    const channels = Array.from({ length: count }, () => new Float32Array(length))
    return { length, getChannelData: (i: number) => channels[i] }
  }
})
const { createSink } = await import('./synth')
const sink = createSink()
const play = vi.spyOn(sink, 'play')
const loops = () => [...active].filter(voice => voice.loop)
const running: OrderState = { ...readyOrder(), phase: 'running', tick: 1 }
let audio: Soundtrack

beforeEach(() => {
  sink.silence()
  play.mockClear()
  audio = new Soundtrack(sink)
})
afterAll(() => vi.unstubAllGlobals())

test.each([false, true])('no loop or queued bell on the first muted gesture (saved mute %s)', savedMute => {
  if (savedMute) audio = new Soundtrack(sink, true)
  else audio.toggleMute()
  audio.gesture()
  audio.tick(true, readyOrder(), running)
  expect(active.size).toBe(0)
  expect(play).not.toHaveBeenCalled()
  audio.toggleMute()
  expect(loops()).toHaveLength(1)
  expect(active.size).toBe(1)
})

test('no sound before input or during mute, one wrapping track through retries and unmute', () => {
  const launch = () => audio.tick(true, readyOrder(), running)
  launch()
  expect(active.size).toBe(0)
  audio.gesture()
  const [music] = loops()
  expect(music.buffer.length).toBe(672000)
  const intro = Array.from({ length: 512 }, (_, i) => music.sample(i))
  expect(intro.some(s => Math.abs(s) > .01)).toBe(true)
  expect(intro).toEqual(intro.map((_, i) => music.sample(music.buffer.length + i)))
  for (let i = 0; i < 3; i++) {
    audio.gesture()
    launch()
    audio.retry()
    audio.receipt(true)
    expect(loops()).toEqual([music])
  }
  audio.toggleMute()
  audio.gesture()
  launch()
  audio.retry()
  audio.receipt(false)
  expect(active.size).toBe(0)
  audio.toggleMute()
  audio.gesture()
  expect(active.size).toBe(1)
  expect(loops()).toHaveLength(1)
})

test('suspension preserves one loop, respects mute and never unlocks audio just by becoming visible', () => {
  const resume = vi.spyOn(sink, 'resume')
  const suspend = vi.spyOn(sink, 'suspend')
  audio.setSuspended(true)
  audio.setSuspended(false)
  expect(resume).not.toHaveBeenCalled()
  audio.gesture()
  const [music] = loops()
  audio.setSuspended(true)
  audio.setSuspended(true)
  audio.gesture()
  expect(suspend).toHaveBeenCalledTimes(2)
  expect(resume).toHaveBeenCalledTimes(1)
  audio.setSuspended(false)
  expect(resume).toHaveBeenCalledTimes(2)
  expect(loops()).toEqual([music])
  audio.setSuspended(true)
  audio.toggleMute()
  audio.setSuspended(false)
  expect(resume).toHaveBeenCalledTimes(2)
  expect(loops()).toHaveLength(0)
  resume.mockRestore()
  suspend.mockRestore()
})

test('the Diner replay rings once, plays once per draft entry and clinks for the rounded catch', () => {
  audio.gesture()
  let state = readyOrder()
  const entries = []
  for (const held of recovery.inputs) {
    const next = step(state, held, undefined, diner)
    const count = play.mock.calls.length
    audio.tick(held, state, next)
    for (const [cue] of play.mock.calls.slice(count)) {
      if (cue === 'draft') entries.push(next.tick)
    }
    state = next
  }
  // The trace rises out of both columns, then falls back through their top edges.
  expect(entries).toEqual([391, 481, 691, 752])
  expect(play.mock.calls.filter(([cue]) => cue !== 'thrust')).toEqual([
    ['bell'], ['draft'], ['draft'], ['draft'], ['draft'], ['catch', 880 + 4 * 62],
  ])
})

test('a capped drift, draft re-entry, damage, melt, retry and receipts each play once', () => {
  audio.gesture()
  const packed = { ...running, recovery: { draftId: 'a', grams: 0 }, grams: 150, claimedDrifts: ['patch'] }
  audio.tick(false, running, packed)
  audio.tick(false, packed, packed)
  const outside = { ...packed, recovery: undefined }
  audio.tick(false, packed, outside)
  audio.tick(false, outside, packed)
  audio.tick(false, packed, { ...outside, hit: true, phase: 'melted', grams: 0 })
  audio.retry()
  audio.receipt(false)
  audio.receipt(true)
  expect(play.mock.calls.map(([cue]) => cue)).toEqual([
    'draft', 'drift', 'draft', 'hit', 'melt', 'bell', 'loss', 'win',
  ])
  for (const voice of active) {
    const samples = voice.buffer.getChannelData(0)
    expect(samples.every(Number.isFinite)).toBe(true)
    expect(samples.some(s => Math.abs(s) > .01)).toBe(true)
  }
})

test('the clink rises with the displayed serving and respects the one-gram minimum', () => {
  audio.gesture()
  for (const grams of [.01, 42.4, 42.6, 150]) {
    audio.tick(false, running, { ...running, phase: 'finished', grams })
  }
  expect(play.mock.calls).toEqual([['catch', 884], ['catch', 1048], ['catch', 1052], ['catch', 1480]])
})

test('thrust pulses rise with depletion and only coasting below 25 g repeats the soft whistle', () => {
  audio.gesture()
  for (const [i, grams] of [150, 100, 25, 1].entries()) {
    audio.tick(true, running, { ...running, tick: i * 9 + 1, grams })
  }
  audio.tick(false, running, { ...running, tick: 29, grams: 25 })
  for (let tick = 30; tick <= 60; tick++) {
    audio.tick(false, running, { ...running, tick, grams: 1 })
  }
  expect(play.mock.calls.map(([cue]) => cue)).toEqual(['thrust', 'thrust', 'thrust', 'thrust', 'low', 'low'])
  expect(play.mock.calls.map(([, hz]) => Number(hz!.toFixed(1)))).toEqual([220, 440, 770, 875.6, 875.6, 875.6])
})

test.each(['pause', 'retry', 'receipt', 'catch', 'melt'])('%s cuts an active thrust voice immediately', action => {
  audio.gesture()
  audio.tick(true, running, { ...running, tick: 2 })
  const [jet] = [...active].filter(voice => !voice.loop)
  expect(jet).toBeDefined()
  if (action === 'pause') audio.stopPulse()
  if (action === 'retry') audio.retry()
  if (action === 'receipt') audio.receipt(true)
  if (action === 'catch') audio.tick(true, running, { ...running, phase: 'finished' })
  if (action === 'melt') audio.tick(true, running, { ...running, phase: 'melted', grams: 0 })
  expect(active.has(jet)).toBe(false)
  expect(loops()).toHaveLength(1)
})
