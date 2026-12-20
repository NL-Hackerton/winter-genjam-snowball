import { expect, test } from 'vitest'
import { courseLength, order1, readyOrder, step } from './order'

test('order 1 has nine distinct flat sections totaling 9,000 px', () => {
  expect(order1.number).toBe(1)
  expect(order1.sections).toHaveLength(9)
  expect(new Set(order1.sections.map(s => s.id)).size).toBe(9)
  for (const section of order1.sections) {
    expect(section).toMatchObject({ kind: 'flat', length: 1000 })
  }
  expect(courseLength).toBe(9000)
})

test('waiting costs no ticks and the first press launches the order', () => {
  let state = readyOrder()
  for (let i = 0; i < 600; i++) state = step(state, false)
  expect(state).toEqual({ phase: 'ready', tick: 0, distance: 0 })
  expect(step(state, true)).toEqual({ phase: 'running', tick: 1, distance: 200 / 60 })
})

test('scrolling ends at the far edge of the ninth flat', () => {
  let state = step(readyOrder(), true)
  for (let i = 1; i < 2700; i++) state = step(state, false)
  expect(state).toEqual({ phase: 'finished', tick: 2700, distance: 9000 })
  expect(step(state, true)).toEqual(state)
})
