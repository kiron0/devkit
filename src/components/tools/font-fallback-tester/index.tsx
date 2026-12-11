"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { buildFallbackCss } from "@/lib/tools/font-tools"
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
import { Switch } from "@/components/ui/switch"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SYSTEM_FALLBACKS = [
  "Arial",
  "Helvetica Neue",
  "system-ui",
  "Georgia",
  "Times New Roman",
  "Courier New",
]

export function FontFallbackTester() {
  const [primaryFamily, setPrimaryFamily] = useState("Inter")
  const [fallbackFamily, setFallbackFamily] = useState("Arial")
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [sizeAdjust, setSizeAdjust] = useState(107)
  const [ascentOverride, setAscentOverride] = useState(90)
  const [descentOverride, setDescentOverride] = useState(22)
  const [lineGapOverride, setLineGapOverride] = useState(0)
  const [sampleText, setSampleText] = useState(
    "Minimize Cumulative Layout Shift (CLS) when web fonts finish loading across slow mobile connections."
  )

  const css = useMemo(
    () =>
      buildFallbackCss({
        primaryFamily,
        fallbackFamily,
        sizeAdjust,
        ascentOverride,
        descentOverride,
        lineGapOverride,
      }),
    [
      primaryFamily,
      fallbackFamily,
      sizeAdjust,
      ascentOverride,
      descentOverride,
      lineGapOverride,
    ]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Fallback Tester"
      description="Simulate primary web-font load failures and tune size-adjust / ascent-override CSS descriptors to reduce layout shift (CLS)"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="fft-primary" className="text-sm whitespace-nowrap">
              Primary Font
            </Label>
            <Input
              id="fft-primary"
              value={primaryFamily}
              onChange={(e) => setPrimaryFamily(e.target.value)}
              className="w-[140px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="fft-fallback" className="text-sm whitespace-nowrap">
              System Fallback
            </Label>
            <Select value={fallbackFamily} onValueChange={setFallbackFamily}>
              <SelectTrigger id="fft-fallback" className="w-[165px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SYSTEM_FALLBACKS.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="fft-fail"
              checked={simulateFailure}
              onCheckedChange={setSimulateFailure}
            />
            <Label htmlFor="fft-fail" className="text-sm">
              Simulate Load Failure
            </Label>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setSizeAdjust(107)
              setAscentOverride(90)
              setDescentOverride(22)
              setLineGapOverride(0)
            }}
          >
            Reset Metrics
          </Button>
          <CopyButton text={css} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Metric Overrides &amp; Preview
                </CardTitle>
                <Badge variant={simulateFailure ? "destructive" : "secondary"}>
                  {simulateFailure
                    ? `Fallback Active: ${fallbackFamily}`
                    : `Primary Active: ${primaryFamily}`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="fft-sa">size-adjust (%)</Label>
                  <Input
                    id="fft-sa"
                    type="number"
                    min={70}
                    max={140}
                    value={sizeAdjust}
                    onChange={(e) =>
                      setSizeAdjust(Number(e.target.value) || 100)
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fft-asc">ascent-override (%)</Label>
                  <Input
                    id="fft-asc"
                    type="number"
                    min={60}
                    max={140}
                    value={ascentOverride}
                    onChange={(e) =>
                      setAscentOverride(Number(e.target.value) || 90)
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fft-desc">descent-override (%)</Label>
                  <Input
                    id="fft-desc"
                    type="number"
                    min={0}
                    max={60}
                    value={descentOverride}
                    onChange={(e) =>
                      setDescentOverride(Number(e.target.value) || 22)
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fft-gap">line-gap-override (%)</Label>
                  <Input
                    id="fft-gap"
                    type="number"
                    min={0}
                    max={50}
                    value={lineGapOverride}
                    onChange={(e) =>
                      setLineGapOverride(Number(e.target.value) || 0)
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fft-text">Preview Text</Label>
                <Input
                  id="fft-text"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                />
              </div>

              <div
                data-testid="fallback-stage"
                className="bg-muted/20 rounded-lg border p-4 text-lg"
                style={{
                  fontFamily: simulateFailure
                    ? `"${fallbackFamily}", sans-serif`
                    : `"${primaryFamily}", "${fallbackFamily}", sans-serif`,
                }}
              >
                {sampleText}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Generated @font-face Fallback CSS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="css">{css}</CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
