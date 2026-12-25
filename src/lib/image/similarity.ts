import { createRaster, type Raster } from "./raster"

const TILE = 256
const GRID = 4

export function sampleRaster(raster: Raster): Raster {
  const side = TILE * GRID
  if (raster.width * raster.height <= side * side) return raster
  if (raster.width < TILE * 2 || raster.height < TILE * 2) return raster
  const out = createRaster(side, side)
  for (let row = 0; row < GRID; row++) {
    for (let column = 0; column < GRID; column++) {
      const left = Math.floor(
        ((raster.width - TILE) * (column + 0.5)) / GRID / 8
      )
      const top = Math.floor(((raster.height - TILE) * (row + 0.5)) / GRID / 8)
      for (let y = 0; y < TILE; y++) {
        const from = ((top * 8 + y) * raster.width + left * 8) * 4
        const to = ((row * TILE + y) * side + column * TILE) * 4
        out.data.set(raster.data.subarray(from, from + TILE * 4), to)
      }
    }
  }
  return out
}

function brightness({ data }: Raster): Float32Array {
  const out = new Float32Array(data.length / 4)
  for (let i = 0; i < out.length; i++) {
    const at = i * 4
    const alpha = data[at + 3] / 255
    out[i] =
      (data[at] * 0.299 + data[at + 1] * 0.587 + data[at + 2] * 0.114) * alpha +
      255 * (1 - alpha)
  }
  return out
}

const C1 = (0.01 * 255) ** 2
const C2 = (0.03 * 255) ** 2

export function similarity(before: Raster, after: Raster): number {
  if (before.width !== after.width || before.height !== after.height) return 0
  const { width, height } = before
  const a = brightness(before)
  const b = brightness(after)
  const size = Math.min(8, width, height)
  let total = 0
  let windows = 0
  for (let top = 0; top + size <= height; top += 4) {
    for (let left = 0; left + size <= width; left += 4) {
      let sa = 0
      let sb = 0
      let saa = 0
      let sbb = 0
      let sab = 0
      for (let y = 0; y < size; y++) {
        let at = (top + y) * width + left
        for (let x = 0; x < size; x++, at++) {
          const p = a[at]
          const q = b[at]
          sa += p
          sb += q
          saa += p * p
          sbb += q * q
          sab += p * q
        }
      }
      const n = size * size
      const ma = sa / n
      const mb = sb / n
      const va = saa / n - ma * ma
      const vb = sbb / n - mb * mb
      const cov = sab / n - ma * mb
      total +=
        ((2 * ma * mb + C1) * (2 * cov + C2)) /
        ((ma * ma + mb * mb + C1) * (va + vb + C2))
      windows++
    }
  }
  return windows ? total / windows : 1
}

export async function lowestPassing(
  low: number,
  high: number,
  passes: (value: number) => Promise<boolean>,
  tolerance = 3
): Promise<number> {
  let bottom = low
  let top = high
  while (top - bottom > tolerance) {
    const middle = Math.round((bottom + top) / 2)
    if (await passes(middle)) top = middle
    else bottom = middle
  }
  return top
}

export async function highestPassing(
  low: number,
  high: number,
  passes: (value: number) => Promise<boolean>,
  tolerance = 2
): Promise<number | null> {
  if (await passes(high)) return high
  if (!(await passes(low))) return null
  let bottom = low
  let top = high
  while (top - bottom > tolerance) {
    const middle = Math.round((bottom + top) / 2)
    if (await passes(middle)) bottom = middle
    else top = middle
  }
  return bottom
}
