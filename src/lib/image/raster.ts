export interface Raster {
  width: number
  height: number
  data: Uint8ClampedArray<ArrayBuffer>
}

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export function createRaster(width: number, height: number): Raster {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) }
}

export function toRaster(
  width: number,
  height: number,
  source: ArrayLike<number> & { buffer: ArrayBufferLike; byteOffset: number }
): Raster {
  const length = width * height * 4
  const data = new Uint8ClampedArray(length)
  data.set(new Uint8ClampedArray(source.buffer, source.byteOffset, length))
  return { width, height, data }
}

export function hasTransparency({ data }: Raster): boolean {
  for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) return true
  return false
}

export function parseColor(hex: string): [number, number, number] {
  const value = hex.replace("#", "")
  const full =
    value.length === 3 ? [...value].map((c) => c + c).join("") : value
  const number = Number.parseInt(full, 16)
  if (full.length !== 6 || Number.isNaN(number)) return [255, 255, 255]
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255]
}

export function flatten(raster: Raster, background: string): Raster {
  if (!hasTransparency(raster)) return raster
  const base = parseColor(background)
  const out = createRaster(raster.width, raster.height)
  const { data } = raster
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255
    for (let c = 0; c < 3; c++) {
      out.data[i + c] = data[i + c] * alpha + base[c] * (1 - alpha)
    }
    out.data[i + 3] = 255
  }
  return out
}

export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value))
}
