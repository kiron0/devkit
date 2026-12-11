import { colorUtils } from "@/utils/colors"

import { calculateWcagContrast } from "@/lib/tools/color-lab"

export interface ExtractedSwatch {
  hex: string
  r: number
  g: number
  b: number
  hsl: { h: number; s: number; l: number }
  percent: number
  contrastWhite: number
  contrastBlack: number
  bestTextColor: "#ffffff" | "#0f172a"
}

export function extractImagePalette(
  pixels: Uint8ClampedArray,
  swatchCount = 6
): ExtractedSwatch[] {
  const k = Math.max(2, Math.min(12, Math.floor(swatchCount)))
  const totalPixels = Math.floor(pixels.length / 4)
  if (totalPixels === 0) return []

  const step = Math.max(1, Math.floor(totalPixels / 12000))
  const samples: Array<[number, number, number]> = []

  for (let i = 0; i < totalPixels; i += step) {
    const off = i * 4
    if (pixels[off + 3] < 32) continue
    samples.push([pixels[off], pixels[off + 1], pixels[off + 2]])
  }

  if (samples.length === 0) return []

  const bucketed = new Map<
    string,
    { r: number; g: number; b: number; count: number }
  >()
  for (const [r, g, b] of samples) {
    const key = `${r >> 3}-${g >> 3}-${b >> 3}`
    const prev = bucketed.get(key)
    if (prev) {
      prev.r += r
      prev.g += g
      prev.b += b
      prev.count += 1
    } else {
      bucketed.set(key, { r, g, b, count: 1 })
    }
  }

  const buckets = Array.from(bucketed.values())
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      rgb: [
        Math.round(item.r / item.count),
        Math.round(item.g / item.count),
        Math.round(item.b / item.count),
      ] as [number, number, number],
      weight: item.count,
    }))

  const centroids: Array<[number, number, number]> = [buckets[0].rgb]
  while (centroids.length < Math.min(k, buckets.length)) {
    let bestIdx = 0
    let bestScore = -1
    for (let i = 0; i < Math.min(buckets.length, 256); i++) {
      const [r, g, b] = buckets[i].rgb
      let minDistSq = Infinity
      for (const [cr, cg, cb] of centroids) {
        const dSq = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
        if (dSq < minDistSq) minDistSq = dSq
      }
      const score = minDistSq * Math.sqrt(buckets[i].weight)
      if (score > bestScore) {
        bestScore = score
        bestIdx = i
      }
    }
    centroids.push([...buckets[bestIdx].rgb])
  }

  const counts = new Array<number>(centroids.length).fill(0)
  for (let iter = 0; iter < 8; iter++) {
    const sums = centroids.map(() => [0, 0, 0, 0])
    counts.fill(0)

    for (const bucket of buckets) {
      const [r, g, b] = bucket.rgb
      let bestC = 0
      let bestDist = Infinity
      for (let c = 0; c < centroids.length; c++) {
        const [cr, cg, cb] = centroids[c]
        const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
        if (dist < bestDist) {
          bestDist = dist
          bestC = c
        }
      }
      sums[bestC][0] += r * bucket.weight
      sums[bestC][1] += g * bucket.weight
      sums[bestC][2] += b * bucket.weight
      sums[bestC][3] += bucket.weight
      counts[bestC] += bucket.weight
    }

    for (let c = 0; c < centroids.length; c++) {
      if (sums[c][3] > 0) {
        centroids[c] = [
          Math.round(sums[c][0] / sums[c][3]),
          Math.round(sums[c][1] / sums[c][3]),
          Math.round(sums[c][2] / sums[c][3]),
        ]
      }
    }
  }

  const totalWeight = counts.reduce((a, b) => a + b, 0) || 1
  return centroids
    .map((rgb, idx) => {
      const [r, g, b] = rgb
      const hex = colorUtils.rgbToHex(r, g, b)
      const hsl = colorUtils.rgbToHsl(r, g, b)
      const contrastWhite = calculateWcagContrast("#ffffff", hex).ratio
      const contrastBlack = calculateWcagContrast("#0f172a", hex).ratio
      return {
        hex,
        r,
        g,
        b,
        hsl,
        percent: Math.round((counts[idx] / totalWeight) * 1000) / 10,
        contrastWhite,
        contrastBlack,
        bestTextColor: (contrastWhite >= contrastBlack
          ? "#ffffff"
          : "#0f172a") as "#ffffff" | "#0f172a",
      }
    })
    .filter((s) => s.percent > 0)
    .sort((a, b) => b.percent - a.percent)
}

export function paletteToCssVariables(swatches: ExtractedSwatch[]): string {
  const lines = swatches.map((s, idx) => `  --palette-${idx + 1}: ${s.hex};`)
  return `:root {\n${lines.join("\n")}\n}`
}

export interface BinaryImageMetadata {
  format: "PNG" | "JPEG" | "GIF" | "WebP" | "BMP" | "SVG" | "Unknown"
  width: number | null
  height: number | null
  bitDepth: number | null
  colorMode: string | null
  dpiX: number | null
  dpiY: number | null
  hasExif: boolean
  hasGpsTag: boolean
  hasIccProfile: boolean
  exifTags: Array<{ tag: string; value: string }>
  chunksOrMarkers: string[]
}

const TIFF_TAG_NAMES: Record<number, string> = {
  0x010f: "Make",
  0x0110: "Model",
  0x0112: "Orientation",
  0x011a: "XResolution",
  0x011b: "YResolution",
  0x0128: "ResolutionUnit",
  0x0131: "Software",
  0x0132: "DateTime",
  0x013b: "Artist",
  0x8298: "Copyright",
  0x8769: "ExifIFDPointer",
  0x8825: "GPSInfoIFDPointer",
  0x829a: "ExposureTime",
  0x829d: "FNumber",
  0x8827: "ISO",
  0x9003: "DateTimeOriginal",
  0x920a: "FocalLength",
  0xa434: "LensModel",
}

function readAscii(bytes: Uint8Array, start: number, maxLen: number): string {
  const end = Math.min(bytes.length, start + maxLen)
  let out = ""
  for (let i = start; i < end; i++) {
    const ch = bytes[i]
    if (ch === 0) break
    if (ch >= 32 && ch <= 126) out += String.fromCharCode(ch)
  }
  return out.trim()
}

function parseTiffExif(
  bytes: Uint8Array,
  tiffStart: number
): { tags: Array<{ tag: string; value: string }>; hasGps: boolean } {
  const tags: Array<{ tag: string; value: string }> = []
  let hasGps = false
  if (tiffStart + 8 > bytes.length) return { tags, hasGps }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const endian0 = bytes[tiffStart]
  const endian1 = bytes[tiffStart + 1]
  const littleEndian = endian0 === 0x49 && endian1 === 0x49
  const bigEndian = endian0 === 0x4d && endian1 === 0x4d
  if (!littleEndian && !bigEndian) return { tags, hasGps }

  const u16 = (off: number) => view.getUint16(off, littleEndian)
  const u32 = (off: number) => view.getUint32(off, littleEndian)

  if (u16(tiffStart + 2) !== 42) return { tags, hasGps }
  const firstIfdRel = u32(tiffStart + 4)

  const readIfd = (ifdRel: number, depth: number) => {
    if (depth > 2) return
    const ifdOff = tiffStart + ifdRel
    if (ifdOff + 2 > bytes.length) return
    const entryCount = Math.min(80, u16(ifdOff))

    for (let i = 0; i < entryCount; i++) {
      const entryOff = ifdOff + 2 + i * 12
      if (entryOff + 12 > bytes.length) break
      const tagId = u16(entryOff)
      const type = u16(entryOff + 2)
      const count = u32(entryOff + 4)
      const valueOrOff = u32(entryOff + 8)

      if (tagId === 0x8825) {
        hasGps = true
        continue
      }
      if (tagId === 0x8769) {
        readIfd(valueOrOff, depth + 1)
        continue
      }

      const tagName = TIFF_TAG_NAMES[tagId]
      if (!tagName) continue

      if (type === 2 && count > 0) {
        const strOff = count <= 4 ? entryOff + 8 : tiffStart + valueOrOff
        const val = readAscii(bytes, strOff, Math.min(count, 128))
        if (val) tags.push({ tag: tagName, value: val })
      } else if (type === 3 && count === 1) {
        tags.push({ tag: tagName, value: String(u16(entryOff + 8)) })
      } else if (type === 4 && count === 1) {
        tags.push({ tag: tagName, value: String(valueOrOff) })
      } else if (type === 5 && count === 1) {
        const ratOff = tiffStart + valueOrOff
        if (ratOff + 8 <= bytes.length) {
          const num = u32(ratOff)
          const den = u32(ratOff + 4)
          if (den > 0) {
            const val =
              tagName === "ExposureTime" && num < den
                ? `${num}/${den}s`
                : String(Math.round((num / den) * 100) / 100)
            tags.push({ tag: tagName, value: val })
          }
        }
      }
    }
  }

  readIfd(firstIfdRel, 0)
  return { tags, hasGps }
}

const PNG_COLOR_TYPES: Record<number, string> = {
  0: "Grayscale",
  2: "RGB",
  3: "Indexed Palette",
  4: "Grayscale + Alpha",
  6: "RGBA",
}

export function inspectImageBinaryMetadata(
  bytes: Uint8Array
): BinaryImageMetadata {
  const result: BinaryImageMetadata = {
    format: "Unknown",
    width: null,
    height: null,
    bitDepth: null,
    colorMode: null,
    dpiX: null,
    dpiY: null,
    hasExif: false,
    hasGpsTag: false,
    hasIccProfile: false,
    exifTags: [],
    chunksOrMarkers: [],
  }

  if (bytes.length < 8) return result
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    result.format = "PNG"
    let pos = 8
    while (pos + 12 <= bytes.length) {
      const length = view.getUint32(pos, false)
      const chunkType = readAscii(bytes, pos + 4, 4)
      result.chunksOrMarkers.push(chunkType)
      const dataStart = pos + 8
      if (dataStart + length > bytes.length) break

      if (chunkType === "IHDR" && length >= 13) {
        result.width = view.getUint32(dataStart, false)
        result.height = view.getUint32(dataStart + 4, false)
        result.bitDepth = bytes[dataStart + 8]
        result.colorMode =
          PNG_COLOR_TYPES[bytes[dataStart + 9]] ??
          `Type ${bytes[dataStart + 9]}`
      } else if (chunkType === "pHYs" && length >= 9) {
        const ppmX = view.getUint32(dataStart, false)
        const ppmY = view.getUint32(dataStart + 4, false)
        const unit = bytes[dataStart + 8]
        if (unit === 1 && ppmX > 0 && ppmY > 0) {
          result.dpiX = Math.round(ppmX / 39.3701)
          result.dpiY = Math.round(ppmY / 39.3701)
        }
      } else if (chunkType === "iCCP") {
        result.hasIccProfile = true
      } else if (chunkType === "eXIf") {
        result.hasExif = true
        const parsed = parseTiffExif(bytes, dataStart)
        result.exifTags.push(...parsed.tags)
        if (parsed.hasGps) result.hasGpsTag = true
      } else if (chunkType === "tEXt" && length > 0) {
        const raw = readAscii(bytes, dataStart, Math.min(length, 160))
        if (raw) result.exifTags.push({ tag: "PNG tEXt", value: raw })
      }

      pos = dataStart + length + 4
      if (chunkType === "IEND") break
    }
    return result
  }

  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    result.format = "JPEG"
    let pos = 2
    while (pos + 4 <= bytes.length) {
      if (bytes[pos] !== 0xff) {
        pos += 1
        continue
      }
      const marker = bytes[pos + 1]
      if (marker === 0xd9 || marker === 0xda) break
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8)) {
        pos += 2
        continue
      }

      const segLen = view.getUint16(pos + 2, false)
      const segStart = pos + 4
      const segEnd = pos + 2 + segLen
      if (segLen < 2 || segEnd > bytes.length) break

      if (marker >= 0xc0 && marker <= 0xc3 && segLen >= 7) {
        result.bitDepth = bytes[segStart]
        result.height = view.getUint16(segStart + 1, false)
        result.width = view.getUint16(segStart + 3, false)
        const comps = bytes[segStart + 5]
        result.colorMode =
          comps === 1
            ? "Grayscale"
            : comps === 3
              ? "YCbCr (RGB)"
              : `${comps}-ch`
        result.chunksOrMarkers.push(`SOF${marker - 0xc0}`)
      } else if (marker === 0xe0 && segLen >= 16) {
        const ident = readAscii(bytes, segStart, 4)
        if (ident === "JFIF") {
          result.chunksOrMarkers.push("APP0 (JFIF)")
          const units = bytes[segStart + 7]
          const xDen = view.getUint16(segStart + 8, false)
          const yDen = view.getUint16(segStart + 10, false)
          if (units === 1) {
            result.dpiX = xDen
            result.dpiY = yDen
          } else if (units === 2) {
            result.dpiX = Math.round(xDen * 2.54)
            result.dpiY = Math.round(yDen * 2.54)
          }
        }
      } else if (marker === 0xe1 && segLen >= 10) {
        const ident = readAscii(bytes, segStart, 4)
        if (ident === "Exif") {
          result.hasExif = true
          result.chunksOrMarkers.push("APP1 (Exif)")
          const parsed = parseTiffExif(bytes, segStart + 6)
          result.exifTags.push(...parsed.tags)
          if (parsed.hasGps) result.hasGpsTag = true
        }
      } else if (marker === 0xe2) {
        result.hasIccProfile = true
        result.chunksOrMarkers.push("APP2 (ICC)")
      }

      pos = segEnd
    }
    return result
  }

  const head = readAscii(bytes, 0, 6)
  if ((head === "GIF89a" || head === "GIF87a") && bytes.length >= 10) {
    result.format = "GIF"
    result.width = view.getUint16(6, true)
    result.height = view.getUint16(8, true)
    result.colorMode = "Indexed 256"
    result.bitDepth = 8
    return result
  }

  if (
    readAscii(bytes, 0, 4) === "RIFF" &&
    bytes.length >= 30 &&
    readAscii(bytes, 8, 4) === "WEBP"
  ) {
    result.format = "WebP"
    const chunk = readAscii(bytes, 12, 4)
    result.chunksOrMarkers.push(chunk)
    if (chunk === "VP8X" && bytes.length >= 30) {
      result.width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16))
      result.height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16))
    } else if (chunk === "VP8 " && bytes.length >= 30) {
      result.width = view.getUint16(26, true) & 0x3fff
      result.height = view.getUint16(28, true) & 0x3fff
    } else if (chunk === "VP8L" && bytes.length >= 25) {
      const b0 = bytes[21]
      const b1 = bytes[22]
      const b2 = bytes[23]
      const b3 = bytes[24]
      result.width = 1 + (b0 | ((b1 & 0x3f) << 8))
      result.height = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10))
    }
    return result
  }

  const prefixText = readAscii(bytes, 0, Math.min(200, bytes.length))
  if (prefixText.includes("<svg")) {
    result.format = "SVG"
    result.colorMode = "Vector XML"
  }

  return result
}

export interface PixelHistogramReport {
  bins: number
  red: number[]
  green: number[]
  blue: number[]
  luminance: number[]
  meanLuminance: number
  hasTransparency: boolean
}

export function computePixelHistogram(
  pixels: Uint8ClampedArray,
  bins = 32
): PixelHistogramReport {
  const red = new Array<number>(bins).fill(0)
  const green = new Array<number>(bins).fill(0)
  const blue = new Array<number>(bins).fill(0)
  const luminance = new Array<number>(bins).fill(0)

  const totalPixels = Math.floor(pixels.length / 4)
  if (totalPixels === 0) {
    return {
      bins,
      red,
      green,
      blue,
      luminance,
      meanLuminance: 0,
      hasTransparency: false,
    }
  }

  const step = Math.max(1, Math.floor(totalPixels / 25000))
  let sampled = 0
  let sumLuma = 0
  let hasTransparency = false

  for (let i = 0; i < totalPixels; i += step) {
    const off = i * 4
    const r = pixels[off]
    const g = pixels[off + 1]
    const b = pixels[off + 2]
    const a = pixels[off + 3]
    if (a < 252) hasTransparency = true
    const luma = (2126 * r + 7152 * g + 722 * b) / 10000
    sumLuma += luma
    sampled += 1

    const binIdx = (val: number) =>
      Math.min(bins - 1, Math.floor((val / 256) * bins))
    red[binIdx(r)] += 1
    green[binIdx(g)] += 1
    blue[binIdx(b)] += 1
    luminance[binIdx(luma)] += 1
  }

  const maxCount = Math.max(1, ...red, ...green, ...blue, ...luminance)
  const norm = (arr: number[]) =>
    arr.map((v) => Math.round((v / maxCount) * 100))

  return {
    bins,
    red: norm(red),
    green: norm(green),
    blue: norm(blue),
    luminance: norm(luminance),
    meanLuminance: sampled > 0 ? Math.round(sumLuma / sampled) : 0,
    hasTransparency,
  }
}

export interface SharpnessNoiseReport {
  laplacianVariance: number
  focusRating: "Crisp" | "Moderate" | "Soft / Blurry"
  noiseEstimate: number
  shadowClippingPercent: number
  highlightClippingPercent: number
  dynamicRangeContrast: number
  edgeMapRgba: Uint8ClampedArray
}

export function analyzeImageSharpnessAndExposure(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
): SharpnessNoiseReport {
  const count = width * height
  const gray = new Float32Array(count)
  const edgeMapRgba = new Uint8ClampedArray(count * 4)

  let crushedShadows = 0
  let blownHighlights = 0
  let minLuma = 255
  let maxLuma = 0

  for (let i = 0; i < count; i++) {
    const off = i * 4
    const luma =
      0.2126 * pixels[off] + 0.7152 * pixels[off + 1] + 0.0722 * pixels[off + 2]
    gray[i] = luma
    if (luma <= 8) crushedShadows += 1
    if (luma >= 247) blownHighlights += 1
    if (luma < minLuma) minLuma = luma
    if (luma > maxLuma) maxLuma = luma
  }

  let lapSum = 0
  let lapSqSum = 0
  let lapSamples = 0
  let noiseSum = 0
  let noiseSamples = 0

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x
      const center = gray[idx]
      const up = gray[idx - width]
      const down = gray[idx + width]
      const left = gray[idx - 1]
      const right = gray[idx + 1]

      const lap = up + down + left + right - 4 * center
      lapSum += lap
      lapSqSum += lap * lap
      lapSamples += 1

      const mag = Math.min(255, Math.round(Math.abs(lap) * 2))
      const outOff = idx * 4
      edgeMapRgba[outOff] = mag
      edgeMapRgba[outOff + 1] = Math.round(mag * 0.85)
      edgeMapRgba[outOff + 2] = 255 - Math.round(mag * 0.25)
      edgeMapRgba[outOff + 3] = 255

      const localMean = (center + up + down + left + right) / 5
      const localDiff = Math.abs(center - localMean)
      if (localDiff < 25) {
        noiseSum += localDiff
        noiseSamples += 1
      }
    }
  }

  const meanLap = lapSamples > 0 ? lapSum / lapSamples : 0
  const laplacianVariance =
    lapSamples > 0
      ? Math.round((lapSqSum / lapSamples - meanLap * meanLap) * 10) / 10
      : 0

  const focusRating: SharpnessNoiseReport["focusRating"] =
    laplacianVariance >= 450
      ? "Crisp"
      : laplacianVariance >= 120
        ? "Moderate"
        : "Soft / Blurry"

  const noiseEstimate =
    noiseSamples > 0 ? Math.round((noiseSum / noiseSamples) * 100) / 100 : 0

  return {
    laplacianVariance,
    focusRating,
    noiseEstimate,
    shadowClippingPercent:
      count > 0 ? Math.round((crushedShadows / count) * 1000) / 10 : 0,
    highlightClippingPercent:
      count > 0 ? Math.round((blownHighlights / count) * 1000) / 10 : 0,
    dynamicRangeContrast: count > 0 ? Math.round(maxLuma - minLuma) : 0,
    edgeMapRgba,
  }
}

export interface PdfEntityReport {
  totalPages: number
  totalWords: number
  totalChars: number
  estimatedReadingMinutes: number
  emails: string[]
  urls: string[]
  dates: string[]
  currencyAmounts: string[]
  topTerms: Array<{ term: string; count: number }>
  pageSummaries: Array<{
    page: number
    words: number
    preview: string
  }>
}

const PDF_STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "are",
  "was",
  "were",
  "have",
  "has",
  "will",
  "your",
  "our",
  "their",
  "about",
  "into",
  "not",
  "but",
  "all",
  "can",
  "page",
  "document",
])

export function extractPdfInsights(
  pages: Array<{ page: number; text: string }>
): PdfEntityReport {
  const combined = pages.map((p) => p.text).join("\n")
  const tokens = combined.trim().split(/\s+/).filter(Boolean)
  const totalWords = tokens.length
  const totalChars = Array.from(combined).length
  const estimatedReadingMinutes =
    totalWords > 0 ? Math.max(1, Math.ceil(totalWords / 200)) : 0

  const dedupe = (items: string[]) => Array.from(new Set(items)).slice(0, 40)

  const emails = dedupe(
    combined.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? []
  )
  const urls = dedupe(combined.match(/https?:\/\/[^\s)>"']+/gi) ?? [])
  const dates = dedupe(
    combined.match(
      /\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})\b/gi
    ) ?? []
  )
  const currencyAmounts = dedupe(
    combined.match(/(?:[$€£¥]|USD|EUR|GBP)\s?\d[\d,]*(?:\.\d{2})?/g) ?? []
  )

  const freq = new Map<string, number>()
  const wordsAlpha = combined.toLowerCase().match(/[a-z]{3,}/g) ?? []
  for (const word of wordsAlpha) {
    if (!PDF_STOPWORDS.has(word)) {
      freq.set(word, (freq.get(word) ?? 0) + 1)
    }
  }

  const topTerms = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 15)
    .map(([term, count]) => ({ term, count }))

  const pageSummaries = pages.map((p) => {
    const clean = p.text.replace(/\s+/g, " ").trim()
    return {
      page: p.page,
      words: clean ? clean.split(" ").length : 0,
      preview: clean.length > 160 ? `${clean.slice(0, 157)}...` : clean,
    }
  })

  return {
    totalPages: pages.length,
    totalWords,
    totalChars,
    estimatedReadingMinutes,
    emails,
    urls,
    dates,
    currencyAmounts,
    topTerms,
    pageSummaries,
  }
}
