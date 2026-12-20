import assert from 'node:assert/strict'

// Playwright's fastForward fires just one animation frame. Keep normal flights
// within the production cap and reserve larger jumps for explicit gap checks.
export async function frames(clock, ms) {
  while (ms > 100) {
    await clock.fastForward(100)
    ms -= 100
  }
  if (ms > 0) await clock.fastForward(ms)
}

export async function untilResult(page, canvas) {
  for (let i = 0; i < 500; i++) {
    await page.clock.fastForward(100)
    const menu = await canvas.getAttribute('aria-label')
    if (menu) {
      assert.doesNotMatch(menu, /Paused/)
      return
    }
  }
  assert.fail('No result after 50 seconds')
}
