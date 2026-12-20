import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync,
  renameSync, rmSync, utimesSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { archiveFiles } from './check-itch.mjs'

const output = 'dist-zip/a-snowball-in-hell-web.zip'
mkdirSync('dist-zip', { recursive: true })
const work = mkdtempSync(resolve('dist-zip/candidate-'))
try {
  const archive = join(work, 'game.zip')
  const stage = join(work, 'stage')
  const extracted = join(work, 'itch/uploads/snowball')
  const names = archiveFiles('dist')
  assert.ok(names.includes('index.html'), 'Missing root index.html')

  // Stabilize ZIP metadata without touching the production build.
  cpSync('dist', stage, { recursive: true })
  const timestamp = new Date('1980-01-01T00:00:00Z')
  for (const name of names) {
    const file = join(stage, name)
    chmodSync(file, 0o644)
    utimesSync(file, timestamp, timestamp)
  }
  execFileSync('zip', ['-Xq', archive, ...names], {
    cwd: stage, env: { ...process.env, TZ: 'UTC' },
  })

  mkdirSync(extracted, { recursive: true })
  execFileSync('unzip', ['-q', archive, '-d', extracted])
  execFileSync(process.execPath, ['scripts/check-size.mjs', extracted], { stdio: 'inherit' })
  assert.deepEqual(archiveFiles(extracted), names)
  for (const name of names) {
    assert.ok(readFileSync(join(extracted, name)).equals(readFileSync(join('dist', name))), name)
  }
  execFileSync(process.execPath, ['scripts/check-browser.mjs', '--extracted', extracted], { stdio: 'inherit' })

  // Only replace the last verified upload after the extracted game passes.
  const bytes = readFileSync(archive)
  renameSync(archive, output)
  console.log(`${output} (${bytes.length} bytes), SHA-256 ${createHash('sha256').update(bytes).digest('hex')}`)
} finally {
  rmSync(work, { recursive: true, force: true })
}
