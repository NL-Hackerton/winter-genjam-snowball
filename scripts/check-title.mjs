import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { untilResult } from './frames.mjs'

const directory = 'docs/captures/4.3'
const menu = canvas => canvas.getAttribute('aria-label')

async function fit(canvas, width, height) {
  const [w, h, x, y, cw, ch] = await canvas.evaluate(c => {
    const b = c.getBoundingClientRect()
    return [innerWidth, innerHeight, b.x, b.y, b.width, b.height]
  })
  assert.deepEqual([w, h], [width, height])
  const scale = Math.min(w / 960, h / 540)
  assert.ok(Math.abs(cw - 960 * scale) < 1 && Math.abs(ch - 540 * scale) < 1)
  assert.ok(Math.abs(x - (w - cw) / 2) < 1 && Math.abs(y - (h - ch) / 2) < 1)
  assert.ok(x >= 0 && y >= 0 && x + cw <= w + 0.01 && y + ch <= h + 0.01)
}

export async function checkTitle(page, canvas) {
  await fit(canvas, 960, 540)
  const design = await readFile('docs/DESIGN.md', 'utf8')
  const theme = design.match(/^> (Theme: .+)$/m)[1]
  assert.equal((await readFile('itch/page.md', 'utf8')).split('\n')[0], theme)
  assert.equal((await menu(canvas)).split('\n')[1], theme)
  assert.ok((await menu(canvas)).includes('Serve 2 of 3 orders to win. Grams left = score.'))
  assert.match(await menu(canvas), /Night Shift locked\nFinish the 3 orders to unlock/)
  assert.doesNotMatch(await menu(canvas), /Night Shift \[N\]/)
  const clip = await canvas.boundingBox()
  const plume = { ...clip, width: 210, y: clip.y + 320, height: 90 }
  const before = await page.screenshot({ clip: plume })
  await page.clock.runFor(250)
  assert.ok(!before.equals(await page.screenshot({ clip: plume })), 'Title powder must move')
  assert.equal(await canvas.getAttribute('data-tick'), '0')
  await page.screenshot({ clip, path: `${directory}/title.png` })
}

export async function checkFrames(page, canvas, url) {
  const frame = page.locator('iframe')
  const { clock } = page
  const wait = () => clock.runFor(100)
  const state = () => canvas.evaluate(c => JSON.parse(c.dataset.state))
  async function resize(width, height) {
    // The simulated clock can advance before Chromium dispatches its native resize.
    await canvas.evaluate(() => {
      window.frameResized = new Promise(resolve => window.addEventListener('resize', () => resolve(), { once: true }))
    })
    await frame.evaluate((f, size) => Object.assign(f, size), { width, height })
    await canvas.evaluate(() => window.frameResized, undefined, { timeout: 3000 })
    await wait()
    await fit(canvas, width, height)
  }
  async function shot(name) {
    await page.screenshot({ clip: await frame.boundingBox(), path: `${directory}/${name}.png` })
  }
  // Target logical pixels through the actual iframe and letterbox offsets.
  async function point(x, y, mouse = false) {
    const b = await canvas.boundingBox()
    const px = b.x + x * b.width / 960
    const py = b.y + y * b.height / 540
    if (mouse) await page.mouse.click(px, py)
    else await page.touchscreen.tap(px, py)
  }
  async function load(permission = 'allowfullscreen') {
    await page.setContent(`<iframe style="border:0" width="640" height="360" ${permission} src="${url}"></iframe>`)
    await canvas.waitFor({ timeout: 10000 })
    await wait()
    await fit(canvas, 640, 360)
  }
  // Keep the Diner best from checkGhost to exercise the enabled toggle across reloads.
  await load()
  await shot('640x360')
  await point(128, 15, true)
  assert.match(await menu(canvas), /Muted/)
  await point(559, 46)
  assert.match(await menu(canvas), /Ghost off/)
  await load()
  assert.match(await menu(canvas), /Muted.*Ghost off/s)
  await point(480, 294)
  await wait()
  assert.equal((await state()).phase, 'ready')
  await point(480, 270)
  await wait()
  assert.equal((await state()).phase, 'running')
  await page.keyboard.press('Escape')
  await page.keyboard.press('t')
  assert.match(await menu(canvas), /Muted.*Ghost off/s)
  assert.equal(await canvas.evaluate(() => window.audioStats().starts), 0)
  await point(228, 30)
  assert.equal(await canvas.evaluate(() => window.audioStats().loops), 1)
  await point(462, 30)
  await load()
  assert.match(await menu(canvas), /Sound on.*Ghost on.*Fullscreen/s)

  async function fullscreen(active) {
    await point(714, 30)
    await page.waitForFunction(flag => !!document.fullscreenElement === flag, active, { polling: 20, timeout: 3000 })
    const size = page.viewportSize()
    await wait()
    if (active) await fit(canvas, size.width, size.height)
    else await fit(canvas, 640, 360)
    assert.match(await menu(canvas), active ? /Exit full/ : /Fullscreen/)
  }
  await fullscreen(true)
  await fullscreen(false)

  await resize(390, 844)
  const hint = page.frameLocator('iframe').getByText('Rotate for a bigger view', { exact: true })
  const hintBox = await hint.boundingBox()
  const gameBox = await canvas.boundingBox()
  const frameBox = await frame.boundingBox()
  assert.ok(hintBox && hintBox.y > gameBox.y + gameBox.height)
  assert.ok(hintBox.y + hintBox.height <= frameBox.y + frameBox.height)
  await page.screenshot({ clip: frameBox, path: 'docs/captures/pt-34/portrait.png' })
  await shot('390x844')
  await point(462, 30)
  assert.match(await menu(canvas), /Ghost off/)
  await resize(844, 390)
  assert.equal(await hint.isVisible(), false)
  await point(480, 294)
  await wait()
  assert.equal((await state()).phase, 'ready')
  const b = await canvas.boundingBox()
  const finger = { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1 }
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [finger] })
  await wait()
  const lifted = await state()
  assert.ok(lifted.phase === 'running' && lifted.vy < 0)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await wait()
  assert.ok((await state()).vy > lifted.vy)
  await cdp.detach()
  await point(940, 39)
  assert.match(await menu(canvas), /Paused/)
  await point(576, 342)
  await resize(640, 360)
  // A rejected request must leave the title and campaign playable.
  await canvas.evaluate(() => {
    Element.prototype.requestFullscreen = () => Promise.reject(new DOMException('Denied', 'NotAllowedError'))
  })
  await point(714, 30)
  await wait()
  assert.doesNotMatch(await menu(canvas), /Window only|Fullscreen/)
  await point(480, 294, true)
  for (let order = 1; order <= 3; order++) {
    await wait()
    assert.equal(await canvas.getAttribute('data-order'), String(order))
    assert.equal((await state()).tick, 0)
    await point(480, 270)
    await wait()
    assert.equal((await state()).phase, 'running')
    await untilResult(page, canvas)
    assert.match(await menu(canvas), order === 3 ? /Melted.*Finish/s : /Melted.*Next/s)
    await point(574, 342)
  }
  assert.match(await menu(canvas), /Shift receipt.*Night Shift/s)
  await point(480, 405)
  assert.equal(await canvas.getAttribute('data-mode'), 'ranked')
  assert.equal((await state()).tick, 0)
  await load(`allow="fullscreen 'none'"`)
  assert.match(await menu(canvas), /Night Shift/)
  assert.doesNotMatch(await menu(canvas), /Window only|Fullscreen/)
  await point(480, 368)
  assert.equal(await canvas.getAttribute('data-mode'), 'ranked')
  console.log('Title and scaled campaign through ranked Night Shift passed, including fullscreen, denial and rotated touch')
}
