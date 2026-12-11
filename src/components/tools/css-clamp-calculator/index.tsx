"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { calculateCssClamp, formatCssNum } from "@/lib/tools/css-calculators"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { AlertCircle } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function CssClampCalculator() {
  const [minSizePx, setMinSizePx] = useState(16)
  const [maxSizePx, setMaxSizePx] = useState(32)
  const [minWidthPx, setMinWidthPx] = useState(375)
  const [maxWidthPx, setMaxWidthPx] = useState(1280)
  const [rootPx, setRootPx] = useState(16)

  const result = useMemo(
    () =>
      calculateCssClamp({
        minSizePx,
        maxSizePx,
        minWidthPx,
        maxWidthPx,
        rootPx,
      }),
    [minSizePx, maxSizePx, minWidthPx, maxWidthPx, rootPx]
  )

  const cssSnippet = result.valid
    ? `.fluid-text {\n  font-size: ${result.clampCss};\n}`
    : "/* Adjust viewport bounds to generate clamp() */"

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="CSS Clamp Calculator"
      description="Generate fluid CSS clamp() typography and spacing formulas interpolated across your minimum and maximum viewport widths"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="clamp-min-size">Min Size (px)</Label>
                  <Input
                    id="clamp-min-size"
                    type="number"
                    step="any"
                    value={minSizePx}
                    onChange={(e) => setMinSizePx(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clamp-max-size">Max Size (px)</Label>
                  <Input
                    id="clamp-max-size"
                    type="number"
                    step="any"
                    value={maxSizePx}
                    onChange={(e) => setMaxSizePx(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clamp-min-vp">Min Viewport (px)</Label>
                  <Input
                    id="clamp-min-vp"
                    type="number"
                    min={1}
                    value={minWidthPx}
                    onChange={(e) => setMinWidthPx(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clamp-max-vp">Max Viewport (px)</Label>
                  <Input
                    id="clamp-max-vp"
                    type="number"
                    min={1}
                    value={maxWidthPx}
                    onChange={(e) => setMaxWidthPx(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="clamp-root">Root Font Size (px)</Label>
                <Input
                  id="clamp-root"
                  type="number"
                  min={1}
                  value={rootPx}
                  onChange={(e) => setRootPx(Number(e.target.value) || 16)}
                  className="font-mono"
                />
              </div>

              {!result.valid && result.error && (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{result.error}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Generated Clamp</CardTitle>
                <CopyButton text={result.clampCss} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CodeHighlighter language="css">{cssSnippet}</CodeHighlighter>

              {result.valid && (
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="bg-secondary/30 rounded-md border p-3">
                    <div className="text-muted-foreground text-xs">
                      Min (rem)
                    </div>
                    <div className="mt-1 font-mono font-semibold">
                      {formatCssNum(result.minRem, 3)}rem
                    </div>
                  </div>
                  <div className="bg-secondary/30 rounded-md border p-3">
                    <div className="text-muted-foreground text-xs">
                      Slope (vw)
                    </div>
                    <div className="mt-1 font-mono font-semibold">
                      {formatCssNum(result.slopeVw, 3)}vw
                    </div>
                  </div>
                  <div className="bg-secondary/30 rounded-md border p-3">
                    <div className="text-muted-foreground text-xs">
                      Max (rem)
                    </div>
                    <div className="mt-1 font-mono font-semibold">
                      {formatCssNum(result.maxRem, 3)}rem
                    </div>
                  </div>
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
