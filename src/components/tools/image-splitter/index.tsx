"use client"

import { useState } from "react"

import { splitBoxes } from "@/lib/image/collage"
import { largestBox } from "@/lib/image/crop-math"
import type { OutputFormat } from "@/lib/image/formats"
import type { Box } from "@/lib/image/raster"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Download } from "@/components/icons"
import { ImageDrop } from "@/components/tools/shared/image/image-drop"
import {
  Amount,
  Choice,
  FormatField,
  Panel,
} from "@/components/tools/shared/image/image-fields"
import { ImageStage } from "@/components/tools/shared/image/image-stage"
import {
  saveBlob,
  saveZip,
} from "@/components/tools/shared/image/use-image-batch"
import { useOpenImage } from "@/components/tools/shared/image/use-open-image"
import { errorMessage, ErrorNote } from "@/components/tools/shared/panel-basics"

type Target = OutputFormat | "same"

const FEATURES = [
  {
    title: "Swipe posts",
    description: "Cut a wide photo into square slides that continue each other",
  },
  {
    title: "Profile grids",
    description: "Turn one picture into nine posts, numbered in order",
  },
  {
    title: "Exact cuts",
    description: "Pieces meet edge to edge, with no missing or doubled pixels",
  },
  {
    title: "Stays on your device",
    description: "Your image is cut in this tab and never uploaded",
  },
]

const GRIDS = [
  { id: "3x1", label: "3 slides" },
  { id: "2x2", label: "2 × 2" },
  { id: "3x3", label: "3 × 3" },
  { id: "1x3", label: "3 rows" },
]

export function ImageSplitter() {
  const { current, error, setError, open } = useOpenImage({ svgSide: 2048 })
  const [columns, setColumns] = useState(3)
  const [rows, setRows] = useState(3)
  const [square, setSquare] = useState(false)
  const [target, setTarget] = useState<Target>("same")
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")

  const details = current?.image.details
  const area: Box | undefined =
    square && details
      ? largestBox((columns / rows) * (details.height / details.width))
      : undefined
  const width = details ? Math.round(details.width * (area?.width ?? 1)) : 0
  const height = details ? Math.round(details.height * (area?.height ?? 1)) : 0

  const split = async (only?: number) => {
    if (!current || !details) return
    setBusy(true)
    setError("")
    setStatus("")
    try {
      const left = Math.round((area?.x ?? 0) * details.width)
      const top = Math.round((area?.y ?? 0) * details.height)
      const boxes = splitBoxes(width, height, columns, rows)
      const files = []
      for (const [i, box] of boxes.entries()) {
        if (only !== undefined && i !== only) continue
        const result = await current.image.save(
          {
            crop: {
              x: (left + box.x * width) / details.width,
              y: (top + box.y * height) / details.height,
              width: (box.width * width) / details.width,
              height: (box.height * height) / details.height,
            },
          },
          {
            format: target,
            mode: "quality",
            quality: 95,
            background: "#ffffff",
          },
          `-${String(i + 1).padStart(2, "0")}`
        )
        files.push({ name: result.name, blob: result.blob })
        setStatus(`${files.length} of ${boxes.length} pieces ready`)
      }
      if (files.length === 1) saveBlob(files[0].blob, files[0].name)
      else await saveZip(files, "image-pieces.zip")
      setStatus(
        files.length === 1
          ? `Saved ${files[0].name}`
          : `Saved ${files.length} pieces in image-pieces.zip`
      )
    } catch (err) {
      setError(errorMessage(err, "Could not split this image"))
      setStatus("")
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout
      title="Image Splitter"
      description="Cut one image into equal pieces for swipe posts, profile grids, posters and printing across pages"
    >
      <div className="space-y-5">
        <ImageDrop
          multiple={false}
          compact={Boolean(current)}
          title={current ? "Split another image" : undefined}
          onFiles={([file]) => {
            setStatus("")
            void open(file)
          }}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        {current && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
            <ImageStage
              image={current.image}
              recipe={{ crop: area }}
              label="Preview with cut lines"
              className="lg:sticky lg:top-20"
            >
              {() => (
                <div
                  className="absolute inset-0 grid"
                  style={{
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: columns * rows }, (_, i) => (
                    <Button
                      key={i}
                      type="button"
                      variant="ghost"
                      disabled={busy}
                      aria-label={`Save piece ${i + 1}`}
                      title={`Save piece ${i + 1}`}
                      onClick={() => void split(i)}
                      className="size-full min-w-0 rounded-none border border-white/60 p-0 hover:bg-white/20 disabled:opacity-100"
                    >
                      <span className="rounded-[6px] bg-black/60 px-1.5 text-xs text-white tabular-nums">
                        {i + 1}
                      </span>
                    </Button>
                  ))}
                </div>
              )}
            </ImageStage>
            <Panel>
              <Choice
                label="Quick picks"
                value={`${columns}x${rows}`}
                options={GRIDS}
                onChange={(id) => {
                  const [nextColumns, nextRows] = id.split("x").map(Number)
                  setColumns(nextColumns)
                  setRows(nextRows)
                }}
              />
              <Amount
                id="split-columns"
                label="Columns"
                min={1}
                max={10}
                value={columns}
                onChange={setColumns}
              />
              <Amount
                id="split-rows"
                label="Rows"
                min={1}
                max={10}
                value={rows}
                onChange={setRows}
              />
              <div className="flex items-center gap-3">
                <Switch
                  id="split-square"
                  checked={square}
                  onCheckedChange={setSquare}
                />
                <Label htmlFor="split-square">Make every piece square</Label>
              </div>
              <FormatField<Target>
                id="split-format"
                label="Save as"
                value={target}
                first={{
                  id: "same",
                  label: "Same format",
                  hint: "HEIC becomes JPG, so it opens everywhere",
                }}
                onChange={setTarget}
              />
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={busy}
                onClick={() => void split()}
              >
                <Download />
                {busy ? "Cutting" : `Save ${columns * rows} pieces`}
              </Button>
              <p
                role="status"
                className="text-muted-foreground text-[0.8125rem] tabular-nums"
              >
                {status ||
                  `Each piece is about ${Math.round(width / columns)} × ${Math.round(height / rows)} px. Click a piece to save only that one.`}
              </p>
            </Panel>
          </div>
        )}
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}
