import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { titleLines } from '../src/art/title'
import { checkArchiveAssets } from './check-itch.mjs'

test('the itch opening line matches the title, design and README verbatim', () => {
  const [opening] = readFileSync('itch/page.md', 'utf8').split(/\r?\n/)
  const design = readFileSync('docs/DESIGN.md', 'utf8')
  expect(opening).toBe(titleLines[1])
  expect(design.split(/\r?\n/)).toContain(`> ${opening}`)
  expect(readFileSync('README.md', 'utf8').split(/\r?\n/)).toContain(opening)
})

test('itch stills have PNG headers, the requested sizes and distinct screenshot hashes', () => {
  function png(name, width, height) {
    const bytes = readFileSync(`itch/${name}.png`)
    expect(bytes.subarray(0, 16).toString('hex')).toBe('89504e470d0a1a0a0000000d49484452')
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([width, height])
    return createHash('sha256').update(bytes).digest('hex')
  }
  png('cover', 630, 500)
  expect(readFileSync('docs/captures/4.4/cover.png').equals(readFileSync('itch/cover.png'))).toBe(true)
  const hashes = ['diner-draft', 'banquet-split', 'receipt'].map(name => png(name, 960, 540))
  expect(new Set(hashes).size).toBe(3)
})

test('the refill clip has a 640×360 GIF89a logical screen', () => {
  const gif = readFileSync('itch/refill.gif')
  expect(gif.toString('latin1', 0, 6)).toBe('GIF89a')
  expect([gif.readUInt16LE(6), gif.readUInt16LE(8)]).toEqual([640, 360])
})

test('both pages embed the refill loop under the 2.5 MB upload budget', () => {
  const clip = readFileSync('itch/refill-small.gif')
  expect(clip.toString('latin1', 0, 6)).toBe('GIF89a')
  expect(clip.length).toBeLessThan(2_500_000)
  expect(readFileSync('itch/page.md', 'utf8')).toMatch(/^.+\r?\n\r?\n!\[.*\]\(refill-small\.gif\)/)
  expect(readFileSync('README.md', 'utf8')).toMatch(/!\[.*\]\(itch\/refill-small\.gif\)/)
})

test('the upload contains the root page and exactly its relative local assets', () => {
  const files = ['index.html', 'assets/game.js', 'assets/game.css']
  const urls = ['./assets/game.js', './assets/game.css']
  checkArchiveAssets(files, urls)
  expect(() => checkArchiveAssets(files.slice(1), urls)).toThrow()
  expect(() => checkArchiveAssets(files.slice(0, 2), urls)).toThrow()
  expect(() => checkArchiveAssets([...files, 'cover.png'], urls)).toThrow()
  for (const prefix of ['/', '../', '//host/', 'https://host/']) {
    expect(() => checkArchiveAssets(files, [prefix + 'assets/game.js', urls[1]])).toThrow(/relative/)
  }
})
