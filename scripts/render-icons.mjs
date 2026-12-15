import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const ROOT = path.resolve(import.meta.dirname, "..")
const SOURCE = path.join(ROOT, "src/app/icon.svg")
const TILE = "#38383D"
const SMALL_TILE = "#4A4A50"

const source = fs.readFileSync(SOURCE, "utf8")

function variant({
  tone = TILE,
  glyph = true,
  square = false,
  scale = 1,
} = {}) {
  let svg = source.replaceAll(TILE, tone)
  if (!glyph) svg = svg.replace(/<g [^>]*stroke[^>]*>[\s\S]*?<\/g>/, "")
  const [background] = svg.match(/<rect[^>]*\/>/g)
  const bg = square ? background.replace(/rx="[^"]*"/, 'rx="0"') : background
  const body = svg
    .slice(
      svg.indexOf(background) + background.length,
      svg.lastIndexOf("</svg>")
    )
    .trim()
  const inner =
    scale === 1
      ? body
      : `<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${body}</g>`
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" fill="none">${bg}${inner}</svg>`
  )
}

function png(options, size) {
  return sharp(variant(options), { density: 384 })
    .resize(size, size)
    .png()
    .toBuffer()
}

function ico(entries) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)
  let offset = 6 + 16 * entries.length
  const directory = []
  for (const [size, data] of entries) {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size >= 256 ? 0 : size, 0)
    entry.writeUInt8(size >= 256 ? 0 : size, 1)
    entry.writeUInt16LE(1, 4)
    entry.writeUInt16LE(32, 6)
    entry.writeUInt32LE(data.length, 8)
    entry.writeUInt32LE(offset, 12)
    offset += data.length
    directory.push(entry)
  }
  return Buffer.concat([header, ...directory, ...entries.map(([, d]) => d)])
}

const OUTPUTS = [
  ["public/favicon-16x16.png", { tone: SMALL_TILE, glyph: false }, 16],
  ["public/favicon-32x32.png", { tone: SMALL_TILE }, 32],
  ["public/android-chrome-192x192.png", {}, 192],
  ["public/android-chrome-512x512.png", {}, 512],
  [
    "public/android-chrome-maskable-512x512.png",
    { square: true, scale: 0.86 },
    512,
  ],
  ["public/apple-touch-icon.png", { square: true }, 180],
  ["src/app/apple-icon.png", { square: true }, 180],
  ["public/logo.png", {}, 819],
]

async function main() {
  for (const [file, options, size] of OUTPUTS) {
    fs.writeFileSync(path.join(ROOT, file), await png(options, size))
    console.log(`${file} ${size}x${size}`)
  }
  const favicon = ico([
    [16, await png({ tone: SMALL_TILE, glyph: false }, 16)],
    [32, await png({ tone: SMALL_TILE }, 32)],
    [48, await png({}, 48)],
  ])
  fs.writeFileSync(path.join(ROOT, "src/app/favicon.ico"), favicon)
  console.log("src/app/favicon.ico 16, 32, 48")
}

await main()
