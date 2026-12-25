export type OutputFormat =
  | "jpeg"
  | "png"
  | "webp"
  | "avif"
  | "jxl"
  | "gif"
  | "bmp"
  | "tiff"
  | "ico"
  | "psd"
  | "tga"
  | "ppm"
  | "qoi"

export type InputFormat = OutputFormat | "heic" | "svg"

export interface FormatInfo {
  label: string
  extension: string
  mime: string
  alpha: boolean
  lossless: "always" | "optional" | "never"
  shownByBrowsers: boolean
  hint: string
}

export const FORMATS: Record<OutputFormat, FormatInfo> = {
  jpeg: {
    label: "JPG",
    extension: "jpg",
    mime: "image/jpeg",
    alpha: false,
    lossless: "never",
    shownByBrowsers: true,
    hint: "Photos. Opens everywhere",
  },
  png: {
    label: "PNG",
    extension: "png",
    mime: "image/png",
    alpha: true,
    lossless: "always",
    shownByBrowsers: true,
    hint: "Screenshots and logos. Keeps every pixel",
  },
  webp: {
    label: "WebP",
    extension: "webp",
    mime: "image/webp",
    alpha: true,
    lossless: "optional",
    shownByBrowsers: true,
    hint: "Websites. Smaller than JPG and PNG",
  },
  avif: {
    label: "AVIF",
    extension: "avif",
    mime: "image/avif",
    alpha: true,
    lossless: "optional",
    shownByBrowsers: true,
    hint: "Websites. Smallest for photos, slow to create",
  },
  jxl: {
    label: "JPEG XL",
    extension: "jxl",
    mime: "image/jxl",
    alpha: true,
    lossless: "optional",
    shownByBrowsers: false,
    hint: "Archives. Few browsers show it yet",
  },
  gif: {
    label: "GIF",
    extension: "gif",
    mime: "image/gif",
    alpha: true,
    lossless: "never",
    shownByBrowsers: true,
    hint: "Simple graphics. 256 colors at most",
  },
  bmp: {
    label: "BMP",
    extension: "bmp",
    mime: "image/bmp",
    alpha: true,
    lossless: "always",
    shownByBrowsers: true,
    hint: "Old Windows software. Large files",
  },
  tiff: {
    label: "TIFF",
    extension: "tiff",
    mime: "image/tiff",
    alpha: true,
    lossless: "always",
    shownByBrowsers: false,
    hint: "Printing and scanning",
  },
  ico: {
    label: "ICO",
    extension: "ico",
    mime: "image/x-icon",
    alpha: true,
    lossless: "always",
    shownByBrowsers: true,
    hint: "Windows and website icons, up to 256 px",
  },
  psd: {
    label: "PSD",
    extension: "psd",
    mime: "image/vnd.adobe.photoshop",
    alpha: true,
    lossless: "always",
    shownByBrowsers: false,
    hint: "Photoshop, as a single layer",
  },
  tga: {
    label: "TGA",
    extension: "tga",
    mime: "image/x-tga",
    alpha: true,
    lossless: "always",
    shownByBrowsers: false,
    hint: "Games and 3D software",
  },
  ppm: {
    label: "PPM",
    extension: "ppm",
    mime: "image/x-portable-pixmap",
    alpha: false,
    lossless: "always",
    shownByBrowsers: false,
    hint: "Scientific and command-line software",
  },
  qoi: {
    label: "QOI",
    extension: "qoi",
    mime: "image/qoi",
    alpha: true,
    lossless: "always",
    shownByBrowsers: false,
    hint: "Fast loading in games",
  },
}

export const OUTPUT_FORMATS = Object.keys(FORMATS) as OutputFormat[]

export const IMAGE_ACCEPT =
  "image/*,.heic,.heif,.avif,.jxl,.tif,.tiff,.psd,.tga,.ppm,.pgm,.pbm,.pnm,.qoi,.ico,.bmp,.svg"

const EXTENSIONS: Record<string, InputFormat> = {
  jpg: "jpeg",
  jpeg: "jpeg",
  jfif: "jpeg",
  png: "png",
  apng: "png",
  webp: "webp",
  avif: "avif",
  jxl: "jxl",
  gif: "gif",
  bmp: "bmp",
  tif: "tiff",
  tiff: "tiff",
  ico: "ico",
  cur: "ico",
  psd: "psd",
  tga: "tga",
  ppm: "ppm",
  pgm: "ppm",
  pbm: "ppm",
  pnm: "ppm",
  qoi: "qoi",
  heic: "heic",
  heif: "heic",
  svg: "svg",
}

function startsWith(bytes: Uint8Array, signature: number[], offset = 0) {
  return signature.every((byte, i) => bytes[offset + i] === byte)
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length))
}

const HEIF_BRANDS = /heic|heix|heim|heis|hevc|hevx|mif1|msf1/

export function sniffFormat(bytes: Uint8Array, name = ""): InputFormat | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpeg"
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return "png"
  if (ascii(bytes, 0, 4) === "GIF8") return "gif"
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
    return "webp"
  }
  if (ascii(bytes, 4, 4) === "ftyp") {
    const brands = ascii(bytes, 8, 24)
    if (/avif|avis/.test(brands)) return "avif"
    if (HEIF_BRANDS.test(brands)) return "heic"
  }
  if (startsWith(bytes, [0xff, 0x0a])) return "jxl"
  if (ascii(bytes, 4, 4) === "JXL ") return "jxl"
  if (ascii(bytes, 0, 2) === "BM") return "bmp"
  if (startsWith(bytes, [0x49, 0x49, 0x2a, 0])) return "tiff"
  if (startsWith(bytes, [0x4d, 0x4d, 0, 0x2a])) return "tiff"
  if (startsWith(bytes, [0, 0, 1, 0]) || startsWith(bytes, [0, 0, 2, 0])) {
    if (EXTENSIONS[extensionOf(name)] !== "tga") return "ico"
  }
  if (ascii(bytes, 0, 4) === "8BPS") return "psd"
  if (ascii(bytes, 0, 4) === "qoif") return "qoi"
  if (/^P[1-6]\s/.test(ascii(bytes, 0, 3))) return "ppm"
  if (/<svg[\s>]/i.test(new TextDecoder().decode(bytes.subarray(0, 4096)))) {
    return "svg"
  }
  return EXTENSIONS[extensionOf(name)] === "tga" ? "tga" : null
}

export function extensionOf(name: string): string {
  return /\.([^.]+)$/.exec(name)?.[1].toLowerCase() ?? ""
}

export function inputLabel(format: InputFormat): string {
  if (format === "heic") return "HEIC"
  if (format === "svg") return "SVG"
  return FORMATS[format].label
}

export function outputName(
  name: string,
  format: OutputFormat,
  suffix = ""
): string {
  const base = name.replace(/\.[^.]+$/, "") || "image"
  return `${base}${suffix}.${FORMATS[format].extension}`
}

export function isAnimated(bytes: Uint8Array, format: InputFormat): boolean {
  if (format === "png") return findPngChunk(bytes, "acTL")
  if (format === "webp") {
    return ascii(bytes, 12, 4) === "VP8X" && (bytes[20] & 2) === 2
  }
  if (format === "gif") return countGifFrames(bytes) > 1
  if (format === "avif") return /avis/.test(ascii(bytes, 8, 24))
  return false
}

function findPngChunk(bytes: Uint8Array, wanted: string): boolean {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let at = 8
  while (at + 8 <= bytes.length) {
    const type = ascii(bytes, at + 4, 4)
    if (type === wanted) return true
    if (type === "IDAT") return false
    at += view.getUint32(at) + 12
  }
  return false
}

function countGifFrames(bytes: Uint8Array): number {
  const tableSize = (flags: number) =>
    flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0
  const skipBlocks = (start: number) => {
    let at = start
    while (at < bytes.length && bytes[at] !== 0) at += bytes[at] + 1
    return at + 1
  }
  let at = 13 + tableSize(bytes[10])
  let frames = 0
  while (at < bytes.length && frames < 2) {
    if (bytes[at] === 0x21) {
      at = skipBlocks(at + 2)
    } else if (bytes[at] === 0x2c) {
      frames++
      at = skipBlocks(at + 10 + tableSize(bytes[at + 9]) + 1)
    } else {
      break
    }
  }
  return frames
}
