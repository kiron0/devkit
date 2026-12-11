export interface GifFrameInput {
  width: number
  height: number
  rgba: Uint8ClampedArray
  delayCs?: number
}

function buildPalette666(): Uint8Array {
  const table = new Uint8Array(256 * 3)
  let idx = 0
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        table[idx * 3] = Math.round((r * 255) / 5)
        table[idx * 3 + 1] = Math.round((g * 255) / 5)
        table[idx * 3 + 2] = Math.round((b * 255) / 5)
        idx++
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i * 255) / 39)
    table[idx * 3] = v
    table[idx * 3 + 1] = v
    table[idx * 3 + 2] = v
    idx++
  }
  return table
}

function quantizeFrameToIndices(
  rgba: Uint8ClampedArray,
  pixelCount: number
): Uint8Array {
  const indices = new Uint8Array(pixelCount)
  for (let i = 0; i < pixelCount; i++) {
    const off = i * 4
    const a = rgba[off + 3]
    const r = a < 128 ? 255 : rgba[off]
    const g = a < 128 ? 255 : rgba[off + 1]
    const b = a < 128 ? 255 : rgba[off + 2]
    const rq = Math.min(5, Math.floor((r * 6) / 256))
    const gq = Math.min(5, Math.floor((g * 6) / 256))
    const bq = Math.min(5, Math.floor((b * 6) / 256))
    indices[i] = rq * 36 + gq * 6 + bq
  }
  return indices
}

function lzwEncodeIndices(indices: Uint8Array, minCodeSize = 8): number[] {
  const clearCode = 1 << minCodeSize
  const eoiCode = clearCode + 1
  const outBytes: number[] = []
  let bitBuffer = 0
  let bitCount = 0

  const writeBits = (code: number, size: number) => {
    bitBuffer |= code << bitCount
    bitCount += size
    while (bitCount >= 8) {
      outBytes.push(bitBuffer & 0xff)
      bitBuffer >>>= 8
      bitCount -= 8
    }
  }

  let codeSize = minCodeSize + 1
  let nextCode = eoiCode + 1
  let dict = new Map<string, number>()

  const resetDict = () => {
    dict = new Map<string, number>()
    codeSize = minCodeSize + 1
    nextCode = eoiCode + 1
  }

  writeBits(clearCode, codeSize)
  if (indices.length === 0) {
    writeBits(eoiCode, codeSize)
    if (bitCount > 0) outBytes.push(bitBuffer & 0xff)
    return outBytes
  }

  let current = String(indices[0])
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i]
    const candidate = `${current},${k}`
    if (dict.has(candidate)) {
      current = candidate
    } else {
      const codeToEmit =
        current.indexOf(",") === -1 ? Number(current) : dict.get(current)!
      writeBits(codeToEmit, codeSize)

      if (nextCode < 4096) {
        dict.set(candidate, nextCode)
        if (nextCode === 1 << codeSize && codeSize < 12) {
          codeSize++
        }
        nextCode++
      } else {
        writeBits(clearCode, codeSize)
        resetDict()
      }
      current = String(k)
    }
  }

  const lastCode =
    current.indexOf(",") === -1 ? Number(current) : dict.get(current)!
  writeBits(lastCode, codeSize)
  writeBits(eoiCode, codeSize)
  if (bitCount > 0) outBytes.push(bitBuffer & 0xff)
  return outBytes
}

export function encodeAnimatedGif(
  frames: GifFrameInput[],
  loopCount = 0
): Uint8Array {
  if (frames.length === 0) {
    throw new Error("At least one frame is required to build a GIF")
  }
  const width = Math.max(1, Math.min(2048, Math.round(frames[0].width)))
  const height = Math.max(1, Math.min(2048, Math.round(frames[0].height)))
  const palette = buildPalette666()

  const bytes: number[] = []
  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i))
  }
  const pushU16 = (v: number) => {
    bytes.push(v & 0xff, (v >> 8) & 0xff)
  }

  pushStr("GIF89a")
  pushU16(width)
  pushU16(height)
  bytes.push(0xf7, 0x00, 0x00)
  for (let i = 0; i < palette.length; i++) bytes.push(palette[i])

  bytes.push(0x21, 0xff, 0x0b)
  pushStr("NETSCAPE2.0")
  bytes.push(0x03, 0x01)
  pushU16(Math.max(0, Math.min(65535, Math.round(loopCount))))
  bytes.push(0x00)

  const pixelCount = width * height
  for (const frame of frames) {
    const delayCs = Math.max(
      1,
      Math.min(65535, Math.round(frame.delayCs ?? 20))
    )
    bytes.push(0x21, 0xf9, 0x04, 0x00)
    pushU16(delayCs)
    bytes.push(0x00, 0x00)

    bytes.push(0x2c)
    pushU16(0)
    pushU16(0)
    pushU16(width)
    pushU16(height)
    bytes.push(0x00)

    const minCodeSize = 8
    bytes.push(minCodeSize)
    const indices = quantizeFrameToIndices(frame.rgba, pixelCount)
    const lzw = lzwEncodeIndices(indices, minCodeSize)

    for (let i = 0; i < lzw.length; i += 255) {
      const chunk = lzw.slice(i, i + 255)
      bytes.push(chunk.length, ...chunk)
    }
    bytes.push(0x00)
  }

  bytes.push(0x3b)
  return new Uint8Array(bytes)
}
