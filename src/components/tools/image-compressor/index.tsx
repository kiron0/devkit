"use client"

import { useState } from "react"

import { convertImage, shrinkSvg } from "@/lib/image/client"
import type { OutputFormat } from "@/lib/image/formats"
import type { OutputSettings, QualityMode } from "@/lib/image/recipe"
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
  useImageBatch,
  useSettled,
} from "@/components/tools/shared/image/use-image-batch"

type Target = OutputFormat | "same"

const MODES: Array<{ id: QualityMode; label: string; hint?: string }> = [
  {
    id: "smart",
    label: "Same look",
    hint: "Finds the smallest file for each image that still looks like the original.",
  },
  {
    id: "strong",
    label: "Smallest",
    hint: "Saves more. You may see small changes when you zoom in.",
  },
  {
    id: "lossless",
    label: "No loss",
    hint: "Every pixel stays the same. Works best for PNG.",
  },
  { id: "quality", label: "Custom" },
  {
    id: "size",
    label: "File size",
    hint: "Picks the best quality that fits, and shrinks the picture only if it must.",
  },
]

const FEATURES = [
  {
    title: "Judged per image",
    description:
      "Each file is compressed, compared with its original and tuned until it still looks the same",
  },
  {
    title: "See the difference",
    description: "Drag a slider across the original and the smaller version",
  },
  {
    title: "Never larger",
    description: "If a file cannot shrink, you get the original back unchanged",
  },
  {
    title: "No limits",
    description: "No upload, no account and no cap on how many images you add",
  },
]

const isSvg = (file: File) =>
  file.type === "image/svg+xml" || /\.svg$/i.test(file.name)

export function ImageCompressor() {
  const [mode, setMode] = useState<QualityMode>("smart")
  const [target, setTarget] = useState<Target>("same")
  const [quality, setQuality] = useState(75)
  const [kilobytes, setKilobytes] = useState<number | undefined>(200)
  const [longest, setLongest] = useState<number | undefined>()

  const settings: OutputSettings = {
    format: target,
    mode,
    quality,
    maxBytes: (kilobytes ?? 200) * 1024,
    background: "#ffffff",
    keepSmaller: true,
  }
  const { key, value: choices } = useSettled({ settings, longest })
  const batch = useImageBatch((file) => {
    if (isSvg(file) && choices.settings.format === "same") {
      return shrinkSvg(file)
    }
    const side = choices.longest
    return convertImage(
      file,
      side
        ? { resize: { mode: "fit", width: side, height: side, enlarge: false } }
        : {},
      choices.settings
    )
  }, key)

  return (
    <ToolLayout
      title="Image Compressor"
      description="Make JPG, PNG, WebP, AVIF, JPEG XL and SVG files smaller while they keep looking the same. Drop as many as you like"
    >
      <div className="space-y-5">
        <ImageDrop onFiles={batch.add} compact={batch.items.length > 0} />
        <Panel className="grid grid-cols-1 gap-5 space-y-0 md:grid-cols-2 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-4 md:col-span-2 lg:col-span-1">
            <Choice
              label="How much"
              value={mode}
              options={MODES}
              onChange={setMode}
            />
            {mode === "quality" && (
              <Amount
                id="compress-quality"
                label="Quality level"
                value={quality}
                min={10}
                max={100}
                onCommit={setQuality}
              />
            )}
            {mode === "size" && (
              <div className="max-w-52">
                <NumberField
                  id="compress-size"
                  label="Largest file size"
                  unit="KB"
                  value={kilobytes}
                  placeholder="200"
                  onChange={setKilobytes}
                />
              </div>
            )}
          </div>
          <FormatField<Target>
            id="compress-format"
            label="Save as"
            value={target}
            first={{
              id: "same",
              label: "Same format",
              hint: "HEIC becomes JPG, so it opens everywhere",
            }}
            onChange={setTarget}
          />
          <div className="space-y-1.5">
            <NumberField
              id="compress-longest"
              label="Longest side"
              unit="px"
              value={longest}
              placeholder="Keep size"
              max={16384}
              onChange={setLongest}
            />
            <p className="text-muted-foreground text-[0.8125rem]">
              Smaller images are not enlarged
            </p>
          </div>
        </Panel>
        <ImageResults
          batch={batch}
          batchKey={key}
          zipName="compressed-images.zip"
        />
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}
