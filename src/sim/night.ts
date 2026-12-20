import { portion } from './campaign'
import { MAX_G, NIGHT_MIN_G, START_G } from './constants'
import { compileCourse, sectionKit } from './course'
import { readyOrder, type Frame } from './order'
import type { Route } from './routes'

const { F, L, highFlames, H, D, S, P } = sectionKit
const middle = [L, highFlames, H, D, S, P, sectionKit['X+']]

export function nightRoute(seed: number, customer: number): Route {
  // One local Mulberry32 stream per customer. No earlier shuffles need replaying.
  let state = seed ^ Math.imul(customer, 0x9e3779b9)
  function random() {
    state = (state + 0x6d2b79f5) | 0
    let n = Math.imul(state ^ (state >>> 15), state | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 2 ** 32
  }

  const sections = [...middle]
  for (let i = sections.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[sections[i], sections[j]] = [sections[j], sections[i]]
  }
  return { seed, number: customer, name: 'Night Shift', ...compileCourse([F, ...sections, F]) }
}

export interface NightScore {
  served: number
  total: number
}

export interface NightShift {
  frame: Frame
  route: Route
  startingGrams: number
  score: NightScore
  status: 'ranked' | 'caught' | 'practice' | 'receipt'
}

export function bestNight(best: NightScore, score: NightScore) {
  return score.served > best.served || (score.served === best.served && score.total > best.total)
    ? score : best
}

function leg(seed: number, score: NightScore, startingGrams: number): NightShift {
  return {
    route: nightRoute(seed, score.served + 1), score, startingGrams, status: 'ranked',
    frame: { order: readyOrder(startingGrams), accumulator: 0 },
  }
}

export function startNight(seed: number) {
  return leg(seed, { served: 0, total: 0 }, START_G)
}

// A catch is banked immediately. Only Next changes which leg Retry will restore.
export function finishNightLeg(shift: NightShift): NightShift {
  const grams = portion(shift.frame.order)
  if (grams === undefined || shift.status === 'receipt' || shift.status === 'caught') return shift
  if (!grams || shift.status === 'practice') return { ...shift, status: 'receipt' }
  const { served, total } = shift.score
  return { ...shift, status: 'caught', score: { served: served + 1, total: total + grams } }
}

export function nextNightLeg(shift: NightShift) {
  if (shift.status !== 'caught') return shift
  const grams = portion(shift.frame.order)!
  return leg(shift.route.seed, shift.score, Math.max(NIGHT_MIN_G, Math.min(MAX_G, grams)))
}

export function practiceLast(shift: NightShift): NightShift {
  return {
    ...shift, status: 'practice',
    frame: { order: readyOrder(shift.startingGrams), accumulator: 0 },
  }
}
