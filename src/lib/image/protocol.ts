import type { InputFormat, OutputFormat } from "./formats"
import type { ImageRecipe, OutputSettings } from "./recipe"

export interface ImageDetails {
  width: number
  height: number
  format: InputFormat
  animated: boolean
  notes: string[]
}

export interface ImageResult {
  blob: Blob
  name: string
  format: OutputFormat | "svg"
  width: number
  height: number
  quality: number | null
  lossless: boolean
  kept: boolean
  notes: string[]
}

export interface ExportedImage {
  bytes: Uint8Array<ArrayBuffer>
  format: OutputFormat
  width: number
  height: number
  quality: number | null
  lossless: boolean
  kept: boolean
  notes: string[]
}

export type WorkerCall =
  | {
      type: "open"
      session: string
      name: string
      bytes: Uint8Array<ArrayBuffer>
      bitmap?: ImageBitmap
    }
  | { type: "render"; session: string; recipe: ImageRecipe; maxSide: number }
  | {
      type: "export"
      session: string
      recipe: ImageRecipe
      settings: OutputSettings
    }
  | { type: "close"; session: string }

export interface WorkerReplies {
  open: ImageDetails
  render: ImageBitmap
  export: ExportedImage
  close: null
}

export type WorkerReply =
  | { id: number; ok: true; value: WorkerReplies[keyof WorkerReplies] }
  | { id: number; ok: false; message: string }
