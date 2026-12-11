"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { FONT_PRESETS } from "@/lib/tools/font-tools"
import { Badge } from "@/components/ui/badge"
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
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Type } from "@/components/icons"

const DEFAULT_TEXT =
  "AaBbCcGgRr 0123456789 -> != {}\nDesign systems scale with clear hierarchy."

export function FontComparisonTool() {
  const [fontA, setFontA] = useState("onest")
  const [fontB, setFontB] = useState("jetbrains")
  const [fontSize, setFontSize] = useState(22)
  const [fontWeight, setFontWeight] = useState(500)
  const [text, setText] = useState(DEFAULT_TEXT)

  const left = FONT_PRESETS.find((f) => f.id === fontA) ?? FONT_PRESETS[0]
  const right = FONT_PRESETS.find((f) => f.id === fontB) ?? FONT_PRESETS[1]
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Comparison Tool"
      description="Compare two typefaces side-by-side using synchronized font size, weight, and custom test specimens"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="fct-a" className="text-sm whitespace-nowrap">
              Left Font
            </Label>
            <Select value={fontA} onValueChange={setFontA}>
              <SelectTrigger id="fct-a" className="w-[165px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_PRESETS.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="fct-b" className="text-sm whitespace-nowrap">
              Right Font
            </Label>
            <Select value={fontB} onValueChange={setFontB}>
              <SelectTrigger id="fct-b" className="w-[165px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_PRESETS.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="fct-size" className="text-sm whitespace-nowrap">
              Size (px)
            </Label>
            <Input
              id="fct-size"
              type="number"
              min={12}
              max={64}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value) || 22)}
              className="w-[75px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="fct-weight" className="text-sm whitespace-nowrap">
              Weight
            </Label>
            <Select
              value={String(fontWeight)}
              onValueChange={(v) => setFontWeight(Number(v))}
            >
              <SelectTrigger id="fct-weight" className="w-[95px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[400, 500, 600, 700].map((w) => (
                  <SelectItem key={w} value={String(w)}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Type className="h-5 w-5" />
              Synchronized Text Input
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              aria-label="Comparison Sample Text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[76px] text-sm"
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[
            { preset: left, testId: "compare-left" },
            { preset: right, testId: "compare-right" },
          ].map(({ preset, testId }) => (
            <Card key={testId}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{preset.name}</CardTitle>
                  <Badge variant="outline">{preset.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div
                  data-testid={testId}
                  className="bg-muted/20 min-h-[160px] rounded-lg border p-5 whitespace-pre-wrap"
                  style={{
                    fontFamily: preset.family,
                    fontSize: `${fontSize}px`,
                    fontWeight,
                  }}
                >
                  {text}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
