import { FOUNDRY_DRAFT_X, FOUNDRY_PIPE_GAP } from './constants'
import { compileCourse, draft, pipe, sectionKit, type Section } from './course'

const { F, L, highFlames, H, D, S, X, foundryGate, banquetGate } = sectionKit

function route(number: number, name: string, sequence: readonly Section[]) {
  return { number, name, seed: 2026, ...compileCourse(sequence) }
}

export const flat = route(1, '9 × flat', Array(9).fill(F))
export const diner = route(1, 'The Diner', [L, D, D, L, F, S, F, L, F])
export const foundry = route(2, 'The Foundry', [
  draft(FOUNDRY_DRAFT_X), highFlames, H, D, pipe(320, FOUNDRY_PIPE_GAP), S, H, foundryGate, F,
])
export const banquet = route(3, 'The Banquet', [
  highFlames, H, sectionKit['X+'], pipe(330), D, S, X, banquetGate, F,
])

export const campaign = [diner, foundry, banquet]
export type Route = ReturnType<typeof route>
