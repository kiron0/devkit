"use client"

import { useEffect, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { encodeAnimatedGif } from "@/lib/tools/gif-encoder"
import { formatBytes } from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  ArrowDown,
  ArrowUp,
  Download,
  ImageIcon,
  Plus,
  Trash2,
  Upload,
} from "@/components/icons"

interface GifFrameItem {
  id: string
  name: string
  dataUrl: string
}

function makeSampleFrame(label: string, bg: string, xOffset: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160"><rect width="240" height="160" fill="${bg}"/><circle cx="${60 + xOffset}" cy="80" r="32" fill="#f8fafc"/><text x="120" y="142" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-size="14">${label}</text></svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

const DEFAULT_FRAMES: GifFrameItem[] = [
  {
    id: "sample-1",
    name: "frame-1.svg",
    dataUrl: makeSampleFrame("Frame 1", "#1d4ed8", 0),
  },
  {
    id: "sample-2",
    name: "frame-2.svg",
    dataUrl: makeSampleFrame("Frame 2", "#7c3aed", 60),
  },
  {
    id: "sample-3",
    name: "frame-3.svg",
    dataUrl: makeSampleFrame("Frame 3", "#059669", 120),
  },
]

export function ImageToGif() {
  const [frames, setFrames] = useState<GifFrameItem[]>(DEFAULT_FRAMES)
  const [width, setWidth] = useState(240)
  const [height, setHeight] = useState(160)
  const [fps, setFps] = useState(4)
  const [loopCount, setLoopCount] = useState(0)
  const [gifUrl, setGifUrl] = useState("")
  const [gifBytes, setGifBytes] = useState(0)
  const [status, setStatus] = useState("")
  const lastGifUrlRef = useRef("")
  const idCounterRef = useRef(0)

  useEffect(() => {
    return () => {
      if (lastGifUrlRef.current) {
        URL.revokeObjectURL(lastGifUrlRef.current)
      }
    }
  }, [])

  const handleUpload = (fileList: FileList | null) => {
    if (!fileList) return
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    )
    if (files.length === 0) {
      setStatus("Please upload image files")
      return
    }
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        const dataUrl = typeof reader.result === "string" ? reader.result : ""
        if (!dataUrl) return
        setFrames((prev) => [
          ...prev,
          { id: `frame-${++idCounterRef.current}`, name: file.name, dataUrl },
        ])
        setStatus("")
      }
      reader.readAsDataURL(file)
    })
  }

  const moveFrame = (index: number, delta: number) => {
    const nextIdx = index + delta
    if (nextIdx < 0 || nextIdx >= frames.length) return
    setFrames((prev) => {
      const copy = [...prev]
      const [item] = copy.splice(index, 1)
      copy.splice(nextIdx, 0, item)
      return copy
    })
  }

  const removeFrame = (id: string) => {
    setFrames((prev) => prev.filter((f) => f.id !== id))
  }

  const buildGif = async () => {
    if (frames.length === 0) {
      setStatus("Add at least one frame to generate a GIF")
      return
    }
    setStatus("Encoding GIF...")
    try {
      const outW = Math.max(32, Math.min(800, Math.round(width || 240)))
      const outH = Math.max(32, Math.min(800, Math.round(height || 160)))
      const delayCs = Math.max(
        2,
        Math.round(100 / Math.max(1, Math.min(30, fps || 4)))
      )

      const canvas = document.createElement("canvas")
      canvas.width = outW
      canvas.height = outH
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) throw new Error("Canvas context unavailable")

      const encodedFrames = []
      for (const f of frames) {
        const img = new Image()
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve()
          img.onerror = () => reject(new Error(`Failed to decode ${f.name}`))
          img.src = f.dataUrl
        })
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, outW, outH)
        ctx.drawImage(img, 0, 0, outW, outH)
        const imgData = ctx.getImageData(0, 0, outW, outH)
        encodedFrames.push({
          width: outW,
          height: outH,
          rgba: imgData.data,
          delayCs,
        })
      }

      const bytes = encodeAnimatedGif(encodedFrames, loopCount)
      const blob = new Blob([new Uint8Array(bytes)], { type: "image/gif" })
      const url = URL.createObjectURL(blob)

      if (lastGifUrlRef.current) {
        URL.revokeObjectURL(lastGifUrlRef.current)
      }
      lastGifUrlRef.current = url
      setGifUrl(url)
      setGifBytes(bytes.length)
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to encode GIF")
    }
  }

  const downloadGif = () => {
    if (!gifUrl) return
    const a = document.createElement("a")
    a.href = gifUrl
    a.download = `animated-${width}x${height}.gif`
    a.click()
  }

  const features = getCommonFeatures(["PRIVACY", "CUSTOMIZABLE", "REAL_TIME"])

  return (
    <ToolLayout
      title="Image to GIF Converter"
      description="Combine multiple images into a looping animated GIF89a completely in your browser with configurable FPS and resolution"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Add Images</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
          <Button type="button" onClick={buildGif}>
            <ImageIcon className="h-4 w-4" />
            Generate GIF
          </Button>
          {gifUrl && (
            <Button type="button" variant="outline" onClick={downloadGif}>
              <Download className="h-4 w-4" />
              Download GIF
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => setFrames(DEFAULT_FRAMES)}
          >
            <Plus className="h-4 w-4" />
            Load Samples
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Frames & Encoding ({frames.length})
                </CardTitle>
                {gifBytes > 0 && (
                  <Badge variant="secondary">{formatBytes(gifBytes)}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="gif-width">Width</Label>
                  <Input
                    id="gif-width"
                    type="number"
                    min={32}
                    max={800}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value) || 240)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gif-height">Height</Label>
                  <Input
                    id="gif-height"
                    type="number"
                    min={32}
                    max={800}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value) || 160)}
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="gif-fps">FPS ({fps})</Label>
                  <Slider
                    id="gif-fps"
                    aria-label="FPS"
                    min={1}
                    max={30}
                    step={1}
                    value={[fps]}
                    onValueChange={([v]) => setFps(v)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gif-loops">Loops (0 = ∞)</Label>
                  <Input
                    id="gif-loops"
                    type="number"
                    min={0}
                    max={100}
                    value={loopCount}
                    onChange={(e) => setLoopCount(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="max-h-[260px] space-y-2 overflow-y-auto">
                {frames.map((frame, idx) => (
                  <div
                    key={frame.id}
                    className="border-border bg-secondary/20 flex items-center justify-between rounded-md border p-2"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={frame.dataUrl}
                        alt={frame.name}
                        className="h-10 w-12 rounded border object-cover"
                      />
                      <span className="truncate text-xs font-medium">
                        {idx + 1}. {frame.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Move up"
                        onClick={() => moveFrame(idx, -1)}
                        disabled={idx === 0}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Move down"
                        onClick={() => moveFrame(idx, 1)}
                        disabled={idx === frames.length - 1}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Remove frame"
                        onClick={() => removeFrame(frame.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              {status && (
                <p className="text-muted-foreground text-xs">{status}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Animated GIF Preview</CardTitle>
            </CardHeader>
            <CardContent className="flex min-h-[280px] items-center justify-center">
              {gifUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={gifUrl}
                  alt="Generated animated GIF"
                  className="max-h-[260px] max-w-full rounded-md border"
                />
              ) : (
                <p className="text-muted-foreground text-sm">
                  Click &ldquo;Generate GIF&rdquo; to encode and preview the
                  animation.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
