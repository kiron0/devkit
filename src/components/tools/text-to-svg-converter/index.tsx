"use client"

import { useMemo, useState } from "react"
import { Download, Type } from "@/components/icons"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { generateTextSvg } from "@/lib/tools/image-tools"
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
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function TextToSvgConverter() {
  const [text, setText] = useState("DevKit Vector")
  const [fontFamily, setFontFamily] = useState("Inter, system-ui, sans-serif")
  const [fontSize, setFontSize] = useState(48)
  const [fontWeight, setFontWeight] = useState<"400" | "500" | "600" | "700" | "800">(
    "700"
  )
  const [color, setColor] = useState("#ffffff")
  const [background, setBackground] = useState("#18181b")

  const result = useMemo(
    () =>
      generateTextSvg({
        text,
        fontFamily,
        fontSize,
        fontWeight,
        color,
        background,
      }),
    [text, fontFamily, fontSize, fontWeight, color, background]
  )

  const previewUrl = useMemo(
    () => `data:image/svg+xml;utf8,${encodeURIComponent(result.svg)}`,
    [result.svg]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Text to SVG Converter"
      description="Render multi-line headings and badges into crisp standalone XML-safe SVG assets with configurable typography and colors"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="ttsvg-font" className="text-sm whitespace-nowrap">
              Font
            </Label>
            <Select value={fontFamily} onValueChange={setFontFamily}>
              <SelectTrigger id="ttsvg-font" className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Inter, system-ui, sans-serif">
                  System Sans
                </SelectItem>
                <SelectItem value="Georgia, serif">Classic Serif</SelectItem>
                <SelectItem value="'JetBrains Mono', monospace">
                  Monospace
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="ttsvg-size" className="text-sm whitespace-nowrap">
              Size (px)
            </Label>
            <Input
              id="ttsvg-size"
              type="number"
              min={12}
              max={180}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value) || 48)}
              className="w-[75px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="ttsvg-weight" className="text-sm whitespace-nowrap">
              Weight
            </Label>
            <Select
              value={fontWeight}
              onValueChange={(v) =>
                setFontWeight(v as "400" | "500" | "600" | "700" | "800")
              }
            >
              <SelectTrigger id="ttsvg-weight" className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["400", "500", "600", "700", "800"].map((w) => (
                  <SelectItem key={w} value={w}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <a href={previewUrl} download="text-banner.svg">
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Download .svg
            </Button>
          </a>
          <CopyButton text={result.svg} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Type className="h-5 w-5" />
                Text &amp; Style
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="SVG Text Input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text lines..."
                className="min-h-[120px] font-mono text-sm"
              />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="ttsvg-color">Text Color</Label>
                  <Input
                    id="ttsvg-color"
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-9 p-1"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="ttsvg-bg">Background Color</Label>
                  <Input
                    id="ttsvg-bg"
                    type="color"
                    value={background}
                    onChange={(e) => setBackground(e.target.value)}
                    className="h-9 p-1"
                  />
                </div>
              </div>
              <div className="flex items-center justify-center rounded-lg border bg-muted/30 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Generated SVG text preview"
                  className="max-h-[160px] object-contain"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Generated SVG Code</CardTitle>
                <Badge variant="outline">
                  {result.width} × {result.height}px
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="xml" className="max-h-[340px]">
                {result.svg}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
