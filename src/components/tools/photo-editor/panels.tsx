"use client"

import { useEffect, useMemo, useRef } from "react"

import type { OpenImage } from "@/lib/image/client"
import { FULL_BOX, largestBox } from "@/lib/image/crop-math"
import { EFFECTS, type Adjustments, type EffectId } from "@/lib/image/effects"
import type { ImageRecipe } from "@/lib/image/recipe"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  ArrowLeftRight,
  ArrowUpDown,
  RotateCcw,
  RotateCw,
} from "@/components/icons"
import {
  Amount,
  Choice,
  ColorField,
  NumberField,
} from "@/components/tools/shared/image/image-fields"
import { paintBitmap } from "@/components/tools/shared/image/image-stage"
import {
  FrameFields,
  PresetField,
} from "@/components/tools/shared/image/size-fields"

import {
  aspectRatio,
  ASPECTS,
  finalSize,
  toRecipe,
  turnedSize,
  type Edits,
  type SizeMode,
} from "./edits"

export interface PanelProps {
  edits: Edits
  width: number
  height: number
  onChange: (change: Partial<Edits>) => void
}

export function CropPanel({ edits, width, height, onChange }: PanelProps) {
  const fitBox = (next: Edits) => {
    const aspect = aspectRatio(next, width, height)
    if (!aspect) return next.crop
    const size = turnedSize(next, width, height)
    return largestBox((aspect * size.height) / size.width, next.crop)
  }
  const turn = (by: number) => {
    const turns = (edits.turns + by + 4) % 4
    const next = { ...edits, turns, crop: FULL_BOX }
    onChange({ turns, crop: fitBox(next) })
  }
  return (
    <div className="space-y-5">
      <Choice
        label="Shape"
        value={edits.aspect}
        options={ASPECTS}
        onChange={(aspect) =>
          onChange({
            aspect,
            crop: aspect === "free" ? edits.crop : fitBox({ ...edits, aspect }),
          })
        }
      />
      <div className="space-y-2">
        <p className="text-sm font-medium">Turn and flip</p>
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => turn(-1)}
          >
            <RotateCcw />
            Left
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => turn(1)}
          >
            <RotateCw />
            Right
          </Button>
          <Button
            type="button"
            variant={edits.flipAcross ? "default" : "outline"}
            size="sm"
            aria-pressed={edits.flipAcross}
            onClick={() => onChange({ flipAcross: !edits.flipAcross })}
          >
            <ArrowLeftRight />
            Mirror
          </Button>
          <Button
            type="button"
            variant={edits.flipDown ? "default" : "outline"}
            size="sm"
            aria-pressed={edits.flipDown}
            onClick={() => onChange({ flipDown: !edits.flipDown })}
          >
            <ArrowUpDown />
            Upside down
          </Button>
        </div>
      </div>
      <Amount
        id="edit-straighten"
        label="Straighten"
        unit="°"
        min={-45}
        max={45}
        step={0.5}
        value={edits.straighten}
        onChange={(straighten) => onChange({ straighten })}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange({ crop: FULL_BOX, aspect: "free" })}
      >
        Use the whole image
      </Button>
    </div>
  )
}

export function SizePanel({ edits, width, height, onChange }: PanelProps) {
  const size = finalSize(edits, width, height)
  const plain = finalSize({ ...edits, sizeMode: "original" }, width, height)
  return (
    <div className="space-y-5">
      <Choice<SizeMode>
        label="Resize"
        value={edits.sizeMode}
        options={[
          { id: "original", label: "Keep size" },
          { id: "percent", label: "By percent" },
          { id: "exact", label: "In pixels" },
          { id: "preset", label: "Ready-made size" },
        ]}
        onChange={(sizeMode) =>
          onChange({
            sizeMode,
            width: edits.width ?? plain.width,
            height: edits.width ? edits.height : undefined,
          })
        }
      />
      {edits.sizeMode === "percent" && (
        <>
          <Choice
            label="Quick picks"
            value={String(edits.percent)}
            options={["25", "50", "75", "150", "200"].map((id) => ({
              id,
              label: `${id}%`,
            }))}
            onChange={(percent) => onChange({ percent: Number(percent) })}
          />
          <Amount
            id="edit-percent"
            label="New size"
            unit="%"
            min={1}
            max={400}
            value={edits.percent}
            onChange={(percent) => onChange({ percent })}
          />
        </>
      )}
      {edits.sizeMode === "exact" && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <NumberField
              id="edit-width"
              label="Width"
              unit="px"
              max={16384}
              value={edits.width}
              placeholder="Any"
              onChange={(next) => onChange({ width: next })}
            />
            <NumberField
              id="edit-height"
              label="Height"
              unit="px"
              max={16384}
              value={edits.height}
              placeholder="Any"
              onChange={(next) => onChange({ height: next })}
            />
          </div>
          <p className="text-muted-foreground text-[0.8125rem]">
            Leave one side empty to keep the shape
          </p>
        </div>
      )}
      {edits.sizeMode === "preset" && (
        <PresetField
          id="edit-preset"
          value={edits.preset}
          onChange={(preset) => onChange({ preset })}
        />
      )}
      {(edits.sizeMode === "preset" ||
        (edits.sizeMode === "exact" && edits.width && edits.height)) && (
        <FrameFields
          fit={edits.fit}
          pad={edits.pad}
          onFit={(fit) => onChange({ fit })}
          onPad={(pad) => onChange({ pad })}
        />
      )}
      <p className="text-muted-foreground text-sm tabular-nums">
        Saves as {size.width} × {size.height} px
      </p>
    </div>
  )
}

const SLIDERS: Array<{ id: keyof Adjustments; label: string; min: number }> = [
  { id: "brightness", label: "Brightness", min: -100 },
  { id: "contrast", label: "Contrast", min: -100 },
  { id: "saturation", label: "Color", min: -100 },
  { id: "warmth", label: "Warmth", min: -100 },
  { id: "sharpness", label: "Sharpness", min: 0 },
]

export function AdjustPanel({ edits, onChange }: PanelProps) {
  return (
    <div className="space-y-5">
      {SLIDERS.map(({ id, label, min }) => (
        <Amount
          key={id}
          id={`edit-${id}`}
          label={label}
          min={min}
          max={100}
          value={edits.adjust[id]}
          onChange={(value) =>
            onChange({ adjust: { ...edits.adjust, [id]: value } })
          }
        />
      ))}
    </div>
  )
}

function EffectTile({
  image,
  recipe,
  label,
  active,
  onPick,
}: {
  image: OpenImage
  recipe: ImageRecipe
  label: string
  active: boolean
  onPick: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let closed = false
    image.render(recipe, 160).then(
      (bitmap) => {
        if (closed || !canvas.current) bitmap.close()
        else paintBitmap(canvas.current, bitmap)
      },
      () => {}
    )
    return () => {
      closed = true
    }
  }, [image, recipe])

  return (
    <Button
      type="button"
      variant="ghost"
      aria-pressed={active}
      onClick={onPick}
      className={cn(
        "h-auto min-w-0 flex-col gap-1.5 p-1.5 text-[0.8125rem] whitespace-normal",
        active && "bg-accent ring-brand ring-2"
      )}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="bg-muted aspect-square w-full rounded-[6px] object-cover"
      />
      <span className="leading-tight">{label}</span>
    </Button>
  )
}

export function EffectPanel({
  edits,
  onChange,
  image,
}: PanelProps & { image: OpenImage }) {
  const look = JSON.stringify({
    ...edits,
    sizeMode: "original",
    effect: "none",
    shape: "rectangle",
    borderSize: 0,
  } satisfies Edits)
  const recipes = useMemo(() => {
    const plain = JSON.parse(look) as Edits
    return new Map<EffectId, ImageRecipe>(
      EFFECTS.map(({ id }) => [id, toRecipe({ ...plain, effect: id })])
    )
  }, [look])

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-3">
        {EFFECTS.map(({ id, label }) => (
          <EffectTile
            key={id}
            image={image}
            recipe={recipes.get(id)!}
            label={label}
            active={edits.effect === id}
            onPick={() => onChange({ effect: id })}
          />
        ))}
      </div>
      {edits.effect === "duotone" && (
        <div className="grid grid-cols-2 gap-3">
          <ColorField
            id="edit-dark"
            label="Dark parts"
            value={edits.duotone[0]}
            onChange={(dark) => onChange({ duotone: [dark, edits.duotone[1]] })}
          />
          <ColorField
            id="edit-light"
            label="Light parts"
            value={edits.duotone[1]}
            onChange={(light) =>
              onChange({ duotone: [edits.duotone[0], light] })
            }
          />
        </div>
      )}
    </div>
  )
}

export function FramePanel({ edits, onChange }: PanelProps) {
  return (
    <div className="space-y-5">
      <Choice<Edits["shape"]>
        label="Edges"
        value={edits.shape}
        options={[
          { id: "rectangle", label: "Square" },
          { id: "rounded", label: "Rounded" },
          {
            id: "circle",
            label: "Circle",
            hint: "Crop to 1:1 first for a round profile picture.",
          },
        ]}
        onChange={(shape) => onChange({ shape })}
      />
      {edits.shape === "rounded" && (
        <Amount
          id="edit-corner"
          label="Roundness"
          unit="%"
          min={1}
          max={100}
          value={edits.corner}
          onChange={(corner) => onChange({ corner })}
        />
      )}
      <Amount
        id="edit-border"
        label="Border"
        unit="%"
        min={0}
        max={25}
        step={0.5}
        value={edits.borderSize}
        onChange={(borderSize) => onChange({ borderSize })}
      />
      {edits.borderSize > 0 && (
        <ColorField
          id="edit-border-color"
          label="Border color"
          value={edits.borderColor}
          onChange={(borderColor) => onChange({ borderColor })}
        />
      )}
    </div>
  )
}
