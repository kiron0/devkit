import { stripJpegMetadata } from "@/lib/image/binary-formats"
import { bitmapSource, decodeImage, rasterFromBitmap } from "@/lib/image/decode"
import { encodeRaster } from "@/lib/image/encode"
import {
  FORMATS,
  inputLabel,
  isAnimated,
  sniffFormat,
  type InputFormat,
  type OutputFormat,
} from "@/lib/image/formats"
import type {
  ExportedImage,
  ImageDetails,
  WorkerCall,
  WorkerReplies,
  WorkerReply,
} from "@/lib/image/protocol"
import { hasTransparency, toRaster, type Raster } from "@/lib/image/raster"
import {
  applyRecipe,
  type ImageRecipe,
  type OutputSettings,
  type Watermark,
} from "@/lib/image/recipe"
import { resizeRaster } from "@/lib/image/resize"

interface Session {
  raster: Raster
  bytes: Uint8Array<ArrayBuffer>
  format: InputFormat
  animated: boolean
  previews: Map<number, Raster>
}

const sessions = new Map<string, Session>()

function paintLayer(
  { layer, size, angle, position }: Watermark,
  baseWidth: number,
  baseHeight: number
): Raster {
  const turn = position === "tile" ? angle || -30 : angle
  const radians = (turn * Math.PI) / 180
  const wanted = (baseWidth * size) / 100
  let width: number
  let height: number
  let draw: (context: OffscreenCanvasRenderingContext2D) => void

  if (layer.kind === "logo") {
    const scale = Math.min(
      wanted / layer.raster.width,
      baseHeight / layer.raster.height
    )
    const logo = resizeRaster(
      layer.raster,
      layer.raster.width * scale,
      layer.raster.height * scale
    )
    if (!turn) return logo
    const canvas = new OffscreenCanvas(logo.width, logo.height)
    canvas.getContext("2d")!.putImageData(bitmapSource(logo), 0, 0)
    width = logo.width
    height = logo.height
    draw = (context) => context.drawImage(canvas, -width / 2, -height / 2)
  } else {
    const font = (pixels: number) => `600 ${pixels}px system-ui, sans-serif`
    const probe = new OffscreenCanvas(1, 1).getContext("2d")!
    probe.font = font(100)
    const pixels = Math.max(
      8,
      Math.min(
        (wanted / Math.max(1, probe.measureText(layer.text).width)) * 100,
        baseHeight * 0.6
      )
    )
    probe.font = font(pixels)
    width = Math.ceil(probe.measureText(layer.text).width) + 4
    height = Math.ceil(pixels * 1.3)
    draw = (context) => {
      context.font = font(pixels)
      context.textAlign = "center"
      context.textBaseline = "middle"
      context.fillStyle = layer.color
      context.fillText(layer.text, 0, 0)
    }
  }

  const cos = Math.abs(Math.cos(radians))
  const sin = Math.abs(Math.sin(radians))
  const boxWidth = Math.max(1, Math.ceil(width * cos + height * sin))
  const boxHeight = Math.max(1, Math.ceil(width * sin + height * cos))
  const canvas = new OffscreenCanvas(boxWidth, boxHeight)
  const context = canvas.getContext("2d")!
  context.translate(boxWidth / 2, boxHeight / 2)
  context.rotate(radians)
  draw(context)
  return toRaster(
    boxWidth,
    boxHeight,
    context.getImageData(0, 0, boxWidth, boxHeight).data
  )
}

async function open(
  call: Extract<WorkerCall, { type: "open" }>
): Promise<ImageDetails> {
  const { bytes, name, bitmap, session } = call
  const format = sniffFormat(bytes, name)
  if (!format) throw new Error("This file is not an image DevKit can read")
  let decoded
  try {
    decoded = bitmap
      ? { raster: rasterFromBitmap(bitmap), notes: [] }
      : await decodeImage(bytes, format)
  } catch (error) {
    if (error instanceof Error && error.name === "Error") throw error
    throw new Error(
      `This ${inputLabel(format)} file is damaged or uses a variant your browser cannot read`
    )
  }
  const animated = isAnimated(bytes, format)
  sessions.set(session, {
    raster: decoded.raster,
    bytes,
    format,
    animated,
    previews: new Map(),
  })
  return {
    width: decoded.raster.width,
    height: decoded.raster.height,
    format,
    animated,
    notes: decoded.notes,
  }
}

function find(session: string): Session {
  const found = sessions.get(session)
  if (!found) throw new Error("This image is no longer open")
  return found
}

function render(
  session: string,
  recipe: ImageRecipe,
  maxSide: number
): Promise<ImageBitmap> {
  const { raster, previews } = find(session)
  const longest = Math.max(raster.width, raster.height)
  let base = longest <= maxSide ? raster : previews.get(maxSide)
  if (!base) {
    const scale = maxSide / longest
    base = resizeRaster(raster, raster.width * scale, raster.height * scale)
    previews.set(maxSide, base)
  }
  const out = applyRecipe(base, recipe, { maxSide, paintLayer })
  return createImageBitmap(bitmapSource(out))
}

async function exportImage(
  session: string,
  recipe: ImageRecipe,
  settings: OutputSettings
): Promise<ExportedImage> {
  const { raster, bytes, format: input, animated } = find(session)
  const original = input === "heic" || input === "svg" ? null : input
  const format: OutputFormat =
    settings.format === "same"
      ? (original ?? (hasTransparency(raster) ? "png" : "jpeg"))
      : settings.format
  const notes = animated
    ? ["This image is animated. Only the first frame is used."]
    : []
  const edited = applyRecipe(raster, recipe, { paintLayer })
  const untouched = edited === raster && format === original
  const keep = (kept: Uint8Array<ArrayBuffer>, extra: string[] = []) => ({
    bytes: kept,
    format,
    width: raster.width,
    height: raster.height,
    quality: null,
    lossless: true,
    kept: true,
    notes: extra,
  })

  if (untouched && settings.keepSmaller) {
    if (animated) {
      return keep(bytes, [
        `Animated ${FORMATS[format].label} files are kept as they are.`,
      ])
    }
    if (settings.mode === "lossless" && format === "jpeg") {
      return { ...keep(stripJpegMetadata(bytes)), kept: false }
    }
    if (
      settings.mode === "size" &&
      settings.maxBytes &&
      bytes.length <= settings.maxBytes
    ) {
      return keep(bytes, ["Already under your size limit."])
    }
  }

  const encoded = await encodeRaster(edited, format, settings)
  if (
    untouched &&
    settings.keepSmaller &&
    encoded.bytes.length >= bytes.length
  ) {
    return keep(bytes, ["Already as small as it gets, so it was not changed."])
  }
  return {
    ...encoded,
    format,
    kept: false,
    notes: [...notes, ...encoded.notes],
  }
}

async function answer(
  call: WorkerCall
): Promise<WorkerReplies[keyof WorkerReplies]> {
  switch (call.type) {
    case "open":
      return open(call)
    case "render":
      return render(call.session, call.recipe, call.maxSide)
    case "export":
      return exportImage(call.session, call.recipe, call.settings)
    case "close":
      sessions.delete(call.session)
      return null
  }
}

function describe(error: unknown): string {
  if (error instanceof RangeError || /memory|allocation/i.test(String(error))) {
    return "This image is too large for the memory your browser has"
  }
  return error instanceof Error && error.message
    ? error.message
    : "This image could not be processed"
}

const scope = self as unknown as {
  onmessage: (event: MessageEvent<WorkerCall & { id: number }>) => void
  postMessage: (reply: WorkerReply, transfer?: Transferable[]) => void
}

scope.onmessage = async ({ data }) => {
  const { id, ...call } = data
  try {
    const value = await answer(call as WorkerCall)
    const transfer: Transferable[] = []
    if (value instanceof ImageBitmap) transfer.push(value)
    scope.postMessage({ id, ok: true, value }, transfer)
  } catch (error) {
    scope.postMessage({ id, ok: false, message: describe(error) })
  }
}
