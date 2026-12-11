"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { calculateOptimalLineHeight } from "@/lib/tools/css-calculators"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function LineHeightCalculator() {
  const [fontSizePx, setFontSizePx] = useState(16)
  const [measureChars, setMeasureChars] = useState(65)
  const [rootPx, setRootPx] = useState(16)

  const result = useMemo(
    () => calculateOptimalLineHeight(fontSizePx, measureChars, rootPx),
    [fontSizePx, measureChars, rootPx]
  )

  const cssSnippet = `.prose-copy {\n  font-size: ${fontSizePx}px;\n  line-height: ${result.ratio}; /* ${result.lineHeightPx}px / ${result.lineHeightRem}rem */\n  max-width: ${measureChars}ch;\n}`

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Line Height Calculator"
      description="Calculate accessible typographic line height from font size and measure (characters per line) with WCAG readability guidance"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Typography Metrics</CardTitle>
                <Badge variant={result.meetsWcagBody ? "default" : "secondary"}>
                  {result.meetsWcagBody
                    ? "WCAG Body Pass (>= 1.5)"
                    : "Heading / Tighten"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lh-font-size">Font Size (px)</Label>
                  <Input
                    id="lh-font-size"
                    type="number"
                    min={8}
                    max={144}
                    value={fontSizePx}
                    onChange={(e) => setFontSizePx(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lh-measure">Line Width (ch)</Label>
                  <Input
                    id="lh-measure"
                    type="number"
                    min={20}
                    max={140}
                    value={measureChars}
                    onChange={(e) => setMeasureChars(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lh-root">Root Size (px)</Label>
                  <Input
                    id="lh-root"
                    type="number"
                    min={1}
                    max={64}
                    value={rootPx}
                    onChange={(e) => setRootPx(Number(e.target.value) || 16)}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground text-xs">
                    Unitless Ratio
                  </div>
                  <div className="mt-1 font-mono text-2xl font-semibold">
                    {result.ratio}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground text-xs">
                    Computed (px)
                  </div>
                  <div className="mt-1 font-mono text-2xl font-semibold">
                    {result.lineHeightPx}px
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-md border p-3">
                  <div className="text-muted-foreground text-xs">
                    Computed (rem)
                  </div>
                  <div className="mt-1 font-mono text-2xl font-semibold">
                    {result.lineHeightRem}rem
                  </div>
                </div>
              </div>

              <p className="text-muted-foreground text-sm">
                {result.recommendation}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  CSS Output & Live Sample
                </CardTitle>
                <CopyButton text={cssSnippet} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CodeHighlighter language="css">{cssSnippet}</CodeHighlighter>
              <div
                style={{
                  fontSize: `${Math.min(fontSizePx, 28)}px`,
                  lineHeight: result.ratio,
                }}
                className="bg-secondary/20 rounded-md border p-4 text-sm"
              >
                Readable line height gives the eye a clear track from the end of
                one line back to the start of the next, reducing visual fatigue
                during long reading sessions.
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
