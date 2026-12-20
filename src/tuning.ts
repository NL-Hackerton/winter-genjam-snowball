import { DEFAULT_TUNING, TICK_HZ, type FlightTuning } from './sim/constants'
import type { OrderState } from './sim/order'
import { recordFlight } from './sim/trace'

export function setupTuning(canvas: HTMLCanvasElement, restart: () => void) {
  const form = document.querySelector<HTMLFormElement>('#tuning')!
  const field = (name: keyof FlightTuning) => form.elements.namedItem(name) as HTMLInputElement
  const keys = Object.keys(DEFAULT_TUNING) as (keyof FlightTuning)[]
  const download = form.querySelector<HTMLButtonElement>('#export')!
  const height = form.querySelector<HTMLOutputElement>('#height')!
  const velocity = form.querySelector<HTMLOutputElement>('#velocity')!
  const held = form.querySelector<HTMLOutputElement>('#held')!
  const snow = form.querySelector<HTMLOutputElement>('#snow')!
  let run = recordFlight()

  for (const key of keys) field(key).defaultValue = String(DEFAULT_TUNING[key])
  // Keep Space on a focused form control out of the game's window listener.
  form.onkeydown = event => event.stopPropagation()
  form.onsubmit = event => {
    event.preventDefault()
    const settings = { ...DEFAULT_TUNING }
    for (const key of keys) settings[key] = field(key).valueAsNumber
    run = recordFlight(settings)
    canvas.focus()
    restart()
  }
  form.querySelector<HTMLButtonElement>('#defaults')!.onclick = () => {
    form.reset()
    form.requestSubmit()
  }
  download.onclick = () => {
    const trace = run.snapshot()
    const blob = new Blob([JSON.stringify(trace)], { type: 'application/json' })
    const link = document.createElement('a')
    link.download = `flat-${trace.seed}-${trace.measurements.activeTicks}.json`
    link.href = URL.createObjectURL(blob)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 0)
    canvas.focus()
  }

  return {
    get run() { return run },
    retry() { run = recordFlight(run.tuning) },
    draw(state: OrderState) {
      height.value = `${state.y.toFixed(2)} px`
      velocity.value = `${state.vy.toFixed(2)} px/s`
      held.value = `${(run.heldTicks / TICK_HZ).toFixed(2)} s`
      snow.value = `${state.grams.toFixed(2)} g`
      download.disabled = state.tick === 0
    },
  }
}
