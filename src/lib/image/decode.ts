import { decodePnm, decodeQoi, decodeTga } from "./binary-formats"
import { FORMATS, type InputFormat, type OutputFormat } from "./formats"
import { decodeClearPng } from "./png-decode"
import { toRaster, type Raster } from "./raster"

export interface Decoded {
  raster: Raster
  notes: string[]
}

export function rasterFromBitmap(bitmap: ImageBitmap): Raster {
  const { width, height } = bitmap
  const canvas = new OffscreenCanvas(width, height)
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("This image is too large for your browser")
  context.drawImage(bitmap, 0, 0)
  bitmap.close()
  return toRaster(width, height, context.getImageData(0, 0, width, height).data)
}

export function bitmapSource(raster: Raster): ImageData {
  return new ImageData(raster.data, raster.width, raster.height)
}

async function decodeNative(
  bytes: Uint8Array<ArrayBuffer>,
  format: OutputFormat
): Promise<Raster> {
  const blob = new Blob([bytes], { type: FORMATS[format].mime })
  return rasterFromBitmap(await createImageBitmap(blob))
}

function fromImageData(image: ImageData | null): Raster {
  if (!image) throw new Error("This image could not be read")
  return toRaster(image.width, image.height, image.data)
}

async function decodeTiff(bytes: Uint8Array<ArrayBuffer>): Promise<Decoded> {
  const { default: UTIF } = await import("utif2")
  const buffer = bytes.slice().buffer
  const pages = UTIF.decode(buffer).filter((page) => page.t256 && page.t257)
  if (!pages.length) throw new Error("This TIFF file has no image in it")
  UTIF.decodeImage(buffer, pages[0])
  const rgba = UTIF.toRGBA8(pages[0])
  const notes =
    pages.length > 1
      ? [`This TIFF has ${pages.length} pages. Only the first is used.`]
      : []
  return { raster: toRaster(pages[0].width, pages[0].height, rgba), notes }
}

async function decodePsd(bytes: Uint8Array<ArrayBuffer>): Promise<Raster> {
  const { initializeCanvas, readPsd } = await import("ag-psd")
  initializeCanvas(
    (width, height) =>
      new OffscreenCanvas(width, height) as unknown as HTMLCanvasElement,
    (width, height) => new ImageData(width, height)
  )
  const psd = readPsd(bytes, {
    skipLayerImageData: true,
    skipThumbnail: true,
    useImageData: true,
  })
  if (!psd.imageData) {
    throw new Error(
      "This PSD has no merged preview. In Photoshop, save it with Maximize Compatibility on."
    )
  }
  return toRaster(
    psd.imageData.width,
    psd.imageData.height,
    psd.imageData.data as Uint8ClampedArray
  )
}

function decodeIcoEntry(bytes: Uint8Array<ArrayBuffer>): Uint8Array | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let best: Uint8Array | null = null
  let widest = 0
  for (let i = 0; i < view.getUint16(4, true); i++) {
    const at = 6 + i * 16
    const width = bytes[at] || 256
    if (width <= widest) continue
    const start = view.getUint32(at + 12, true)
    const entry = bytes.subarray(start, start + view.getUint32(at + 8, true))
    widest = width
    best = entry[0] === 0x89 ? entry : null
  }
  return best
}

function isClearWebp(bytes: Uint8Array): boolean {
  const kind = String.fromCharCode(...bytes.subarray(12, 16))
  if (kind === "VP8L") return (bytes[24] & 0x10) !== 0
  const flags = bytes[20]
  const [profile, alpha, animated] = [0x20, 0x10, 2].map((bit) => flags & bit)
  return kind === "VP8X" && Boolean(alpha) && !profile && !animated
}

export async function decodeImage(
  bytes: Uint8Array<ArrayBuffer>,
  format: InputFormat
): Promise<Decoded> {
  const plain = (raster: Raster): Decoded => ({ raster, notes: [] })
  switch (format) {
    case "tga":
      return plain(decodeTga(bytes))
    case "ppm":
      return plain(decodePnm(bytes))
    case "qoi":
      return plain(decodeQoi(bytes))
    case "tiff":
      return decodeTiff(bytes)
    case "psd":
      return plain(await decodePsd(bytes))
    case "jxl": {
      const { default: decode } = await import("@jsquash/jxl/decode.js")
      return plain(fromImageData(await decode(bytes.slice().buffer)))
    }
    case "avif":
      try {
        return plain(await decodeNative(bytes, format))
      } catch {
        const { default: decode } = await import("@jsquash/avif/decode.js")
        return plain(fromImageData(await decode(bytes.slice().buffer)))
      }
    case "ico": {
      const png = decodeIcoEntry(bytes)
      return plain(
        png
          ? await decodeNative(new Uint8Array(png), "png")
          : await decodeNative(bytes, "ico")
      )
    }
    case "png":
      return plain(
        (await decodeClearPng(bytes).catch(() => null)) ??
          (await decodeNative(bytes, "png"))
      )
    case "webp": {
      if (!isClearWebp(bytes)) return plain(await decodeNative(bytes, "webp"))
      const { default: decode } = await import("@jsquash/webp/decode.js")
      return plain(fromImageData(await decode(bytes.slice().buffer)))
    }
    case "heic":
    case "svg":
      throw new Error("This image has to be opened by the page first")
    default:
      return plain(await decodeNative(bytes, format))
  }
}
