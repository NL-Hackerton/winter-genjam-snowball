import { readyOrder, step } from './order'
import { flat, type Route } from './routes'
import { recordFlight } from './trace'

const decisionTicks = { beginner: 24, practiced: 6 }
export type HeightTarget = { tick: number, y: number }

export function flyBot(
  bot: keyof typeof decisionTicks, route: Route, targets: readonly HeightTarget[] = [],
) {
  const run = recordFlight(undefined, route)
  let state = readyOrder()
  let held = false
  let target = 280
  do {
    if (state.tick % decisionTicks[bot] === 0) {
      target = targets.find(t => t.tick === state.tick)?.y ?? target
      held = state.y + 0.15 * state.vy >= target
    }
    const next = step(state, held, run.tuning, route)
    if (next === state) break
    run.onTick(held, next)
    state = next
  } while (state.phase === 'running')
  return run.snapshot()
}

export function flyFlat(bot: keyof typeof decisionTicks) {
  return flyBot(bot, flat)
}
