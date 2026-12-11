"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  rasterizeImagePixels,
  readImageFilePayload,
} from "@/lib/tools/canvas-helpers"
import { formatBytes } from "@/lib/tools/image-tools"
import {
  computePixelHistogram,
  inspectImageBinaryMetadata,
  type PixelHistogramReport,
} from "@/lib/tools/media-analysis"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { ImageIcon, Info, Upload } from "@/components/icons"

const SAMPLE_PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49,
  0x48, 0x44, 0x52, 0x00, 0x00, 0x04, 0xb0, 0x00, 0x00, 0x02, 0x76, 0x08, 0x06,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x09, 0x70, 0x48,
  0x59, 0x73, 0x00, 0x00, 0x0b, 0x13, 0x00, 0x00, 0x0b, 0x13, 0x01, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60,
  0x82,
])

const INITIAL_HISTOGRAM: PixelHistogramReport = {
  bins: 16,
  red: [12, 24, 38, 44, 52, 68, 72, 60, 48, 40, 32, 28, 22, 18, 12, 8],
  green: [10, 22, 34, 50, 66, 78, 84, 70, 52, 42, 30, 24, 18, 14, 10, 6],
  blue: [16, 30, 46, 62, 74, 92, 88, 72, 54, 38, 26, 18, 12, 8, 6, 4],
  luminance: [14, 26, 40, 56, 70, 86, 82, 68, 52, 38, 28, 22, 16, 12, 8, 5],
  meanLuminance: 124,
  hasTransparency: false,
}

export function ImageInspector() {
  const [fileName, setFileName] = useState("sample-og-banner.png")
  const [fileSize, setFileSize] = useState(SAMPLE_PNG_BYTES.byteLength)
  const [bytes, setBytes] = useState<Uint8Array>(SAMPLE_PNG_BYTES)
  const [previewUrl, setPreviewUrl] = useState("")
  const [histogram, setHistogram] =
    useState<PixelHistogramReport>(INITIAL_HISTOGRAM)
  const [status, setStatus] = useState("")

  const meta = useMemo(() => inspectImageBinaryMetadata(bytes), [bytes])

  const handleUpload = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus("Please choose an image file")
      return
    }
    try {
      setStatus("Reading headers & pixels...")
      const payload = await readImageFilePayload(file)
      setFileName(payload.name)
      setFileSize(payload.size)
      setBytes(payload.bytes)
      setPreviewUrl(payload.dataUrl)
      try {
        const { pixels } = await rasterizeImagePixels(payload.dataUrl, 360)
        setHistogram(computePixelHistogram(pixels, 24))
      } catch {
        setHistogram(INITIAL_HISTOGRAM)
      }
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to inspect image")
    }
  }

  const printSizes = useMemo(() => {
    const w = meta.width ?? 0
    const h = meta.height ?? 0
    if (w <= 0 || h <= 0) return []
    return [72, 150, 300].map((dpi) => ({
      dpi,
      inches: `${(w / dpi).toFixed(2)}" × ${(h / dpi).toFixed(2)}"`,
      cm: `${((w / dpi) * 2.54).toFixed(1)} × ${((h / dpi) * 2.54).toFixed(1)} cm`,
    }))
  }, [meta.width, meta.height])

  const metadataJson = useMemo(
    () => JSON.stringify({ fileName, fileSize, ...meta }, null, 2),
    [fileName, fileSize, meta]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Image Metadata & EXIF Inspector"
      description="Inspect binary PNG chunks, JPEG APP1 EXIF/GPS tags, pixel dimensions, print sizes, and RGB luminance histograms 100% locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Upload image to inspect metadata"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            <Button type="button" variant="outline" asChild>
              <span>
                <Upload className="h-4 w-4" />
                Upload Image
              </span>
            </Button>
          </label>
          <CopyButton text={metadataJson} />
          <Badge variant="outline">{fileName}</Badge>
          <Badge variant="secondary">{formatBytes(fileSize)}</Badge>
          {meta.hasGpsTag && (
            <Badge variant="destructive">GPS Metadata Present</Badge>
          )}
        </ToolControls>

        {status && <Badge variant="destructive">{status}</Badge>}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Info className="h-5 w-5" />
                Binary & Format Telemetry
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
                <div className="bg-muted/30 rounded border p-2.5">
                  <div className="text-muted-foreground">Format</div>
                  <div className="mt-1 font-mono font-semibold">
                    {meta.format}
                  </div>
                </div>
                <div className="bg-muted/30 rounded border p-2.5">
                  <div className="text-muted-foreground">Dimensions</div>
                  <div className="mt-1 font-mono font-semibold">
                    {meta.width && meta.height
                      ? `${meta.width} × ${meta.height}`
                      : "N/A"}
                  </div>
                </div>
                <div className="bg-muted/30 rounded border p-2.5">
                  <div className="text-muted-foreground">Color / Depth</div>
                  <div className="mt-1 font-mono font-semibold">
                    {meta.colorMode ?? "Unknown"}{" "}
                    {meta.bitDepth ? `(${meta.bitDepth}-bit)` : ""}
                  </div>
                </div>
                <div className="bg-muted/30 rounded border p-2.5">
                  <div className="text-muted-foreground">DPI Header</div>
                  <div className="mt-1 font-mono font-semibold">
                    {meta.dpiX ? `${meta.dpiX} × ${meta.dpiY}` : "Unspecified"}
                  </div>
                </div>
                <div className="bg-muted/30 rounded border p-2.5">
                  <div className="text-muted-foreground">EXIF / ICC</div>
                  <div className="mt-1 font-mono font-semibold">
                    {meta.hasExif ? "EXIF Yes" : "No EXIF"} ·{" "}
                    {meta.hasIccProfile ? "ICC Yes" : "sRGB/None"}
                  </div>
                </div>
                <div className="bg-muted/30 rounded border p-2.5">
                  <div className="text-muted-foreground">Alpha Channel</div>
                  <div className="mt-1 font-mono font-semibold">
                    {histogram.hasTransparency
                      ? "Transparent pixels"
                      : "Opaque"}
                  </div>
                </div>
              </div>

              {printSizes.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <div className="font-medium">
                    Physical Print Size Estimates
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {printSizes.map((row) => (
                      <div
                        key={row.dpi}
                        className="bg-muted/20 rounded border p-2"
                      >
                        <div className="font-mono font-semibold">
                          {row.dpi} DPI
                        </div>
                        <div className="text-muted-foreground">
                          {row.inches}
                        </div>
                        <div className="text-muted-foreground">{row.cm}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5 text-xs">
                <div className="font-medium">
                  Parsed EXIF / Chunks ({meta.exifTags.length} tags)
                </div>
                {meta.exifTags.length === 0 ? (
                  <p className="text-muted-foreground">
                    No embedded EXIF camera tags found. Chunks/markers:{" "}
                    {meta.chunksOrMarkers.join(", ") || "Header only"}
                  </p>
                ) : (
                  <div className="max-h-[160px] space-y-1 overflow-y-auto pr-1">
                    {meta.exifTags.map((item, idx) => (
                      <div
                        key={`${item.tag}-${idx}`}
                        className="bg-muted/20 flex justify-between gap-3 rounded border px-2.5 py-1.5"
                      >
                        <span className="font-medium">{item.tag}</span>
                        <span className="text-muted-foreground font-mono">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <ImageIcon className="h-5 w-5" />
                Luminance Histogram & Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              {previewUrl ? (
                <div className="bg-muted/30 flex max-h-[180px] items-center justify-center overflow-hidden rounded-md border p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={fileName}
                    className="max-h-[160px] rounded object-contain"
                  />
                </div>
              ) : (
                <div className="bg-muted/20 text-muted-foreground rounded-md border p-4 text-xs">
                  Showing sample PNG header (1200×630 RGBA, 72 DPI). Upload a
                  JPEG, PNG, GIF, or WebP to inspect its full binary structure
                  and live RGB histogram.
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Luminance Distribution</span>
                  <span className="text-muted-foreground font-mono">
                    Mean Luma: {histogram.meanLuminance}/255
                  </span>
                </div>
                <svg
                  viewBox="0 0 320 110"
                  className="bg-muted/20 h-32 w-full rounded-md border p-2"
                  aria-label="Image luminance histogram"
                >
                  {histogram.luminance.map((val, idx) => {
                    const barW = Math.max(
                      4,
                      Math.floor(300 / histogram.luminance.length) - 2
                    )
                    const barH = Math.max(3, Math.round((val / 100) * 90))
                    return (
                      <rect
                        key={idx}
                        x={10 + idx * (barW + 2)}
                        y={100 - barH}
                        width={barW}
                        height={barH}
                        rx={1.5}
                        fill="#3b82f6"
                        opacity={0.8}
                      />
                    )
                  })}
                </svg>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
