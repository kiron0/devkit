"use client"

import { useState } from "react"
import { colorUtils } from "@/utils/colors"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parseHexFlexible } from "@/lib/tools/color-lab"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { AlertCircle } from "@/components/icons"

export function HexToRgbConverter() {
  const [hex, setHex] = useState("#2563eb")

  const parsed = parseHexFlexible(hex)
  const hsl = parsed ? colorUtils.rgbToHsl(parsed.r, parsed.g, parsed.b) : null
  const rgbString = parsed ? `rgb(${parsed.r}, ${parsed.g}, ${parsed.b})` : ""
  const rgbaString = parsed
    ? `rgba(${parsed.r}, ${parsed.g}, ${parsed.b}, ${parsed.a})`
    : ""

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="HEX to RGB Converter"
      description="Convert 3-, 4-, 6-, or 8-digit HEX color strings to numeric RGB(A) channels and CSS strings"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">HEX Color Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="hex-input">
                  HEX Code (#RGB, #RRGGBB, #RRGGBBAA)
                </Label>
                <Input
                  id="hex-input"
                  value={hex}
                  onChange={(e) => setHex(e.target.value)}
                  placeholder="#2563eb or #0f8"
                  className="font-mono"
                />
              </div>

              {!parsed && hex.trim() && (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    Enter a valid 3, 4, 6, or 8-digit hexadecimal color.
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">RGB Output</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {parsed ? (
                <>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="bg-secondary/30 rounded-md border p-2.5">
                      <div className="text-muted-foreground text-xs">R</div>
                      <div className="font-mono text-xl font-semibold">
                        {parsed.r}
                      </div>
                    </div>
                    <div className="bg-secondary/30 rounded-md border p-2.5">
                      <div className="text-muted-foreground text-xs">G</div>
                      <div className="font-mono text-xl font-semibold">
                        {parsed.g}
                      </div>
                    </div>
                    <div className="bg-secondary/30 rounded-md border p-2.5">
                      <div className="text-muted-foreground text-xs">B</div>
                      <div className="font-mono text-xl font-semibold">
                        {parsed.b}
                      </div>
                    </div>
                    <div className="bg-secondary/30 rounded-md border p-2.5">
                      <div className="text-muted-foreground text-xs">Alpha</div>
                      <div className="font-mono text-xl font-semibold">
                        {parsed.a}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between rounded-md border px-3 py-1.5">
                      <span className="font-mono">{rgbString}</span>
                      <CopyButton text={rgbString} size="sm" variant="ghost" />
                    </div>
                    <div className="flex items-center justify-between rounded-md border px-3 py-1.5">
                      <span className="font-mono">{rgbaString}</span>
                      <CopyButton text={rgbaString} size="sm" variant="ghost" />
                    </div>
                    {hsl && (
                      <div className="text-muted-foreground font-mono text-xs">
                        Normalized: {parsed.hex6} • hsl({hsl.h}, {hsl.s}%,{" "}
                        {hsl.l}%)
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Waiting for valid HEX code...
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
