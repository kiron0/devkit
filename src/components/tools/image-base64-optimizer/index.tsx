"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  detectImageMimeFromBase64,
  formatByteDelta,
  formatBytes,
  optimizeBase64SvgDataUrl,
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
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { RotateCcw } from "@/components/icons"

const SAMPLE_SVG_B64 =
  "data:image/svg+xml;base64," +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 64 64"><!-- demo --><circle cx="32.0000" cy="32.0000" r="24.0000" fill="#10b981"/></svg>'
  )

export function ImageBase64Optimizer() {
  const [input, setInput] = useState(SAMPLE_SVG_B64)
  const [targetFormat, setTargetFormat] = useState<
    "image/webp" | "image/jpeg" | "image/png"
  >("image/webp")
  const [quality, setQuality] = useState(75)
  const [maxWidth, setMaxWidth] = useState(512)
  const [rasterOut, setRasterOut] = useState<string>("")
  const [optimizeError, setOptimizeError] = useState<string>("")

  const detected = useMemo(() => detectImageMimeFromBase64(input), [input])
  const svgOpt = useMemo(
    () =>
      detected.valid && detected.mime === "image/svg+xml"
        ? optimizeBase64SvgDataUrl(input)
        : null,
    [detected, input]
  )

  const effectiveOut =
    rasterOut || svgOpt?.optimizedBase64Url || detected.dataUrl
  const delta = detected.valid
    ? formatByteDelta(input.trim().length, effectiveOut.length)
    : null

  const handleOptimize = async () => {
    if (!detected.valid) return
    setOptimizeError("")
    if (detected.mime === "image/svg+xml") {
      setRasterOut("")
      return
    }
    const clampedQuality = Math.min(100, Math.max(10, quality))
    const clampedMaxWidth = Math.min(4096, Math.max(16, maxWidth))
    try {
      const res = await reencodeImageDataUrl(detected.dataUrl, {
        format: targetFormat,
        quality: clampedQuality / 100,
        maxWidth: clampedMaxWidth,
        maxHeight: clampedMaxWidth,
      })
      setRasterOut(res.dataUrl)
    } catch (err) {
      setOptimizeError(
        err instanceof Error ? err.message : "Failed to optimize image"
      )
    }
  }

  const features = getCommonFeatures(["PRIVACY", "COPY_READY", "REAL_TIME"])

  return (
    <ToolLayout
      title="Image Base64 Optimizer"
      description="Compress, resize, and convert Base64 image data URLs locally with instant MIME inspection and byte-savings metrics"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="ib64-fmt" className="text-sm whitespace-nowrap">
              Raster Target
            </Label>
            <Select
              value={targetFormat}
              onValueChange={(v) =>
                setTargetFormat(v as "image/webp" | "image/jpeg" | "image/png")
              }
            >
              <SelectTrigger id="ib64-fmt" className="w-[125px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="image/webp">WebP</SelectItem>
                <SelectItem value="image/jpeg">JPEG</SelectItem>
                <SelectItem value="image/png">PNG</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="ib64-q" className="text-sm whitespace-nowrap">
              Quality
            </Label>
            <Input
              id="ib64-q"
              type="number"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value) || 75)}
              className="w-[70px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="ib64-w" className="text-sm whitespace-nowrap">
              Max Width
            </Label>
            <Input
              id="ib64-w"
              type="number"
              min={16}
              max={4096}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value) || 512)}
              className="w-[82px]"
            />
          </div>

          <Button onClick={handleOptimize} disabled={!detected.valid}>
            Optimize Base64
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setInput(SAMPLE_SVG_B64)
              setRasterOut("")
              setOptimizeError("")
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
                <CardTitle className="text-lg">
                  Source Base64 / Data URL
                </CardTitle>
                {detected.valid && (
                  <Badge variant="outline">
                    {detected.mime} · {formatBytes(detected.byteLength)}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Source Base64 Image"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  setRasterOut("")
                  setOptimizeError("")
                }}
                className="min-h-[240px] font-mono text-xs break-all"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">Optimized Base64</CardTitle>
                <div className="flex items-center gap-2">
                  {delta && (
                    <Badge variant="secondary">
                      {formatBytes(delta.after)} ({delta.savedPercent}% saved)
                    </Badge>
                  )}
                  <CopyButton text={effectiveOut} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {optimizeError && (
                <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                  {optimizeError}
                </div>
              )}
              {detected.valid ? (
                <Textarea
                  aria-label="Optimized Base64 Output"
                  readOnly
                  value={effectiveOut}
                  className="min-h-[240px] font-mono text-xs break-all"
                />
              ) : (
                <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                  {detected.error}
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
