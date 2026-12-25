"use client"

import { useState } from "react"

import { convertImage } from "@/lib/image/client"
import type { OutputFormat } from "@/lib/image/formats"
import { SIZE_PRESETS } from "@/lib/image/presets"
import type {
  ImageRecipe,
  OutputSettings,
  QualityMode,
} from "@/lib/image/recipe"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { ImageDrop } from "@/components/tools/shared/image/image-drop"
import {
  Amount,
  Choice,
  FormatField,
  NumberField,
  Panel,
} from "@/components/tools/shared/image/image-fields"
import { ImageResults } from "@/components/tools/shared/image/image-results"
import {
  FrameFields,
  PresetField,
  type FrameFit,
} from "@/components/tools/shared/image/size-fields"
import {
  useImageBatch,
  useSettled,
} from "@/components/tools/shared/image/use-image-batch"

type SizeMode = "percent" | "fit" | "exact" | "preset"
type Target = OutputFormat | "same"

const FEATURES = [
  {
    title: "Sharp at any size",
    description:
      "A high-quality filter averages light the way eyes do, so small versions stay crisp",
  },
  {
    title: "Many at once",
    description: "Resize a whole album in one go and download it as a ZIP",
  },
  {
    title: "Ready-made sizes",
    description:
      "Posts, covers, thumbnails, wallpapers and online application forms",
  },
  {
    title: "Stays on your device",
    description: "Your images are resized in this tab and never uploaded",
  },
]

export function ImageResizer() {
  const [sizeMode, setSizeMode] = useState<SizeMode>("percent")
  const [percent, setPercent] = useState(50)
  const [width, setWidth] = useState<number | undefined>(1200)
  const [height, setHeight] = useState<number | undefined>(1200)
  const [enlarge, setEnlarge] = useState(false)
  const [fit, setFit] = useState<FrameFit>("fill")
  const [pad, setPad] = useState("#ffffff")
  const [presetId, setPresetId] = useState(SIZE_PRESETS[0].id)
  const [target, setTarget] = useState<Target>("same")
  const [mode, setMode] = useState<QualityMode>("quality")
  const [kilobytes, setKilobytes] = useState<number | undefined>(100)

  const preset = SIZE_PRESETS.find(({ id }) => id === presetId)!
  const framed = sizeMode === "preset" ? preset : { width, height }
  const resize: ImageRecipe["resize"] =
    sizeMode === "percent"
      ? { mode: "percent", percent }
      : sizeMode === "fit"
        ? { mode: "fit", width, height, enlarge }
        : { mode: fit, width: framed.width, height: framed.height, pad }
  const settings: OutputSettings = {
    format: target,
    mode,
    quality: 92,
    maxBytes: (kilobytes ?? 100) * 1024,
    background: "#ffffff",
  }
  const { key, value: choices } = useSettled({ resize, settings })
  const batch = useImageBatch(
    (file) =>
      convertImage(file, { resize: choices.resize }, choices.settings, {
        suffix: "-resized",
      }),
    key
  )

  const pickPreset = (id: string) => {
    setPresetId(id)
    const limit = SIZE_PRESETS.find((p) => p.id === id)?.maxKilobytes
    if (!limit) return
    setMode("size")
    setKilobytes(limit)
  }

  return (
    <ToolLayout
      title="Image Resizer"
      description="Resize one photo or a whole album by percent, in pixels or to a ready-made size for social media and forms"
    >
      <div className="space-y-5">
        <ImageDrop onFiles={batch.add} compact={batch.items.length > 0} />
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Panel>
            <Choice<SizeMode>
              label="Resize"
              value={sizeMode}
              onChange={setSizeMode}
              options={[
                { id: "percent", label: "By percent" },
                {
                  id: "fit",
                  label: "To fit inside",
                  hint: "Keeps the shape. Leave one side empty to set only the other.",
                },
                { id: "exact", label: "To an exact size" },
                { id: "preset", label: "Ready-made size" },
              ]}
            />
            {sizeMode === "percent" && (
              <>
                <Choice
                  label="Quick picks"
                  value={String(percent)}
                  onChange={(value) => setPercent(Number(value))}
                  options={["25", "50", "75", "150", "200"].map((value) => ({
                    id: value,
                    label: `${value}%`,
                  }))}
                />
                <Amount
                  id="resize-percent"
                  label="New size"
                  unit="%"
                  min={1}
                  max={400}
                  value={percent}
                  onCommit={setPercent}
                />
              </>
            )}
            {(sizeMode === "fit" || sizeMode === "exact") && (
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  id="resize-width"
                  label="Width"
                  unit="px"
                  max={16384}
                  value={width}
                  placeholder="Any"
                  onChange={setWidth}
                />
                <NumberField
                  id="resize-height"
                  label="Height"
                  unit="px"
                  max={16384}
                  value={height}
                  placeholder="Any"
                  onChange={setHeight}
                />
              </div>
            )}
            {sizeMode === "fit" && (
              <div className="flex items-center gap-3">
                <Switch
                  id="resize-enlarge"
                  checked={enlarge}
                  onCheckedChange={setEnlarge}
                />
                <Label htmlFor="resize-enlarge">Enlarge smaller images</Label>
              </div>
            )}
            {sizeMode === "preset" && (
              <PresetField
                id="resize-preset"
                value={presetId}
                onChange={pickPreset}
              />
            )}
            {(sizeMode === "exact" || sizeMode === "preset") && (
              <FrameFields fit={fit} pad={pad} onFit={setFit} onPad={setPad} />
            )}
          </Panel>
          <Panel>
            <FormatField<Target>
              id="resize-format"
              label="Save as"
              value={target}
              first={{
                id: "same",
                label: "Same format",
                hint: "HEIC and SVG become JPG or PNG",
              }}
              onChange={setTarget}
            />
            <Choice<QualityMode>
              label="Quality"
              value={mode}
              onChange={setMode}
              options={[
                {
                  id: "quality",
                  label: "High",
                  hint: "Quality 92. A good default for photos.",
                },
                {
                  id: "lossless",
                  label: "Best",
                  hint: "Keeps every pixel of the new size where the format can.",
                },
                {
                  id: "smart",
                  label: "Smaller file",
                  hint: "Looks the same and takes less space.",
                },
                {
                  id: "size",
                  label: "File size",
                  hint: "The best quality that fits. Shrinks the picture only if it must.",
                },
              ]}
            />
            {mode === "size" && (
              <NumberField
                id="resize-size"
                label="Largest file size"
                unit="KB"
                value={kilobytes}
                placeholder="100"
                onChange={setKilobytes}
              />
            )}
          </Panel>
        </div>
        <ImageResults
          batch={batch}
          batchKey={key}
          zipName="resized-images.zip"
        />
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}
