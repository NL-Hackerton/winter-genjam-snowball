import { portion } from './campaign'
import {
  BANQUET_GHOST_VERSION, CEILING_Y, FLOOR_Y, FOUNDRY_GHOST_VERSION, GHOST_RULES_VERSION, GHOST_SAMPLE_TICKS,
  MAX_G, SCROLL_SPEED, START_Y, TICK_HZ,
} from './constants'
import type { OrderState } from './order'
import { banquet, foundry, type Route } from './routes'

const spacing = GHOST_SAMPLE_TICKS * SCROLL_SPEED / TICK_HZ

export interface Ghost {
  version: number
  course: string
  order: number
  seed: number
  startingGrams: number
  served: number
  samples: readonly number[]
}

// Course revisions leave compatible records on other routes intact.
function version(route: Route) {
  if (route.name === banquet.name) return BANQUET_GHOST_VERSION
  return route.name === foundry.name ? FOUNDRY_GHOST_VERSION : GHOST_RULES_VERSION
}

export function matchingGhost(value: unknown, route: Route, startingGrams: number): Ghost | undefined {
  if (!value || typeof value !== 'object') return
  const ghost = value as Partial<Ghost>
  const { served, samples } = ghost
  if (ghost.version !== version(route) || ghost.course !== route.name
    || ghost.order !== route.number || ghost.seed !== route.seed || ghost.startingGrams !== startingGrams) return
  if (typeof served !== 'number' || !Number.isInteger(served) || served < 1 || served > MAX_G
    || !Array.isArray(samples) || samples.length !== 1 + route.length / spacing || samples[0] !== START_Y
    || !samples.every(y => Number.isFinite(y) && y >= CEILING_Y && y <= FLOOR_Y)) return
  return ghost as Ghost
}

export function recordGhost(route: Route, start: OrderState, previous?: Ghost) {
  const samples = [start.y]
  let best = matchingGhost(previous, route, start.grams)
  return {
    get best() { return best },

    onTick(state: OrderState) {
      if (state.tick % GHOST_SAMPLE_TICKS === 0) samples.push(state.y)
      if (state.phase !== 'finished') return
      const served = portion(state)!
      if (served <= (best?.served ?? 0)) return
      best = {
        version: version(route), course: route.name, order: route.number, seed: route.seed,
        startingGrams: start.grams, served, samples,
      }
      return best
    },
  }
}

export function ghostY(samples: readonly number[], distance: number) {
  const index = distance / spacing
  if (index < 0 || index > samples.length - 1) return
  const left = Math.floor(index)
  return samples[left] + (samples[Math.ceil(index)] - samples[left]) * (index - left)
}
