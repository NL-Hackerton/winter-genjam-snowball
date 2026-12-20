import { readyOrder, type Frame, type OrderState } from './order'
import { campaign } from './routes'

export interface Shift {
  frame: Frame
  portions: readonly number[]
  bests: readonly number[]
}

function readyFrame(): Frame {
  return { order: readyOrder(), accumulator: 0 }
}

export function startShift(bests: readonly number[] = campaign.map(() => 0)): Shift {
  return { frame: readyFrame(), portions: [], bests }
}

export function portion(order: OrderState) {
  if (order.phase === 'melted') return 0
  if (order.phase === 'finished') return Math.max(1, Math.round(order.grams))
}

export function orderResult(shift: Shift) {
  const grams = portion(shift.frame.order)
  const slot = shift.portions.length
  if (grams === undefined || slot >= campaign.length) return
  return { grams, best: Math.max(shift.bests[slot], grams), last: slot === campaign.length - 1 }
}

export function resolveResult(shift: Shift, action: 'retry' | 'settle'): Shift {
  const result = orderResult(shift)
  if (!result) {
    if (action !== 'retry' || shift.frame.order.phase !== 'running') return shift
    return { ...shift, frame: readyFrame() }
  }

  // A retry can set a personal best, but only Next or Finish banks a portion.
  const bests = [...shift.bests]
  bests[shift.portions.length] = result.best
  const portions = action === 'settle' ? [...shift.portions, result.grams] : shift.portions
  const frame = portions.length === campaign.length ? shift.frame : readyFrame()
  return { frame, portions, bests }
}

export function receipt({ portions, bests }: Shift) {
  if (portions.length !== campaign.length) return
  const served = portions.filter(grams => grams > 0).length
  const total = portions.reduce((sum, grams) => sum + grams, 0)
  return { portions, bests, served, total, won: served >= 2 }
}
