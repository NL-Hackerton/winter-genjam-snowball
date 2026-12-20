import assert from 'node:assert/strict'
import { frames } from './frames.mjs'

// Hold the same input across any stops encountered inside a scripted span.
export async function advanceActive(page, canvas, ms) {
  const hits = () => canvas.evaluate(c => Number(c.dataset.hits))
  let count = await hits()
  await frames(page.clock, ms)
  for (let next = await hits(); next > count; next = await hits()) {
    await frames(page.clock, (next - count) * 60)
    count = next
  }
}

export async function checkImpact(page, canvas, capture) {
  const { clock, keyboard } = page
  const state = () => canvas.evaluate(c => JSON.parse(c.dataset.state))
  const clip = await canvas.boundingBox()
  const ready = await page.screenshot({ clip })
  const retry = async () => {
    await keyboard.press('r')
    await clock.fastForward(50)
    assert.equal(await canvas.getAttribute('data-hits'), '0')
    assert.ok(ready.equals(await page.screenshot({ clip })), 'Effects survived retry')
  }
  await keyboard.down('Space')
  await frames(clock, 350)
  await capture('thrust', '3.2')
  await frames(clock, 480)
  const ceiling = await state()
  assert.equal(ceiling.impact.y, 60)
  assert.equal(ceiling.tick, 49)
  await keyboard.up('Space')
  await retry()

  await keyboard.press('Space')
  await frames(clock, 950)
  const hit = await state()
  assert.equal(hit.tick, 57)
  assert.equal(hit.impact.y, 500)
  assert.ok(Math.abs(hit.grams - (100 - 8 - (57 * 0.65 + 2.4) / 60)) < 1e-9)
  await capture('impact', '3.2')
  const crop = (x, y, width, height) => page.screenshot({
    clip: { x: clip.x + x, y: clip.y + y, width, height },
  })
  const hud = () => crop(0, 0, 960, 45)
  const percent = () => crop(146, 401, 68, 26)
  const world = () => crop(320, 100, 450, 260)
  const before = [await hud(), await percent(), await world()]
  await clock.fastForward(60)
  assert.deepEqual(await state(), hit)
  assert.ok(before[0].equals(await hud()), 'HUD moved during shake')
  assert.ok(before[1].equals(await percent()), 'Percentage moved during shake')
  assert.ok(!before[2].equals(await world()), 'World did not shake')
  await frames(clock, 120)
  assert.equal((await state()).tick, 64)
  assert.equal(await canvas.getAttribute('data-hits'), '1')
  await retry()
  console.log('Ceiling and floor hits, 60 ms stop, fixed HUD during shake and clean retry passed')
}
