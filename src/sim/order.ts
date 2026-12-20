import { SCROLL_SPEED, SECTION_LENGTH, TICK_HZ } from './constants'

export const order1 = {
  number: 1,
  seed: 2026,
  sections: Array.from({ length: 9 }, (_, i) => ({
    id: `flat-${i + 1}`,
    kind: 'flat',
    length: SECTION_LENGTH,
  })),
} as const

export const courseLength = order1.sections.reduce((sum, section) => sum + section.length, 0)

export interface OrderState {
  phase: 'ready' | 'running' | 'finished'
  tick: number
  distance: number
}

export function readyOrder(): OrderState {
  return { phase: 'ready', tick: 0, distance: 0 }
}

export function step(state: OrderState, launch: boolean): OrderState {
  if (state.phase === 'finished' || (state.phase === 'ready' && !launch)) return state

  const tick = state.tick + 1
  const distance = Math.min(courseLength, tick * SCROLL_SPEED / TICK_HZ)
  return { tick, distance, phase: distance === courseLength ? 'finished' : 'running' }
}
