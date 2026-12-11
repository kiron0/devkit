"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatByteDelta, formatBytes } from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Download, ImageIcon, Lock, RotateCcw, Upload } from "@/components/icons"

const SAMPLE_SVG_DATA =
  "data:image/svg+xml;base64," +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs><rect width="800" height="500" rx="28" fill="url(#g)"/><circle cx="400" cy="250" r="130" fill="#2563eb" opacity="0.9"/><rect x="290" y="190" width="220" height="120" rx="18" fill="none" stroke="#93c5fd" stroke-width="6"/></svg>'
  )

const DIMENSION_PRESETS = [
  { label: "1920×1080 (Full HD)", width: 1920, height: 1080 },
  { label: "1200×630 (Open Graph)", width: 1200, height: 630 },
  { label: "1080×1080 (Square)", width: 1080, height: 1080 },
  { label: "800×600 (Web)", width: 800, height: 600 },
  { label: "512×512 (App Icon)", width: 512, height: 512 },
]

export function ImageResizer() {
  const [sourceUrl, setSourceUrl] = useState(SAMPLE_SVG_DATA)
  const [fileName, setFileName] = useState("sample-graphic.svg")
  const [sourceBytes, setSourceBytes] = useState(412)
  const [origWidth, setOrigWidth] = useState(800)
  const [origHeight, setOrigHeight] = useState(500)

  const [targetWidth, setTargetWidth] = useState(800)
  const [targetHeight, setTargetHeight] = useState(500)
  const [lockRatio, setLockRatio] = useState(true)
  const [format, setFormat] = useState<
    "image/png" | "image/jpeg" | "image/webp"
  >("image/png")
  const [quality, setQuality] = useState(90)
  const [outputUrl, setOutputUrl] = useState("")
  const [outputBytes, setOutputBytes] = useState<number | null>(null)
  const [status, setStatus] = useState("")

  const ratio = origHeight > 0 ? origWidth / origHeight : 1

  const clampDim = (val: number) =>
    Number.isFinite(val) ? Math.min(8192, Math.max(1, Math.round(val))) : 1

  const handleWidthChange = (next: number) => {
    const w = clampDim(next)
    setTargetWidth(w)
    if (lockRatio) {
      setTargetHeight(clampDim(w / ratio))
    }
  }

  const handleHeightChange = (next: number) => {
    const h = clampDim(next)
    setTargetHeight(h)
    if (lockRatio) {
      setTargetWidth(clampDim(h * ratio))
    }
  }

  const applyScalePercent = (percent: number) => {
    const scale = percent / 100
    setTargetWidth(clampDim(origWidth * scale))
    setTargetHeight(clampDim(origHeight * scale))
  }

  const handleFileChange = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus("Please choose a valid image file")
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : ""
      if (!dataUrl) return
      const img = new Image()
      img.onload = () => {
        const w = img.naturalWidth || 800
        const h = img.naturalHeight || 500
        setOrigWidth(w)
        setOrigHeight(h)
        setTargetWidth(w)
        setTargetHeight(h)
        setSourceUrl(dataUrl)
        setFileName(file.name)
        setSourceBytes(file.size)
        setOutputUrl("")
        setOutputBytes(null)
        setStatus("")
      }
      img.onerror = () => setStatus("Unable to decode image dimensions")
      img.src = dataUrl
    }
    reader.onerror = () => setStatus("Failed to read file")
    reader.readAsDataURL(file)
  }

  const handleResize = async () => {
    setStatus("Resizing...")
    try {
      const w = clampDim(targetWidth)
      const h = clampDim(targetHeight)
      const img = new Image()
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error("Failed to load source image"))
        img.src = sourceUrl
      })

      const canvas = document.createElement("canvas")
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Canvas 2D context unavailable")

      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, w, h)
      }
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(img, 0, 0, w, h)

      const q = Math.min(100, Math.max(10, quality)) / 100
      const dataUrl = canvas.toDataURL(format, q)
      const base64Part = dataUrl.split(",")[1] ?? ""
      const bytes = Math.floor((base64Part.length * 3) / 4)

      setOutputUrl(dataUrl)
      setOutputBytes(bytes)
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Resize failed")
    }
  }

  const handleDownload = () => {
    if (!outputUrl) return
    const ext =
      format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png"
    const base = fileName.replace(/\.[^.]+$/, "") || "resized"
    const a = document.createElement("a")
    a.href = outputUrl
    a.download = `${base}-${targetWidth}x${targetHeight}.${ext}`
    a.click()
  }

  const resetAll = () => {
    setSourceUrl(SAMPLE_SVG_DATA)
    setFileName("sample-graphic.svg")
    setSourceBytes(412)
    setOrigWidth(800)
    setOrigHeight(500)
    setTargetWidth(800)
    setTargetHeight(500)
    setOutputUrl("")
    setOutputBytes(null)
    setStatus("")
  }

  const delta =
    outputBytes !== null ? formatByteDelta(sourceBytes, outputBytes) : null
  const features = getCommonFeatures(["PRIVACY", "CUSTOMIZABLE", "REAL_TIME"])

  return (
    <ToolLayout
      title="Image Resizer"
      description="Resize PNG, JPEG, WebP, and SVG images to exact pixel dimensions or percentages with aspect-ratio lock directly in your browser"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Upload Image</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </label>
          <Button type="button" onClick={handleResize}>
            <ImageIcon className="h-4 w-4" />
            Resize Image
          </Button>
          {outputUrl && (
            <Button type="button" variant="outline" onClick={handleDownload}>
              <Download className="h-4 w-4" />
              Download
            </Button>
          )}
          <Button type="button" variant="outline" onClick={resetAll}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </ToolControls>

        <div className="flex flex-wrap gap-2">
          {[25, 50, 75, 100, 150, 200].map((pct) => (
            <Button
              key={pct}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => applyScalePercent(pct)}
            >
              {pct}%
            </Button>
          ))}
          {DIMENSION_PRESETS.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                setLockRatio(false)
                setTargetWidth(preset.width)
                setTargetHeight(preset.height)
              }}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Resize Settings</CardTitle>
                <div className="flex items-center gap-2">
                  <Lock className="text-muted-foreground h-4 w-4" />
                  <Label htmlFor="resizer-lock" className="text-sm">
                    Lock Aspect Ratio
                  </Label>
                  <Switch
                    id="resizer-lock"
                    checked={lockRatio}
                    onCheckedChange={setLockRatio}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="resize-width">Width (px)</Label>
                  <Input
                    id="resize-width"
                    type="number"
                    min={1}
                    max={8192}
                    value={targetWidth}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resize-height">Height (px)</Label>
                  <Input
                    id="resize-height"
                    type="number"
                    min={1}
                    max={8192}
                    value={targetHeight}
                    onChange={(e) => handleHeightChange(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="resize-format">Output Format</Label>
                  <Select
                    value={format}
                    onValueChange={(v) =>
                      setFormat(v as "image/png" | "image/jpeg" | "image/webp")
                    }
                  >
                    <SelectTrigger id="resize-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image/png">PNG (Lossless)</SelectItem>
                      <SelectItem value="image/jpeg">JPEG</SelectItem>
                      <SelectItem value="image/webp">WebP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resize-quality">Quality ({quality}%)</Label>
                  <Input
                    id="resize-quality"
                    type="number"
                    min={10}
                    max={100}
                    value={quality}
                    onChange={(e) =>
                      setQuality(
                        Math.min(100, Math.max(10, Number(e.target.value) || 85))
                      )
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <Badge variant="outline">
                  Original: {origWidth}×{origHeight} ({formatBytes(sourceBytes)})
                </Badge>
                <Badge variant="secondary">
                  Target: {targetWidth}×{targetHeight}
                </Badge>
                {delta && (
                  <Badge variant="default">
                    Output: {formatBytes(delta.after)}
                  </Badge>
                )}
              </div>

              {status && (
                <p className="text-muted-foreground text-xs">{status}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Preview</CardTitle>
            </CardHeader>
            <CardContent className="flex min-h-[280px] items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={outputUrl || sourceUrl}
                alt={outputUrl ? "Resized preview" : "Source preview"}
                className="max-h-[260px] max-w-full rounded-md border object-contain"
              />
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
