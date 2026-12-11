"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { evaluateTypographyLineHeight } from "@/lib/tools/font-tools"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { AlignLeft } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function FontLineHeightTester() {
  const [fontSize, setFontSize] = useState(16)
  const [lineHeight, setLineHeight] = useState(1.6)
  const [measureCh, setMeasureCh] = useState(65)
  const [paragraph, setParagraph] = useState(
    "Readable body typography balances generous vertical rhythm with comfortable line length. Aim for 1.5x line-height or above for long-form paragraphs so eyes track effortlessly from line end back to the next left margin."
  )

  const analysis = useMemo(
    () => evaluateTypographyLineHeight(fontSize, lineHeight, measureCh),
    [fontSize, lineHeight, measureCh]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Line Height Tester"
      description="Visualize paragraph readability across line-height ratios and column measures with WCAG 1.4.12 guidance"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="flht-size" className="text-sm whitespace-nowrap">
              Font Size (px)
            </Label>
            <Input
              id="flht-size"
              type="number"
              min={10}
              max={48}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value) || 16)}
              className="w-[75px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="flht-lh" className="text-sm whitespace-nowrap">
              Line Height
            </Label>
            <Input
              id="flht-lh"
              type="number"
              step={0.05}
              min={0.9}
              max={2.6}
              value={lineHeight}
              onChange={(e) => setLineHeight(Number(e.target.value) || 1.5)}
              className="w-[80px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="flht-ch" className="text-sm whitespace-nowrap">
              Measure (ch)
            </Label>
            <Input
              id="flht-ch"
              type="number"
              min={25}
              max={110}
              value={measureCh}
              onChange={(e) => setMeasureCh(Number(e.target.value) || 65)}
              className="w-[80px]"
            />
          </div>

          <CopyButton text={analysis.cssSnippet} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlignLeft className="h-5 w-5" />
                  Paragraph Rhythm
                </CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline">
                    {analysis.computedPx}px leading
                  </Badge>
                  <Badge
                    variant={
                      analysis.wcagCompliant ? "secondary" : "destructive"
                    }
                  >
                    {analysis.wcagCompliant
                      ? "WCAG 1.4.12 Pass"
                      : "Too Tight (< 1.5)"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-1.5">
                <Label htmlFor="flht-text">Sample Paragraph</Label>
                <Input
                  id="flht-text"
                  value={paragraph}
                  onChange={(e) => setParagraph(e.target.value)}
                />
              </div>

              <div
                data-testid="lh-preview-box"
                className="bg-muted/20 rounded-lg border p-5"
              >
                <p
                  style={{
                    fontSize: `${fontSize}px`,
                    lineHeight: String(lineHeight),
                    maxWidth: `${measureCh}ch`,
                  }}
                >
                  {paragraph}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  CSS &amp; Measure Guide
                </CardTitle>
                <Badge variant="outline">
                  Measure: {analysis.measureStatus}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="css">
                {analysis.cssSnippet}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
