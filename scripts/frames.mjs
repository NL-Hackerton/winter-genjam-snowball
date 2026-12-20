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
    assert.doesNotMatch(menu, /Paused/)
    if (/^(Melted|Served|Night Shift)/.test(menu)) return
  }
  assert.fail('No result after 50 seconds')
}

export async function checkAnnouncement(canvas, expected) {
  const [role, label, live] = await canvas.evaluate(c => [
    c.getAttribute('role'), c.getAttribute('aria-label'),
    document.querySelector('[aria-live="polite"]')?.textContent,
  ])
  assert.equal(role, 'img')
  assert.match(label, expected)
  assert.equal(live, label)
}
