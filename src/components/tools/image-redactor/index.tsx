"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  readImageFilePayload,
  triggerFileDownload,
} from "@/lib/tools/canvas-helpers"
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
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  Download,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from "@/components/icons"

type RedactStyle = "blackout" | "pixelate" | "blur"

interface RedactBox {
  id: number
  x: number
  y: number
  w: number
  h: number
  style: RedactStyle
}

const SAMPLE_CARD_SVG =
  "data:image/svg+xml;base64," +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" rx="16" fill="#0f172a"/><rect x="32" y="32" width="576" height="296" rx="12" fill="#1e293b" stroke="#334155"/><text x="64" y="96" fill="#f8fafc" font-size="24" font-family="sans-serif" font-weight="bold">Account Diagnostic Report</text><text x="64" y="156" fill="#94a3b8" font-size="18" font-family="monospace">Email: alex.morgan@example.com</text><text x="64" y="200" fill="#94a3b8" font-size="18" font-family="monospace">Token: sk_live_demo_9988776655</text><text x="64" y="244" fill="#94a3b8" font-size="18" font-family="monospace">IP:    203.0.113.42</text></svg>'
  )

export function ImageRedactor() {
  const [imageUrl, setImageUrl] = useState(SAMPLE_CARD_SVG)
  const [fileName, setFileName] = useState("sample-screenshot.svg")
  const [mode, setMode] = useState<RedactStyle>("pixelate")
  const [boxes, setBoxes] = useState<RedactBox[]>([
    { id: 1, x: 140, y: 175, w: 320, h: 36, style: "blackout" },
  ])
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png")
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(
    null
  )
  const [draftBox, setDraftBox] = useState<RedactBox | null>(null)
  const [status, setStatus] = useState("")

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const loadedImgRef = useRef<HTMLImageElement | null>(null)

  const paintRedactedCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const img = loadedImgRef.current
    if (!canvas || !img) return
    const w = Math.max(1, img.naturalWidth || 640)
    const h = Math.max(1, img.naturalHeight || 360)
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)

    const allBoxes = draftBox ? [...boxes, draftBox] : boxes
    for (const box of allBoxes) {
      const bx = Math.max(0, Math.round(box.x))
      const by = Math.max(0, Math.round(box.y))
      const bw = Math.max(4, Math.round(box.w))
      const bh = Math.max(4, Math.round(box.h))

      if (box.style === "blackout") {
        ctx.fillStyle = "#090d16"
        ctx.fillRect(bx, by, bw, bh)
      } else if (box.style === "blur") {
        ctx.save()
        ctx.beginPath()
        ctx.rect(bx, by, bw, bh)
        ctx.clip()
        ctx.filter = "blur(10px)"
        ctx.drawImage(img, 0, 0, w, h)
        ctx.restore()
      } else {
        const blockSize = Math.max(8, Math.round(Math.min(bw, bh) / 4))
        const sample = ctx.getImageData(
          bx,
          by,
          Math.min(bw, w - bx),
          Math.min(bh, h - by)
        )
        for (let py = 0; py < sample.height; py += blockSize) {
          for (let px = 0; px < sample.width; px += blockSize) {
            const idx = (py * sample.width + px) * 4
            ctx.fillStyle = `rgb(${sample.data[idx]}, ${sample.data[idx + 1]}, ${sample.data[idx + 2]})`
            ctx.fillRect(
              bx + px,
              by + py,
              Math.min(blockSize, sample.width - px),
              Math.min(blockSize, sample.height - py)
            )
          }
        }
      }
    }
  }, [boxes, draftBox])

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      loadedImgRef.current = img
      paintRedactedCanvas()
    }
    img.src = imageUrl
  }, [imageUrl, paintRedactedCanvas])

  useEffect(() => {
    paintRedactedCanvas()
  }, [paintRedactedCanvas])

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const scaleX = rect.width > 0 ? canvas.width / rect.width : 1
    const scaleY = rect.height > 0 ? canvas.height / rect.height : 1
    return {
      x: Math.max(0, Math.min(canvas.width, (clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (clientY - rect.top) * scaleY)),
    }
  }

  const handleUpload = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus("Please choose a valid image file")
      return
    }
    const payload = await readImageFilePayload(file)
    setImageUrl(payload.dataUrl)
    setFileName(payload.name)
    setBoxes([])
    setStatus("")
  }

  const addQuickBox = () => {
    setBoxes((prev) => [
      ...prev,
      {
        id: Date.now(),
        x: 60,
        y: 120 + (prev.length % 4) * 32,
        w: 280,
        h: 34,
        style: mode,
      },
    ])
  }

  const handleExport = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const url = canvas.toDataURL(format, 0.92)
    const ext = format === "image/png" ? "png" : "jpg"
    const base = fileName.replace(/\.[^.]+$/, "") || "redacted"
    triggerFileDownload(url, `${base}-redacted-clean.${ext}`)
    setStatus("Exported clean metadata-free image")
  }

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Image Redactor & EXIF Stripper"
      description="Drag over screenshots or photos to pixelate, blur, or black out sensitive details and export clean EXIF-free PNG/JPEG files"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Upload image to redact"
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
            <Label htmlFor="ir-mode" className="text-sm whitespace-nowrap">
              Brush
            </Label>
            <Select
              value={mode}
              onValueChange={(val) => setMode(val as RedactStyle)}
            >
              <SelectTrigger id="ir-mode" className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pixelate">Pixelate</SelectItem>
                <SelectItem value="blur">Blur</SelectItem>
                <SelectItem value="blackout">Blackout</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="button" variant="outline" onClick={addQuickBox}>
            Add Region
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setBoxes((prev) => prev.slice(0, -1))}
            disabled={boxes.length === 0}
          >
            <RotateCcw className="h-4 w-4" />
            Undo
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setBoxes([])}
            disabled={boxes.length === 0}
          >
            <Trash2 className="h-4 w-4" />
            Clear Boxes
          </Button>

          <Select
            value={format}
            onValueChange={(v) => setFormat(v as "image/png" | "image/jpeg")}
          >
            <SelectTrigger aria-label="Export format" className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="image/png">PNG</SelectItem>
              <SelectItem value="image/jpeg">JPEG</SelectItem>
            </SelectContent>
          </Select>

          <Button type="button" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export Clean Image
          </Button>
        </ToolControls>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{fileName}</Badge>
          <Badge variant="secondary">{boxes.length} redaction regions</Badge>
          {status && <Badge variant="outline">{status}</Badge>}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5" />
              Interactive Redaction Canvas (Click &amp; Drag to Mask)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="bg-muted/30 flex justify-center overflow-auto rounded-md border p-3">
              <canvas
                ref={canvasRef}
                width={640}
                height={360}
                aria-label="Image redaction canvas"
                className="max-h-[460px] max-w-full cursor-crosshair rounded border"
                onMouseDown={(e) => {
                  const pt = toCanvasCoords(e.clientX, e.clientY)
                  setDragStart(pt)
                }}
                onMouseMove={(e) => {
                  if (!dragStart) return
                  const pt = toCanvasCoords(e.clientX, e.clientY)
                  setDraftBox({
                    id: -1,
                    x: Math.min(dragStart.x, pt.x),
                    y: Math.min(dragStart.y, pt.y),
                    w: Math.abs(pt.x - dragStart.x),
                    h: Math.abs(pt.y - dragStart.y),
                    style: mode,
                  })
                }}
                onMouseUp={() => {
                  if (draftBox && draftBox.w >= 6 && draftBox.h >= 6) {
                    setBoxes((prev) => [
                      ...prev,
                      { ...draftBox, id: Date.now() },
                    ])
                  }
                  setDragStart(null)
                  setDraftBox(null)
                }}
              />
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
