import {
  adjust,
  applyEffect,
  blurRaster,
  NO_ADJUSTMENTS,
  type Adjustments,
  type EffectId,
} from "./effects"
import type { OutputFormat } from "./formats"
import {
  addBorder,
  crop,
  cropFraction,
  drawOver,
  ellipseMask,
  fillRaster,
  flip,
  rotateQuarter,
  roundCorners,
  straighten,
} from "./geometry"
import type { Box, Raster } from "./raster"
import {
  coverBox,
  MAX_PIXELS,
  resizeRaster,
  targetSize,
  type ResizeRequest,
} from "./resize"

export type Corner =
  | "top-left"
  | "top"
  | "top-right"
  | "left"
  | "center"
  | "right"
  | "bottom-left"
  | "bottom"
  | "bottom-right"

export interface Watermark {
  layer: { kind: "text"; text: string; color: string } | LogoLayer
  size: number
  opacity: number
  margin: number
  angle: number
  position: Corner | "tile"
}

export interface LogoLayer {
  kind: "logo"
  raster: Raster
}

export interface ImageRecipe {
  turns?: number
  flipAcross?: boolean
  flipDown?: boolean
  straighten?: number
  crop?: Box
  resize?: ResizeRequest & { pad?: string }
  adjust?: Adjustments
  effect?: EffectId
  duotone?: [string, string]
  shape?: "rectangle" | "rounded" | "circle"
  corner?: number
  border?: { size: number; color: string }
  watermark?: Watermark
}

export type QualityMode = "lossless" | "smart" | "strong" | "quality" | "size"

export interface OutputSettings {
  format: OutputFormat | "same"
  mode: QualityMode
  quality?: number
  maxBytes?: number
  background: string
  keepSmaller?: boolean
}

export function sameSettings(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function fitToFrame(
  source: Raster,
  width: number,
  height: number,
  request: NonNullable<ImageRecipe["resize"]>
): Raster {
  if (request.mode === "fill") {
    const box = coverBox(source.width, source.height, width / height)
    return resizeRaster(crop(source, box), width, height)
  }
  if (request.mode !== "pad") return resizeRaster(source, width, height)

  const scale = Math.min(width / source.width, height / source.height)
  const inner = resizeRaster(
    source,
    source.width * scale,
    source.height * scale
  )
  const pad = request.pad ?? "#ffffff"
  let frame: Raster
  if (pad === "blur") {
    const small = Math.min(1, 400 / Math.max(width, height))
    const box = coverBox(source.width, source.height, width / height)
    const backdrop = resizeRaster(
      crop(source, box),
      width * small,
      height * small
    )
    const softness = Math.min(backdrop.width, backdrop.height) * 0.08
    frame = resizeRaster(blurRaster(backdrop, softness), width, height)
  } else {
    frame = fillRaster(width, height, pad)
  }
  drawOver(frame, inner, (width - inner.width) / 2, (height - inner.height) / 2)
  return frame
}

export function placeWatermark(
  base: Raster,
  layer: Raster,
  { position, margin, opacity }: Watermark
): Raster {
  const out: Raster = { ...base, data: base.data.slice() }
  if (position === "tile") {
    const stepX = Math.round(layer.width * 1.5) + 1
    const stepY = Math.round(layer.height * 1.8) + 1
    let row = 0
    for (let y = -layer.height / 2; y < base.height; y += stepY, row++) {
      const shift = row % 2 ? -stepX / 2 : 0
      for (let x = shift; x < base.width; x += stepX) {
        drawOver(out, layer, x, y, opacity)
      }
    }
    return out
  }
  const gap = (Math.min(base.width, base.height) * margin) / 100
  const left = position.includes("left")
    ? gap
    : position.includes("right")
      ? base.width - layer.width - gap
      : (base.width - layer.width) / 2
  const top = position.includes("top")
    ? gap
    : position.includes("bottom")
      ? base.height - layer.height - gap
      : (base.height - layer.height) / 2
  drawOver(out, layer, left, top, opacity)
  return out
}

export type LayerPainter = (
  watermark: Watermark,
  baseWidth: number,
  baseHeight: number
) => Raster

export function applyRecipe(
  source: Raster,
  recipe: ImageRecipe,
  options: { maxSide?: number; paintLayer?: LayerPainter } = {}
): Raster {
  let out = rotateQuarter(source, recipe.turns ?? 0)
  out = flip(out, recipe.flipAcross ?? false, recipe.flipDown ?? false)
  out = straighten(out, recipe.straighten ?? 0)
  if (recipe.crop) out = cropFraction(out, recipe.crop)
  if (recipe.resize) {
    const size = targetSize(out.width, out.height, recipe.resize)
    const longest = Math.max(size.width, size.height)
    const shrink = options.maxSide ? Math.min(1, options.maxSide / longest) : 1
    const width = Math.max(1, Math.round(size.width * shrink))
    const height = Math.max(1, Math.round(size.height * shrink))
    if (width * height > MAX_PIXELS) {
      throw new Error("That size is over 100 megapixels. Pick a smaller one.")
    }
    out = fitToFrame(out, width, height, recipe.resize)
  }
  if (recipe.adjust && !sameSettings(recipe.adjust, NO_ADJUSTMENTS)) {
    out = adjust(out, recipe.adjust)
  }
  out = applyEffect(out, recipe.effect ?? "none", recipe.duotone)
  if (recipe.watermark && options.paintLayer) {
    const layer = options.paintLayer(recipe.watermark, out.width, out.height)
    out = placeWatermark(out, layer, recipe.watermark)
  }
  const short = Math.min(out.width, out.height)
  if (recipe.shape === "circle") out = ellipseMask(out)
  if (recipe.shape === "rounded") {
    out = roundCorners(out, (short * (recipe.corner ?? 10)) / 200)
  }
  if (recipe.border && recipe.border.size > 0) {
    out = addBorder(
      out,
      (short * recipe.border.size) / 100,
      recipe.border.color
    )
  }
  return out
}
