import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({
  base: '/itch/uploads/snowball/',
  appType: 'mpa',
  preview: { host: '127.0.0.1', port: 0 },
})

try {
  const browser = await chromium.launch({
    args: process.env.CHROMIUM_SINGLE_PROCESS ? ['--single-process'] : [],
  })
  try {
    const page = await browser.newPage()
    const url = server.resolvedUrls.local[0]
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.on('requestfailed', req => errors.push(`Failed to load ${req.url()}`))
    page.on('response', res => {
      if (res.status() >= 400 || !res.url().startsWith(url)) {
        errors.push(`${res.status()} ${res.url()}`)
      }
    })

    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
    await page.setContent(`<iframe width="960" height="540" src="${url}"></iframe>`)
    const iframe = page.frameLocator('iframe')
    const canvas = iframe.locator('canvas[data-tick]')
    await canvas.waitFor({ timeout: 10000 })
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    assert.deepEqual(await canvas.evaluate(c => [c.width, c.height]), [960, 540])
    assert.equal(await canvas.getAttribute('data-tick'), '0')
    assert.equal(await iframe.locator('#tuning').isVisible(), false)
    await page.clock.runFor(2000)
    assert.equal(await canvas.getAttribute('data-tick'), '0')

    const flight = () => canvas.evaluate(({ dataset }) => ({
      tick: Number(dataset.tick), y: Number(dataset.y), grams: Number(dataset.grams),
    }))
    await canvas.click()
    await page.clock.runFor(200)
    const coast = await flight()
    const { tick } = coast
    assert.ok(tick >= 11 && tick <= 13, `Unexpected tick after launch: ${tick}`)
    assert.ok(coast.y > 280)
    assert.ok(Math.abs(coast.grams - (100 - (0.65 * tick + 2.4) / 60)) < 1e-9)

    await page.keyboard.down('Space')
    await page.clock.runFor(250)
    const lift = await flight()
    assert.ok(lift.y < 280)
    assert.ok(Math.abs(coast.grams - lift.grams - (lift.tick - tick) * 3.05 / 60) < 1e-9)
    await page.keyboard.up('Space')
    await page.clock.runFor(800)
    const fall = await flight()
    assert.ok(fall.y > lift.y)
    assert.ok(Math.abs(lift.grams - fall.grams - (fall.tick - lift.tick) * 0.65 / 60) < 1e-9)
    // Coasting into the Diner's first flame burns 8 g before the flat floor could.
    await page.clock.runFor(500)
    const flame = await flight()
    assert.ok(flame.y < 405)
    assert.ok(Math.abs(fall.grams - flame.grams - (flame.tick - fall.tick) * 0.65 / 60 - 8) < 1e-9)
    console.log(`${url} loaded in iframe, 960×540, idle tick 0, launch tick ${tick}, Diner flame hit`)

    await page.setContent(`<iframe width="960" height="540" src="${url}?tune"></iframe>`)
    await canvas.waitFor({ timeout: 10000 })
    const form = iframe.locator('#tuning')
    const readings = () => form.locator('output').allTextContents()
    const field = key => form.locator(`input[name="${key}"]`)
    const defaults = { GRAVITY: 720, THRUST: 2200, PASSIVE_MELT: 0.65, THRUST_MELT: 2.4 }
    const tuning = { GRAVITY: 600, THRUST: 1800, PASSIVE_MELT: 0.4, THRUST_MELT: 1.8 }
    const ready = ['280.00 px', '0.00 px/s', '0.00 s', '100.00 g']
    assert.deepEqual(await readings(), ready)
    for (const [key, value] of Object.entries(tuning)) {
      assert.equal(await field(key).inputValue(), String(defaults[key]))
      await field(key).fill(String(value))
    }
    await form.getByRole('button', { name: 'Apply & restart' }).click()
    await page.clock.runFor(100)
    assert.equal((await flight()).tick, 0)
    await canvas.click()
    await page.clock.runFor(100)
    // Holding a control after the launch tap must not register more thrust.
    await field('GRAVITY').hover()
    await page.mouse.down()
    await page.clock.runFor(100)
    await page.mouse.up()
    const tuned = await flight()
    const n = tuned.tick
    assert.ok(n >= 11 && n <= 13)
    const vy = -20 + 10 * (n - 1)
    assert.ok(Math.abs(tuned.y - (280 + n * (-20 + vy) / 120)) < 1e-9)
    assert.ok(Math.abs(tuned.grams - (100 - (0.4 * n + 1.8) / 60)) < 1e-9)
    assert.deepEqual(await readings(), [
      `${tuned.y.toFixed(2)} px`, `${vy.toFixed(2)} px/s`, '0.02 s', `${tuned.grams.toFixed(2)} g`,
    ])

    // Unapplied edits must not change the current trace.
    await field('GRAVITY').fill('900')
    const downloading = page.waitForEvent('download', { timeout: 5000 })
    await form.locator('#export').click()
    const download = await downloading
    const trace = JSON.parse(await readFile(await download.path(), 'utf8'))
    assert.equal(trace.course, '9 × flat')
    assert.equal(trace.seed, 2026)
    assert.deepEqual(trace.tuning, tuning)
    assert.deepEqual(trace.inputs, Array.from({ length: n }, (_, i) => i === 0))
    assert.deepEqual(trace.events, [])
    assert.deepEqual(trace.measurements, {
      activeTicks: n, heldTicks: 1, hits: 0, gramsGained: 0,
      gramsLost: 100 - tuned.grams, finalGrams: tuned.grams,
    })
    assert.deepEqual(trace.finalState, {
      ...tuned, vy, phase: 'running', distance: n * 200 / 60, nextHitTick: 0, hit: false,
    })

    await form.getByRole('button', { name: 'Reset defaults' }).click()
    await page.clock.runFor(100)
    for (const [key, value] of Object.entries(defaults)) {
      assert.equal(await field(key).inputValue(), String(value))
    }
    assert.deepEqual(await readings(), ready)
    assert.equal(await form.locator('#export').isDisabled(), true)
    await page.keyboard.down('Space')
    await page.clock.runFor(100)
    await page.keyboard.up('Space')
    const reset = await flight()
    assert.ok(reset.tick > 0 && reset.y < 280)
    assert.ok(Math.abs(reset.grams - (100 - reset.tick * 3.05 / 60)) < 1e-9)
    assert.deepEqual(errors, [])
    console.log(`?tune verified live readings, ${n}-tick JSON export and reset to defaults`)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
