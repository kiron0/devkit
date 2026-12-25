import { clamp, createRaster, parseColor, type Raster } from "./raster"

export type EffectId =
  | "none"
  | "mono"
  | "noir"
  | "sepia"
  | "vintage"
  | "warm"
  | "cool"
  | "fade"
  | "invert"
  | "duotone"
  | "posterize"
  | "comic"
  | "sketch"
  | "oil"
  | "soften"
  | "blur"
  | "sharpen"
  | "emboss"
  | "pixelate"
  | "vignette"

export const EFFECTS: Array<{ id: EffectId; label: string }> = [
  { id: "none", label: "Original" },
  { id: "mono", label: "Black and white" },
  { id: "noir", label: "Noir" },
  { id: "sepia", label: "Sepia" },
  { id: "vintage", label: "Vintage" },
  { id: "warm", label: "Warm" },
  { id: "cool", label: "Cool" },
  { id: "fade", label: "Faded" },
  { id: "duotone", label: "Duotone" },
  { id: "invert", label: "Negative" },
  { id: "posterize", label: "Posterize" },
  { id: "comic", label: "Comic" },
  { id: "sketch", label: "Pencil sketch" },
  { id: "oil", label: "Oil painting" },
  { id: "soften", label: "Soft focus" },
  { id: "blur", label: "Blur" },
  { id: "sharpen", label: "Sharpen" },
  { id: "emboss", label: "Emboss" },
  { id: "pixelate", label: "Pixelate" },
  { id: "vignette", label: "Vignette" },
]

export interface Adjustments {
  brightness: number
  contrast: number
  saturation: number
  warmth: number
  sharpness: number
}

export const NO_ADJUSTMENTS: Adjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
  sharpness: 0,
}

type Pixel = (r: number, g: number, b: number) => [number, number, number]

function mapPixels(source: Raster, change: Pixel): Raster {
  const out = createRaster(source.width, source.height)
  const { data } = source
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = change(data[i], data[i + 1], data[i + 2])
    out.data[i] = r
    out.data[i + 1] = g
    out.data[i + 2] = b
    out.data[i + 3] = data[i + 3]
  }
  return out
}

const gray = (r: number, g: number, b: number) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b

const push = (value: number, amount: number) => (value - 128) * amount + 128

function blurLine(
  from: Float32Array,
  to: Float32Array,
  start: number,
  step: number,
  count: number,
  radius: number
) {
  const size = radius * 2 + 1
  const last = start + (count - 1) * step
  let sum = 0
  for (let i = -radius; i <= radius; i++) {
    sum += from[start + clamp(i, 0, count - 1) * step]
  }
  for (let i = 0; i < count; i++) {
    const at = start + i * step
    to[at] = sum / size
    const leaving = i - radius < 0 ? start : at - radius * step
    const entering = i + radius + 1 >= count ? last : at + (radius + 1) * step
    sum += from[entering] - from[leaving]
  }
}

function blurPlane(
  plane: Float32Array,
  width: number,
  height: number,
  radius: number
): Float32Array {
  if (radius < 1) return plane
  let from = plane.slice()
  let to = new Float32Array(plane.length)
  const box = Math.max(1, Math.round(radius * 0.6))
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < height; y++) {
      blurLine(from, to, y * width, 1, width, Math.min(box, width - 1))
    }
    ;[from, to] = [to, from]
    for (let x = 0; x < width; x++) {
      blurLine(from, to, x, width, height, Math.min(box, height - 1))
    }
    ;[from, to] = [to, from]
  }
  return from
}

function planeOf({ data }: Raster, channel: number): Float32Array {
  const out = new Float32Array(data.length / 4)
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4 + channel]
  return out
}

function grayPlane({ data }: Raster): Float32Array {
  const out = new Float32Array(data.length / 4)
  for (let i = 0; i < out.length; i++) {
    out[i] = gray(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])
  }
  return out
}

export function blurRaster(source: Raster, radius: number): Raster {
  const { width, height } = source
  const out = createRaster(width, height)
  const alpha = planeOf(source, 3)
  const softAlpha = blurPlane(alpha, width, height, radius)
  for (let c = 0; c < 3; c++) {
    const plane = planeOf(source, c)
    for (let i = 0; i < plane.length; i++) plane[i] *= alpha[i] / 255
    const soft = blurPlane(plane, width, height, radius)
    for (let i = 0; i < soft.length; i++) {
      out.data[i * 4 + c] = softAlpha[i] ? (soft[i] * 255) / softAlpha[i] : 0
    }
  }
  for (let i = 0; i < softAlpha.length; i++) out.data[i * 4 + 3] = softAlpha[i]
  return out
}

export function sharpenRaster(source: Raster, amount: number): Raster {
  if (amount <= 0) return source
  const { width, height, data } = source
  const plane = grayPlane(source)
  const soft = blurPlane(plane, width, height, 1)
  const out = createRaster(width, height)
  for (let i = 0; i < plane.length; i++) {
    const edge = (plane[i] - soft[i]) * amount
    for (let c = 0; c < 3; c++) out.data[i * 4 + c] = data[i * 4 + c] + edge
    out.data[i * 4 + 3] = data[i * 4 + 3]
  }
  return out
}

function paintOil(source: Raster, radius: number): Raster {
  const { width: w, height: h, data } = source
  const out = createRaster(w, h)
  const row = w + 1
  const size = row * (h + 1)
  const totals = [0, 1, 2, 3, 4].map(() => new Float64Array(size))
  for (let y = 0; y < h; y++) {
    const line = [0, 0, 0, 0, 0]
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4
      const light = gray(data[at], data[at + 1], data[at + 2])
      const values = [
        data[at],
        data[at + 1],
        data[at + 2],
        light,
        light * light,
      ]
      const to = (y + 1) * row + x + 1
      for (let k = 0; k < 5; k++) {
        line[k] += values[k]
        totals[k][to] = totals[k][to - row] + line[k]
      }
    }
  }
  const corners = [
    [-radius, -radius],
    [0, -radius],
    [-radius, 0],
    [0, 0],
  ]
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4
      let calmest = Infinity
      for (const [dx, dy] of corners) {
        const x0 = Math.max(0, x + dx)
        const y0 = Math.max(0, y + dy)
        const x1 = Math.min(w, x + dx + radius + 1)
        const y1 = Math.min(h, y + dy + radius + 1)
        const area = (x1 - x0) * (y1 - y0)
        const sum = (k: number) =>
          totals[k][y1 * row + x1] -
          totals[k][y0 * row + x1] -
          totals[k][y1 * row + x0] +
          totals[k][y0 * row + x0]
        const mean = sum(3) / area
        const variance = sum(4) / area - mean * mean
        if (variance >= calmest) continue
        calmest = variance
        for (let c = 0; c < 3; c++) out.data[at + c] = sum(c) / area
      }
      out.data[at + 3] = data[at + 3]
    }
  }
  return out
}

function drawSketch(source: Raster, radius: number): Raster {
  const plane = grayPlane(source)
  const flipped = plane.map((value) => 255 - value)
  const soft = blurPlane(flipped, source.width, source.height, radius)
  const out = createRaster(source.width, source.height)
  for (let i = 0; i < plane.length; i++) {
    const value = Math.min(255, (plane[i] * 255) / Math.max(1, 255 - soft[i]))
    out.data.fill(value ** 1.6 / 255 ** 0.6, i * 4, i * 4 + 3)
    out.data[i * 4 + 3] = source.data[i * 4 + 3]
  }
  return out
}

function emboss(source: Raster, step: number): Raster {
  const { width: w, height: h, data } = source
  const plane = grayPlane(source)
  const out = createRaster(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const before = Math.max(0, y - step) * w + Math.max(0, x - step)
      const after = Math.min(h - 1, y + step) * w + Math.min(w - 1, x + step)
      const at = (y * w + x) * 4
      out.data.fill(128 + (plane[before] - plane[after]) * 0.9, at, at + 3)
      out.data[at + 3] = data[at + 3]
    }
  }
  return out
}

function pixelate(source: Raster, size: number): Raster {
  const { width: w, height: h, data } = source
  const out = createRaster(w, h)
  for (let top = 0; top < h; top += size) {
    for (let left = 0; left < w; left += size) {
      const right = Math.min(w, left + size)
      const bottom = Math.min(h, top + size)
      const sum = [0, 0, 0, 0]
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const at = (y * w + x) * 4
          for (let c = 0; c < 3; c++) sum[c] += data[at + c] * data[at + 3]
          sum[3] += data[at + 3]
        }
      }
      const alpha = sum[3] / ((right - left) * (bottom - top))
      const color = sum.slice(0, 3).map((v) => (sum[3] ? v / sum[3] : 0))
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          out.data.set([...color, alpha], (y * w + x) * 4)
        }
      }
    }
  }
  return out
}

function vignette(source: Raster, amount: number): Raster {
  const { width: w, height: h, data } = source
  const out = createRaster(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4
      const far = Math.hypot((x / w) * 2 - 1, (y / h) * 2 - 1) / Math.SQRT2
      const shade = 1 - amount * clamp((far - 0.35) / 0.65, 0, 1) ** 1.6
      for (let c = 0; c < 3; c++) out.data[at + c] = data[at + c] * shade
      out.data[at + 3] = data[at + 3]
    }
  }
  return out
}

function posterize(source: Raster, levels: number): Raster {
  const table = Uint8Array.from({ length: 256 }, (_, i) =>
    Math.round((Math.round((i / 255) * (levels - 1)) / (levels - 1)) * 255)
  )
  return mapPixels(source, (r, g, b) => [table[r], table[g], table[b]])
}

function comic(source: Raster, radius: number): Raster {
  const smooth = paintOil(source, Math.max(1, Math.round(radius / 2)))
  const flat = adjust(posterize(smooth, 6), {
    ...NO_ADJUSTMENTS,
    saturation: 35,
  })
  const plane = grayPlane(smooth)
  const { width: w, height: h } = source
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const at = y * w + x
      const across = plane[at + 1] - plane[at - 1]
      const down = plane[at + w] - plane[at - w]
      const line = clamp((Math.hypot(across, down) - 22) / 40, 0, 1)
      for (let c = 0; c < 3; c++) flat.data[at * 4 + c] *= 1 - line
    }
  }
  return flat
}

export function adjust(source: Raster, wanted: Adjustments): Raster {
  const { brightness, contrast, saturation, warmth, sharpness } = wanted
  let out = source
  if (brightness || contrast || saturation || warmth) {
    const lift = 2 ** (brightness / 60)
    const slope =
      contrast >= 0 ? 1 + (contrast / 100) * 1.4 : 1 + contrast / 125
    const table = Float32Array.from({ length: 256 }, (_, i) =>
      push(255 * (i / 255) ** (1 / lift), slope)
    )
    const color = saturation >= 0 ? 1 + saturation / 70 : 1 + saturation / 100
    const heat = warmth * 0.32
    out = mapPixels(source, (r0, g0, b0) => {
      const r = table[r0] + heat
      const g = table[g0] + heat * 0.12
      const b = table[b0] - heat
      const light = gray(r, g, b)
      return [
        light + (r - light) * color,
        light + (g - light) * color,
        light + (b - light) * color,
      ]
    })
  }
  return sharpness > 0 ? sharpenRaster(out, sharpness / 35) : out
}

function tone(source: Raster, changes: Partial<Adjustments>): Raster {
  return adjust(source, { ...NO_ADJUSTMENTS, ...changes })
}

export function applyEffect(
  source: Raster,
  effect: EffectId,
  colors: [string, string] = ["#1b1b3a", "#ffb37a"]
): Raster {
  const short = Math.min(source.width, source.height)
  const scaled = (share: number) => Math.max(1, Math.round(short * share))
  switch (effect) {
    case "none":
      return source
    case "mono":
      return mapPixels(source, (r, g, b) => {
        const light = gray(r, g, b)
        return [light, light, light]
      })
    case "noir":
      return vignette(
        mapPixels(source, (r, g, b) => {
          const light = push(gray(r, g, b), 1.55) - 6
          return [light, light, light]
        }),
        0.45
      )
    case "sepia":
      return mapPixels(source, (r, g, b) => [
        r * 0.393 + g * 0.769 + b * 0.189,
        r * 0.349 + g * 0.686 + b * 0.168,
        r * 0.272 + g * 0.534 + b * 0.131,
      ])
    case "vintage":
      return vignette(
        mapPixels(source, (r, g, b) => [
          push(r, 0.88) * 0.94 + 26,
          push(g, 0.86) * 0.95 + 12,
          push(b, 0.72) * 0.9 + 14,
        ]),
        0.35
      )
    case "warm":
      return tone(source, { warmth: 45, saturation: 12 })
    case "cool":
      return tone(source, { warmth: -45, saturation: 6 })
    case "fade":
      return mapPixels(source, (r, g, b) => {
        const light = gray(r, g, b)
        const mute = (value: number) =>
          (light + (value - light) * 0.65) * 0.78 + 44
        return [mute(r), mute(g), mute(b)]
      })
    case "duotone": {
      const [dark, light] = colors.map(parseColor)
      return mapPixels(source, (r, g, b) => {
        const share = clamp(push(gray(r, g, b), 1.15) / 255, 0, 1)
        return [0, 1, 2].map((c) => dark[c] + (light[c] - dark[c]) * share) as [
          number,
          number,
          number,
        ]
      })
    }
    case "invert":
      return mapPixels(source, (r, g, b) => [255 - r, 255 - g, 255 - b])
    case "posterize":
      return posterize(source, 5)
    case "comic":
      return comic(source, scaled(0.008))
    case "sketch":
      return drawSketch(source, scaled(0.012))
    case "oil":
      return paintOil(source, scaled(0.009))
    case "soften": {
      const soft = blurRaster(source, scaled(0.012))
      const out = createRaster(source.width, source.height)
      for (let i = 0; i < out.data.length; i++) {
        out.data[i] = source.data[i] * 0.45 + soft.data[i] * 0.55
      }
      return out
    }
    case "blur":
      return blurRaster(source, scaled(0.015))
    case "sharpen":
      return sharpenRaster(source, 1.4)
    case "emboss":
      return emboss(source, scaled(0.0015))
    case "pixelate":
      return pixelate(source, Math.max(2, scaled(0.02)))
    case "vignette":
      return vignette(source, 0.75)
  }
}
