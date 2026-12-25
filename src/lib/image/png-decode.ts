import { pipeBytes } from "@/lib/tools/zip"

import { join } from "./binary-formats"
import { createRaster, type Raster } from "./raster"

const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }
const COLOR_CHUNKS = new Set(["iCCP", "cICP", "gAMA", "cHRM"])

interface PngParts {
  width: number
  height: number
  depth: number
  colorType: number
  palette: Uint8Array | null
  clear: Uint8Array | null
  data: Uint8Array<ArrayBuffer>[]
}

function readParts(bytes: Uint8Array<ArrayBuffer>): PngParts | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const parts: PngParts = {
    width: view.getUint32(16),
    height: view.getUint32(20),
    depth: bytes[24],
    colorType: bytes[25],
    palette: null,
    clear: null,
    data: [],
  }
  if (bytes[28] !== 0) return null
  let hasOwnColor = false
  for (let at = 8; at + 8 <= bytes.length;) {
    const size = view.getUint32(at)
    const type = String.fromCharCode(...bytes.subarray(at + 4, at + 8))
    const body = bytes.subarray(at + 8, at + 8 + size)
    if (type === "sRGB") hasOwnColor = true
    if (COLOR_CHUNKS.has(type) && !hasOwnColor) return null
    if (type === "PLTE") parts.palette = body
    if (type === "tRNS") parts.clear = body
    if (type === "IDAT") parts.data.push(body)
    if (type === "IEND") break
    at += size + 12
  }
  const canBeClear = parts.colorType >= 4 || parts.clear !== null
  return canBeClear && parts.data.length ? parts : null
}

function unfilter(rows: Uint8Array, stride: number, step: number) {
  const height = rows.length / (stride + 1)
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1) + 1
    const kind = rows[start - 1]
    if (kind === 0) continue
    for (let i = 0; i < stride; i++) {
      const at = start + i
      const left = i >= step ? rows[at - step] : 0
      const up = y > 0 ? rows[at - stride - 1] : 0
      const corner = i >= step && y > 0 ? rows[at - stride - 1 - step] : 0
      if (kind === 1) rows[at] += left
      else if (kind === 2) rows[at] += up
      else if (kind === 3) rows[at] += (left + up) >> 1
      else {
        const guess = left + up - corner
        const a = Math.abs(guess - left)
        const b = Math.abs(guess - up)
        const c = Math.abs(guess - corner)
        rows[at] += a <= b && a <= c ? left : b <= c ? up : corner
      }
    }
  }
}

export async function decodeClearPng(
  bytes: Uint8Array<ArrayBuffer>
): Promise<Raster | null> {
  const parts = readParts(bytes)
  if (!parts) return null
  const { width, height, depth, colorType, palette, clear } = parts
  const channels = CHANNELS[colorType]
  const stride = Math.ceil((width * channels * depth) / 8)
  const rows = await pipeBytes(
    join(parts.data),
    new DecompressionStream("deflate")
  )
  if (rows.length !== (stride + 1) * height) return null
  unfilter(rows, stride, Math.max(1, (channels * depth) / 8))

  const out = createRaster(width, height)
  const { data } = out
  const top = 2 ** depth - 1
  const clearView = clear
    ? new DataView(clear.buffer, clear.byteOffset, clear.byteLength)
    : null
  const values = [0, 0, 0, 0]
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1) + 1
    for (let x = 0; x < width; x++) {
      for (let c = 0; c < channels; c++) {
        const index = x * channels + c
        values[c] =
          depth === 8
            ? rows[start + index]
            : depth === 16
              ? rows[start + index * 2] * 256 + rows[start + index * 2 + 1]
              : (rows[start + ((index * depth) >> 3)] >>
                  (8 - depth - ((index * depth) & 7))) &
                top
      }
      const to = (y * width + x) * 4
      if (colorType === 3) {
        const color = values[0]
        data[to] = palette![color * 3]
        data[to + 1] = palette![color * 3 + 1]
        data[to + 2] = palette![color * 3 + 2]
        data[to + 3] = clear && color < clear.length ? clear[color] : 255
        continue
      }
      const gray = channels <= 2
      const hidden =
        clearView !== null &&
        (gray ? [0] : [0, 1, 2]).every(
          (c) => clearView.getUint16(c * 2) === values[c]
        )
      const scale = (value: number) => (value * 255) / top
      data[to] = scale(values[0])
      data[to + 1] = scale(values[gray ? 0 : 1])
      data[to + 2] = scale(values[gray ? 0 : 2])
      data[to + 3] = hidden
        ? 0
        : channels === 2
          ? scale(values[1])
          : channels === 4
            ? scale(values[3])
            : 255
    }
  }
  return out
}
