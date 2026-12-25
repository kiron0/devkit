import { buildIcoBinary } from "@/lib/tools/image-tools"

import {
  encodeBmp,
  encodeIndexedPng,
  encodePpm,
  encodeQoi,
  encodeTga,
  encodeTiff,
} from "./binary-formats"
import { saveAvif, saveJxl, savePng, shrinkPng } from "./codecs"
import { bitmapSource, decodeImage } from "./decode"
import { FORMATS, type OutputFormat } from "./formats"
import { drawOver } from "./geometry"
import { encodeGif } from "./gif"
import { quantize } from "./quantize"
import { createRaster, flatten, hasTransparency, type Raster } from "./raster"
import type { OutputSettings } from "./recipe"
import { resizeRaster } from "./resize"
import {
  highestPassing,
  lowestPassing,
  sampleRaster,
  similarity,
} from "./similarity"

type Bytes = Uint8Array<ArrayBuffer>
type LossyFormat = "jpeg" | "webp" | "avif" | "jxl"

export interface Encoded {
  bytes: Bytes
  width: number
  height: number
  quality: number | null
  lossless: boolean
  notes: string[]
}

const PNG_EXACT = 90
const LIKENESS = { smart: 0.972, strong: 0.945 }
const RANGE: Record<LossyFormat, { smart: number[]; strong: number[] }> = {
  jpeg: { smart: [68, 93], strong: [45, 80] },
  webp: { smart: [68, 93], strong: [45, 80] },
  avif: { smart: [54, 84], strong: [34, 66] },
  jxl: { smart: [68, 93], strong: [45, 80] },
}

const isLossy = (format: OutputFormat): format is LossyFormat => format in RANGE

const megapixels = ({ width, height }: Raster) => (width * height) / 1e6

async function encodeLossy(
  raster: Raster,
  format: LossyFormat,
  quality: number
): Promise<Bytes> {
  const image = bitmapSource(raster)
  const size = megapixels(raster)
  const crisp = quality >= 88
  if (format === "jpeg") {
    const { default: encode } = await import("@jsquash/jpeg/encode.js")
    return new Uint8Array(
      await encode(image, {
        quality,
        auto_subsample: false,
        chroma_subsample: crisp ? 1 : 2,
      })
    )
  }
  if (format === "webp") {
    const { default: encode } = await import("@jsquash/webp/encode.js")
    return new Uint8Array(
      await encode(image, { quality, use_sharp_yuv: 1, method: 4 })
    )
  }
  if (format === "avif") {
    return saveAvif(image, {
      quality,
      qualityAlpha: Math.min(100, quality + 15),
      subsample: crisp ? 3 : 1,
      speed: size > 6 ? 9 : size > 1.5 ? 8 : 6,
    })
  }
  return saveJxl(image, {
    quality,
    effort: size > 6 ? 3 : size > 2 ? 5 : 7,
  })
}

async function encodeLosslessPng(raster: Raster): Promise<Bytes> {
  const size = megapixels(raster)
  return savePng(bitmapSource(raster), {
    level: size > 12 ? 0 : size > 1 ? 1 : 2,
  })
}

async function encodePalettePng(
  raster: Raster,
  colors: number
): Promise<Bytes> {
  return shrinkPng(
    await encodeIndexedPng(quantize(raster, colors)),
    megapixels(raster) > 2 ? 1 : 2
  )
}

async function encodeLossless(
  raster: Raster,
  format: OutputFormat
): Promise<Bytes> {
  const image = bitmapSource(raster)
  switch (format) {
    case "png":
      return encodeLosslessPng(raster)
    case "webp": {
      const { default: encode } = await import("@jsquash/webp/encode.js")
      return new Uint8Array(
        await encode(image, { lossless: 1, quality: 70, method: 4 })
      )
    }
    case "avif":
      return saveAvif(image, {
        lossless: true,
        quality: 100,
        qualityAlpha: 100,
        subsample: 3,
        speed: 8,
      })
    case "jxl":
      return saveJxl(image, {
        lossless: true,
        quality: 100,
        effort: megapixels(raster) > 4 ? 3 : 6,
      })
    case "jpeg":
      return encodeLossy(raster, "jpeg", 96)
    case "gif":
      return encodeGif([{ raster }], null)
    case "bmp":
      return encodeBmp(raster)
    case "tiff":
      return encodeTiff(raster)
    case "tga":
      return encodeTga(raster)
    case "ppm":
      return encodePpm(raster)
    case "qoi":
      return encodeQoi(raster)
    case "ico":
      return encodeIco(raster)
    case "psd": {
      const { writePsdUint8Array } = await import("ag-psd")
      return new Uint8Array(
        writePsdUint8Array({
          width: raster.width,
          height: raster.height,
          imageData: image,
          children: [{ name: "Image", imageData: image }],
        })
      )
    }
  }
}

async function encodeIco(raster: Raster): Promise<Bytes> {
  const longest = Math.max(raster.width, raster.height)
  const sizes = [16, 24, 32, 48, 64, 128, 256].filter((s) => s <= longest)
  const frames = []
  for (const side of sizes.length ? sizes : [16]) {
    const scale = side / longest
    const inner = resizeRaster(
      raster,
      raster.width * scale,
      raster.height * scale
    )
    const square = createRaster(side, side)
    drawOver(square, inner, (side - inner.width) / 2, (side - inner.height) / 2)
    frames.push({
      width: side,
      height: side,
      pngBytes: await encodeLosslessPng(square),
    })
  }
  return new Uint8Array(buildIcoBinary(frames))
}

async function findQuality(
  raster: Raster,
  format: LossyFormat,
  mode: "smart" | "strong"
): Promise<number> {
  const sample = sampleRaster(raster)
  const [low, high] = RANGE[format][mode]
  return lowestPassing(low, high, async (quality) => {
    const bytes = await encodeLossy(sample, format, quality)
    const decoded = await decodeImage(bytes, format)
    return similarity(sample, decoded.raster) >= LIKENESS[mode]
  })
}

function pickColors(raster: Raster, mode: "smart" | "strong"): number | null {
  const sample = sampleRaster(raster)
  const limit = mode === "smart" ? 2.4 : 4.5
  const ceiling = mode === "smart" ? 7 : 14
  const steps = mode === "smart" ? [64, 128] : [16, 32, 64, 128]
  for (const colors of steps) {
    if (quantize(sample, colors).error <= limit) return colors
  }
  return quantize(sample, 256).error <= ceiling ? 256 : null
}

async function encodeWithinSize(
  raster: Raster,
  format: OutputFormat,
  maxBytes: number
): Promise<Encoded> {
  let current = raster
  for (let round = 0; round < 10; round++) {
    let best: { bytes: Bytes; quality: number | null } | null = null
    let smallest = Infinity
    const attempt = async (quality: number) => {
      const bytes = isLossy(format)
        ? await encodeLossy(current, format, quality)
        : format === "png"
          ? await encodePalettePng(current, quality)
          : await encodeLossless(current, format)
      smallest = Math.min(smallest, bytes.length)
      const fits = bytes.length <= maxBytes
      if (fits && (!best || bytes.length > best.bytes.length)) {
        best = { bytes, quality: isLossy(format) ? quality : null }
      }
      return fits
    }
    if (format === "png") {
      const exact = await encodeLosslessPng(current)
      if (exact.length <= maxBytes) best = { bytes: exact, quality: null }
      else {
        for (const colors of [256, 128, 64]) if (await attempt(colors)) break
      }
    } else if (isLossy(format)) {
      await highestPassing(round ? 40 : 30, 95, attempt)
    } else {
      await attempt(100)
    }
    const found = best as { bytes: Bytes; quality: number | null } | null
    if (found) {
      const shrunk = current !== raster
      return {
        ...found,
        width: current.width,
        height: current.height,
        lossless: false,
        notes: shrunk
          ? [
              `Made smaller, to ${current.width} × ${current.height}, to reach this file size.`,
            ]
          : [],
      }
    }
    const scale = Math.min(0.9, Math.sqrt(maxBytes / smallest) * 0.97)
    const width = Math.round(current.width * scale)
    const height = Math.round(current.height * scale)
    if (width < 8 || height < 8) break
    current = resizeRaster(raster, width, height)
  }
  throw new Error(
    `${FORMATS[format].label} cannot get this small. Raise the limit or pick JPG, WebP or AVIF.`
  )
}

export async function encodeRaster(
  source: Raster,
  format: OutputFormat,
  settings: OutputSettings
): Promise<Encoded> {
  const info = FORMATS[format]
  const notes: string[] = []
  let raster = source
  if (!info.alpha && hasTransparency(source)) {
    raster = flatten(source, settings.background)
    notes.push(
      `${info.label} has no transparency, so clear areas got the background color.`
    )
  }
  const { width, height } = raster
  const done = (
    bytes: Bytes,
    quality: number | null = null,
    lossless = info.lossless === "always"
  ): Encoded => ({ bytes, width, height, quality, lossless, notes })

  const { mode } = settings
  if (mode === "size" && settings.maxBytes) {
    const fitted = await encodeWithinSize(raster, format, settings.maxBytes)
    return { ...fitted, notes: [...notes, ...fitted.notes] }
  }
  if (mode === "lossless") {
    return done(
      await encodeLossless(raster, format),
      format === "jpeg" ? 96 : null,
      info.lossless !== "never"
    )
  }
  if (isLossy(format)) {
    const quality =
      mode === "smart" || mode === "strong"
        ? await findQuality(raster, format, mode)
        : (settings.quality ?? 80)
    return done(await encodeLossy(raster, format, quality), quality, false)
  }
  if (format === "png") {
    const quality = settings.quality ?? 80
    const colors =
      mode === "quality"
        ? quality >= PNG_EXACT
          ? null
          : Math.max(8, Math.round((quality / PNG_EXACT) ** 1.5 * 256))
        : pickColors(raster, mode === "strong" ? "strong" : "smart")
    if (colors === null) return done(await encodeLosslessPng(raster))
    const reduced = await encodePalettePng(raster, colors)
    if (megapixels(raster) < 2) {
      const exact = await encodeLosslessPng(raster)
      if (exact.length <= reduced.length) return done(exact)
    }
    return done(reduced, mode === "quality" ? quality : null, false)
  }
  return done(await encodeLossless(raster, format))
}
