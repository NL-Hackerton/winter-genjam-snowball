import assert from 'node:assert/strict'
import { checkAnnouncement, frames, untilResult } from './frames.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { checkAudio, observeAudio } from './check-audio.mjs'
import { checkControls, checkRestarts } from './check-controls.mjs'
import { checkGhost } from './check-ghost.mjs'
import { advanceActive, checkImpact } from './check-impact.mjs'
import { checkFrames, checkTitle } from './check-title.mjs'
import { checkNight } from './check-night.mjs'
import { archiveFiles, checkArchiveAssets, checkItch, makeGif } from './check-itch.mjs'

const extracted = process.argv[2] === '--extracted' ? process.argv[3] : undefined
const captureItch = process.argv.includes('--capture-itch')

// Check the actual mint ink in parts of the frame clear of the ball and customer.
async function mintPixels(page, png, rect) {
  return page.evaluate(async ({ image, rect }) => {
    const frame = new Image()
    frame.src = `data:image/png;base64,${image}`
    await frame.decode()
    const c = new OffscreenCanvas(960, 540).getContext('2d')
    c.drawImage(frame, 0, 0)
    const pixels = c.getImageData(...rect).data
    let count = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] < 120 && pixels[i + 1] > 210 && pixels[i + 2] > 190) count++
    }
    return count
  }, { image: png.toString('base64'), rect })
}

// Check the composited frame, including anything that might obscure the ball.
// The Diner rim is less than a pixel wide, so allow antialiasing at both edges.
async function checkGrowth(page, png, y) {
  const visible = await page.evaluate(async ({ image, y }) => {
    const frame = new Image()
    frame.src = `data:image/png;base64,${image}`
    await frame.decode()
    const c = new OffscreenCanvas(960, 540).getContext('2d')
    c.drawImage(frame, 0, 0)
    const top = Math.floor(y) - 34
    const size = 68
    const pixels = c.getImageData(180 - size / 2, top, size, size).data
    let rim = 0
    let ring = 0
    for (let i = 0; i < pixels.length; i += 4) {
      const d = Math.hypot(i / 4 % size + 0.5 - size / 2, top + Math.floor(i / 4 / size) + 0.5 - y)
      const [r, g, b] = pixels.subarray(i, i + 3)
      if (d > 32 && d < 33 && r > 200 && g > 190 && b > 160) rim++
      if (d > 30 && d <= 32 && r < 150 && g > 160 && b > 150) ring++
    }
    return { rim, ring }
  }, { image: png.toString('base64'), y })
  assert.ok(visible.rim > 5 && visible.ring > 40, `Missing cream rim or mint ring: ${JSON.stringify(visible)}`)
}

const server = await preview({
  base: '/itch/uploads/snowball/',
  build: { outDir: extracted ?? 'dist' },
  appType: 'mpa',
  preview: { host: '127.0.0.1', port: 0 },
})

try {
  const browser = await chromium.launch({
    args: process.env.CHROMIUM_SINGLE_PROCESS ? ['--single-process'] : [],
  })
  try {
    await checkGame(browser, server.resolvedUrls.local[0])
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}

async function checkGame(browser, url) {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 1280, height: 960 } })
  try {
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

    if (extracted) {
      await page.route('**/*', route => {
        const target = route.request().url()
        if (target.startsWith(url)) return route.continue()
        errors.push(`Request outside the archive: ${target}`)
        return route.abort()
      })
    }

    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
    if (!extracted) await page.addInitScript(observeAudio)
    await page.setContent(`<iframe allowfullscreen width="960" height="540" src="${url}"></iframe>`)
    const iframe = page.frameLocator('iframe')
    const canvas = iframe.locator('canvas[data-tick]')
    await canvas.waitFor({ timeout: 10000 })
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
    assert.deepEqual(await canvas.evaluate(c => [c.width, c.height]), [960, 540])
    assert.equal(await canvas.getAttribute('data-tick'), '0')
    await checkAnnouncement(canvas, /No ghost yet.*Start/s)
    assert.equal(await iframe.locator('#tuning').isVisible(), false)
    await page.clock.runFor(2000)
    assert.equal(await canvas.getAttribute('data-tick'), '0')

    const capture = async (name, issue = '3.1') => {
      const clip = await canvas.boundingBox()
      assert.deepEqual([clip.width, clip.height], [960, 540])
      return page.screenshot({ clip, path: `docs/captures/${issue}/${name}.png` })
    }
    if (extracted) {
      const assets = await iframe.locator('[src], [href]').evaluateAll(nodes =>
        nodes.map(node => node.getAttribute('src') ?? node.getAttribute('href')))
      checkArchiveAssets(archiveFiles(extracted), assets)
      assert.match(await canvas.getAttribute('aria-label'), /A Snowball in Hell.*Start/s)
      await canvas.press('Space')
      await page.clock.runFor(2000)
      await checkAnnouncement(canvas, /^Ready.*The Diner/s)
      assert.equal(await canvas.getAttribute('data-order'), '1')
      assert.equal(await canvas.getAttribute('data-tick'), '0')
    } else {
      await checkTitle(page, canvas)
      await capture('title-locked', 'pt-34')
      await checkAudio(page, canvas, capture)
      await capture('diner', 'pt-25')
      await checkImpact(page, canvas, capture)
    }
    const flight = () => canvas.evaluate(({ dataset }) => ({
      tick: Number(dataset.tick), y: Number(dataset.y), grams: Number(dataset.grams),
    }))
    await canvas.click()
    await page.clock.runFor(200)
    if (!extracted) await capture('diner', '2.6')
    await checkAnnouncement(canvas, /^In flight.*The Diner/s)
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

    if (extracted) {
      assert.deepEqual(errors, [])
      return
    }

    const result = () => canvas.getAttribute('aria-label')
    const checkReady = async order => {
      await page.clock.runFor(50)
      assert.equal(await canvas.getAttribute('data-order'), String(order))
      assert.deepEqual(await flight(), { tick: 0, y: 280, grams: 100 })
      await checkAnnouncement(canvas, /^Ready.*Hold to lift/s)
    }
    // Skip frames between changes of input, keeping each span at a whole
    // number of milliseconds so the game samples the same ticks.
    const flyTrace = async (name, { changeAt, held, captureTick, effects, recordGif, endTick = 2700 }) => {
      const trace = JSON.parse(await readFile(`docs/traces/${name}.json`, 'utf8'))
      const inputs = trace.inputs.slice(0, endTick)
      if (changeAt !== undefined) inputs.fill(held, changeAt)
      const movie = []
      const clip = recordGif && await canvas.boundingBox()
      for (let i = 0; i < inputs.length;) {
        let end = i + 1
        while (end < inputs.length && inputs[end] === inputs[i]) end++
        if (i < captureTick && captureTick < end) end = captureTick
        // The Diner trace puffs at 600, coasts after 618 and refills in draft two.
        if (recordGif && i >= 600 && i < captureTick) end = Math.min(end, i + 3)
        if (inputs[i]) await page.keyboard.down('Space')
        else await page.keyboard.up('Space')
        const ms = (end - i) * 1000 / 60
        if (effects) await advanceActive(page, canvas, ms)
        else await frames(page.clock, ms)
        if (recordGif && end >= 600 && end <= captureTick) {
          assert.equal((await flight()).tick, end)
          movie.push(await page.screenshot({ clip }))
        }
        if (end === captureTick) {
          const state = await canvas.evaluate(c => JSON.parse(c.dataset.state))
          assert.equal(state.tick, end)
          if (name === 'diner-recovery') {
            assert.equal(state.recovery.draftId, 'draft-3-1')
            assert.ok(state.tick <= 1200 && state.grams > 100)
            const image = effects ? await capture('packing', '3.2') : await capture('diner-growth')
            await checkGrowth(page, image, state.y)
            if (recordGif) {
              makeGif(movie)
              await writeFile('itch/diner-draft.png', image)
            }
            console.log(`Diner draft two, tick ${end}, ${state.grams.toFixed(2)} g`)
          } else {
            assert.ok(state.distance >= 2200 && state.distance < 2800)
            const image = await capture('banquet-split')
            if (captureItch) await writeFile('itch/banquet-split.png', image)
          }
        }
        i = end
      }
      await page.keyboard.up('Space')
      assert.equal((await flight()).tick, endTick)
    }
    const advance = () => canvas.dblclick({ position: { x: 574, y: 342 } })
    const reachBanquet = async dinerGrams => {
      await advance()
      await checkReady(2)
      assert.equal(await canvas.getAttribute('data-portions'), JSON.stringify([dinerGrams]))
      const belowSmith = [650, 397, 300, 23]
      const foundry = await capture('foundry', 'pt-25')
      assert.equal(await mintPixels(page, foundry, belowSmith), 0)
      await canvas.click()
      await page.clock.fastForward(100)
      const launched = await capture('foundry', '2.6')
      assert.ok(await mintPixels(page, launched, belowSmith) > 50, 'Missing opening draft in flight')
      await untilResult(page, canvas)
      assert.match(await result(), /Melted · 0 g/)
      await page.keyboard.press('Enter')
      await checkReady(3)
      await capture('banquet', 'pt-25')
    }
    await untilResult(page, canvas)
    assert.match(await result(), /Melted · 0 g/)
    await page.clock.fastForward(250)
    await capture('melt', '2.6')
    await canvas.click({ position: { x: 354, y: 342 } })
    await checkReady(1)
    await checkControls(page, canvas, capture)
    const serving = () => canvas.evaluate(c => ({
      order: c.dataset.order, seed: c.dataset.seed, state: JSON.parse(c.dataset.state),
      score: c.getAttribute('aria-label').split('\n')[0],
    }))
    await flyTrace('diner-recovery', {
      changeAt: 2565, held: true, captureTick: 807, effects: true, recordGif: captureItch,
    })
    assert.equal(await canvas.getAttribute('data-hits'), '2')
    await checkAnnouncement(canvas, /Served · 42 g.*Next banks 42 g/s)
    const withEffects = await serving()
    await page.keyboard.press('Space')
    assert.deepEqual(await serving(), withEffects)
    await page.clock.fastForward(350)
    await capture('arrival', '2.6')
    await page.clock.fastForward(360)
    await capture('served', '2.6')
    assert.deepEqual(await serving(), withEffects)
    await reachBanquet(42)
    await page.keyboard.down('Space')
    await frames(page.clock, 200)
    await page.keyboard.up('Space')
    await capture('banquet', '2.6')
    await page.keyboard.press('r')
    await checkReady(3)
    await checkRestarts(page, canvas)
    // Reproduce the original 3.1 captures and tick timings without particles or hit-stop.
    const reload = async () => {
      await page.setContent(`<iframe allowfullscreen width="960" height="540" src="${url}?effects=off"></iframe>`)
      await canvas.waitFor({ timeout: 10000 })
    }
    await reload()
    await canvas.press('Space')
    await checkReady(1)
    // Skip the last puff to reproduce the walkthrough's rounded 63 g.
    await flyTrace('diner-recovery', { captureTick: 807, changeAt: 2682, held: false })
    assert.match(await result(), /Served · 63 g/)
    await page.clock.fastForward(200)
    await page.keyboard.press('r')
    await checkReady(1)
    // Hold through the Diner finish and coast through the Banquet finish.
    await flyTrace('diner-recovery', { changeAt: 2565, held: true })
    assert.match(await result(), /Served · 42 g.*Best 63 g.*Next banks 63 g/s)
    assert.deepEqual(await serving(), withEffects)
    console.log('Diner course, seed, final state and 42 g serving matched with effects on and off')
    await page.keyboard.press('r')
    await checkReady(1)
    await page.keyboard.press('Space')
    await untilResult(page, canvas)
    const hits = Number(await canvas.getAttribute('data-hits'))
    assert.ok(hits > 0)
    assert.ok((await result()).includes(`Heat x${hits} -${8 * hits} g · Thrust -0 g · Melt -${Math.round((await flight()).tick * 0.65 / 60)} g`))
    assert.match(await result(), /Melted · 0 g.*Next banks 63 g.*Retry \[R\]\/\[Space\].*Next \[Enter\]/s)
    await reachBanquet(63)
    // At tick 540 the draft starts at screen x 680. Only the guide is mint in front of it.
    const approach = [250, 260, 420, 200]
    await flyTrace('banquet-low', { endTick: 540 })
    const first = await capture('guide', 'pt-25')
    assert.ok(await mintPixels(page, first, approach) > 800, 'Missing first split guide')
    assert.ok(await mintPixels(page, first, [580, 390, 90, 70]) > 100, 'Guide misses the low lane before the draft')
    await page.keyboard.press('r')
    await checkReady(3)
    await flyTrace('banquet-low', { endTick: 540 })
    const retry = await page.screenshot({ clip: await canvas.boundingBox() })
    assert.equal(await mintPixels(page, retry, approach), 0, 'Guide survived retry')
    await page.keyboard.press('r')
    await checkReady(3)
    console.log('Foundry draft appeared on launch and the Banquet low guide appeared only on attempt one')
    await flyTrace('banquet-low', { changeAt: 2406, held: false, captureTick: 660 })
    assert.match(await result(), /Served · 56 g.*Finish/s)
    await advance()
    await page.clock.runFor(50)
    assert.deepEqual((await result()).replace(/ +/g, ' ').split('\n'), [
      'Shift receipt · WIN', 'ORDER SERVED BEST',
      'The Diner 63 g 63 g', 'The Foundry 0 g 0 g', 'The Banquet 56 g 56 g',
      '', 'TOTAL 119 g 2 of 3 served', 'Night Shift [Space]', 'Play Again [R]', 'Title [T]', 'Sound on [M]', 'Ghost on [G]',
    ])
    await checkAnnouncement(canvas, /Shift receipt.*TOTAL 119 g/s)
    const receipt = await capture('win')
    await capture('receipt', 'pt-34')
    if (captureItch) await writeFile('itch/receipt.png', receipt)
    await page.keyboard.press('r')
    await checkReady(1)
    assert.equal(await canvas.getAttribute('data-mode'), 'campaign')
    const openTitle = async () => {
      await canvas.click()
      await page.clock.fastForward(100)
      await page.keyboard.press('Escape')
      await page.keyboard.press('t')
    }
    await openTitle()
    await checkAnnouncement(canvas, /Start.*Night Shift \[N\]\nBest streak: 0 customers · 0 g/s)
    // Start with a locked profile so the earlier win cannot mask a missing loss unlock.
    await canvas.evaluate(() => localStorage.clear())
    await reload()
    await canvas.focus()
    await page.keyboard.press('n')
    await canvas.tap({ position: { x: 480, y: 368 } })
    await checkAnnouncement(canvas, /Night Shift locked\nFinish the 3 orders to unlock/)
    await page.keyboard.press('Space')
    for (let order = 1; order <= 3; order++) {
      await canvas.click()
      await untilResult(page, canvas)
      assert.match(await result(), /Melted · 0 g/)
      await page.keyboard.press('Space')
      assert.match(await result(), /Melted · 0 g/)
      await page.clock.fastForward(300)
      await page.keyboard.press('g')
      await page.keyboard.press('g')
      await page.keyboard.press('Space')
      assert.match(await result(), /Melted · 0 g/)
      await page.clock.fastForward(60)
      await page.keyboard.press('Space')
      await checkReady(order)
      await page.keyboard.press('Space')
      await untilResult(page, canvas)
      await page.keyboard.press('Enter')
      await page.clock.runFor(50)
    }
    assert.match(await result(), /Shift receipt · LOSS.*TOTAL 0 g 0 of 3 served.*Night Shift/s)
    await capture('loss')
    console.log('63 g survived a 42 g retry and melt, 63 + 0 + 56 = 119 g WIN. Space retried, Enter advanced to 0 g LOSS')
    console.log('Ready cards and first split guide saved to docs/captures/pt-25/')
    await checkNight(page, canvas, reload, capture)
    await checkGhost(page, canvas, reload, flyTrace, serving)
    await checkFrames(page, canvas, url)

    await page.setContent(`<iframe allowfullscreen width="960" height="540" src="${url}?tune"></iframe>`)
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
    console.log(`?tune verified live readings, ${n}-tick JSON export and reset to defaults`)
    await checkItch(page, url, captureItch)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
