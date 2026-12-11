"use client"

import { useEffect, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  rasterizeImagePixels,
  readImageFilePayload,
} from "@/lib/tools/canvas-helpers"
import {
  analyzeImageSharpnessAndExposure,
  type SharpnessNoiseReport,
} from "@/lib/tools/media-analysis"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { AlertTriangle, CheckCircle, Eye, Upload } from "@/components/icons"

const SAMPLE_SHARPNESS_SVG =
  "data:image/svg+xml;base64," +
  btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="#1e293b"/><rect x="30" y="30" width="110" height="140" rx="8" fill="#f8fafc"/><rect x="175" y="35" width="110" height="130" rx="16" fill="#2563eb"/><line x1="45" y1="70" x2="125" y2="70" stroke="#0f172a" stroke-width="5"/><line x1="45" y1="100" x2="125" y2="100" stroke="#0f172a" stroke-width="5"/><line x1="45" y1="130" x2="105" y2="130" stroke="#0f172a" stroke-width="5"/></svg>'
  )

const INITIAL_REPORT: Omit<SharpnessNoiseReport, "edgeMapRgba"> = {
  laplacianVariance: 742.5,
  focusRating: "Crisp",
  noiseEstimate: 3.84,
  shadowClippingPercent: 0,
  highlightClippingPercent: 8.2,
  dynamicRangeContrast: 218,
}

export function ImageSharpnessNoiseAnalyzer() {
  const [imageUrl, setImageUrl] = useState(SAMPLE_SHARPNESS_SVG)
  const [fileName, setFileName] = useState("sample-focus-chart.svg")
  const [metrics, setMetrics] = useState(INITIAL_REPORT)
  const [edgeDims, setEdgeDims] = useState<{ w: number; h: number } | null>(
    null
  )
  const [edgeBuffer, setEdgeBuffer] = useState<Uint8ClampedArray | null>(null)
  const [status, setStatus] = useState("")
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    let cancelled = false
    rasterizeImagePixels(imageUrl, 320)
      .then(({ pixels, width, height }) => {
        if (cancelled) return
        const result = analyzeImageSharpnessAndExposure(pixels, width, height)
        setMetrics({
          laplacianVariance: result.laplacianVariance,
          focusRating: result.focusRating,
          noiseEstimate: result.noiseEstimate,
          shadowClippingPercent: result.shadowClippingPercent,
          highlightClippingPercent: result.highlightClippingPercent,
          dynamicRangeContrast: result.dynamicRangeContrast,
        })
        setEdgeDims({ w: width, h: height })
        setEdgeBuffer(result.edgeMapRgba)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [imageUrl])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !edgeDims || !edgeBuffer) return
    canvas.width = edgeDims.w
    canvas.height = edgeDims.h
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const imgData = new ImageData(
      new Uint8ClampedArray(edgeBuffer),
      edgeDims.w,
      edgeDims.h
    )
    ctx.putImageData(imgData, 0, 0)
  }, [edgeDims, edgeBuffer])

  const handleUpload = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus("Please choose a valid image file")
      return
    }
    try {
      setStatus("")
      const payload = await readImageFilePayload(file)
      setImageUrl(payload.dataUrl)
      setFileName(payload.name)
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to load image")
    }
  }

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Image Blur & Exposure Analyzer"
      description="Measure Laplacian focus sharpness variance, high-frequency noise floor, crushed shadows/blown highlights, and edge heatmaps"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Upload image for sharpness and noise analysis"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            <Button type="button" variant="outline" asChild>
              <span>
                <Upload className="h-4 w-4" />
                Upload Photo
              </span>
            </Button>
          </label>
          <Badge variant="outline">{fileName}</Badge>
          <Badge
            data-testid="focus-rating"
            variant={
              metrics.focusRating === "Soft / Blurry"
                ? "destructive"
                : "secondary"
            }
          >
            Focus: {metrics.focusRating}
          </Badge>
        </ToolControls>

        {status && <Badge variant="destructive">{status}</Badge>}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Laplacian Variance</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {metrics.laplacianVariance}
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Focus Rating</div>
            <div className="mt-1 flex items-center gap-1 font-mono text-sm font-semibold">
              {metrics.focusRating === "Crisp" ? (
                <CheckCircle className="h-4 w-4 text-emerald-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              )}
              {metrics.focusRating}
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Noise Residual</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {metrics.noiseEstimate}
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Crushed Shadows</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {metrics.shadowClippingPercent}%
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Blown Highlights</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {metrics.highlightClippingPercent}%
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Dynamic Span</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {metrics.dynamicRangeContrast}/255
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Original Image</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="bg-muted/30 flex min-h-[220px] items-center justify-center rounded-md border p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt={fileName}
                  className="max-h-[260px] rounded object-contain"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Eye className="h-4 w-4" />
                Laplacian Edge Focus Map
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="bg-muted/30 flex min-h-[220px] items-center justify-center rounded-md border p-3">
                {edgeBuffer ? (
                  <canvas
                    ref={canvasRef}
                    className="max-h-[260px] max-w-full rounded object-contain"
                    aria-label="Laplacian edge map canvas"
                  />
                ) : (
                  <p className="text-muted-foreground text-xs">
                    Upload an image to render the live pixel edge-intensity map.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
