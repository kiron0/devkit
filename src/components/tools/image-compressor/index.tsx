"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  computeScaledDimensions,
  formatByteDelta,
  formatBytes,
  reencodeImageDataUrl,
} from "@/lib/tools/image-tools"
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
import { Download, ImageIcon, RotateCcw, Upload } from "@/components/icons"

const SAMPLE_SVG_DATA =
  "data:image/svg+xml;base64," +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" rx="24" fill="#18181b"/><circle cx="320" cy="200" r="110" fill="#2563eb"/></svg>'
  )

export function ImageCompressor() {
  const [sourceUrl, setSourceUrl] = useState(SAMPLE_SVG_DATA)
  const [sourceBytes, setSourceBytes] = useState(214)
  const [origWidth, setOrigWidth] = useState(640)
  const [origHeight, setOrigHeight] = useState(400)

  const [format, setFormat] = useState<
    "image/webp" | "image/jpeg" | "image/png"
  >("image/webp")
  const [quality, setQuality] = useState(80)
  const [maxWidth, setMaxWidth] = useState(640)
  const [maxHeight, setMaxHeight] = useState(400)
  const [compressedUrl, setCompressedUrl] = useState("")
  const [compressedBytes, setCompressedBytes] = useState<number | null>(null)
  const [status, setStatus] = useState("")

  const clampedMaxWidth = Math.min(4096, Math.max(16, maxWidth))
  const clampedMaxHeight = Math.min(4096, Math.max(16, maxHeight))

  const projected = computeScaledDimensions(
    origWidth,
    origHeight,
    clampedMaxWidth,
    clampedMaxHeight
  )

  const handleFileChange = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const url = typeof reader.result === "string" ? reader.result : ""
      if (!url) return
      setSourceUrl(url)
      setSourceBytes(file.size)
      setCompressedUrl("")
      setCompressedBytes(null)
      setStatus("")
    }
    reader.onerror = () => {
      setStatus("Failed to read selected file")
    }
    reader.readAsDataURL(file)
  }

  const handleCompress = async () => {
    setStatus("Compressing...")
    try {
      const res = await reencodeImageDataUrl(sourceUrl, {
        format,
        quality: Math.min(100, Math.max(10, quality)) / 100,
        maxWidth: clampedMaxWidth,
        maxHeight: clampedMaxHeight,
      })
      setCompressedUrl(res.dataUrl)
      setCompressedBytes(res.bytes)
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Compression failed")
    }
  }

  const delta =
    compressedBytes !== null
      ? formatByteDelta(sourceBytes, compressedBytes)
      : null

  const features = getCommonFeatures(["PRIVACY", "REAL_TIME"])

  return (
    <ToolLayout
      title="Image Compressor"
      description="Resize and re-encode PNG, JPEG, or WebP images locally in your browser with configurable quality and target max dimensions"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="ic-format" className="text-sm whitespace-nowrap">
              Format
            </Label>
            <Select
              value={format}
              onValueChange={(v) =>
                setFormat(v as "image/webp" | "image/jpeg" | "image/png")
              }
            >
              <SelectTrigger id="ic-format" className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="image/webp">WebP</SelectItem>
                <SelectItem value="image/jpeg">JPEG</SelectItem>
                <SelectItem value="image/png">PNG</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3">
            <Label htmlFor="ic-quality" className="text-sm whitespace-nowrap">
              Quality ({quality}%)
            </Label>
            <Slider
              id="ic-quality"
              aria-label={`Quality (${quality}%)`}
              min={10}
              max={100}
              step={1}
              value={[quality]}
              onValueChange={([v]) => setQuality(v)}
              className="w-[120px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="ic-maxw" className="text-sm whitespace-nowrap">
              Max W × H
            </Label>
            <Input
              id="ic-maxw"
              aria-label="Max Width"
              type="number"
              min={16}
              max={4096}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value) || 640)}
              className="w-[82px]"
            />
            <Input
              aria-label="Max Height"
              type="number"
              min={16}
              max={4096}
              value={maxHeight}
              onChange={(e) => setMaxHeight(Number(e.target.value) || 400)}
              className="w-[82px]"
            />
          </div>

          <Button onClick={handleCompress}>Compress Now</Button>
          <Button
            variant="outline"
            onClick={() => {
              setSourceUrl(SAMPLE_SVG_DATA)
              setSourceBytes(214)
              setOrigWidth(640)
              setOrigHeight(400)
              setCompressedUrl("")
              setCompressedBytes(null)
              setStatus("")
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ImageIcon className="h-5 w-5" />
                  Source Image
                </CardTitle>
                <Badge variant="outline">{formatBytes(sourceBytes)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <label className="text-muted-foreground hover:bg-muted/40 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-sm">
                <Upload className="h-4 w-4" />
                <span>Upload PNG / JPG / WebP / SVG</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />
              </label>

              {sourceUrl && (
                <div className="bg-muted/20 flex items-center justify-center rounded-lg border p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sourceUrl}
                    alt="Source preview"
                    className="max-h-[220px] rounded object-contain"
                    onLoad={(e) => {
                      const img = e.currentTarget
                      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                        setOrigWidth(img.naturalWidth)
                        setOrigHeight(img.naturalHeight)
                      }
                    }}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Compressed Output</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    Target {projected.width}×{projected.height}px
                  </Badge>
                  {delta && (
                    <Badge variant="secondary">
                      {formatBytes(delta.after)} ({delta.savedPercent}% saved)
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              {status && (
                <div className="text-muted-foreground text-sm">{status}</div>
              )}
              {compressedUrl ? (
                <>
                  <div className="bg-muted/20 flex items-center justify-center rounded-lg border p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={compressedUrl}
                      alt="Compressed preview"
                      className="max-h-[220px] rounded object-contain"
                    />
                  </div>
                  <a
                    href={compressedUrl}
                    download={`compressed.${format.replace("image/", "")}`}
                    className="inline-flex"
                  >
                    <Button variant="outline">
                      <Download className="h-4 w-4" />
                      Download Image
                    </Button>
                  </a>
                </>
              ) : (
                <div className="text-muted-foreground flex min-h-[220px] items-center justify-center rounded-lg border border-dashed text-sm">
                  Click &quot;Compress Now&quot; to encode at {quality}%
                  quality.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
