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

    await canvas.click()
    await page.clock.runFor(200)
    const tick = Number(await canvas.getAttribute('data-tick'))
    assert.ok(tick >= 11 && tick <= 13, `Unexpected tick after launch: ${tick}`)
    assert.deepEqual(errors, [])
    console.log(`${url} loaded in iframe, 960×540, idle tick 0, launch tick ${tick}`)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
