import assert from 'node:assert/strict'
import { frames } from './frames.mjs'

export async function checkGhost(page, canvas, reload, flyTrace, serving) {
  const { keyboard, clock } = page
  const load = async () => {
    await reload()
    await canvas.press('Space')
    await clock.fastForward(50)
  }
  const retry = async () => {
    await keyboard.press('r')
    await clock.fastForward(50)
    assert.equal(await canvas.getAttribute('data-tick'), '0')
  }
  // At tick 9 the ball is 30 px into the course. Crop the path ahead of it,
  // excluding the HUD, the player's ball and the toggle itself.
  const path = async () => {
    await keyboard.press('Space')
    await frames(clock, 150)
    assert.equal(await canvas.getAttribute('data-tick'), '9')
    const { x, y } = await canvas.boundingBox()
    const image = await page.screenshot({ clip: { x: x + 230, y: y + 120, width: 240, height: 270 } })
    await retry()
    return image
  }

  await canvas.evaluate(() => localStorage.clear())
  await load()
  assert.match(await canvas.getAttribute('aria-label'), /No ghost yet/)
  const empty = await path()
  await flyTrace('diner-recovery', {})
  const saved = () => canvas.evaluate(() => JSON.parse(localStorage.getItem('snowball.ghost.1')))
  const best = await saved()
  assert.equal(best.served, 62)
  assert.equal(best.samples.length, 451)

  await load()
  assert.match(await canvas.getAttribute('aria-label'), /Ghost on/)
  const visible = await path()
  assert.ok(!visible.equals(empty), 'Missing ghost on reload')
  const inputs = { changeAt: 2565, held: true }
  await flyTrace('diner-recovery', inputs)
  const shown = await serving()
  assert.match(await canvas.getAttribute('aria-label'), /Served · 42 g.*Best 62 g/s)
  await retry()
  await canvas.tap({ position: { x: 875, y: 24 } })
  await clock.fastForward(100)
  assert.equal(await canvas.getAttribute('data-tick'), '0')
  assert.ok((await path()).equals(empty), 'Ghost still visible while off')
  await flyTrace('diner-recovery', inputs)
  assert.deepEqual(await serving(), shown)
  assert.deepEqual(await saved(), best)
  await retry()
  await keyboard.press('g')
  assert.ok((await path()).equals(visible), 'Ghost did not return')

  // Deny even reading window.localStorage before the game boots.
  await page.addInitScript(() => {
    if (location.search === '?effects=off') {
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Blocked', 'SecurityError') },
      })
    }
  })
  await load()
  // Preference writes must also work in memory when the iframe blocks storage.
  await keyboard.press('m')
  assert.ok((await path()).equals(empty))
  assert.equal(await canvas.evaluate(() => window.audioStats().loops), 0)
  await flyTrace('diner-recovery', {})
  await keyboard.press('g')
  await retry()
  assert.ok((await path()).equals(empty), 'Ghost setting lost on retry')
  await keyboard.press('g')
  assert.ok((await path()).equals(visible), 'Missing memory-only ghost')
  console.log('Diner ghost reloaded, 451 samples, identical 42 g with ghost on/off, blocked storage retry passed')
}
