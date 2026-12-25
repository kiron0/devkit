"use client"

import { useState } from "react"

import { convertImage, openImage } from "@/lib/image/client"
import type { OutputFormat } from "@/lib/image/formats"
import { toRaster, type Raster } from "@/lib/image/raster"
import type { Corner, Watermark } from "@/lib/image/recipe"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { ImageDrop } from "@/components/tools/shared/image/image-drop"
import {
  Amount,
  Choice,
  ColorField,
  FormatField,
  Panel,
} from "@/components/tools/shared/image/image-fields"
import { ImageResults } from "@/components/tools/shared/image/image-results"
import { ImageStage } from "@/components/tools/shared/image/image-stage"
import {
  useImageBatch,
  useSettled,
} from "@/components/tools/shared/image/use-image-batch"
import { useOpenImage } from "@/components/tools/shared/image/use-open-image"
import {
  errorMessage,
  ErrorNote,
  FileButton,
} from "@/components/tools/shared/panel-basics"

type Target = OutputFormat | "same"

const POSITIONS: Array<{ id: Corner; label: string }> = [
  { id: "top-left", label: "Top left" },
  { id: "top", label: "Top" },
  { id: "top-right", label: "Top right" },
  { id: "left", label: "Left" },
  { id: "center", label: "Center" },
  { id: "right", label: "Right" },
  { id: "bottom-left", label: "Bottom left" },
  { id: "bottom", label: "Bottom" },
  { id: "bottom-right", label: "Bottom right" },
]

const FEATURES = [
  {
    title: "Text or logo",
    description:
      "Write your name or add a logo. Clear areas in the logo stay clear",
  },
  {
    title: "Whole album at once",
    description: "Set it up on one photo and every other photo gets the same",
  },
  {
    title: "Hard to crop out",
    description: "Repeat the mark across the picture when you share previews",
  },
  {
    title: "Stays on your device",
    description: "Your photos and logo are never uploaded",
  },
]

interface Logo {
  id: string
  name: string
  raster: Raster
}

async function readLogo(file: File): Promise<Logo> {
  const image = await openImage(file, { svgSide: 1200 })
  try {
    const bitmap = await image.render({}, 1200)
    const { width, height } = bitmap
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")!
    context.drawImage(bitmap, 0, 0)
    bitmap.close()
    const { data } = context.getImageData(0, 0, width, height)
    return {
      id: `${file.name}-${file.size}-${file.lastModified}`,
      name: file.name,
      raster: toRaster(width, height, data),
    }
  } finally {
    image.close()
  }
}

export function ImageWatermark() {
  const [kind, setKind] = useState<"text" | "logo">("text")
  const [text, setText] = useState("© Your name")
  const [color, setColor] = useState("#ffffff")
  const [logo, setLogo] = useState<Logo | null>(null)
  const [size, setSize] = useState(30)
  const [opacity, setOpacity] = useState(70)
  const [angle, setAngle] = useState(0)
  const [margin, setMargin] = useState(4)
  const [position, setPosition] = useState<Corner | "tile">("bottom-right")
  const [target, setTarget] = useState<Target>("same")
  const [logoError, setLogoError] = useState("")
  const sample = useOpenImage()

  const { key, value } = useSettled({
    kind,
    text: text.trim(),
    color,
    size,
    opacity,
    angle,
    margin,
    position,
    target,
    logo: logo?.id,
  })

  const toWatermark = (from: typeof value): Watermark | undefined => {
    const layer: Watermark["layer"] | null =
      from.kind === "text"
        ? from.text
          ? { kind: "text", text: from.text, color: from.color }
          : null
        : logo && { kind: "logo", raster: logo.raster }
    if (!layer) return undefined
    return {
      layer,
      size: from.size,
      opacity: from.opacity / 100,
      margin: from.margin,
      angle: from.angle,
      position: from.position,
    }
  }

  const watermark = toWatermark(value)
  const batch = useImageBatch(
    (file) =>
      convertImage(
        file,
        { watermark },
        {
          format: value.target,
          mode: "quality",
          quality: 94,
          background: "#ffffff",
        },
        { suffix: "-watermarked" }
      ),
    key
  )

  const add = (files: File[]) => {
    if (!sample.current) void sample.open(files[0])
    batch.add(files)
  }

  return (
    <ToolLayout
      title="Watermark Images"
      description="Put your name or logo on one photo or a whole album before you share it"
    >
      <div className="space-y-5">
        <ImageDrop onFiles={add} compact={batch.items.length > 0} />
        {sample.error && <ErrorNote>{sample.error}</ErrorNote>}
        <div
          className={cn(
            "grid grid-cols-1 items-start gap-5",
            sample.current && "lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]"
          )}
        >
          {sample.current && (
            <ImageStage
              image={sample.current.image}
              recipe={{ watermark }}
              recipeKey={key}
              label="Preview with the watermark"
              className="lg:sticky lg:top-20"
            />
          )}
          <Panel>
            <Choice
              label="Watermark"
              value={kind}
              onChange={setKind}
              options={[
                { id: "text", label: "Text" },
                { id: "logo", label: "Logo" },
              ]}
            />
            {kind === "text" ? (
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="space-y-1.5">
                  <Label htmlFor="mark-text">Text</Label>
                  <Input
                    id="mark-text"
                    value={text}
                    maxLength={80}
                    onChange={(event) => setText(event.target.value)}
                  />
                </div>
                <ColorField
                  id="mark-color"
                  label="Color"
                  value={color}
                  onChange={setColor}
                />
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <FileButton
                  label="Choose a logo"
                  accept="image/*"
                  onFiles={([file]) => {
                    setLogoError("")
                    readLogo(file).then(setLogo, (err) =>
                      setLogoError(errorMessage(err, "Could not read the logo"))
                    )
                  }}
                >
                  {logo ? "Change logo" : "Choose logo"}
                </FileButton>
                <span className="text-muted-foreground min-w-0 truncate text-[0.8125rem]">
                  {logo ? logo.name : "A PNG or SVG with a clear background"}
                </span>
              </div>
            )}
            {logoError && <ErrorNote>{logoError}</ErrorNote>}
            <div className="space-y-2">
              <p className="text-sm font-medium">Position</p>
              <div className="flex flex-wrap items-center gap-4">
                <div className="border-border grid w-fit grid-cols-3 gap-1 rounded-[8px] border p-1">
                  {POSITIONS.map(({ id, label }) => (
                    <Button
                      key={id}
                      type="button"
                      variant={position === id ? "default" : "ghost"}
                      size="icon"
                      aria-label={label}
                      title={label}
                      aria-pressed={position === id}
                      className="size-8 rounded-[6px]"
                      onClick={() => setPosition(id)}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                    </Button>
                  ))}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={position === "tile" ? "default" : "outline"}
                  aria-pressed={position === "tile"}
                  onClick={() =>
                    setPosition(position === "tile" ? "bottom-right" : "tile")
                  }
                >
                  Repeat across
                </Button>
              </div>
            </div>
            <Amount
              id="mark-size"
              label="Size"
              unit="%"
              min={5}
              max={100}
              value={size}
              onChange={setSize}
            />
            <Amount
              id="mark-opacity"
              label="Strength"
              unit="%"
              min={5}
              max={100}
              value={opacity}
              onChange={setOpacity}
            />
            <Amount
              id="mark-angle"
              label="Angle"
              unit="°"
              min={-90}
              max={90}
              value={angle}
              onChange={setAngle}
            />
            {position !== "tile" && (
              <Amount
                id="mark-margin"
                label="Distance from the edge"
                unit="%"
                min={0}
                max={20}
                value={margin}
                onChange={setMargin}
              />
            )}
            <FormatField<Target>
              id="mark-format"
              label="Save as"
              value={target}
              first={{
                id: "same",
                label: "Same format",
                hint: "HEIC becomes JPG, so it opens everywhere",
              }}
              onChange={setTarget}
            />
          </Panel>
        </div>
        <ImageResults
          batch={batch}
          batchKey={key}
          zipName="watermarked-images.zip"
        />
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}
