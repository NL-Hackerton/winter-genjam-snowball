import type { NightScore } from './sim/night'

// A saved zero streak records the unlock even before the first night catch.
const key = 'snowball.night.v1'

export function readNightBest(): NightScore | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (Number.isSafeInteger(saved?.served) && saved.served >= 0
      && Number.isSafeInteger(saved.total) && saved.total >= 0) return saved
  } catch {
    // Storage can be blocked in an embedded game.
  }
}

export function saveNightBest(best: NightScore) {
  try {
    localStorage.setItem(key, JSON.stringify(best))
  } catch {
    // The scene retains the unlock and best for this session.
  }
}
