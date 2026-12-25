import { clamp, createRaster, type Box, type Raster } from "./raster"

const LOBES = 3
const LINEAR = new Uint16Array(256)
const IDENTITY = new Uint16Array(256)
for (let i = 0; i < 256; i++) {
  const value = i / 255
  LINEAR[i] = Math.round(
    65535 *
      (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  )
  IDENTITY[i] = i * 257
}

let encodeTable: Uint8Array | null = null

function gammaTable(): Uint8Array {
  if (encodeTable) return encodeTable
  encodeTable = new Uint8Array(65536)
  for (let i = 0; i < 65536; i++) {
    const value = i / 65535
    encodeTable[i] = Math.round(
      255 *
        (value <= 0.0031308
          ? value * 12.92
          : 1.055 * value ** (1 / 2.4) - 0.055)
    )
  }
  return encodeTable
}

function lanczos(x: number): number {
  if (x === 0) return 1
  if (Math.abs(x) >= LOBES) return 0
  const angle = Math.PI * x
  return (LOBES * Math.sin(angle) * Math.sin(angle / LOBES)) / (angle * angle)
}

interface Weights {
  starts: Int32Array
  counts: Int32Array
  values: Float32Array
  stride: number
}

function buildWeights(from: number, to: number): Weights {
  const scale = from / to
  const spread = Math.max(1, scale)
  const support = LOBES * spread
  const stride = Math.ceil(support * 2) + 2
  const starts = new Int32Array(to)
  const counts = new Int32Array(to)
  const values = new Float32Array(to * stride)
  for (let i = 0; i < to; i++) {
    const center = (i + 0.5) * scale - 0.5
    const first = Math.max(0, Math.ceil(center - support))
    const last = Math.min(from - 1, Math.floor(center + support))
    let total = 0
    for (let j = first; j <= last; j++) {
      const weight = lanczos((j - center) / spread)
      values[i * stride + j - first] = weight
      total += weight
    }
    for (let j = 0; j <= last - first; j++) values[i * stride + j] /= total
    starts[i] = first
    counts[i] = last - first + 1
  }
  return { starts, counts, values, stride }
}

export function resizeRaster(
  source: Raster,
  width: number,
  height: number
): Raster {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))
  if (w === source.width && h === source.height) return source

  const shrinking = w * h < source.width * source.height
  const toLight = shrinking ? LINEAR : IDENTITY
  const fromLight = shrinking ? gammaTable() : null
  const across = buildWeights(source.width, w)
  const down = buildWeights(source.height, h)
  const middle = new Uint16Array(w * source.height * 4)
  const input = source.data

  for (let y = 0; y < source.height; y++) {
    const row = y * source.width * 4
    for (let x = 0; x < w; x++) {
      const count = across.counts[x]
      const weightAt = x * across.stride
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let at = row + across.starts[x] * 4
      for (let k = 0; k < count; k++, at += 4) {
        const weight = across.values[weightAt + k]
        const alpha = input[at + 3] * weight
        r += toLight[input[at]] * alpha
        g += toLight[input[at + 1]] * alpha
        b += toLight[input[at + 2]] * alpha
        a += alpha
      }
      const out = (y * w + x) * 4
      const share = Math.max(255, a)
      middle[out] = clamp(r / share, 0, 65535)
      middle[out + 1] = clamp(g / share, 0, 65535)
      middle[out + 2] = clamp(b / share, 0, 65535)
      middle[out + 3] = clamp(a * 257, 0, 65535)
    }
  }

  const result = createRaster(w, h)
  const output = result.data
  const rowLength = w * 4
  const sums = new Float64Array(rowLength)
  for (let y = 0; y < h; y++) {
    sums.fill(0)
    const count = down.counts[y]
    for (let k = 0; k < count; k++) {
      const weight = down.values[y * down.stride + k]
      const from = (down.starts[y] + k) * rowLength
      for (let i = 0; i < rowLength; i++) sums[i] += middle[from + i] * weight
    }
    const to = y * rowLength
    for (let i = 0; i < rowLength; i += 4) {
      const alpha = clamp(sums[i + 3], 0, 65535)
      if (alpha === 0) continue
      const lift = 65535 / Math.max(alpha, sums[i + 3])
      for (let c = 0; c < 3; c++) {
        const light = clamp(Math.round(sums[i + c] * lift), 0, 65535)
        output[to + i + c] = fromLight ? fromLight[light] : light / 257
      }
      output[to + i + 3] = alpha / 257
    }
  }
  return result
}

export interface ResizeRequest {
  mode: "percent" | "fit" | "exact" | "fill" | "pad"
  percent?: number
  width?: number
  height?: number
  enlarge?: boolean
}

export const MAX_SIDE = 16384
export const MAX_PIXELS = 100_000_000

export function targetSize(
  width: number,
  height: number,
  request: ResizeRequest
): { width: number; height: number } {
  const limit = (value: number) => clamp(Math.round(value), 1, MAX_SIDE)
  if (request.mode === "percent") {
    const scale = (request.percent ?? 100) / 100
    return { width: limit(width * scale), height: limit(height * scale) }
  }
  const w = request.width || 0
  const h = request.height || 0
  if (!w && !h) return { width, height }
  if (request.mode === "fit" || !w || !h) {
    const wanted = Math.min(w ? w / width : Infinity, h ? h / height : Infinity)
    const scale = request.enlarge === false ? Math.min(1, wanted) : wanted
    return { width: limit(width * scale), height: limit(height * scale) }
  }
  return { width: limit(w), height: limit(h) }
}

export function coverBox(width: number, height: number, aspect: number): Box {
  const wide = width / height > aspect
  const w = wide ? height * aspect : width
  const h = wide ? height : width / aspect
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h }
}
