import assert from 'node:assert/strict'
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
    const canvas = page.frameLocator('iframe').locator('canvas[data-tick]')
    await canvas.waitFor({ timeout: 10000 })
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    assert.deepEqual(await canvas.evaluate(c => [c.width, c.height]), [960, 540])
    assert.equal(await canvas.getAttribute('data-tick'), '0')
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
    assert.deepEqual(errors, [])
    console.log(`${url} loaded in iframe, 960×540, idle tick 0, launch tick ${tick}`)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
