"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatCssNum, simplifyAspectRatio } from "@/lib/tools/css-calculators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Lock } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const PRESETS = [
  { label: "16:9 (HD)", w: 1920, h: 1080 },
  { label: "4:3 (Classic)", w: 1600, h: 1200 },
  { label: "21:9 (Ultrawide)", w: 2560, h: 1080 },
  { label: "1:1 (Square)", w: 1080, h: 1080 },
  { label: "9:16 (Vertical)", w: 1080, h: 1920 },
]

export function AspectRatioCalculator() {
  const [width, setWidth] = useState(1920)
  const [height, setHeight] = useState(1080)
  const [lockRatio, setLockRatio] = useState(true)
  const [lockedDecimal, setLockedDecimal] = useState(1920 / 1080)

  const simplified = simplifyAspectRatio(width, height)

  const handleWidthChange = (nextW: number) => {
    const safeW = Number.isFinite(nextW) ? Math.max(1, nextW || 1) : 1
    setWidth(safeW)
    if (lockRatio) {
      setHeight(Math.max(1, Math.round(safeW / lockedDecimal)))
    } else if (height > 0) {
      setLockedDecimal(safeW / height)
    }
  }

  const handleHeightChange = (nextH: number) => {
    const safeH = Number.isFinite(nextH) ? Math.max(1, nextH || 1) : 1
    setHeight(safeH)
    if (lockRatio) {
      setWidth(Math.max(1, Math.round(safeH * lockedDecimal)))
    } else if (width > 0) {
      setLockedDecimal(width / safeH)
    }
  }

  const toggleLock = (next: boolean) => {
    setLockRatio(next)
    if (next && width > 0 && height > 0) {
      setLockedDecimal(width / height)
    }
  }

  const cssSnippet = `.container {\n  width: ${width}px;\n  height: ${height}px;\n  aspect-ratio: ${simplified.w} / ${simplified.h};\n}`

  const previewScale = Math.min(
    180 / Math.max(width, 1),
    130 / Math.max(height, 1)
  )
  const previewW = Math.max(24, Math.round(width * previewScale))
  const previewH = Math.max(24, Math.round(height * previewScale))

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Aspect Ratio Calculator"
      description="Calculate simplified aspect ratios, lock proportions while resizing dimensions, and generate CSS aspect-ratio rules"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setWidth(preset.w)
                setHeight(preset.h)
                setLockedDecimal(preset.w / preset.h)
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
                <CardTitle className="text-lg">Dimensions</CardTitle>
                <div className="flex items-center gap-2">
                  <Lock className="text-muted-foreground h-4 w-4" />
                  <Label htmlFor="lock-ratio" className="text-sm">
                    Lock Ratio
                  </Label>
                  <Switch
                    id="lock-ratio"
                    checked={lockRatio}
                    onCheckedChange={toggleLock}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ar-width">Width (px)</Label>
                  <Input
                    id="ar-width"
                    type="number"
                    min={1}
                    value={width}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ar-height">Height (px)</Label>
                  <Input
                    id="ar-height"
                    type="number"
                    min={1}
                    value={height}
                    onChange={(e) => handleHeightChange(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-secondary/30 rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">
                    Simplified Ratio
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold">
                    {simplified.w}:{simplified.h}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">
                    Decimal Ratio
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold">
                    {formatCssNum(simplified.decimal, 3)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Proportion Preview</CardTitle>
                <Badge variant="outline" className="font-mono text-xs">
                  {width} × {height}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex min-h-[180px] items-center justify-center">
              <div
                style={{ width: `${previewW}px`, height: `${previewH}px` }}
                className="border-primary/60 bg-primary/10 text-foreground flex items-center justify-center rounded-md border-2 font-mono text-xs font-medium"
              >
                {simplified.w}:{simplified.h}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">CSS Snippet</CardTitle>
              <CopyButton text={cssSnippet} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <CodeHighlighter language="css">{cssSnippet}</CodeHighlighter>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
