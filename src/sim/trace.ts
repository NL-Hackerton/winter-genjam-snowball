import { DEFAULT_TUNING, START_G, type FlightTuning } from './constants'
import { readyOrder, step, type OrderState } from './order'
import { campaign, flat, type Route } from './routes'

type FlightEvent = { tick: number, type: 'hit' | 'finished' | 'melted' }

export function recordFlight(settings: FlightTuning = DEFAULT_TUNING, route: Route = flat) {
  const tuning = { ...settings }
  const inputs: boolean[] = []
  const events: FlightEvent[] = []
  let heldTicks = 0
  let hits = 0
  let state = readyOrder()
  let gramsGained = 0
  let peakGrams = START_G
  let crossingTick: number | undefined
  const draftTicks: Record<string, number> = {}

  return {
    tuning,
    get heldTicks() { return heldTicks },

    onTick(held: boolean, next: OrderState) {
      // Event ticks index the input that caused the event, starting at zero.
      const tick = inputs.length
      inputs.push(held)
      if (held) heldTicks++
      if (next.recovery) {
        const { draftId, grams } = next.recovery
        gramsGained += grams
        if (draftId) draftTicks[draftId] = (draftTicks[draftId] ?? 0) + 1
      }
      // Use elapsed active ticks for the first above-ring state, not the input index.
      if (state.grams <= START_G && next.grams > START_G) crossingTick ??= next.tick
      peakGrams = Math.max(peakGrams, next.grams)
      if (next.hit) {
        hits++
        events.push({ tick, type: 'hit' })
      }
      if (next.phase === 'finished' || next.phase === 'melted') {
        events.push({ tick, type: next.phase })
      }
      state = next
    },

    snapshot() {
      return {
        course: route.name, seed: route.seed, tuning, inputs: [...inputs], events: [...events],
        measurements: {
          activeTicks: state.tick, heldTicks, hits, gramsGained,
          gramsLost: START_G + gramsGained - state.grams, finalGrams: state.grams,
          ...(route === flat ? {} : { draftTicks: { ...draftTicks }, crossingTick, peakGrams }),
        },
        finalState: state,
      }
    },
  }
}

interface ReplayInput {
  course: string
  seed: number
  tuning: FlightTuning
  inputs: readonly boolean[]
}

export function replayTrace(trace: ReplayInput) {
  const route = [flat, ...campaign].find(r => r.name === trace.course && r.seed === trace.seed)
  if (!route) throw new Error('Incompatible course or seed')
  const replay = recordFlight(trace.tuning, route)
  let state = readyOrder()
  for (const held of trace.inputs) {
    const next = step(state, held, replay.tuning, route)
    if (next === state) throw new Error('Expected one input per active tick')
    replay.onTick(held, next)
    state = next
  }
  return replay.snapshot()
}
