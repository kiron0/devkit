"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { calculateGridColumnWidths } from "@/lib/tools/css-calculators"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function GridColumnWidthCalculator() {
  const [containerWidth, setContainerWidth] = useState(1200)
  const [columns, setColumns] = useState(12)
  const [gutter, setGutter] = useState(24)
  const [marginX, setMarginX] = useState(24)

  const grid = useMemo(
    () => calculateGridColumnWidths(containerWidth, columns, gutter, marginX),
    [containerWidth, columns, gutter, marginX]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Grid Column Width Calculator"
      description="Compute exact single-column widths, multi-column span widths, gutters, and responsive CSS Grid boilerplate"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Grid Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="grid-container">Container Width (px)</Label>
                <Input
                  id="grid-container"
                  type="number"
                  min={100}
                  value={containerWidth}
                  onChange={(e) => setContainerWidth(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="grid-cols">Columns</Label>
                <Input
                  id="grid-cols"
                  type="number"
                  min={1}
                  max={24}
                  value={columns}
                  onChange={(e) => setColumns(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="grid-gutter">Gutter / Gap (px)</Label>
                <Input
                  id="grid-gutter"
                  type="number"
                  min={0}
                  value={gutter}
                  onChange={(e) => setGutter(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="grid-margin">Side Margin (px)</Label>
                <Input
                  id="grid-margin"
                  type="number"
                  min={0}
                  value={marginX}
                  onChange={(e) => setMarginX(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  1 Column Width
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold">
                  {grid.columnWidth}px
                </div>
              </div>
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  Usable Inner Width
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold">
                  {grid.usableWidth}px
                </div>
              </div>
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  Total Gutter Width
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold">
                  {grid.totalGutterWidth}px
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Column Span Widths</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {grid.spans.map((s) => (
                <div
                  key={s.span}
                  className="border-border bg-secondary/20 flex items-center justify-between rounded-md border px-3 py-2 text-xs"
                >
                  <span className="text-muted-foreground">
                    {s.span} col{s.span > 1 ? "s" : ""}
                  </span>
                  <span className="font-mono font-semibold">{s.width}px</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">CSS Grid Code</CardTitle>
                <CopyButton text={grid.cssSnippet} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="css">
                {grid.cssSnippet}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
