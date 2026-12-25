import { encodeGif } from "@/lib/image/gif"
import { toRaster } from "@/lib/image/raster"

export interface GifFrameInput {
  width: number
  height: number
  rgba: Uint8ClampedArray
  delayCs?: number
}

export function encodeAnimatedGif(
  frames: GifFrameInput[],
  loopCount = 0
): Uint8Array<ArrayBuffer> {
  return encodeGif(
    frames.map(({ width, height, rgba, delayCs = 20 }) => ({
      raster: toRaster(width, height, rgba),
      delay: Math.min(65535, Math.max(1, Math.round(delayCs))),
    })),
    Math.min(65535, Math.max(0, Math.round(loopCount)))
  )
}
