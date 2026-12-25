import { FULL_BOX } from "@/lib/image/crop-math"
import {
  NO_ADJUSTMENTS,
  type Adjustments,
  type EffectId,
} from "@/lib/image/effects"
import { SIZE_PRESETS } from "@/lib/image/presets"
import type { Box } from "@/lib/image/raster"
import { sameSettings, type ImageRecipe } from "@/lib/image/recipe"
import { targetSize } from "@/lib/image/resize"

export type SizeMode = "original" | "percent" | "exact" | "preset"

export interface Edits {
  turns: number
  flipAcross: boolean
  flipDown: boolean
  straighten: number
  crop: Box
  aspect: string
  sizeMode: SizeMode
  percent: number
  width?: number
  height?: number
  preset: string
  fit: "fill" | "pad" | "exact"
  pad: string
  adjust: Adjustments
  effect: EffectId
  duotone: [string, string]
  shape: "rectangle" | "rounded" | "circle"
  corner: number
  borderSize: number
  borderColor: string
}

export const NO_EDITS: Edits = {
  turns: 0,
  flipAcross: false,
  flipDown: false,
  straighten: 0,
  crop: FULL_BOX,
  aspect: "free",
  sizeMode: "original",
  percent: 50,
  preset: SIZE_PRESETS[0].id,
  fit: "fill",
  pad: "#ffffff",
  adjust: NO_ADJUSTMENTS,
  effect: "none",
  duotone: ["#1b1b3a", "#ffb37a"],
  shape: "rectangle",
  corner: 20,
  borderSize: 0,
  borderColor: "#ffffff",
}

export const ASPECTS: Array<{ id: string; label: string; ratio?: number }> = [
  { id: "free", label: "Free" },
  { id: "original", label: "Original" },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "3:2", label: "3:2", ratio: 3 / 2 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "9:16", label: "9:16", ratio: 9 / 16 },
]

export function turnedSize(
  edits: Edits,
  width: number,
  height: number
): { width: number; height: number } {
  return edits.turns % 2 ? { width: height, height: width } : { width, height }
}

export function aspectRatio(
  edits: Edits,
  width: number,
  height: number
): number | null {
  if (edits.aspect === "free") return null
  const known = ASPECTS.find(({ id }) => id === edits.aspect)?.ratio
  if (known) return known
  const turned = turnedSize(edits, width, height)
  return turned.width / turned.height
}

function resizeOf(edits: Edits): ImageRecipe["resize"] {
  if (edits.sizeMode === "percent") {
    return { mode: "percent", percent: edits.percent }
  }
  if (edits.sizeMode === "exact") {
    if (!edits.width && !edits.height) return undefined
    return {
      mode: edits.width && edits.height ? edits.fit : "fit",
      width: edits.width,
      height: edits.height,
      pad: edits.pad,
    }
  }
  if (edits.sizeMode === "preset") {
    const preset = SIZE_PRESETS.find(({ id }) => id === edits.preset)!
    return {
      mode: edits.fit,
      width: preset.width,
      height: preset.height,
      pad: edits.pad,
    }
  }
  return undefined
}

export function toRecipe(edits: Edits): ImageRecipe {
  return {
    turns: edits.turns,
    flipAcross: edits.flipAcross,
    flipDown: edits.flipDown,
    straighten: edits.straighten,
    crop: sameSettings(edits.crop, FULL_BOX) ? undefined : edits.crop,
    resize: resizeOf(edits),
    adjust: edits.adjust,
    effect: edits.effect,
    duotone: edits.duotone,
    shape: edits.shape,
    corner: edits.corner,
    border:
      edits.borderSize > 0
        ? { size: edits.borderSize, color: edits.borderColor }
        : undefined,
  }
}

export function finalSize(
  edits: Edits,
  width: number,
  height: number
): { width: number; height: number } {
  const turned = turnedSize(edits, width, height)
  const cropped = {
    width: Math.max(1, Math.round(turned.width * edits.crop.width)),
    height: Math.max(1, Math.round(turned.height * edits.crop.height)),
  }
  const resize = resizeOf(edits)
  const sized = resize
    ? targetSize(cropped.width, cropped.height, resize)
    : cropped
  const border = Math.round(
    (Math.min(sized.width, sized.height) * edits.borderSize) / 100
  )
  return {
    width: sized.width + border * 2,
    height: sized.height + border * 2,
  }
}
