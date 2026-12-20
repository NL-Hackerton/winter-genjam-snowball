import assert from 'node:assert/strict'
import { checkAnnouncement, untilResult } from './frames.mjs'

export async function checkNight(page, canvas, reload, capture) {
  const { keyboard, clock } = page
  const menu = () => canvas.getAttribute('aria-label')
  const tap = (x, y) => canvas.tap({ position: { x, y } })
  const ready = async (mode, seed, order, grams) => {
    await clock.fastForward(50)
    await checkAnnouncement(canvas, mode === 'practice'
      ? /^Ready.*Practice.*Seed.*return to the receipt.*score stays the same/s
      : /^Ready.*Night Shift.*Seed.*last serving/s)
    assert.deepEqual(await canvas.evaluate(c => {
      const { mode, seed, order, state } = c.dataset
      const { tick, grams, phase } = JSON.parse(state)
      return [mode, Number(seed), Number(order), grams, phase, tick]
    }), [mode, seed, order, grams, 'ready', 0])
  }
  const melt = async () => {
    await keyboard.press('Space')
    await untilResult(page, canvas)
  }

  // Supply repeatable shift seeds through the browser's entropy source.
  await canvas.evaluate(() => {
    let seed = 2026
    crypto.getRandomValues = array => array.fill(seed++)
  })
  await keyboard.press('Space')
  await ready('ranked', 2026, 1, 100)

  await keyboard.press('Escape')
  await checkAnnouncement(canvas, /Paused.*Resume.*Title/s)
  await keyboard.down('Space')
  await ready('ranked', 2026, 1, 100)
  await keyboard.up('Space')

  // Seed 2026 has a split in section seven. Fly above it with six-tick decisions.
  let held = false
  for (let tick = 0; tick < 2700; tick += 6) {
    const state = await canvas.evaluate(c => JSON.parse(c.dataset.state))
    assert.equal(state.tick, tick)
    const target = tick >= 1800 && tick < 2100 ? 180 : 280
    const puff = state.y + 0.15 * state.vy >= target
    if (puff !== held) {
      if (puff) await keyboard.down('Space')
      else await keyboard.up('Space')
      held = puff
    }
    await clock.fastForward(100)
  }
  await keyboard.up('Space')
  const caught = await menu()
  assert.match(caught, /Served · (\d+) g\nStreak 1 · \1 g\nNext.*End streak & practice/s)
  assert.deepEqual(await canvas.evaluate(() => Object.keys(localStorage)), ['snowball.night.v1'])
  const grams = Number(caught.match(/Served · (\d+)/)[1])
  const carry = Math.max(60, grams)
  await canvas.dblclick({ position: { x: 480, y: 282 } })
  await ready('ranked', 2026, 2, carry)
  await melt()
  const receipt = await menu()
  assert.equal(receipt, [
    'Night Shift', 'Seed 2026', `Streak 1 · ${grams} g`, `Best 1 · ${grams} g`,
    'New Shift [Space]', 'Practice Last [R]', 'Title [T]', 'Sound on [M]', 'No ghost yet',
  ].join('\n'))

  await tap(390, 437)
  await ready('practice', 2026, 2, carry)
  await melt()
  assert.equal(await menu(), receipt)
  await tap(480, 366)
  await ready('ranked', 2027, 1, 100)
  await keyboard.press('Space')
  await clock.fastForward(100)
  await keyboard.press('Escape')
  assert.match(await menu(), /End streak & practice/)
  await keyboard.press('r')
  await ready('practice', 2027, 1, 100)
  await melt()
  assert.ok((await menu()).includes(`Streak 0 · 0 g\nBest 1 · ${grams} g`))
  await tap(622, 437)
  await checkAnnouncement(canvas, /Start.*Night Shift \[N\].*Best streak: 1 customer/s)

  await reload()
  await clock.runFor(250)
  await checkAnnouncement(canvas, new RegExp(`Best streak: 1 customer · ${grams} g`))
  await capture('title-unlocked', 'pt-34')
  await capture('title-night', '4.3')
  await canvas.press('n')
  await checkAnnouncement(canvas, /Ready.*Night Shift/s)
  await keyboard.press('t')
  await checkAnnouncement(canvas, /Start.*Night Shift/s)
  await tap(480, 368)
  await melt()
  assert.ok((await menu()).includes(`Streak 0 · 0 g\nBest 1 · ${grams} g`))
  console.log(`Night shift banked ${grams} g, carried ${carry} g. Practice, new shift, title and reload passed.`)
}
