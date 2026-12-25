import { crc32, pipeBytes } from "@/lib/tools/zip"

import type { IndexedImage } from "./quantize"
import { createRaster, hasTransparency, type Raster } from "./raster"

type Bytes = Uint8Array<ArrayBuffer>

const deflate = (bytes: Bytes) =>
  pipeBytes(bytes, new CompressionStream("deflate"))

export function join(parts: Uint8Array[]): Bytes {
  const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0))
  let at = 0
  for (const part of parts) {
    out.set(part, at)
    at += part.length
  }
  return out
}

function pngChunk(type: string, body: Uint8Array): Bytes {
  const out = new Uint8Array(body.length + 12)
  const view = new DataView(out.buffer)
  view.setUint32(0, body.length)
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i)
  out.set(body, 8)
  view.setUint32(body.length + 8, crc32(out.subarray(4, body.length + 8)))
  return out
}

export async function encodeIndexedPng(image: IndexedImage): Promise<Bytes> {
  const { width, height, palette, indices } = image
  const colors = palette.length / 4
  const depth = colors <= 2 ? 1 : colors <= 4 ? 2 : colors <= 16 ? 4 : 8
  const order = Array.from({ length: colors }, (_, i) => i).sort(
    (a, b) => palette[a * 4 + 3] - palette[b * 4 + 3]
  )
  const place = new Uint8Array(colors)
  order.forEach((from, to) => (place[from] = to))
  const rgb = new Uint8Array(colors * 3)
  const alpha: number[] = []
  order.forEach((from, to) => {
    rgb.set(palette.subarray(from * 4, from * 4 + 3), to * 3)
    if (palette[from * 4 + 3] < 255) alpha.push(palette[from * 4 + 3])
  })

  const rowBytes = Math.ceil((width * depth) / 8)
  const rows = new Uint8Array((rowBytes + 1) * height)
  const perByte = 8 / depth
  for (let y = 0; y < height; y++) {
    const start = y * (rowBytes + 1) + 1
    for (let x = 0; x < width; x++) {
      const shift = 8 - depth * ((x % perByte) + 1)
      rows[start + Math.floor(x / perByte)] |=
        place[indices[y * width + x]] << shift
    }
  }

  const header = new Uint8Array(13)
  const view = new DataView(header.buffer)
  view.setUint32(0, width)
  view.setUint32(4, height)
  header[8] = depth
  header[9] = 3
  return join([
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", header),
    pngChunk("PLTE", rgb),
    ...(alpha.length ? [pngChunk("tRNS", new Uint8Array(alpha))] : []),
    pngChunk("IDAT", await deflate(rows)),
    pngChunk("IEND", new Uint8Array(0)),
  ])
}

export function encodeBmp(raster: Raster): Bytes {
  const { width, height, data } = raster
  const withAlpha = hasTransparency(raster)
  const headerSize = withAlpha ? 122 : 54
  const depth = withAlpha ? 4 : 3
  const stride = Math.ceil((width * depth) / 4) * 4
  const out = new Uint8Array(headerSize + stride * height)
  const view = new DataView(out.buffer)
  out[0] = 0x42
  out[1] = 0x4d
  view.setUint32(2, out.length, true)
  view.setUint32(10, headerSize, true)
  view.setUint32(14, headerSize - 14, true)
  view.setInt32(18, width, true)
  view.setInt32(22, height, true)
  view.setUint16(26, 1, true)
  view.setUint16(28, depth * 8, true)
  view.setUint32(30, withAlpha ? 3 : 0, true)
  view.setUint32(34, stride * height, true)
  view.setInt32(38, 2835, true)
  view.setInt32(42, 2835, true)
  if (withAlpha) {
    view.setUint32(54, 0x00ff0000, true)
    view.setUint32(58, 0x0000ff00, true)
    view.setUint32(62, 0x000000ff, true)
    view.setUint32(66, 0xff000000, true)
    view.setUint32(70, 0x73524742, true)
  }
  for (let y = 0; y < height; y++) {
    let to = headerSize + (height - 1 - y) * stride
    for (let x = 0; x < width; x++, to += depth) {
      const from = (y * width + x) * 4
      out[to] = data[from + 2]
      out[to + 1] = data[from + 1]
      out[to + 2] = data[from]
      if (withAlpha) out[to + 3] = data[from + 3]
    }
  }
  return out
}

export async function encodeTiff(raster: Raster): Promise<Bytes> {
  const { width, height, data } = raster
  const samples = hasTransparency(raster) ? 4 : 3
  const stride = width * samples
  const plain = new Uint8Array(stride * height)
  for (let y = 0; y < height; y++) {
    for (let x = width - 1; x >= 0; x--) {
      const from = (y * width + x) * 4
      const to = y * stride + x * samples
      for (let c = 0; c < samples; c++) {
        plain[to + c] = data[from + c] - (x > 0 ? data[from - 4 + c] : 0)
      }
    }
  }
  const body = await deflate(plain)
  const entries: Array<[number, number, number, number]> = [
    [256, 4, 1, width],
    [257, 4, 1, height],
    [258, 3, samples, 0],
    [259, 3, 1, 8],
    [262, 3, 1, 2],
    [273, 4, 1, 8],
    [277, 3, 1, samples],
    [278, 4, 1, height],
    [279, 4, 1, body.length],
    [282, 5, 1, 0],
    [283, 5, 1, 0],
    [296, 3, 1, 2],
    [317, 3, 1, 2],
  ]
  if (samples === 4) entries.push([338, 3, 1, 2])

  const directoryAt = 8 + body.length + (body.length % 2)
  const extraAt = directoryAt + 2 + entries.length * 12 + 4
  const out = new Uint8Array(extraAt + samples * 2 + 16)
  const view = new DataView(out.buffer)
  out.set([0x49, 0x49, 0x2a, 0])
  view.setUint32(4, directoryAt, true)
  out.set(body, 8)
  view.setUint16(directoryAt, entries.length, true)
  entries.forEach(([tag, type, count, value], i) => {
    const at = directoryAt + 2 + i * 12
    view.setUint16(at, tag, true)
    view.setUint16(at + 2, type, true)
    view.setUint32(at + 4, count, true)
    const pointer =
      tag === 258
        ? extraAt
        : tag === 282
          ? extraAt + samples * 2
          : tag === 283
            ? extraAt + samples * 2 + 8
            : value
    if (type === 3 && count === 1) view.setUint16(at + 8, pointer, true)
    else view.setUint32(at + 8, pointer, true)
  })
  for (let i = 0; i < samples; i++) view.setUint16(extraAt + i * 2, 8, true)
  for (const at of [extraAt + samples * 2, extraAt + samples * 2 + 8]) {
    view.setUint32(at, 72, true)
    view.setUint32(at + 4, 1, true)
  }
  return out
}

export function encodeTga(raster: Raster): Bytes {
  const { width, height, data } = raster
  const depth = hasTransparency(raster) ? 4 : 3
  const out = new Uint8Array(18 + width * height * depth)
  const view = new DataView(out.buffer)
  out[2] = 2
  view.setUint16(12, width, true)
  view.setUint16(14, height, true)
  out[16] = depth * 8
  out[17] = 0x20 | (depth === 4 ? 8 : 0)
  for (let i = 0, to = 18; i < data.length; i += 4, to += depth) {
    out[to] = data[i + 2]
    out[to + 1] = data[i + 1]
    out[to + 2] = data[i]
    if (depth === 4) out[to + 3] = data[i + 3]
  }
  return out
}

export function decodeTga(bytes: Uint8Array): Raster {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const type = bytes[2]
  const width = view.getUint16(12, true)
  const height = view.getUint16(14, true)
  const depth = bytes[16]
  const flags = bytes[17]
  const kind = type & 7
  if (!width || !height || ![1, 2, 3].includes(kind)) {
    throw new Error("This TGA file is damaged or uses an unknown layout")
  }
  const mapStart = 18 + bytes[0]
  const mapFirst = view.getUint16(3, true)
  const mapDepth = bytes[7]
  const mapLength = bytes[1] ? view.getUint16(5, true) : 0
  let at = mapStart + mapLength * Math.ceil(mapDepth / 8)
  const color = (offset: number, bits: number): number[] => {
    if (bits === 8) {
      const value = bytes[offset]
      return [value, value, value, 255]
    }
    if (bits === 15 || bits === 16) {
      const value = view.getUint16(offset, true)
      const wide = (part: number) => Math.round(((part & 31) * 255) / 31)
      return [wide(value >> 10), wide(value >> 5), wide(value), 255]
    }
    return [
      bytes[offset + 2],
      bytes[offset + 1],
      bytes[offset],
      bits === 32 && flags & 15 ? bytes[offset + 3] : 255,
    ]
  }
  const size = Math.ceil(depth / 8)
  const next = () => {
    if (at + size > bytes.length) throw new Error("This TGA file is cut off")
    const offset = at
    at += size
    if (kind !== 1) return color(offset, depth)
    const index =
      (size === 2 ? view.getUint16(offset, true) : bytes[offset]) - mapFirst
    return color(mapStart + index * Math.ceil(mapDepth / 8), mapDepth)
  }
  const out = createRaster(width, height)
  const put = (index: number, value: number[]) => {
    const column = index % width
    const row = Math.floor(index / width)
    const x = flags & 0x10 ? width - 1 - column : column
    const y = flags & 0x20 ? row : height - 1 - row
    out.data.set(value, (y * width + x) * 4)
  }
  const total = width * height
  if (type < 8) {
    for (let i = 0; i < total; i++) put(i, next())
    return out
  }
  for (let i = 0; i < total;) {
    const packet = bytes[at++]
    const count = (packet & 127) + 1
    const repeated = packet & 128 ? next() : null
    for (let k = 0; k < count && i < total; k++, i++) put(i, repeated ?? next())
  }
  return out
}

export function encodePpm({ width, height, data }: Raster): Bytes {
  const header = new TextEncoder().encode(`P6\n${width} ${height}\n255\n`)
  const out = new Uint8Array(header.length + width * height * 3)
  out.set(header)
  for (let i = 0, to = header.length; i < data.length; i += 4, to += 3) {
    out[to] = data[i]
    out[to + 1] = data[i + 1]
    out[to + 2] = data[i + 2]
  }
  return out
}

export function decodePnm(bytes: Uint8Array): Raster {
  const kind = bytes[1] - 48
  let at = 2
  const isSpace = (byte: number) => byte <= 32
  const number = (single = false): number => {
    while (isSpace(bytes[at]) || bytes[at] === 35) {
      if (bytes[at] === 35) while (at < bytes.length && bytes[at] !== 10) at++
      else at++
      if (at >= bytes.length) throw new Error("This PNM file is cut off")
    }
    if (single) return bytes[at++] - 48
    let value = 0
    while (at < bytes.length && !isSpace(bytes[at])) {
      value = value * 10 + bytes[at++] - 48
    }
    return value
  }
  const width = number()
  const height = number()
  const bitmap = kind === 1 || kind === 4
  const max = bitmap ? 1 : number()
  if (!width || !height || !max || Number.isNaN(width * height * max)) {
    throw new Error("This PNM file is damaged")
  }
  const binary = kind >= 4
  if (binary) at++
  const channels = kind === 3 || kind === 6 ? 3 : 1
  const out = createRaster(width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const to = (y * width + x) * 4
      for (let c = 0; c < channels; c++) {
        let value: number
        if (kind === 4) {
          value = (bytes[at + (x >> 3)] >> (7 - (x & 7))) & 1
        } else if (binary) {
          value = max > 255 ? bytes[at] * 256 + bytes[at + 1] : bytes[at]
          at += max > 255 ? 2 : 1
        } else {
          value = number(kind === 1)
        }
        out.data[to + c] = bitmap ? (value ? 0 : 255) : (value * 255) / max
      }
      if (channels === 1) {
        out.data[to + 1] = out.data[to]
        out.data[to + 2] = out.data[to]
      }
      out.data[to + 3] = 255
    }
    if (kind === 4) at += Math.ceil(width / 8)
  }
  return out
}

const qoiHash = (r: number, g: number, b: number, a: number) =>
  (r * 3 + g * 5 + b * 7 + a * 11) % 64

export function encodeQoi(raster: Raster): Bytes {
  const { width, height, data } = raster
  const out = new Uint8Array(14 + width * height * 5 + 8)
  const view = new DataView(out.buffer)
  out.set([0x71, 0x6f, 0x69, 0x66])
  view.setUint32(4, width)
  view.setUint32(8, height)
  out[12] = hasTransparency(raster) ? 4 : 3
  let at = 14
  let run = 0
  const index = new Uint8Array(64 * 4)
  let [pr, pg, pb, pa] = [0, 0, 0, 255]
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const a = data[i + 3]
    if (r === pr && g === pg && b === pb && a === pa) {
      run++
      if (run === 62 || i === data.length - 4) {
        out[at++] = 0xc0 | (run - 1)
        run = 0
      }
      continue
    }
    if (run) {
      out[at++] = 0xc0 | (run - 1)
      run = 0
    }
    const slot = qoiHash(r, g, b, a) * 4
    if (
      index[slot] === r &&
      index[slot + 1] === g &&
      index[slot + 2] === b &&
      index[slot + 3] === a
    ) {
      out[at++] = slot / 4
    } else {
      index.set([r, g, b, a], slot)
      if (a !== pa) {
        out.set([0xff, r, g, b, a], at)
        at += 5
      } else {
        const dr = ((r - pr + 128) & 255) - 128
        const dg = ((g - pg + 128) & 255) - 128
        const db = ((b - pb + 128) & 255) - 128
        const far = Math.max(Math.abs(dr + 0.5), Math.abs(dg + 0.5))
        const drg = dr - dg
        const dbg = db - dg
        if (Math.max(far, Math.abs(db + 0.5)) < 2) {
          out[at++] = 0x40 | ((dr + 2) << 4) | ((dg + 2) << 2) | (db + 2)
        } else if (
          dg >= -32 &&
          dg <= 31 &&
          drg >= -8 &&
          drg <= 7 &&
          dbg >= -8 &&
          dbg <= 7
        ) {
          out[at++] = 0x80 | (dg + 32)
          out[at++] = ((drg + 8) << 4) | (dbg + 8)
        } else {
          out.set([0xfe, r, g, b], at)
          at += 4
        }
      }
    }
    ;[pr, pg, pb, pa] = [r, g, b, a]
  }
  out.set([0, 0, 0, 0, 0, 0, 0, 1], at)
  return out.slice(0, at + 8)
}

export function decodeQoi(bytes: Uint8Array): Raster {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const out = createRaster(view.getUint32(4), view.getUint32(8))
  const index = new Uint8Array(64 * 4)
  let at = 14
  let run = 0
  let [r, g, b, a] = [0, 0, 0, 255]
  for (let i = 0; i < out.data.length; i += 4) {
    if (run > 0) {
      run--
    } else {
      if (at >= bytes.length) throw new Error("This QOI file is cut off")
      const tag = bytes[at++]
      if (tag === 0xfe || tag === 0xff) {
        r = bytes[at++]
        g = bytes[at++]
        b = bytes[at++]
        if (tag === 0xff) a = bytes[at++]
      } else if (tag >> 6 === 0) {
        ;[r, g, b, a] = index.subarray(tag * 4, tag * 4 + 4)
      } else if (tag >> 6 === 1) {
        r = (r + ((tag >> 4) & 3) - 2) & 255
        g = (g + ((tag >> 2) & 3) - 2) & 255
        b = (b + (tag & 3) - 2) & 255
      } else if (tag >> 6 === 2) {
        const next = bytes[at++]
        const dg = (tag & 63) - 32
        r = (r + dg - 8 + (next >> 4)) & 255
        g = (g + dg) & 255
        b = (b + dg - 8 + (next & 15)) & 255
      } else {
        run = tag & 63
      }
      index.set([r, g, b, a], qoiHash(r, g, b, a) * 4)
    }
    out.data[i] = r
    out.data[i + 1] = g
    out.data[i + 2] = b
    out.data[i + 3] = a
  }
  return out
}

const KEPT_JPEG_SEGMENTS = new Set([0xe0, 0xe2, 0xee])

export function readJpegOrientation(bytes: Uint8Array): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let at = 2
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1]
    if (marker === 0xda) return 1
    const size = view.getUint16(at + 2)
    const isExif = marker === 0xe1 && view.getUint32(at + 4) === 0x45786966
    if (isExif) {
      const base = at + 10
      const little = view.getUint16(base) === 0x4949
      const directory = base + view.getUint32(base + 4, little)
      const count = view.getUint16(directory, little)
      for (let i = 0; i < count; i++) {
        const entry = directory + 2 + i * 12
        if (entry + 10 > bytes.length) return 1
        if (view.getUint16(entry, little) === 0x0112) {
          return view.getUint16(entry + 8, little)
        }
      }
      return 1
    }
    at += size + 2
  }
  return 1
}

export function stripJpegMetadata(bytes: Uint8Array): Bytes {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const orientation = readJpegOrientation(bytes)
  const parts: Uint8Array[] = [bytes.subarray(0, 2)]
  if (orientation > 1) {
    const exif = new Uint8Array(36)
    exif.set([0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d])
    exif.set([0, 0x2a, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1], 12)
    exif[29] = orientation
    parts.push(exif)
  }
  let at = 2
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1]
    if (marker === 0xda) break
    const end = at + 2 + view.getUint16(at + 2)
    const isExtra = (marker >= 0xe0 && marker <= 0xef) || marker === 0xfe
    if (!isExtra || KEPT_JPEG_SEGMENTS.has(marker)) {
      parts.push(bytes.subarray(at, end))
    }
    at = end
  }
  parts.push(bytes.subarray(at))
  return join(parts)
}

export function setJpegDensity(bytes: Uint8Array, dpi: number): Bytes {
  const density = [1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255]
  const isJfif = bytes[3] === 0xe0 && bytes[6] === 0x4a && bytes[7] === 0x46
  if (isJfif) {
    const out = new Uint8Array(bytes)
    out.set(density, 13)
    return out
  }
  const header = [0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1]
  return join([
    bytes.subarray(0, 2),
    new Uint8Array([...header, ...density, 0, 0]),
    bytes.subarray(2),
  ])
}
