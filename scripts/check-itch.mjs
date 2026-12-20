import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { build } from 'vite'

export function archiveFiles(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => {
      assert.ok(entry.isFile(), `Expected a regular file: ${entry.name}`)
      return relative(root, join(entry.parentPath, entry.name))
    }).sort()
}

// All art and sound are generated. The Vite entry points are the entire upload.
export function checkArchiveAssets(names, urls) {
  const expected = new Set(['index.html'])
  for (const url of urls) {
    assert.match(url, /^\.\/assets\/[\w.-]+\.(js|css)$/, 'Expected a relative Vite URL')
    expected.add(url.slice(2))
  }
  assert.deepEqual(new Set(names), expected, 'Missing or unexpected archive files')
}

async function makeCover(page) {
  const [bundle] = await build({
    configFile: false, logLevel: 'error',
    build: { write: false, lib: { entry: 'scripts/cover.mjs', formats: ['iife'], name: 'cover' } },
  })
  await page.addScriptTag({ content: bundle.output[0].code })
  await page.locator('canvas').screenshot({ path: 'itch/cover.png' })
}

// Three active ticks per frame. Use one palette across the flight to avoid flicker.
export function makeGif(frames) {
  assert.equal(frames.length, 70)
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '20', '-c:v', 'png', '-i', '-',
    '-filter_complex', 'scale=640:360:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none',
    '-loop', '0', '-y', 'itch/refill.gif',
  ], { input: Buffer.concat(frames) })
  // Keep the full capture and reduce only the palette for the itch upload.
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-i', 'itch/refill.gif',
    '-filter_complex', 'split[a][b];[a]palettegen=max_colors=48[p];[b][p]paletteuse=dither=none',
    '-loop', '0', '-y', 'itch/refill-small.gif',
  ])
}

export async function checkItch(page, url, capture) {
  // ImageDecoder needs a secure top-level context. The iframe's parent is about:blank.
  await page.clock.resume()
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(url)
  if (capture) await makeCover(page)
  for (const file of ['cover.png', 'diner-draft.png', 'banquet-split.png', 'receipt.png', 'refill.gif', 'refill-small.gif']) {
    const bytes = await readFile(`itch/${file}`)
    const gif = file.endsWith('.gif')
    // Use the browser's decoder to count and decode real frames, including GIF deltas.
    const info = await page.evaluate(async ({ data, type }) => {
      const decoder = new ImageDecoder({ data: Uint8Array.fromBase64(data), type })
      await decoder.tracks.ready
      const { frameCount, repetitionCount } = decoder.tracks.selectedTrack
      const sizes = new Set()
      for (let frameIndex = 0; frameIndex < frameCount; frameIndex++) {
        const { image } = await decoder.decode({ frameIndex })
        sizes.add(`${image.displayWidth}x${image.displayHeight}`)
        image.close()
      }
      decoder.close()
      return { frameCount, repetitionCount, sizes: [...sizes] }
    }, { data: bytes.toString('base64'), type: gif ? 'image/gif' : 'image/png' })
    assert.deepEqual(info.sizes, [gif ? '640x360' : file === 'cover.png' ? '630x500' : '960x540'], file)
    assert.equal(info.frameCount, gif ? 70 : 1, file)
    if (gif) assert.equal(info.repetitionCount, Infinity, 'GIF must loop forever')
    console.log(`${file} ${info.sizes[0]}, ${info.frameCount} frame(s)${gif ? ', infinite loop' : ''}`)
  }
}
