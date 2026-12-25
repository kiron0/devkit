"use client"

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react"

import { convertImage, openImage, type OpenImage } from "@/lib/image/client"
import {
  insetCells,
  planCollage,
  type CollageLayout,
} from "@/lib/image/collage"
import { FORMATS, inputLabel, type OutputFormat } from "@/lib/image/formats"
import type { ImageResult } from "@/lib/image/protocol"
import { formatBytes } from "@/lib/tools/image-tools"
import { Button } from "@/components/ui/button"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { ArrowLeft, ArrowRight, Download, Trash2 } from "@/components/icons"
import { ImageDrop } from "@/components/tools/shared/image/image-drop"
import {
  Amount,
  Choice,
  ColorField,
  FormatField,
  Panel,
} from "@/components/tools/shared/image/image-fields"
import { paintBitmap } from "@/components/tools/shared/image/image-stage"
import {
  saveBlob,
  useSettled,
} from "@/components/tools/shared/image/use-image-batch"
import {
  EmptyOutput,
  errorMessage,
  ErrorNote,
} from "@/components/tools/shared/panel-basics"

interface Photo {
  id: number
  name: string
  image: OpenImage
}

interface Look {
  layout: CollageLayout
  aspect: string
  gap: number
  edge: number
  corner: number
  background: string
}

const ASPECTS: Record<string, number> = {
  "1:1": 1,
  "4:5": 4 / 5,
  "4:3": 4 / 3,
  "3:2": 3 / 2,
  "16:9": 16 / 9,
  "9:16": 9 / 16,
}

const LAYOUTS: Array<{ id: CollageLayout; label: string; hint: string }> = [
  { id: "grid", label: "Grid", hint: "Photos are cropped to fill the grid." },
  {
    id: "feature",
    label: "One large",
    hint: "The first photo is large, the others are small.",
  },
  {
    id: "row",
    label: "Side by side",
    hint: "Joins whole photos in a row, without cropping.",
  },
  {
    id: "column",
    label: "Stacked",
    hint: "Joins whole photos from top to bottom, without cropping.",
  },
]

const FEATURES = [
  {
    title: "Four layouts",
    description: "A grid, one large photo, side by side or stacked",
  },
  {
    title: "Join screenshots",
    description: "Stack them into one long image without losing the edges",
  },
  {
    title: "Your spacing",
    description: "Set the gap, the outer edge, round corners and the color",
  },
  {
    title: "Stays on your device",
    description: "Your photos are joined in this tab and never uploaded",
  },
]

async function drawCollage(
  photos: Photo[],
  look: Look,
  longest: number
): Promise<HTMLCanvasElement> {
  const plan = planCollage(
    look.layout,
    photos.map(({ image }) => image.details.width / image.details.height),
    ASPECTS[look.aspect]
  )
  const width = Math.round(plan.aspect >= 1 ? longest : longest * plan.aspect)
  const height = Math.round(plan.aspect >= 1 ? longest / plan.aspect : longest)
  const unit = Math.min(width, height) / 100
  const cells = insetCells(
    plan.cells,
    width,
    height,
    look.gap * unit,
    look.edge * unit
  )
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")!
  context.fillStyle = look.background
  context.fillRect(0, 0, width, height)
  const bitmaps = await Promise.all(
    photos.map(({ image }, i) =>
      image.render(
        {
          resize: {
            mode: "fill",
            width: cells[i].width,
            height: cells[i].height,
          },
        },
        longest > 1600 ? 16384 : 1600
      )
    )
  )
  bitmaps.forEach((bitmap, i) => {
    const cell = cells[i]
    const radius = (Math.min(cell.width, cell.height) / 2) * (look.corner / 100)
    context.save()
    context.beginPath()
    context.roundRect(cell.x, cell.y, cell.width, cell.height, radius)
    context.clip()
    context.drawImage(bitmap, cell.x, cell.y, cell.width, cell.height)
    context.restore()
    bitmap.close()
  })
  return canvas
}

const SIZES = [
  { id: "1080", label: "1080 px" },
  { id: "2048", label: "2048 px" },
  { id: "4096", label: "4096 px" },
]

export function PhotoCollage() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [layout, setLayout] = useState<CollageLayout>("grid")
  const [aspect, setAspect] = useState("1:1")
  const [gap, setGap] = useState(2)
  const [edge, setEdge] = useState(2)
  const [corner, setCorner] = useState(0)
  const [background, setBackground] = useState("#ffffff")
  const [longest, setLongest] = useState("2048")
  const [format, setFormat] = useState<OutputFormat>("jpeg")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState<ImageResult | null>(null)
  const nextId = useRef(0)
  const open = useRef(new Set<OpenImage>())
  const preview = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const images = open.current
    return () => images.forEach((image) => image.close())
  }, [])

  const { key, value: look } = useSettled<Look>(
    { layout, aspect, gap, edge, corner, background },
    80
  )

  const draw = useEffectEvent(async (isCurrent: () => boolean) => {
    if (!photos.length) return
    const canvas = await drawCollage(photos, look, 1100)
    const bitmap = await createImageBitmap(canvas)
    if (isCurrent() && preview.current) paintBitmap(preview.current, bitmap)
    else bitmap.close()
  })

  useEffect(() => {
    let current = true
    draw(() => current).catch((err) => {
      if (current) setError(errorMessage(err, "Could not draw the collage"))
    })
    return () => {
      current = false
    }
  }, [photos, key])

  const add = useCallback(async (files: File[]) => {
    setError("")
    const failed: string[] = []
    for (const file of files) {
      try {
        const image = await openImage(file, { svgSide: 2048 })
        open.current.add(image)
        const photo = { id: ++nextId.current, name: file.name, image }
        setPhotos((current) => [...current, photo])
      } catch {
        failed.push(file.name)
      }
    }
    if (failed.length) setError(`Could not open ${failed.join(", ")}`)
  }, [])

  const move = (index: number, by: number) =>
    setPhotos((current) => {
      const next = [...current]
      const [photo] = next.splice(index, 1)
      next.splice(index + by, 0, photo)
      return next
    })

  const remove = ({ id, image }: Photo) => {
    image.close()
    open.current.delete(image)
    setPhotos((current) => current.filter((photo) => photo.id !== id))
  }

  const save = async () => {
    setSaving(true)
    setError("")
    try {
      const canvas = await drawCollage(photos, look, Number(longest))
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve)
      )
      if (!blob) throw new Error("This collage is too large for your browser")
      const result = await convertImage(
        new File([blob], "collage.png"),
        {},
        { format, mode: "quality", quality: 94, background }
      )
      setSaved(result)
      saveBlob(result.blob, result.name)
    } catch (err) {
      setError(errorMessage(err, "Could not save the collage"))
    } finally {
      setSaving(false)
    }
  }

  const cropped = layout === "grid" || layout === "feature"

  return (
    <ToolLayout
      title="Photo Collage"
      description="Join photos into one picture as a grid, side by side or stacked, for posts, before and after shots and long screenshots"
    >
      <div className="space-y-5">
        <ImageDrop
          onFiles={(files) => void add(files)}
          compact={photos.length > 0}
          title={photos.length ? "Add more photos" : "Drop your photos here"}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        {photos.length > 0 && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
            <div className="space-y-4 lg:sticky lg:top-20">
              <canvas
                ref={preview}
                role="img"
                aria-label={`Collage of ${photos.length} photos`}
                className="image-checker border-border mx-auto block max-h-[64vh] max-w-full rounded-[10px] border"
              />
              <ul className="divide-border border-border bg-card divide-y rounded-[12px] border">
                {photos.map((photo, i) => (
                  <li
                    key={photo.id}
                    className="flex items-center gap-2 py-1.5 pr-1.5 pl-3"
                  >
                    <span className="text-subtle-foreground w-5 text-[0.8125rem] tabular-nums">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {photo.name}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={i === 0}
                      aria-label={`Move ${photo.name} earlier`}
                      onClick={() => move(i, -1)}
                    >
                      <ArrowLeft />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={i === photos.length - 1}
                      aria-label={`Move ${photo.name} later`}
                      onClick={() => move(i, 1)}
                    >
                      <ArrowRight />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${photo.name}`}
                      onClick={() => remove(photo)}
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
            <Panel>
              <Choice
                label="Layout"
                value={layout}
                options={LAYOUTS}
                onChange={setLayout}
              />
              {cropped && (
                <Choice
                  label="Shape"
                  value={aspect}
                  options={Object.keys(ASPECTS).map((id) => ({
                    id,
                    label: id,
                  }))}
                  onChange={setAspect}
                />
              )}
              <Amount
                id="collage-gap"
                label="Gap"
                unit="%"
                min={0}
                max={10}
                step={0.5}
                value={gap}
                onChange={setGap}
              />
              <Amount
                id="collage-edge"
                label="Outer edge"
                unit="%"
                min={0}
                max={10}
                step={0.5}
                value={edge}
                onChange={setEdge}
              />
              <Amount
                id="collage-corner"
                label="Round corners"
                unit="%"
                min={0}
                max={100}
                value={corner}
                onChange={setCorner}
              />
              <ColorField
                id="collage-background"
                label="Background"
                value={background}
                onChange={setBackground}
              />
              <Choice
                label="Longest side"
                value={longest}
                options={SIZES}
                onChange={setLongest}
              />
              <FormatField
                id="collage-format"
                label="Save as"
                value={format}
                onChange={setFormat}
              />
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={saving}
                onClick={() => void save()}
              >
                <Download />
                {saving ? "Saving" : `Save ${FORMATS[format].label}`}
              </Button>
              {saved && (
                <p
                  role="status"
                  className="text-muted-foreground text-[0.8125rem] tabular-nums"
                >
                  Saved {saved.name}, {inputLabel(saved.format)}, {saved.width}{" "}
                  × {saved.height}, {formatBytes(saved.blob.size)}
                </p>
              )}
            </Panel>
          </div>
        )}
        {!photos.length && (
          <EmptyOutput>Add two or more photos to start</EmptyOutput>
        )}
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}
