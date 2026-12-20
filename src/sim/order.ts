import {
  CEILING_Y, DEFAULT_TUNING, DRAFT_LIFT, DRAFT_PACK, DRIFT_PICKUP, FLOOR_Y, HIT_DAMAGE, HIT_GRACE,
  KICK_SPEED, MASS_BASE, MASS_SCALE, MAX_G, MAX_SPEED_Y, RADIUS_BASE, RADIUS_SCALE, SCROLL_SPEED,
  START_G, START_VY, START_Y, TICK_HZ, type FlightTuning,
} from './constants'
import { draftAt, heatContact, touchesRect, type Course } from './course'
import { flat } from './routes'

export interface OrderState {
  phase: 'ready' | 'running' | 'finished' | 'melted'
  tick: number
  distance: number
  y: number
  vy: number
  grams: number
  claimedDrifts?: readonly string[]
  recovery?: { draftId?: string, grams: number }
  nextHitTick: number
  hit: boolean
  impact?: { x: number, y: number }
}

export function readyOrder(grams = START_G): OrderState {
  return {
    phase: 'ready', tick: 0, distance: 0, y: START_Y, vy: START_VY,
    grams, nextHitTick: 0, hit: false,
  }
}

export function radius(grams: number) {
  return RADIUS_BASE + RADIUS_SCALE * Math.sqrt(grams / START_G)
}

export function step(
  state: OrderState, held: boolean, tuning: FlightTuning = DEFAULT_TUNING, course: Course = flat,
): OrderState {
  if (state.phase === 'finished' || state.phase === 'melted') return state
  if (state.grams <= 0) return { ...state, phase: 'melted', grams: 0, hit: false }
  if (state.phase === 'ready' && !held) return state

  const draft = draftAt(course, state.distance, state.y)
  const mass = MASS_BASE + MASS_SCALE * (state.grams / START_G)
  const ay = tuning.GRAVITY - (held ? tuning.THRUST / mass : 0) - (draft ? DRAFT_LIFT : 0)
  let vy = Math.max(-MAX_SPEED_Y, Math.min(MAX_SPEED_Y, state.vy + ay / TICK_HZ))
  let y = state.y + vy / TICK_HZ
  const tick = state.tick + 1
  const distance = Math.min(course.length, tick * SCROLL_SPEED / TICK_HZ)
  const melt = tuning.PASSIVE_MELT + (held ? tuning.THRUST_MELT : 0)
  const change = ((draft ? DRAFT_PACK : 0) - melt) / TICK_HZ
  let grams = Math.max(0, Math.min(MAX_G, state.grams + change))
  let claimedDrifts = state.claimedDrifts
  let nextHitTick = state.nextHitTick
  let impact: OrderState['impact']
  let recovery: OrderState['recovery']

  if (grams > 0) {
    let r = radius(grams)
    for (const patch of course.regions) {
      if (patch.kind !== 'drift' || claimedDrifts?.includes(patch.id)) continue
      if (!touchesRect(distance, y, r, patch)) continue
      claimedDrifts = [...(claimedDrifts ?? []), patch.id]
      grams = Math.min(MAX_G, grams + DRIFT_PICKUP)
      r = radius(grams)
    }

    // Count only snow that fit under the cap, before any same-tick hit.
    if (draft || claimedDrifts !== state.claimedDrifts) {
      recovery = { draftId: draft?.id, grams: grams - state.grams + melt / TICK_HZ }
    }

    const top = CEILING_Y + r
    const bottom = FLOOR_Y - r
    const bound = y <= top ? 1 : y >= bottom ? -1 : 0
    const contact = bound
      ? { direction: bound, x: distance, y: bound === 1 ? CEILING_Y : FLOOR_Y }
      : heatContact(course, distance, y, r)
    if (bound) y = bound === 1 ? top : bottom
    // All heat shares one cooldown, indexed by the incoming tick.
    if (contact && state.tick >= nextHitTick) {
      impact = { x: contact.x, y: contact.y }
      nextHitTick = state.tick + HIT_GRACE
      grams = Math.max(0, grams - HIT_DAMAGE)
      vy = contact.direction * KICK_SPEED
    } else if (bound && vy * bound < 0) {
      vy = 0
    }
  }

  const phase = grams === 0 ? 'melted' : distance === course.length ? 'finished' : 'running'
  return { phase, tick, distance, y, vy, grams, claimedDrifts, recovery, nextHitTick, hit: !!impact, impact }
}

export interface Frame {
  order: OrderState
  accumulator: number
  stopMs?: number
  heldTicks?: number
  hits?: number
}

// Report gross costs, including the full penalty for a lethal hit.
export function snowLoss({ order, heldTicks = 0, hits = 0 }: Frame, tuning: FlightTuning = DEFAULT_TUNING) {
  return {
    hits, heat: hits * HIT_DAMAGE,
    thrust: Math.round(heldTicks * tuning.THRUST_MELT / TICK_HZ),
    melt: Math.round(order.tick * tuning.PASSIVE_MELT / TICK_HZ),
  }
}

export interface TickObserver {
  tuning?: FlightTuning
  hitStopMs?: number
  onTick: (held: boolean, state: OrderState, remainingMs: number) => void
}

export function advanceFrame(
  frame: Frame, deltaMs: number, heldAt: (tick: number) => boolean,
  run?: TickObserver,
  course: Course = flat,
): Frame {
  let { order, accumulator, heldTicks = 0, hits = 0 } = frame
  // Count thousandths of a tick so a 30 Hz frame yields two steps and a 120 Hz frame half a step.
  accumulator += (deltaMs - (frame.stopMs ?? 0)) * TICK_HZ
  while (accumulator >= 1000) {
    const held = heldAt(order.tick)
    const next = step(order, held, run?.tuning, course)
    accumulator -= 1000
    if (next !== order) {
      if (held) heldTicks++
      if (next.hit) hits++
      run?.onTick(held, next, accumulator / TICK_HZ)
    }
    order = next
    if (order.phase !== 'running') return { order, accumulator: 0, heldTicks, hits }
    // A long frame may span both the contact and the end of hit-stop.
    if (order.hit) accumulator -= (run?.hitStopMs ?? 0) * TICK_HZ
  }
  if (accumulator < 0) return { order, accumulator: 0, stopMs: -accumulator / TICK_HZ, heldTicks, hits }
  return { order, accumulator, heldTicks, hits }
}
