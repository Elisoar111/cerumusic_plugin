import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(root, 'dist/plugin-signed.js')
const target = resolve(root, 'plugin.js')
const publicKey = resolve(root, 'keys/publisher.public.pem')

if (!existsSync(source)) {
  console.error('Missing dist/plugin-signed.js. Run `npm run release` (requires .keys/publisher.private.pem).')
  process.exit(1)
}
mkdirSync(dirname(target), { recursive: true })
copyFileSync(source, target)
const bytes = readFileSync(target)
const sha256 = createHash('sha256').update(bytes).digest('hex')
console.log(`release file synced: plugin.js (${statSync(target).size} bytes, sha256:${sha256})`)
console.log(`verify: npx --no-install ceru-plugin validate plugin.js --trusted-key ${publicKey} --json`)
