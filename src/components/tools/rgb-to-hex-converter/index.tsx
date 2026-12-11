"use client"

import { useState } from "react"
import { colorUtils } from "@/utils/colors"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { rgbaToHex } from "@/lib/tools/color-lab"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"

export function RgbToHexConverter() {
  const [r, setR] = useState(37)
  const [g, setG] = useState(99)
  const [b, setB] = useState(235)
  const [alpha, setAlpha] = useState(1)

  const clamp255 = (v: number) =>
    Math.max(0, Math.min(255, Math.round(Number.isFinite(v) ? v : 0)))
  const safeR = clamp255(r)
  const safeG = clamp255(g)
  const safeB = clamp255(b)
  const safeA = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1))

  const hex = rgbaToHex(safeR, safeG, safeB, safeA)
  const rgbCss =
    safeA < 1
      ? `rgba(${safeR}, ${safeG}, ${safeB}, ${Number(safeA.toFixed(2))})`
      : `rgb(${safeR}, ${safeG}, ${safeB})`
  const hsl = colorUtils.rgbToHsl(safeR, safeG, safeB)

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="RGB to HEX Converter"
      description="Convert Red, Green, Blue (0–255) and optional Alpha opacity into HEX and CSS color strings"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">RGB(A) Channels</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="rgb-r">Red (0–255)</Label>
                <Input
                  id="rgb-r"
                  type="number"
                  min={0}
                  max={255}
                  value={r}
                  onChange={(e) => setR(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rgb-g">Green (0–255)</Label>
                <Input
                  id="rgb-g"
                  type="number"
                  min={0}
                  max={255}
                  value={g}
                  onChange={(e) => setG(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rgb-b">Blue (0–255)</Label>
                <Input
                  id="rgb-b"
                  type="number"
                  min={0}
                  max={255}
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rgb-a">Alpha (0–1)</Label>
                <Input
                  id="rgb-a"
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={alpha}
                  onChange={(e) => setAlpha(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">HEX & Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div
                  aria-label="Color preview swatch"
                  className="border-border h-16 w-20 shrink-0 rounded-lg border"
                  style={{ backgroundColor: rgbCss }}
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center justify-between rounded-md border px-3 py-1.5">
                    <span
                      className="font-mono text-lg font-semibold"
                      data-testid="hex-result"
                    >
                      {hex}
                    </span>
                    <CopyButton text={hex} size="sm" variant="ghost" />
                  </div>
                  <div className="text-muted-foreground flex justify-between font-mono text-xs">
                    <span>{rgbCss}</span>
                    <span>
                      hsl({hsl.h}, {hsl.s}%, {hsl.l}%)
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
