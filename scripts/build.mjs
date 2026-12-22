import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(process.argv[2] || process.cwd())
const dist = resolve(process.argv[3] || join(root, 'dist'))
const htmlPath = join(root, 'index.html')
if (!existsSync(htmlPath)) throw new Error(`Missing ${htmlPath}`)

const html = readFileSync(htmlPath, 'utf8')
const assets = new Set(['index.html', 'favicon.svg'])
const assetPattern = /['"]([^'"]+\.(?:glb|gltf|bin|png|jpe?g|webp|gif|svg|json|css|js|mp3|wav|ogg))['"]/g
for (const match of html.matchAll(assetPattern)) {
  const rel = match[1]
  if (/^(?:https?:)?\/\//i.test(rel) || rel.startsWith('/') || rel.includes('..')) continue
  const source = join(root, rel)
  if (existsSync(source) && statSync(source).isFile()) assets.add(rel)
}

mkdirSync(dist, { recursive: true })
let copied = 0
let unchanged = 0
for (const rel of assets) {
  const source = join(root, rel)
  const destination = join(dist, rel)
  if (existsSync(destination)) {
    const src = statSync(source), dst = statSync(destination)
    if (!src.isDirectory() && src.size === dst.size && dst.mtimeMs >= src.mtimeMs) {
      unchanged++
      continue
    }
  }
  mkdirSync(dirname(destination), { recursive: true })
  copyFileSync(source, destination)
  copied++
}
console.log(`Built ${assets.size} static assets into ${dist} (${copied} copied, ${unchanged} unchanged)`)
