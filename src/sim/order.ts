import {
  CEILING_Y, DEFAULT_TUNING, FLOOR_Y, HIT_DAMAGE, HIT_GRACE, KICK_SPEED, MASS_BASE, MASS_SCALE,
  MAX_G, MAX_SPEED_Y, RADIUS_BASE, RADIUS_SCALE, SCROLL_SPEED, SECTION_LENGTH,
  START_G, START_VY, START_Y, TICK_HZ, type FlightTuning,
} from './constants'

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
  phase: 'ready' | 'running' | 'finished' | 'melted'
  tick: number
  distance: number
  y: number
  vy: number
  grams: number
  nextHitTick: number
  hit: boolean
}

export function readyOrder(): OrderState {
  return {
    phase: 'ready', tick: 0, distance: 0, y: START_Y, vy: START_VY,
    grams: START_G, nextHitTick: 0, hit: false,
  }
}

export function radius(grams: number) {
  return RADIUS_BASE + RADIUS_SCALE * Math.sqrt(grams / START_G)
}

export function step(state: OrderState, held: boolean, tuning: FlightTuning = DEFAULT_TUNING): OrderState {
  if (state.phase === 'finished' || state.phase === 'melted') return state
  if (state.phase === 'ready' && !held) return state

  const mass = MASS_BASE + MASS_SCALE * (state.grams / START_G)
  const ay = tuning.GRAVITY - (held ? tuning.THRUST / mass : 0)
  let vy = Math.max(-MAX_SPEED_Y, Math.min(MAX_SPEED_Y, state.vy + ay / TICK_HZ))
  let y = state.y + vy / TICK_HZ
  const tick = state.tick + 1
  const distance = Math.min(courseLength, tick * SCROLL_SPEED / TICK_HZ)
  const cost = (tuning.PASSIVE_MELT + (held ? tuning.THRUST_MELT : 0)) / TICK_HZ
  let grams = Math.max(0, Math.min(MAX_G, state.grams - cost))
  let nextHitTick = state.nextHitTick
  let hit = false

  if (grams > 0) {
    const r = radius(grams)
    const top = CEILING_Y + r
    const bottom = FLOOR_Y - r
    if (y <= top || y >= bottom) {
      const direction = y <= top ? 1 : -1
      y = y <= top ? top : bottom
      // The incoming tick is the zero-based index of this contact.
      if (state.tick >= nextHitTick) {
        hit = true
        nextHitTick = state.tick + HIT_GRACE
        grams = Math.max(0, grams - HIT_DAMAGE)
        vy = direction * KICK_SPEED
      } else if (vy * direction < 0) {
        vy = 0
      }
    }
  }

  const phase = grams === 0 ? 'melted' : distance === courseLength ? 'finished' : 'running'
  return { phase, tick, distance, y, vy, grams, nextHitTick, hit }
}

export interface Frame {
  order: OrderState
  accumulator: number
}

export function advanceFrame(
  frame: Frame, deltaMs: number, heldAt: (tick: number) => boolean,
  run?: { tuning: FlightTuning, onTick: (held: boolean, state: OrderState) => void },
): Frame {
  let { order, accumulator } = frame
  // Count thousandths of a tick so a 30 Hz frame yields two steps and a 120 Hz frame half a step.
  accumulator += deltaMs * TICK_HZ
  while (accumulator >= 1000) {
    const held = heldAt(order.tick)
    const next = step(order, held, run?.tuning)
    if (next !== order) run?.onTick(held, next)
    order = next
    accumulator -= 1000
    if (order.phase !== 'running') return { order, accumulator: 0 }
  }
  return { order, accumulator }
}
