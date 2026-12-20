import { START_G } from './sim/constants'
import { matchingGhost, type Ghost } from './sim/ghost'
import type { Route } from './sim/routes'

const key = (order: number) => `snowball.ghost.${order}`

export function readCampaignGhost(route: Route) {
  try {
    const saved = JSON.parse(localStorage.getItem(key(route.number)) ?? 'null')
    return matchingGhost(saved, route, START_G)
  } catch {
    // A blocked store or unreadable entry leaves just this slot empty.
  }
}

export function saveCampaignGhost(ghost: Ghost) {
  try {
    localStorage.setItem(key(ghost.order), JSON.stringify(ghost))
  } catch {
    // The scene keeps the catch for retries even when storage is full or blocked.
  }
}
