import { quantize, type IndexedImage } from "./quantize"
import { createRaster, type Raster } from "./raster"

export interface GifFrame {
  raster: Raster
  delay?: number
}

const HASH_SIZE = 8192

class ByteWriter {
  private bytes = new Uint8Array(65536)
  length = 0

  push(...values: number[]) {
    this.append(values)
  }

  append(values: ArrayLike<number>) {
    if (this.length + values.length > this.bytes.length) {
      const next = new Uint8Array(
        Math.max(this.bytes.length * 2, this.length + values.length)
      )
      next.set(this.bytes.subarray(0, this.length))
      this.bytes = next
    }
    this.bytes.set(values, this.length)
    this.length += values.length
  }

  word(value: number) {
    this.push(value & 255, (value >> 8) & 255)
  }

  text(value: string) {
    this.append([...value].map((c) => c.charCodeAt(0)))
  }

  done(): Uint8Array<ArrayBuffer> {
    return this.bytes.slice(0, this.length)
  }
}

function writeLzw(out: ByteWriter, indices: Uint8Array, minSize: number) {
  const clear = 1 << minSize
  const end = clear + 1
  const keys = new Int32Array(HASH_SIZE).fill(-1)
  const codes = new Int16Array(HASH_SIZE)
  const block = new Uint8Array(256)
  let blockSize = 0
  let buffer = 0
  let bits = 0
  let size = minSize + 1
  let next = end + 1

  const flush = () => {
    if (!blockSize) return
    block[0] = blockSize
    out.append(block.subarray(0, blockSize + 1))
    blockSize = 0
  }
  const put = (byte: number) => {
    block[++blockSize] = byte
    if (blockSize === 255) flush()
  }
  const emit = (code: number) => {
    buffer |= code << bits
    bits += size
    while (bits >= 8) {
      put(buffer & 255)
      buffer >>>= 8
      bits -= 8
    }
  }

  emit(clear)
  let prefix = indices[0]
  for (let i = 1; i < indices.length; i++) {
    const key = (prefix << 8) | indices[i]
    let slot = (key * 2654435761) >>> 19
    while (keys[slot] !== -1 && keys[slot] !== key) {
      slot = (slot + 1) & (HASH_SIZE - 1)
    }
    if (keys[slot] === key) {
      prefix = codes[slot]
      continue
    }
    emit(prefix)
    if (next < 4096) {
      keys[slot] = key
      codes[slot] = next
      if (next === 1 << size && size < 12) size++
      next++
    } else {
      emit(clear)
      keys.fill(-1)
      size = minSize + 1
      next = end + 1
    }
    prefix = indices[i]
  }
  emit(prefix)
  emit(end)
  if (bits > 0) put(buffer & 255)
  flush()
}

function hardenAlpha(raster: Raster): { raster: Raster; clear: boolean } {
  const { data } = raster
  let clear = false
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] !== 255) {
      clear = true
      break
    }
  }
  if (!clear) return { raster, clear }
  const out = createRaster(raster.width, raster.height)
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    out.data[i] = data[i]
    out.data[i + 1] = data[i + 1]
    out.data[i + 2] = data[i + 2]
    out.data[i + 3] = 255
  }
  return { raster: out, clear }
}

function clearIndex({ palette }: IndexedImage): number {
  for (let i = 3; i < palette.length; i += 4) {
    if (palette[i] < 128) return (i - 3) / 4
  }
  return -1
}

export function encodeGif(
  frames: GifFrame[],
  loops: number | null = 0,
  colors = 256
): Uint8Array<ArrayBuffer> {
  if (!frames.length) {
    throw new Error("At least one frame is required to build a GIF")
  }
  const { width, height } = frames[0].raster
  const out = new ByteWriter()
  out.text("GIF89a")
  out.word(width)
  out.word(height)
  out.push(0x70, 0, 0)
  if (frames.length > 1 && loops !== null) {
    out.push(0x21, 0xff, 0x0b)
    out.text("NETSCAPE2.0")
    out.push(3, 1)
    out.word(loops)
    out.push(0)
  }
  for (const frame of frames) {
    const { raster, clear } = hardenAlpha(frame.raster)
    const image = quantize(raster, colors)
    const count = image.palette.length / 4
    const depth = Math.max(1, Math.ceil(Math.log2(Math.max(2, count))))
    const hidden = clear ? clearIndex(image) : -1
    const disposal = clear && frames.length > 1 ? 2 : 0
    out.push(0x21, 0xf9, 4, (disposal << 2) | (hidden >= 0 ? 1 : 0))
    out.word(Math.max(0, Math.round(frame.delay ?? 0)))
    out.push(Math.max(0, hidden), 0)
    out.push(0x2c, 0, 0, 0, 0)
    out.word(raster.width)
    out.word(raster.height)
    out.push(0x80 | (depth - 1))
    const table = new Uint8Array(3 * 2 ** depth)
    for (let i = 0; i < count; i++) {
      table.set(image.palette.subarray(i * 4, i * 4 + 3), i * 3)
    }
    out.append(table)
    const minSize = Math.max(2, depth)
    out.push(minSize)
    writeLzw(out, image.indices, minSize)
    out.push(0)
  }
  out.push(0x3b)
  return out.done()
}
