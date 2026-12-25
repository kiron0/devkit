"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertCssUnit, formatCssNum } from "@/lib/tools/css-calculators"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { ArrowLeftRight } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SCALE_PX = [4, 8, 12, 14, 16, 18, 20, 24, 32, 48, 64]

export function PixelToRemCalculator() {
  const [rootPx, setRootPx] = useState(16)
  const [pxValue, setPxValue] = useState("16")
  const [remValue, setRemValue] = useState("1")

  const safeRoot = Math.max(1, rootPx || 16)

  const handlePxChange = (val: string) => {
    setPxValue(val)
    const num = Number(val)
    if (val.trim() !== "" && Number.isFinite(num)) {
      const rem = convertCssUnit(num, "px", "rem", {
        rootPx: safeRoot,
        parentPx: safeRoot,
        viewportW: 1440,
        viewportH: 900,
      })
      setRemValue(formatCssNum(rem))
    } else {
      setRemValue("0")
    }
  }

  const handleRemChange = (val: string) => {
    setRemValue(val)
    const num = Number(val)
    if (val.trim() !== "" && Number.isFinite(num)) {
      const px = convertCssUnit(num, "rem", "px", {
        rootPx: safeRoot,
        parentPx: safeRoot,
        viewportW: 1440,
        viewportH: 900,
      })
      setPxValue(formatCssNum(px))
    } else {
      setPxValue("0")
    }
  }

  const handleRootChange = (nextRoot: number) => {
    const validRoot = Math.max(1, nextRoot || 16)
    setRootPx(validRoot)
    const numPx = Number(pxValue)
    if (Number.isFinite(numPx)) {
      setRemValue(formatCssNum(numPx / validRoot))
    }
  }

  const cssOutput = `html {\n  font-size: ${safeRoot}px;\n}\n.element {\n  font-size: ${remValue}rem; /* ${pxValue || 0}px */\n}`
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Pixel to REM Calculator"
      description="Convert CSS pixels (px) to root ems (rem) bidirectionally with custom base font size and scale table"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <CardTitle className="text-lg">Converter</CardTitle>
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="root-font-px"
                  className="text-sm whitespace-nowrap"
                >
                  Root font-size (px)
                </Label>
                <Input
                  id="root-font-px"
                  type="number"
                  min={1}
                  max={64}
                  value={rootPx}
                  onChange={(e) => handleRootChange(Number(e.target.value))}
                  className="w-24 font-mono"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
              <div className="space-y-2">
                <Label htmlFor="px-input">Pixels (px)</Label>
                <div className="flex gap-2">
                  <Input
                    id="px-input"
                    type="number"
                    step="any"
                    value={pxValue}
                    onChange={(e) => handlePxChange(e.target.value)}
                    className="font-mono"
                  />
                  <CopyButton text={`${pxValue}px`} />
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                aria-label="Swap px and rem"
                onClick={() => handlePxChange(remValue)}
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>

              <div className="space-y-2">
                <Label htmlFor="rem-input">Root EM (rem)</Label>
                <div className="flex gap-2">
                  <Input
                    id="rem-input"
                    type="number"
                    step="any"
                    value={remValue}
                    onChange={(e) => handleRemChange(e.target.value)}
                    className="font-mono"
                  />
                  <CopyButton text={`${remValue}rem`} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Quick Reference Scale</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SCALE_PX.map((px) => {
                  const rem = formatCssNum(px / safeRoot)
                  return (
                    <Button
                      variant="bare"
                      size="bare"
                      key={px}
                      type="button"
                      onClick={() => handlePxChange(String(px))}
                      className="border-border hover:bg-accent flex items-center justify-between rounded-md border px-2.5 py-2 text-left text-xs transition-colors"
                    >
                      <span className="font-mono font-medium">{px}px</span>
                      <span className="text-muted-foreground font-mono">
                        {rem}rem
                      </span>
                    </Button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">CSS Output</CardTitle>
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
