import { readyOrder, step } from './order'
import { recordFlight } from './trace'

const decisionTicks = { beginner: 24, practiced: 6 }

export function flyFlat(bot: keyof typeof decisionTicks) {
  const run = recordFlight()
  let state = readyOrder()
  let held = false
  do {
    if (state.tick % decisionTicks[bot] === 0) {
      held = state.y + 0.15 * state.vy >= 280
    }
    const next = step(state, held, run.tuning)
    if (next === state) break
    run.onTick(held, next)
    state = next
  } while (state.phase === 'running')
  return run.snapshot()
}
