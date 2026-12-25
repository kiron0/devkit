"use client"

import { useEffect, useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  rasterizeImagePixels,
  readImageFilePayload,
} from "@/lib/tools/canvas-helpers"
import {
  extractImagePalette,
  paletteToCssVariables,
  type ExtractedSwatch,
} from "@/lib/tools/media-analysis"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { ImageIcon, Palette, Upload } from "@/components/icons"

const SAMPLE_ARTWORK_URL =
  "data:image/svg+xml;base64," +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360"><rect width="600" height="360" fill="#0f172a"/><rect x="0" y="230" width="600" height="130" fill="#1e293b"/><circle cx="150" cy="130" r="78" fill="#f97316"/><path d="M240 280 L380 110 L540 280 Z" fill="#2563eb"/><circle cx="445" cy="95" r="42" fill="#38bdf8"/></svg>'
  )

const INITIAL_SAMPLE_SWATCHES: ExtractedSwatch[] = [
  {
    hex: "#0f172a",
    r: 15,
    g: 23,
    b: 42,
    hsl: { h: 222, s: 47, l: 11 },
    percent: 48.2,
    contrastWhite: 17.85,
    contrastBlack: 1,
    bestTextColor: "#ffffff",
  },
  {
    hex: "#1e293b",
    r: 30,
    g: 41,
    b: 59,
    hsl: { h: 217, s: 33, l: 17 },
    percent: 24.4,
    contrastWhite: 14.54,
    contrastBlack: 1.23,
    bestTextColor: "#ffffff",
  },
  {
    hex: "#2563eb",
    r: 37,
    g: 99,
    b: 235,
    hsl: { h: 221, s: 83, l: 53 },
    percent: 13.8,
    contrastWhite: 5.17,
    contrastBlack: 3.45,
    bestTextColor: "#ffffff",
  },
  {
    hex: "#f97316",
    r: 249,
    g: 115,
    b: 22,
    hsl: { h: 25, s: 95, l: 53 },
    percent: 9.1,
    contrastWhite: 2.8,
    contrastBlack: 6.38,
    bestTextColor: "#0f172a",
  },
  {
    hex: "#38bdf8",
    r: 56,
    g: 189,
    b: 248,
    hsl: { h: 199, s: 93, l: 60 },
    percent: 4.5,
    contrastWhite: 2.13,
    contrastBlack: 8.39,
    bestTextColor: "#0f172a",
  },
]

export function ImageColorPalette() {
  const [imageUrl, setImageUrl] = useState(SAMPLE_ARTWORK_URL)
  const [fileName, setFileName] = useState("sample-landscape.svg")
  const [swatchCount, setSwatchCount] = useState("6")
  const [swatches, setSwatches] = useState<ExtractedSwatch[]>(
    INITIAL_SAMPLE_SWATCHES
  )
  const [status, setStatus] = useState("")

  useEffect(() => {
    let cancelled = false
    rasterizeImagePixels(imageUrl, 240)
      .then(({ pixels }) => {
        if (cancelled) return
        const extracted = extractImagePalette(pixels, Number(swatchCount))
        if (extracted.length > 0) {
          setSwatches(extracted)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [imageUrl, swatchCount])

  const handleUpload = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus("Please select a valid image file")
      return
    }
    try {
      setStatus("Quantizing colors...")
      const payload = await readImageFilePayload(file)
      setImageUrl(payload.dataUrl)
      setFileName(payload.name)
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to read image")
    }
  }

  const cssVariables = useMemo(
    () => paletteToCssVariables(swatches),
    [swatches]
  )
  const jsonOutput = useMemo(
    () =>
      JSON.stringify(
        swatches.map(({ hex, percent, hsl }) => ({
          hex,
          coveragePercent: percent,
          hsl,
        })),
        null,
        2
      ),
    [swatches]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Image Color Palette Extractor"
      description="Extract dominant color palettes from any image via Canvas quantization with pixel coverage %, WCAG contrast checks, and CSS/JSON export"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Upload image for palette extraction"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            <Button type="button" variant="outline" asChild>
              <span>
                <Upload className="h-4 w-4" />
                Upload Image
              </span>
            </Button>
          </label>

          <div className="flex items-center gap-2">
            <Label htmlFor="icp-count" className="text-sm whitespace-nowrap">
              Swatches
            </Label>
            <Select value={swatchCount} onValueChange={setSwatchCount}>
              <SelectTrigger id="icp-count" className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["4", "5", "6", "8", "10", "12"].map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <CopyButton text={cssVariables} />
        </ToolControls>

        {status && <Badge variant="destructive">{status}</Badge>}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ImageIcon className="h-5 w-5" />
                  Source Image
                </CardTitle>
                <Badge variant="outline">{fileName}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="bg-muted/30 flex min-h-[240px] items-center justify-center overflow-hidden rounded-md border p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt={fileName}
                  className="max-h-[280px] rounded object-contain"
                />
              </div>

              <div className="flex h-6 w-full overflow-hidden rounded-md border">
                {swatches.map((swatch) => (
                  <div
                    key={swatch.hex}
                    style={{
                      backgroundColor: swatch.hex,
                      width: `${Math.max(swatch.percent, 4)}%`,
                    }}
                    title={`${swatch.hex} (${swatch.percent}%)`}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Palette className="h-5 w-5" />
                Extracted Palette ({swatches.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="space-y-2">
                {swatches.map((swatch) => (
                  <div
                    key={swatch.hex}
                    className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-md border p-2.5 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="border-border flex h-9 w-9 items-center justify-center rounded border font-mono text-[0.6875rem] font-bold"
                        style={{
                          backgroundColor: swatch.hex,
                          color: swatch.bestTextColor,
                        }}
                      >
                        Aa
                      </span>
                      <div>
                        <div className="font-mono font-semibold">
                          {swatch.hex}
                        </div>
                        <div className="text-muted-foreground font-mono">
                          rgb({swatch.r}, {swatch.g}, {swatch.b}) · hsl(
                          {swatch.hsl.h}, {swatch.hsl.s}%, {swatch.hsl.l}%)
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{swatch.percent}%</Badge>
                      <CopyButton text={swatch.hex} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">
                    CSS Custom Properties
                  </span>
                  <CopyButton text={jsonOutput} />
                </div>
                <pre className="bg-muted/30 overflow-x-auto rounded-md border p-3 font-mono text-xs">
                  {cssVariables}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
