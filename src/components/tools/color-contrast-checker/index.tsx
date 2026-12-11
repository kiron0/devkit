"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { calculateWcagContrast, parseHexFlexible } from "@/lib/tools/color-lab"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { ArrowLeftRight } from "@/components/icons"

export function ColorContrastChecker() {
  const [foreground, setForeground] = useState("#0f172a")
  const [background, setBackground] = useState("#ffffff")

  const report = calculateWcagContrast(foreground, background)
  const fgSafe = parseHexFlexible(foreground)?.hex6 ?? "#0f172a"
  const bgSafe = parseHexFlexible(background)?.hex6 ?? "#ffffff"

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Color Contrast Checker"
      description="Check foreground and background color combinations against WCAG 2.1 AA and AAA accessibility contrast thresholds"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Colors</CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setForeground(background)
                    setBackground(foreground)
                  }}
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  Swap
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="wcag-fg">Foreground Text</Label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      aria-label="Foreground color picker"
                      value={fgSafe}
                      onChange={(e) => setForeground(e.target.value)}
                      className="border-border h-9 w-11 cursor-pointer rounded border bg-transparent p-0.5"
                    />
                    <Input
                      id="wcag-fg"
                      value={foreground}
                      onChange={(e) => setForeground(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="wcag-bg">Background Surface</Label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      aria-label="Background color picker"
                      value={bgSafe}
                      onChange={(e) => setBackground(e.target.value)}
                      className="border-border h-9 w-11 cursor-pointer rounded border bg-transparent p-0.5"
                    />
                    <Input
                      id="wcag-bg"
                      value={background}
                      onChange={(e) => setBackground(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-secondary/30 flex items-center justify-between rounded-lg border p-4">
                <span className="text-muted-foreground text-sm">
                  Contrast Ratio
                </span>
                <span
                  data-testid="wcag-ratio"
                  className="font-mono text-3xl font-bold"
                >
                  {report.ratioFormatted}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "AA Normal Text (>= 4.5:1)", pass: report.aaNormal },
                  { label: "AA Large Text (>= 3.0:1)", pass: report.aaLarge },
                  {
                    label: "AAA Normal Text (>= 7.0:1)",
                    pass: report.aaaNormal,
                  },
                  { label: "AAA Large Text (>= 4.5:1)", pass: report.aaaLarge },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="border-border flex items-center justify-between rounded-md border px-3 py-2"
                  >
                    <span className="text-xs">{row.label}</span>
                    <Badge variant={row.pass ? "default" : "destructive"}>
                      {row.pass ? "Pass" : "Fail"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Readability Preview</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div
                style={{ backgroundColor: bgSafe, color: fgSafe }}
                className="border-border space-y-3 rounded-lg border p-6"
              >
                <div className="text-xl font-bold">
                  Large Heading Sample (20px Bold)
                </div>
                <p className="text-sm leading-relaxed">
                  Body copy sample at 14px regular weight. Accessible contrast
                  ensures UI labels, documentation, and error feedback stay
                  legible across lighting conditions.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
