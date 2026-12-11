"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatCssNum } from "@/lib/tools/css-calculators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const PHI = (1 + Math.sqrt(5)) / 2

export function GoldenRatioCalculator() {
  const [baseValue, setBaseValue] = useState(16)
  const [unit, setUnit] = useState<"px" | "rem" | "pt" | "%">("px")
  const [layoutWidth, setLayoutWidth] = useState(1200)

  const safeBase = Number.isFinite(baseValue) && baseValue > 0 ? baseValue : 16
  const safeLayout =
    Number.isFinite(layoutWidth) && layoutWidth > 0 ? layoutWidth : 1200

  const { majorSegment, minorSegment, scaleSteps, cssOutput } = useMemo(() => {
    const major = safeLayout / PHI
    const minor = safeLayout - major
    const steps = [-2, -1, 0, 1, 2, 3, 4].map((step) => {
      const val = safeBase * Math.pow(PHI, step)
      return {
        step,
        label:
          step === -2
            ? "xs"
            : step === -1
              ? "sm"
              : step === 0
                ? "base"
                : step === 1
                  ? "lg"
                  : step === 2
                    ? "xl"
                    : step === 3
                      ? "2xl"
                      : "3xl",
        value: Number(val.toFixed(2)),
      }
    })
    const css = `:root {\n${steps
      .map((s) => `  --phi-${s.label}: ${formatCssNum(s.value)}${unit};`)
      .join(
        "\n"
      )}\n  --layout-primary: ${formatCssNum(Number(major.toFixed(1)))}px;\n  --layout-sidebar: ${formatCssNum(Number(minor.toFixed(1)))}px;\n}`
    return {
      majorSegment: Number(major.toFixed(2)),
      minorSegment: Number(minor.toFixed(2)),
      scaleSteps: steps,
      cssOutput: css,
    }
  }, [safeBase, safeLayout, unit])

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Golden Ratio Calculator"
      description="Compute φ (1.618) proportions, responsive layout splits, and modular typography scales with CSS custom property export"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {([14, 16, 18, 24] as const).map((sz) => (
            <Button
              key={sz}
              type="button"
              size="sm"
              variant={safeBase === sz ? "default" : "outline"}
              onClick={() => setBaseValue(sz)}
            >
              Base {sz}
              {unit}
            </Button>
          ))}
          {(["px", "rem", "pt", "%"] as const).map((u) => (
            <Button
              key={u}
              type="button"
              size="sm"
              variant={unit === u ? "secondary" : "outline"}
              onClick={() => setUnit(u)}
            >
              {u}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Proportions & Scale</CardTitle>
                <Badge variant="outline" className="font-mono">
                  φ = {PHI.toFixed(5)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phi-base">Base Size ({unit})</Label>
                  <Input
                    id="phi-base"
                    type="number"
                    min={1}
                    step="0.5"
                    value={baseValue}
                    onChange={(e) => setBaseValue(Number(e.target.value) || 1)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phi-layout">Container Width (px)</Label>
                  <Input
                    id="phi-layout"
                    type="number"
                    min={100}
                    value={layoutWidth}
                    onChange={(e) =>
                      setLayoutWidth(Number(e.target.value) || 100)
                    }
                  />
                </div>
              </div>

              <div className="border-border overflow-hidden rounded-lg border">
                <div className="flex h-12 text-xs font-medium">
                  <div
                    className="bg-primary/20 text-foreground flex items-center justify-center border-r"
                    style={{ width: "61.803%" }}
                  >
                    Major (61.8% · {majorSegment}px)
                  </div>
                  <div
                    className="bg-secondary text-muted-foreground flex items-center justify-center"
                    style={{ width: "38.197%" }}
                  >
                    Minor (38.2% · {minorSegment}px)
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {scaleSteps.map((s) => (
                  <div
                    key={s.label}
                    className="bg-secondary/30 flex items-center justify-between rounded border px-3 py-1.5 text-sm"
                  >
                    <span className="font-mono text-xs">--phi-{s.label}</span>
                    <span className="font-mono font-semibold">
                      {s.value}
                      {unit}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Generated CSS Tokens</CardTitle>
                <CopyButton text={cssOutput} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="css">{cssOutput}</CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
