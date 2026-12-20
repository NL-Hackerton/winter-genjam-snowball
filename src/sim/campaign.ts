import { readyOrder, type Frame, type OrderState } from './order'
import { campaign } from './routes'

export interface Shift {
  frame: Frame
  portions: readonly number[]
  slotBest: number
  bests: readonly number[]
}

function readyFrame(): Frame {
  return { order: readyOrder(), accumulator: 0 }
}

export function startShift(bests: readonly number[] = campaign.map(() => 0)): Shift {
  return { frame: readyFrame(), portions: [], slotBest: 0, bests }
}

export function portion(order: OrderState) {
  if (order.phase === 'melted') return 0
  if (order.phase === 'finished') return Math.max(1, Math.round(order.grams))
}

export function orderResult(shift: Shift) {
  const grams = portion(shift.frame.order)
  const slot = shift.portions.length
  if (grams === undefined || slot >= campaign.length) return
  const kept = Math.max(shift.slotBest, grams)
  return { grams, kept, best: Math.max(shift.bests[slot], kept), last: slot === campaign.length - 1 }
}

export function resolveResult(shift: Shift, action: 'retry' | 'settle'): Shift {
  const result = orderResult(shift)
  if (!result) {
    if (action !== 'retry' || shift.frame.order.phase !== 'running') return shift
    return { ...shift, frame: readyFrame() }
  }

  // A stored personal best can predate this shift. Only this slot's catches count.
  const bests = [...shift.bests]
  bests[shift.portions.length] = result.best
  if (action === 'retry') return { ...shift, frame: readyFrame(), slotBest: result.kept, bests }
  const portions = [...shift.portions, result.kept]
  const frame = portions.length === campaign.length ? shift.frame : readyFrame()
  return { frame, portions, slotBest: 0, bests }
}

export function servedCount({ portions, slotBest }: Shift) {
  return portions.filter(grams => grams > 0).length + Number(slotBest > 0)
}

export function receipt(shift: Shift) {
  const { portions, bests } = shift
  if (portions.length !== campaign.length) return
  const served = servedCount(shift)
  const total = portions.reduce((sum, grams) => sum + grams, 0)
  return { portions, bests, served, total, won: served >= 2 }
}
