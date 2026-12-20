import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2] ?? 'dist'
const budget = 8 * 1024 * 1024
let bytes = 0
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (entry.isFile()) bytes += statSync(join(entry.parentPath, entry.name)).size
}

console.log(`${root}/ contains ${bytes} of ${budget} bytes`)
if (bytes > budget) throw new Error('Build exceeds the 8 MiB budget')
