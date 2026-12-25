import { optimizeSvg } from "@/lib/tools/image-tools"

import { FORMATS, outputName, sniffFormat, type InputFormat } from "./formats"
import type {
  ImageDetails,
  ImageResult,
  WorkerCall,
  WorkerReplies,
  WorkerReply,
} from "./protocol"
import type { ImageRecipe, OutputSettings } from "./recipe"

type Waiting = {
  resolve: (value: never) => void
  reject: (reason: Error) => void
}

class ImageWorker {
  private worker: Worker
  private waiting = new Map<number, Waiting>()
  private nextId = 1
  jobs = 0

  constructor() {
    this.worker = new Worker(
      new URL("../../workers/image-worker.ts", import.meta.url),
      { type: "module" }
    )
    this.worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      const waiting = this.waiting.get(data.id)
      this.waiting.delete(data.id)
      if (data.ok) waiting?.resolve(data.value as never)
      else waiting?.reject(new Error(data.message))
    }
    this.worker.onerror = () => {
      const error = new Error("The image engine stopped. Reload the page.")
      for (const { reject } of this.waiting.values()) reject(error)
      this.waiting.clear()
      pool.splice(pool.indexOf(this), 1)
      this.worker.terminate()
    }
  }

  call<T extends WorkerCall["type"]>(
    message: Extract<WorkerCall, { type: T }>,
    transfer: Transferable[] = []
  ): Promise<WorkerReplies[T]> {
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      this.waiting.set(id, { resolve, reject })
      this.worker.postMessage({ id, ...message }, transfer)
    })
  }
}

const pool: ImageWorker[] = []

export function workerCount(): number {
  const cores = navigator.hardwareConcurrency || 2
  return Math.max(1, Math.min(3, cores - 1))
}

function takeWorker(): ImageWorker {
  const idle = pool.find(({ jobs }) => jobs === 0)
  if (idle) return idle
  if (pool.length < workerCount()) {
    const worker = new ImageWorker()
    pool.push(worker)
    return worker
  }
  return pool.reduce((a, b) => (b.jobs < a.jobs ? b : a))
}

const SVG_FALLBACK_SIDE = 1024

async function loadSvg(url: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = url
  await image.decode().catch(() => {
    throw new Error("This SVG file is damaged")
  })
  return image
}

export async function shrinkSvg(file: File): Promise<ImageResult> {
  const { output } = optimizeSvg(await file.text())
  const blob = new Blob([output], { type: "image/svg+xml" })
  const url = URL.createObjectURL(blob)
  try {
    const image = await loadSvg(url)
    const kept = blob.size >= file.size
    return {
      blob: kept ? file : blob,
      name: file.name,
      format: "svg",
      width: image.naturalWidth || SVG_FALLBACK_SIDE,
      height: image.naturalHeight || SVG_FALLBACK_SIDE,
      quality: null,
      lossless: true,
      kept,
      notes: kept
        ? ["Already as small as it gets, so it was not changed."]
        : [],
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function drawSvg(file: Blob, side?: number): Promise<ImageBitmap> {
  const url = URL.createObjectURL(
    new Blob([await file.text()], { type: "image/svg+xml" })
  )
  try {
    const image = await loadSvg(url)
    const width = image.naturalWidth || SVG_FALLBACK_SIDE
    const height = image.naturalHeight || SVG_FALLBACK_SIDE
    const scale = side ? side / Math.max(width, height) : 1
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await createImageBitmap(canvas)
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function drawHeic(file: Blob): Promise<ImageBitmap> {
  const direct = await createImageBitmap(file).catch(() => null)
  if (direct) return direct
  const { heicTo } = await import("heic-to/next")
  return heicTo({ blob: file, type: "bitmap" }).catch(() => {
    throw new Error("This HEIC file is damaged or uses an unknown variant")
  })
}

let sessionCount = 0

export interface OpenImage {
  details: ImageDetails
  render: (recipe: ImageRecipe, maxSide: number) => Promise<ImageBitmap>
  save: (
    recipe: ImageRecipe,
    settings: OutputSettings,
    suffix?: string
  ) => Promise<ImageResult>
  close: () => void
}

export async function openImage(
  file: File,
  options: { svgSide?: number } = {}
): Promise<OpenImage> {
  const worker = takeWorker()
  worker.jobs++
  const session = `image-${++sessionCount}`
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (!bytes.length) throw new Error("This file is empty")
    const format = sniffFormat(bytes, file.name)
    const bitmap =
      format === "svg"
        ? await drawSvg(file, options.svgSide)
        : format === "heic"
          ? await drawHeic(file)
          : undefined
    const details = await worker.call(
      { type: "open", session, name: file.name, bytes, bitmap },
      bitmap ? [bytes.buffer, bitmap] : [bytes.buffer]
    )
    return {
      details,
      render: (recipe, maxSide) =>
        worker.call({ type: "render", session, recipe, maxSide }),
      save: async (recipe, settings, suffix) => {
        const out = await worker.call({
          type: "export",
          session,
          recipe,
          settings,
        })
        const { bytes: result, ...rest } = out
        return {
          ...rest,
          notes: [...details.notes, ...rest.notes],
          blob: new Blob([result], { type: FORMATS[out.format].mime }),
          name: outputName(file.name, out.format, suffix),
        }
      },
      close: () => {
        worker.jobs--
        void worker.call({ type: "close", session })
      },
    }
  } catch (error) {
    worker.jobs--
    throw error
  }
}

export async function convertImage(
  file: File,
  recipe: ImageRecipe,
  settings: OutputSettings,
  options: { svgSide?: number; suffix?: string } = {}
): Promise<ImageResult & { details: ImageDetails }> {
  const image = await openImage(file, options)
  try {
    const result = await image.save(recipe, settings, options.suffix)
    return { ...result, details: image.details }
  } finally {
    image.close()
  }
}

const SHOWN = new Set<InputFormat | null>([
  "jpeg",
  "png",
  "webp",
  "gif",
  "bmp",
  "avif",
  "ico",
  "svg",
])

export async function viewableBlob(
  file: Blob,
  name: string,
  maxSide = 2400
): Promise<Blob> {
  const head = new Uint8Array(await file.slice(0, 4096).arrayBuffer())
  if (SHOWN.has(sniffFormat(head, name))) return file
  const image = await openImage(new File([file], name))
  try {
    const bitmap = await image.render({}, maxSide)
    const canvas = document.createElement("canvas")
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    canvas.getContext("bitmaprenderer")!.transferFromImageBitmap(bitmap)
    return await new Promise((resolve, reject) =>
      canvas.toBlob((blob) =>
        blob ? resolve(blob) : reject(new Error("No preview available"))
      )
    )
  } finally {
    image.close()
  }
}
