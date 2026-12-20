import assert from 'node:assert/strict'
import { checkAnnouncement, frames, untilResult } from './frames.mjs'
import { advanceActive } from './check-impact.mjs'

const state = canvas => canvas.evaluate(c => JSON.parse(c.dataset.state))

export async function checkControls(page, canvas, capture) {
  const { clock, keyboard, mouse } = page
  const bounds = await canvas.boundingBox()
  const finger = { x: bounds.x + 480, y: bounds.y + 270, id: 1 }
  const cdp = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const ready = await state(canvas)
  const retry = async () => {
    await keyboard.press('r')
    await clock.fastForward(50)
    assert.deepEqual(await state(canvas), ready)
  }

  await mouse.move(finger.x, finger.y)
  const devices = [
    [() => keyboard.down('Space'), () => keyboard.up('Space')],
    [() => mouse.down(), () => mouse.up()],
    [() => touch('touchStart', finger), () => touch('touchEnd')],
  ]
  let reference
  for (const [down, up] of devices) {
    const states = []
    for (const duration of [150, 250, 100, 400]) {
      if (states.length % 2 === 0) await down()
      else await up()
      await frames(clock, duration)
      states.push(await state(canvas))
    }
    assert.equal(states.at(-1).tick, 54)
    reference ??= states
    assert.deepEqual(states, reference)
    await retry()

    await down()
    await up()
    await clock.fastForward(100)
    const tap = await state(canvas)
    assert.equal(tap.tick, 6)
    assert.ok(Math.abs(tap.grams - (100 - (6 * 0.65 + 2.4) / 60)) < 1e-9)
    await retry()
  }

  // Holding Resume works identically with a captured mouse or touch.
  for (const [down, up] of devices.slice(1)) {
    await keyboard.press('Space')
    await frames(clock, 500)
    const falling = await state(canvas)
    await keyboard.press('Escape')
    await down()
    await frames(clock, 600)
    assert.deepEqual(await state(canvas), falling)
    await frames(clock, 100)
    await up()
    assert.ok(Math.abs(falling.grams - (await state(canvas)).grams - 6 * 3.05 / 60) < 1e-9)
    await retry()
  }

  // Click Resume, then press again at the same point before the countdown ends.
  await keyboard.press('Space')
  await frames(clock, 500)
  const falling = await state(canvas)
  await keyboard.press('Escape')
  await checkAnnouncement(canvas, /Paused.*Sound on \[M\]/s)
  await keyboard.press('m')
  await checkAnnouncement(canvas, /Paused.*Muted \[M\]/s)
  await keyboard.press('m')
  await checkAnnouncement(canvas, /Paused.*Sound on \[M\]/s)
  await mouse.click(finger.x, finger.y)
  await frames(clock, 200)
  await mouse.down({ clickCount: 2 })
  await frames(clock, 400)
  assert.deepEqual(await state(canvas), falling)
  await frames(clock, 100)
  await mouse.up({ clickCount: 2 })
  const held = await state(canvas)
  assert.equal(held.tick, falling.tick + 6)
  assert.ok(Math.abs(falling.grams - held.grams - 6 * 3.05 / 60) < 1e-9)
  await retry()

  await touch('touchStart', finger)
  await touch('touchCancel')
  await clock.fastForward(100)
  assert.deepEqual(await state(canvas), ready)
  await touch('touchStart', finger)
  await frames(clock, 150)
  const second = { x: bounds.x + 870, y: bounds.y + 30, id: 2 }
  await touch('touchStart', finger, second)
  await touch('touchCancel')
  await frames(clock, 250)
  assert.deepEqual(await state(canvas), reference[1])
  await retry()

  // Mouse capture keeps the hold outside the iframe and delivers the release there.
  await mouse.down()
  await mouse.move(1100, 270)
  await frames(clock, 150)
  assert.deepEqual(await state(canvas), reference[0])
  await mouse.up()
  await frames(clock, 250)
  assert.deepEqual(await state(canvas), reference[1])
  await retry()

  await keyboard.down('Space')
  await frames(clock, 150)
  await mouse.click(1100, 270)
  await checkAnnouncement(canvas, /^Paused\nResume.*Retry.*Title/s)
  await clock.fastForward(30000)
  await canvas.focus()
  await clock.fastForward(1000)
  assert.deepEqual(await state(canvas), reference[0])
  await canvas.click({ position: { x: 480, y: 272 } })
  await keyboard.down('Space') // Auto-repeat from the old hold must not re-engage thrust.
  await frames(clock, 600)
  assert.deepEqual(await state(canvas), reference[0])
  await frames(clock, 250)
  assert.deepEqual(await state(canvas), reference[1])
  await keyboard.up('Space')

  // The countdown consumes no ticks. A tap released during it cannot leak thrust.
  await clock.fastForward(15)
  await keyboard.press('Escape')
  await clock.fastForward(10000)
  await keyboard.press('Space')
  await frames(clock, 500)
  await checkAnnouncement(canvas, /Resuming/)
  assert.deepEqual(await state(canvas), reference[1])
  await frames(clock, 200)
  const resumed = await state(canvas)
  assert.equal(resumed.tick, 30)
  assert.ok(Math.abs(reference[1].grams - resumed.grams - 6 * 0.65 / 60) < 1e-9)

  // Pause while falling, then hold Resume all the way into the first six active ticks.
  assert.ok(resumed.vy > 0)
  await keyboard.press('Escape')
  await keyboard.down('Space')
  await frames(clock, 600)
  assert.deepEqual(await state(canvas), resumed)
  await frames(clock, 100)
  await keyboard.up('Space')
  const powered = await state(canvas)
  assert.equal(powered.tick, 36)
  assert.ok(powered.vy < resumed.vy)
  assert.ok(Math.abs(resumed.grams - powered.grams - 6 * 3.05 / 60) < 1e-9)
  await canvas.tap({ position: { x: 870, y: 30 } })
  await checkAnnouncement(canvas, /^Paused\nResume/)
  await canvas.tap({ position: { x: 384, y: 342 } })
  await clock.fastForward(500)
  assert.deepEqual(await state(canvas), ready)
  await canvas.tap({ position: { x: 198, y: 24 } })
  await checkAnnouncement(canvas, /Paused.*Title/s)
  await keyboard.press('Escape')
  assert.deepEqual(await state(canvas), ready)
  await keyboard.press('t')
  await checkAnnouncement(canvas, /Start/)
  await keyboard.press('Space')
  // Retrying mid-hold releases capture. Only a fresh key tap can power the next flight.
  await touch('touchStart', finger)
  await frames(clock, 150)
  await retry()
  await keyboard.press('Space')
  await clock.fastForward(100)
  assert.ok(Math.abs((await state(canvas)).grams - (100 - (6 * 0.65 + 2.4) / 60)) < 1e-9)
  await touch('touchEnd')
  await keyboard.press('Escape')
  await canvas.tap({ position: { x: 576, y: 342 } })
  assert.match(await canvas.getAttribute('aria-label'), /Start/)
  await keyboard.down('Space')
  await clock.fastForward(500)
  assert.deepEqual(await state(canvas), ready)
  await keyboard.up('Space')
  // A hitch should consume at most six ticks. A longer gap pauses before sampling.
  await keyboard.down('Space')
  await clock.fastForward(100)
  await clock.fastForward(250)
  const capped = await state(canvas)
  assert.equal(capped.tick, 12)
  await clock.fastForward(251)
  await checkAnnouncement(canvas, /^Paused: the game lost a moment\nResume/)
  await capture('auto-pause', 'pt-34')
  await keyboard.press('m')
  await checkAnnouncement(canvas, /^Paused: the game lost a moment\nResume.*Muted/s)
  await keyboard.press('m')
  assert.deepEqual(await state(canvas), capped)
  await keyboard.up('Space')
  await retry()
  await keyboard.press('Escape')
  await checkAnnouncement(canvas, /^Paused\nResume/)
  await keyboard.press('Escape')

  await keyboard.press('Space')
  await clock.fastForward(100)
  await mouse.move(bounds.x + 73, bounds.y + 24)
  for (const clickCount of [1, 2, 3]) {
    await mouse.down({ clickCount })
    await mouse.up({ clickCount })
    await clock.fastForward(50)
    assert.equal((await state(canvas)).tick, clickCount === 3 ? 3 : 0)
  }
  await retry()
  await cdp.detach()
  console.log('Space, mouse and touch matched through 54 ticks. Tap, capture, cancel, blur and resume passed.')
}

export async function checkRestarts(page, canvas) {
  const { clock, keyboard } = page
  const snapshot = () => canvas.evaluate(c => ({
    order: Number(c.dataset.order), seed: Number(c.dataset.seed), portions: JSON.parse(c.dataset.portions),
    state: JSON.parse(c.dataset.state), menu: c.getAttribute('aria-label'),
  }))
  const ready = await snapshot()
  assert.equal(ready.order, 3)
  assert.equal(ready.seed, 2026)
  assert.deepEqual(ready.portions, [42, 0])
  assert.equal(ready.state.phase, 'ready')
  const clip = await canvas.boundingBox()
  const image = await page.screenshot({ clip })
  for (const phase of ['running', 'melted']) {
    const times = []
    for (let i = 0; i < 10; i++) {
      // Three puffs reach the first Banquet drift and leave the ball packing in the draft.
      for (let puff = 0; puff < 3; puff++) {
        await keyboard.down('Space')
        await advanceActive(page, canvas, 500)
        await keyboard.up('Space')
        await advanceActive(page, canvas, 3500)
      }
      const packing = await state(canvas)
      assert.ok(packing.recovery?.grams > 0)
      assert.deepEqual(packing.claimedDrifts, ['split-3-3'])
      await keyboard.down('Space')
      if (phase === 'melted') {
        await untilResult(page, canvas)
        assert.match(await canvas.getAttribute('aria-label'), /Melted.*Retry/s)
      }
      assert.equal((await state(canvas)).phase, phase)

      // Use live frames and Node's monotonic clock for latency, including input dispatch
      // and two animation frames so the ready canvas has had a chance to paint.
      await clock.resume()
      const start = performance.now()
      if (i % 2 === 0) await keyboard.press('r')
      else await canvas.click({ position: phase === 'running' ? { x: 80, y: 30 } : { x: 354, y: 342 } })
      await canvas.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      const ms = performance.now() - start
      assert.ok(ms < 500, `${phase} retry ${i + 1} took ${ms} ms`)
      times.push(ms.toFixed(1))
      assert.deepEqual(await snapshot(), ready)
      assert.ok(image.equals(await page.screenshot({ clip })), 'Ready canvas changed on retry')
      await clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
      await keyboard.down('Space')
      await clock.fastForward(100)
      assert.deepEqual(await snapshot(), ready)
      await keyboard.up('Space')
    }
    console.log(`${phase} → Banquet ready (ms): ${times.join(', ')}`)
  }
}
