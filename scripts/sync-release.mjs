import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(root, 'dist/plugin.js')
const target = resolve(root, 'plugin.js')
mkdirSync(dirname(target), { recursive: true })
copyFileSync(source, target)
console.log(`release file synced: plugin.js (${(await import('node:fs')).statSync(target).size} bytes)`)
