import assert from 'node:assert/strict'
import { frames } from './frames.mjs'

// Observe real Web Audio in the production iframe, including starts before input.
export function observeAudio() {
  // Headless Chromium can allow autoplay. Force the same suspended start as a
  // locked browser, then require the game's own gesture handler to resume it.
  window.AudioContext = class extends AudioContext {
    constructor(...args) {
      super(...args)
      window.suspended = this.suspend().then(() => this.state)
    }
  }
  const proto = AudioBufferSourceNode.prototype
  const { start, stop } = proto
  const loops = new Set()
  const cues = new Set()
  let starts = 0
  proto.start = function (...args) {
    if (this.context instanceof AudioContext) {
      starts++
      const voices = this.loop ? loops : cues
      voices.add(this)
      this.addEventListener('ended', () => voices.delete(this))
    }
    return start.apply(this, args)
  }
  proto.stop = function (...args) {
    loops.delete(this)
    cues.delete(this)
    return stop.apply(this, args)
  }
  window.audioStats = () => ({
    loops: loops.size, cues: cues.size, starts, state: [...loops][0]?.context.state,
  })
  window.checkWrap = async () => {
    const [track] = loops
    const { length, sampleRate } = track.buffer
    const offline = new OfflineAudioContext(2, length + 512, sampleRate)
    const source = offline.createBufferSource()
    source.buffer = track.buffer
    source.loop = track.loop
    source.connect(offline.destination)
    source.start()
    const output = await offline.startRendering()
    return [0, 1].every(i => {
      const samples = output.getChannelData(i)
      const intro = samples.subarray(0, 512)
      return intro.some(s => Math.abs(s) > .01) && intro.every((s, j) => s === samples[length + j])
    })
  }
}

export async function checkAudio(page, canvas, capture) {
  const { clock, keyboard } = page
  const stats = () => canvas.evaluate(() => window.audioStats())
  const toggle = { position: { x: 759, y: 24 } }
  assert.equal(await canvas.evaluate(() => window.suspended), 'suspended')
  assert.equal((await stats()).starts, 0)
  await canvas.focus()
  await keyboard.down('Space')
  await clock.runFor(300)
  assert.match(await canvas.getAttribute('aria-label'), /^Ready/)
  assert.equal(await canvas.getAttribute('data-tick'), '0')
  assert.equal((await stats()).starts, 1) // Only music until a fresh launch press.
  await keyboard.up('Space')
  await keyboard.down('Space')
  await clock.fastForward(100)
  const launch = await stats()
  assert.equal(launch.state, 'running')
  assert.equal(launch.loops, 1)
  assert.equal(launch.starts, 3) // Music, order bell and first puff.
  assert.ok(await canvas.evaluate(() => window.checkWrap()), 'Stereo track failed to wrap')
  await keyboard.up('Space')
  await keyboard.press('Escape')
  const visibility = hidden => canvas.evaluate((_, hidden) => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  const expectState = async state => {
    for (let i = 0; i < 50; i++) {
      if ((await stats()).state === state) return
      await page.waitForTimeout(10)
    }
    assert.equal((await stats()).state, state)
  }
  await expectState('suspended')
  await visibility(true)
  await visibility(false)
  await expectState('suspended')
  await keyboard.press('t')
  await expectState('running')
  await visibility(true)
  await expectState('suspended')
  await visibility(false)
  await expectState('running')
  await canvas.evaluate(() => { delete document.hidden })
  await clock.fastForward(50)
  assert.match(await canvas.getAttribute('aria-label'), /A Snowball in Hell/)
  assert.equal((await stats()).starts, launch.starts)

  await keyboard.press('Space')
  await keyboard.down('Space')
  await frames(clock, 300)
  assert.equal((await stats()).loops, 1)
  await capture('flight', '3.3')
  await canvas.tap(toggle)
  await frames(clock, 150)
  const silent = await stats()
  assert.equal(silent.loops, 0)
  assert.equal(silent.cues, 0)
  await capture('muted', '3.3')
  await frames(clock, 600) // Includes a damaging hit with thrust held.
  assert.equal(await canvas.getAttribute('data-hits'), '1')
  await keyboard.up('Space')
  await keyboard.press('r')
  await clock.fastForward(50)
  assert.deepEqual(await stats(), silent)

  await keyboard.press('m')
  await canvas.click(toggle)
  assert.equal((await stats()).loops, 0)
  await canvas.tap(toggle)
  await clock.fastForward(50)
  assert.equal((await stats()).loops, 1)
  assert.equal((await stats()).starts, silent.starts + 2)
  assert.equal(await canvas.getAttribute('data-tick'), '0')
  console.log('Audio unlocked, one loop across title and flight, mute silenced all sources through hit and retry')
}
