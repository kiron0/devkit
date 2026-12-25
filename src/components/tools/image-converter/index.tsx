"use client"

import { useState } from "react"

import { convertImage } from "@/lib/image/client"
import { FORMATS, type OutputFormat } from "@/lib/image/formats"
import type { OutputSettings, QualityMode } from "@/lib/image/recipe"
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
import {
  useImageBatch,
  useSettled,
} from "@/components/tools/shared/image/use-image-batch"
import { SelectField } from "@/components/tools/shared/panel-basics"

type Mode = Extract<QualityMode, "lossless" | "smart" | "quality">

const FEATURES = [
  {
    title: "15 formats in, 13 out",
    description:
      "HEIC, SVG and PSD files open too, next to every common format",
  },
  {
    title: "No quality lost",
    description:
      "Best quality keeps every pixel in all formats that can hold them",
  },
  {
    title: "Many at once",
    description: "Drop a folder of photos and download them as one ZIP",
  },
  {
    title: "Stays on your device",
    description: "Your images are converted in this tab and never uploaded",
  },
]

const SVG_SIZES = [
  { id: "512", label: "512 px" },
  { id: "1024", label: "1024 px" },
  { id: "2048", label: "2048 px" },
  { id: "4096", label: "4096 px" },
] as const

const hasQuality = (format: OutputFormat) =>
  FORMATS[format].lossless === "optional" ||
  format === "jpeg" ||
  format === "png"

const isSvg = (file: File) =>
  file.type === "image/svg+xml" || /\.svg$/i.test(file.name)

export function ImageConverter() {
  const [format, setFormat] = useState<OutputFormat>("jpeg")
  const [mode, setMode] = useState<Mode>("lossless")
  const [quality, setQuality] = useState(85)
  const [background, setBackground] = useState("#ffffff")
  const [svgSide, setSvgSide] = useState<string>("1024")

  const settings: OutputSettings = {
    format,
    mode: hasQuality(format) ? mode : "lossless",
    quality,
    background,
  }
  const { key, value } = useSettled({ settings, svgSide: Number(svgSide) })
  const batch = useImageBatch(
    (file) =>
      convertImage(file, {}, value.settings, { svgSide: value.svgSide }),
    key
  )
  const { label, lossless } = FORMATS[format]

  return (
    <ToolLayout
      title="Image Format Converter"
      description="Convert any image to JPG, PNG, WebP, AVIF, JPEG XL, GIF, TIFF, ICO, PSD and more. Best quality is the default, and nothing is uploaded"
    >
      <div className="space-y-5">
        <ImageDrop onFiles={batch.add} compact={batch.items.length > 0} />
        <Panel className="grid grid-cols-1 gap-5 space-y-0 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)]">
          <FormatField
            id="convert-format"
            label="Convert to"
            value={format}
            onChange={setFormat}
          />
          {hasQuality(format) ? (
            <div className="space-y-4">
              <Choice<Mode>
                label="Quality"
                value={mode}
                onChange={setMode}
                options={[
                  {
                    id: "lossless",
                    label: "Best quality",
                    hint:
                      lossless === "never"
                        ? `${label} always changes pixels a little. This is the closest it gets.`
                        : "Every pixel stays exactly the same.",
                  },
                  {
                    id: "smart",
                    label: "Smaller file",
                    hint: "Looks the same to the eye and takes less space.",
                  },
                  { id: "quality", label: "Custom" },
                ]}
              />
              {mode === "quality" && (
                <Amount
                  id="convert-quality"
                  label="Quality level"
                  value={quality}
                  min={10}
                  max={100}
                  onCommit={setQuality}
                />
              )}
            </div>
          ) : (
            <p className="text-muted-foreground self-center text-[0.8125rem] leading-relaxed">
              {lossless === "always"
                ? `${label} keeps every pixel, so there is no quality to choose.`
                : `${label} holds up to 256 colors. DevKit picks them for each image.`}
            </p>
          )}
          <div className="space-y-4">
            {!FORMATS[format].alpha && (
              <ColorField
                id="convert-background"
                label="Color behind clear areas"
                value={background}
                onChange={setBackground}
              />
            )}
            {batch.items.some(({ file }) => isSvg(file)) && (
              <SelectField
                id="convert-svg"
                label="Longest side of SVG files"
                value={svgSide}
                options={[...SVG_SIZES]}
                onChange={setSvgSide}
              />
            )}
          </div>
        </Panel>
        <ImageResults
          batch={batch}
          batchKey={key}
          zipName={`converted-to-${FORMATS[format].extension}.zip`}
        />
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}
