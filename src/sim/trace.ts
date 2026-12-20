import { DEFAULT_TUNING, START_G, type FlightTuning } from './constants'
import { order1, readyOrder, step, type OrderState } from './order'

const course = `${order1.sections.length} × flat`
type FlightEvent = { tick: number, type: 'hit' | 'finished' | 'melted' }

export function recordFlight(settings: FlightTuning = DEFAULT_TUNING) {
  const tuning = { ...settings }
  const inputs: boolean[] = []
  const events: FlightEvent[] = []
  let heldTicks = 0
  let hits = 0
  let state = readyOrder()

  return {
    tuning,
    get heldTicks() { return heldTicks },

    onTick(held: boolean, next: OrderState) {
      // Event ticks index the input that caused the event, starting at zero.
      const tick = inputs.length
      inputs.push(held)
      if (held) heldTicks++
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
        course, seed: order1.seed, tuning, inputs: [...inputs], events: [...events],
        measurements: {
          activeTicks: state.tick, heldTicks, hits, gramsGained: 0,
          gramsLost: START_G - state.grams, finalGrams: state.grams,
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
  if (trace.course !== course || trace.seed !== order1.seed) throw new Error('Incompatible flat course')
  const replay = recordFlight(trace.tuning)
  let state = readyOrder()
  for (const held of trace.inputs) {
    const next = step(state, held, replay.tuning)
    if (next === state) throw new Error('Expected one input per active tick')
    replay.onTick(held, next)
    state = next
  }
  return replay.snapshot()
}
