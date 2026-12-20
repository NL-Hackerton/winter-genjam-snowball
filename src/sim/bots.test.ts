import { expect, test } from 'vitest'
import beginnerTrace from '../../docs/traces/flat-beginner.json'
import practicedTrace from '../../docs/traces/flat-practiced.json'
import { flyFlat } from './bots'
import { readyOrder } from './order'
import { replayTrace } from './trace'

test('both flat bots finish with the required unrounded flight budget', () => {
  expect(readyOrder()).toMatchObject({ tick: 0, y: 280, vy: 0 })
  const beginner = flyFlat('beginner')
  const practiced = flyFlat('practiced')
  for (const [bot, trace] of Object.entries({ beginner, practiced })) {
    const { course, seed, tuning, measurements, finalState } = trace
    console.log({ bot, course, seed, tuning, ...measurements })
    expect(seed).toBe(2026)
    expect(finalState).toMatchObject({ phase: 'finished', tick: 2700, distance: 9000 })
  }
  expect(beginner.finalState.grams).toBeGreaterThanOrEqual(30)
  expect(practiced.finalState.grams - beginner.finalState.grams).toBeGreaterThanOrEqual(5)
})

test.each([
  { bot: 'beginner', trace: beginnerTrace },
  { bot: 'practiced', trace: practicedTrace },
] as const)('$bot matches the saved flat inputs, events and measurements', ({ bot, trace }) => {
  expect(flyFlat(bot)).toEqual(trace)
  expect(replayTrace(trace)).toEqual(trace)
})
