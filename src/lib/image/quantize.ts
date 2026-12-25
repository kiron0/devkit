import type { Raster } from "./raster"

export interface IndexedImage {
  width: number
  height: number
  palette: Uint8Array
  indices: Uint8Array
  error: number
  exact: boolean
}

const WEIGHTS = [0.55, 1, 0.45, 1]
const KEY_SIZE = 1 << 20

function keyOf(r: number, g: number, b: number, a: number): number {
  return ((r >> 3) << 15) | ((g >> 2) << 9) | ((b >> 3) << 4) | (a >> 4)
}

function exactPalette(raster: Raster, limit: number): IndexedImage | null {
  const { width, height, data } = raster
  const pixels = new Uint32Array(data.buffer, data.byteOffset, width * height)
  const seen = new Map<number, number>()
  const indices = new Uint8Array(pixels.length)
  let clear = -1
  for (let i = 0; i < pixels.length; i++) {
    const color = data[i * 4 + 3] === 0 ? 0 : pixels[i]
    let index = color === 0 ? (clear >= 0 ? clear : undefined) : seen.get(color)
    if (index === undefined) {
      index = seen.size
      if (index === limit) return null
      if (color === 0) clear = index
      seen.set(color, index)
    }
    indices[i] = index
  }
  const palette = new Uint8Array(seen.size * 4)
  new Uint32Array(palette.buffer).set([...seen.keys()])
  return { width, height, palette, indices, error: 0, exact: true }
}

interface Entry {
  c: [number, number, number, number]
  n: number
}

function histogram({ data }: Raster): Entry[] {
  const counts = new Uint32Array(KEY_SIZE)
  const sums = new Map<number, Float64Array>()
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]
    const share = a / 255
    const r = data[i] * share
    const g = data[i + 1] * share
    const b = data[i + 2] * share
    const key = keyOf(r, g, b, a)
    let sum = counts[key] === 0 ? undefined : sums.get(key)
    if (!sum) {
      sum = new Float64Array(4)
      sums.set(key, sum)
    }
    counts[key]++
    sum[0] += r
    sum[1] += g
    sum[2] += b
    sum[3] += a
  }
  return [...sums].map(([key, sum]) => {
    const n = counts[key]
    return {
      c: [
        (sum[0] / n) * WEIGHTS[0],
        (sum[1] / n) * WEIGHTS[1],
        (sum[2] / n) * WEIGHTS[2],
        (sum[3] / n) * WEIGHTS[3],
      ],
      n,
    }
  })
}

interface Cluster {
  entries: Entry[]
  axis: number
  mean: number[]
  spread: number
}

function measure(entries: Entry[]): Cluster {
  const mean = [0, 0, 0, 0]
  let total = 0
  for (const { c, n } of entries) {
    total += n
    for (let k = 0; k < 4; k++) mean[k] += c[k] * n
  }
  for (let k = 0; k < 4; k++) mean[k] /= total
  const variance = [0, 0, 0, 0]
  for (const { c, n } of entries) {
    for (let k = 0; k < 4; k++) variance[k] += (c[k] - mean[k]) ** 2 * n
  }
  const axis = variance.indexOf(Math.max(...variance))
  return { entries, axis, mean, spread: variance[axis] }
}

function split(cluster: Cluster): [Cluster, Cluster] | null {
  const { axis, mean, entries } = cluster
  const low = entries.filter(({ c }) => c[axis] <= mean[axis])
  const high = entries.filter(({ c }) => c[axis] > mean[axis])
  if (!low.length || !high.length) return null
  return [measure(low), measure(high)]
}

function nearest(centers: Float32Array, count: number, c: number[]): number {
  let best = 0
  let shortest = Infinity
  for (let i = 0; i < count; i++) {
    const at = i * 4
    const d0 = c[0] - centers[at]
    const d1 = c[1] - centers[at + 1]
    const d2 = c[2] - centers[at + 2]
    const d3 = c[3] - centers[at + 3]
    const distance = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
    if (distance < shortest) {
      shortest = distance
      best = i
    }
  }
  return best
}

function refine(entries: Entry[], centers: Float32Array, count: number) {
  for (let pass = 0; pass < 4; pass++) {
    const sums = new Float64Array(count * 5)
    for (const { c, n } of entries) {
      const at = nearest(centers, count, c) * 5
      for (let k = 0; k < 4; k++) sums[at + k] += c[k] * n
      sums[at + 4] += n
    }
    for (let i = 0; i < count; i++) {
      const n = sums[i * 5 + 4]
      if (!n) continue
      for (let k = 0; k < 4; k++) centers[i * 4 + k] = sums[i * 5 + k] / n
    }
  }
}

export function quantize(
  raster: Raster,
  colors = 256,
  dither = 0.8
): IndexedImage {
  const exact = exactPalette(raster, colors)
  if (exact) return exact

  const { width, height, data } = raster
  const entries = histogram(raster)
  const clusters = [measure(entries)]
  while (clusters.length < colors) {
    let widest = -1
    for (let i = 0; i < clusters.length; i++) {
      if (clusters[i].spread <= 0) continue
      if (widest < 0 || clusters[i].spread > clusters[widest].spread) widest = i
    }
    if (widest < 0) break
    const parts = split(clusters[widest])
    if (!parts) {
      clusters[widest].spread = 0
      continue
    }
    clusters.splice(widest, 1, ...parts)
  }

  const count = clusters.length
  const centers = new Float32Array(count * 4)
  clusters.forEach(({ mean }, i) => centers.set(mean, i * 4))
  refine(entries, centers, count)

  const palette = new Uint8Array(count * 4)
  const shown = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const alpha = Math.round(centers[i * 4 + 3])
    palette[i * 4 + 3] = alpha
    for (let k = 0; k < 3; k++) {
      const value = centers[i * 4 + k] / WEIGHTS[k]
      const plain = alpha ? Math.min(255, Math.round((value * 255) / alpha)) : 0
      palette[i * 4 + k] = plain
      shown[i * 4 + k] = (plain * alpha) / 255
    }
    shown[i * 4 + 3] = alpha
  }

  const cache = new Int16Array(KEY_SIZE).fill(-1)
  const indices = new Uint8Array(width * height)
  let current = new Float32Array((width + 2) * 4)
  let below = new Float32Array((width + 2) * 4)
  const wanted = [0, 0, 0, 0]
  let error = 0

  for (let y = 0; y < height; y++) {
    const forward = y % 2 === 0
    const step = forward ? 1 : -1
    for (let i = 0; i < width; i++) {
      const x = forward ? i : width - 1 - i
      const at = (y * width + x) * 4
      const slot = (x + 1) * 4
      const alpha = data[at + 3]
      const share = alpha / 255
      for (let k = 0; k < 4; k++) {
        const own = k === 3 ? alpha : data[at + k] * share
        const push = Math.max(-24, Math.min(24, current[slot + k] * dither))
        wanted[k] = Math.max(0, Math.min(255, alpha === 0 ? 0 : own + push))
      }
      const key = keyOf(wanted[0], wanted[1], wanted[2], wanted[3])
      let index = cache[key]
      if (index < 0) {
        index = nearest(
          centers,
          count,
          wanted.map((value, k) => value * WEIGHTS[k])
        )
        cache[key] = index
      }
      indices[y * width + x] = index
      for (let k = 0; k < 4; k++) {
        const off = wanted[k] - shown[index * 4 + k]
        const own = k === 3 ? alpha : data[at + k] * share
        error += (own - shown[index * 4 + k]) ** 2
        if (off === 0) continue
        current[slot + step * 4 + k] += (off * 7) / 16
        below[slot - step * 4 + k] += (off * 3) / 16
        below[slot + k] += (off * 5) / 16
        below[slot + step * 4 + k] += off / 16
      }
    }
    ;[current, below] = [below, current]
    below.fill(0)
  }

  return {
    width,
    height,
    palette,
    indices,
    error: Math.sqrt(error / (width * height * 4)),
    exact: false,
  }
}
