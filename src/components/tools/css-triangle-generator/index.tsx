"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  generateCssTriangle,
  type TriangleDirection,
} from "@/lib/tools/design-tools"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const DIRECTIONS: Array<{ id: TriangleDirection; label: string }> = [
  { id: "top", label: "Top" },
  { id: "top-right", label: "Top Right" },
  { id: "right", label: "Right" },
  { id: "bottom-right", label: "Bottom Right" },
  { id: "bottom", label: "Bottom" },
  { id: "bottom-left", label: "Bottom Left" },
  { id: "left", label: "Left" },
  { id: "top-left", label: "Top Left" },
]

export function CssTriangleGenerator() {
  const [direction, setDirection] = useState<TriangleDirection>("top")
  const [width, setWidth] = useState(120)
  const [height, setHeight] = useState(100)
  const [color, setColor] = useState("#2563eb")
  const [mode, setMode] = useState<"border" | "clip-path">("border")

  const result = useMemo(
    () => generateCssTriangle({ direction, width, height, color }),
    [direction, width, height, color]
  )

  const activeCss = mode === "border" ? result.borderCss : result.clipPathCss
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="CSS Triangle Generator"
      description="Generate directional pure-CSS border triangles or modern clip-path polygons with customizable dimensions and color"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Triangle Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="tri-dir">Direction</Label>
                  <Select
                    value={direction}
                    onValueChange={(v) => setDirection(v as TriangleDirection)}
                  >
                    <SelectTrigger id="tri-dir">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DIRECTIONS.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tri-color">Color</Label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      aria-label="Triangle color picker"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="border-border h-9 w-11 cursor-pointer rounded border bg-transparent p-0.5"
                    />
                    <Input
                      id="tri-color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tri-width">Width (px)</Label>
                  <Input
                    id="tri-width"
                    type="number"
                    min={8}
                    max={400}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value) || 8)}
                    className="font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tri-height">Height (px)</Label>
                  <Input
                    id="tri-height"
                    type="number"
                    min={8}
                    max={400}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value) || 8)}
                    className="font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Preview</CardTitle>
            </CardHeader>
            <CardContent className="flex min-h-[200px] items-center justify-center">
              <div
                data-testid="triangle-preview"
                style={result.previewStyle}
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Tabs
                value={mode}
                onValueChange={(v) => setMode(v as "border" | "clip-path")}
              >
                <TabsList>
                  <TabsTrigger value="border">Border Method</TabsTrigger>
                  <TabsTrigger value="clip-path">Clip-Path Polygon</TabsTrigger>
                </TabsList>
              </Tabs>
              <CopyButton text={activeCss} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <CodeHighlighter language="css">{activeCss}</CodeHighlighter>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
