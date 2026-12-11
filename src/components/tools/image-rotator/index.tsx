"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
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
import { Slider } from "@/components/ui/slider"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  ArrowLeftRight,
  Download,
  ImageIcon,
  RotateCcw,
  RotateCw,
  Upload,
} from "@/components/icons"

const SAMPLE_SVG_DATA =
  "data:image/svg+xml;base64," +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" rx="20" fill="#18181b"/><path d="M160 220L240 90L320 220Z" fill="#f59e0b"/><circle cx="240" cy="180" r="24" fill="#18181b"/></svg>'
  )

export function ImageRotator() {
  const [sourceUrl, setSourceUrl] = useState(SAMPLE_SVG_DATA)
  const [fileName, setFileName] = useState("sample-triangle.svg")
  const [angle, setAngle] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [bgColor, setBgColor] = useState("#00000000")
  const [format, setFormat] = useState<
    "image/png" | "image/jpeg" | "image/webp"
  >("image/png")
  const [exportedUrl, setExportedUrl] = useState("")
  const [dimensions, setDimensions] = useState({ width: 480, height: 320 })
  const [status, setStatus] = useState("")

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
        setDimensions({
          width: img.naturalWidth || 480,
          height: img.naturalHeight || 320,
        })
        setSourceUrl(dataUrl)
        setFileName(file.name)
        setExportedUrl("")
        setStatus("")
      }
      img.onerror = () => setStatus("Failed to decode image")
      img.src = dataUrl
    }
    reader.onerror = () => setStatus("Failed to read file")
    reader.readAsDataURL(file)
  }

  const normalizeAngle = (deg: number) => {
    const wrapped = ((deg % 360) + 360) % 360
    return wrapped > 180 ? wrapped - 360 : wrapped
  }

  const renderTransformed = async (): Promise<string> => {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error("Failed to load image"))
      img.src = sourceUrl
    })

    const w = img.naturalWidth || dimensions.width
    const h = img.naturalHeight || dimensions.height
    const rad = (angle * Math.PI) / 180
    const cos = Math.abs(Math.cos(rad))
    const sin = Math.abs(Math.sin(rad))
    const outW = Math.max(1, Math.round(w * cos + h * sin))
    const outH = Math.max(1, Math.round(w * sin + h * cos))

    const canvas = document.createElement("canvas")
    canvas.width = outW
    canvas.height = outH
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas context unavailable")

    if (format === "image/jpeg") {
      ctx.fillStyle = bgColor === "#00000000" ? "#ffffff" : bgColor
      ctx.fillRect(0, 0, outW, outH)
    } else if (bgColor !== "#00000000") {
      ctx.fillStyle = bgColor
      ctx.fillRect(0, 0, outW, outH)
    }

    ctx.translate(outW / 2, outH / 2)
    ctx.rotate(rad)
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
    ctx.drawImage(img, -w / 2, -h / 2, w, h)

    return canvas.toDataURL(format, 0.92)
  }

  const handleApplyAndDownload = async (downloadFile: boolean) => {
    setStatus("Rendering...")
    try {
      const url = await renderTransformed()
      setExportedUrl(url)
      setStatus("")
      if (downloadFile) {
        const ext =
          format === "image/jpeg"
            ? "jpg"
            : format === "image/webp"
              ? "webp"
              : "png"
        const base = fileName.replace(/\.[^.]+$/, "") || "rotated"
        const a = document.createElement("a")
        a.href = url
        a.download = `${base}-rotated.${ext}`
        a.click()
      }
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Transform failed")
    }
  }

  const resetTransform = () => {
    setAngle(0)
    setFlipH(false)
    setFlipV(false)
    setBgColor("#00000000")
    setExportedUrl("")
    setStatus("")
  }

  const features = getCommonFeatures(["PRIVACY", "REAL_TIME", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="Image Rotator & Flipper"
      description="Rotate images by 90°, 180°, or any custom angle and flip horizontally or vertically with full bounding-box preservation"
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
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setAngle((a) => normalizeAngle(a - 90))
              setExportedUrl("")
            }}
          >
            <RotateCcw className="h-4 w-4" />
            -90°
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setAngle((a) => normalizeAngle(a + 90))
              setExportedUrl("")
            }}
          >
            <RotateCw className="h-4 w-4" />
            +90°
          </Button>
          <Button
            type="button"
            variant={flipH ? "default" : "outline"}
            onClick={() => {
              setFlipH((f) => !f)
              setExportedUrl("")
            }}
          >
            <ArrowLeftRight className="h-4 w-4" />
            Flip H
          </Button>
          <Button
            type="button"
            variant={flipV ? "default" : "outline"}
            onClick={() => {
              setFlipV((f) => !f)
              setExportedUrl("")
            }}
          >
            Flip V
          </Button>
          <Button type="button" onClick={() => handleApplyAndDownload(true)}>
            <Download className="h-4 w-4" />
            Export Image
          </Button>
          <Button type="button" variant="outline" onClick={resetTransform}>
            Reset
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Transform Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="rotator-angle">Rotation Angle</Label>
                  <Badge variant="outline" className="font-mono">
                    {angle}°
                  </Badge>
                </div>
                <Slider
                  value={[angle]}
                  min={-180}
                  max={180}
                  step={1}
                  onValueChange={([v]) => {
                    setAngle(v)
                    setExportedUrl("")
                  }}
                />
                <Input
                  id="rotator-angle"
                  type="number"
                  min={-180}
                  max={180}
                  value={angle}
                  onChange={(e) => {
                    setAngle(normalizeAngle(Number(e.target.value) || 0))
                    setExportedUrl("")
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rotator-format">Output Format</Label>
                  <Select
                    value={format}
                    onValueChange={(v) =>
                      setFormat(v as "image/png" | "image/jpeg" | "image/webp")
                    }
                  >
                    <SelectTrigger id="rotator-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image/png">PNG</SelectItem>
                      <SelectItem value="image/jpeg">JPEG</SelectItem>
                      <SelectItem value="image/webp">WebP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rotator-bg">Canvas Fill</Label>
                  <Select value={bgColor} onValueChange={setBgColor}>
                    <SelectTrigger id="rotator-bg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="#00000000">Transparent</SelectItem>
                      <SelectItem value="#ffffff">White</SelectItem>
                      <SelectItem value="#09090b">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">
                  Source: {dimensions.width}×{dimensions.height}
                </Badge>
                <Badge variant="secondary">
                  Flip H: {flipH ? "Yes" : "No"}
                </Badge>
                <Badge variant="secondary">
                  Flip V: {flipV ? "Yes" : "No"}
                </Badge>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => handleApplyAndDownload(false)}
              >
                <ImageIcon className="h-4 w-4" />
                Render Preview Bitmap
              </Button>
              {status && (
                <p className="text-muted-foreground text-xs">{status}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Live Preview</CardTitle>
            </CardHeader>
            <CardContent className="flex min-h-[280px] items-center justify-center overflow-hidden">
              {exportedUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={exportedUrl}
                  alt="Transformed preview"
                  className="max-h-[260px] max-w-full rounded-md border object-contain"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={sourceUrl}
                  alt="Rotated preview"
                  style={{
                    transform: `rotate(${angle}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                  }}
                  className="max-h-[220px] max-w-full rounded-md border object-contain transition-transform duration-150"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
