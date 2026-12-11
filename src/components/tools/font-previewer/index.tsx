"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { FONT_PRESETS } from "@/lib/tools/font-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { RotateCcw, Type, Upload } from "@/components/icons"

const DEFAULT_PANGRAM =
  "Sphinx of black quartz, judge my vow — 0123456789 !@#$%^&*()"

export function FontPreviewer() {
  const [selectedPreset, setSelectedPreset] = useState(FONT_PRESETS[0].id)
  const [customFontName, setCustomFontName] = useState("")
  const [fontSize, setFontSize] = useState(32)
  const [fontWeight, setFontWeight] = useState(600)
  const [lineHeight, setLineHeight] = useState(1.4)
  const [letterSpacing, setLetterSpacing] = useState(0)
  const [sampleText, setSampleText] = useState(DEFAULT_PANGRAM)

  const preset =
    FONT_PRESETS.find((f) => f.id === selectedPreset) ?? FONT_PRESETS[0]
  const activeFamily = customFontName
    ? `"${customFontName}", sans-serif`
    : preset.family

  const handleUploadFont = async (file?: File) => {
    if (!file) return
    const family = file.name.replace(/\.(ttf|otf|woff2?)$/i, "")
    if (
      typeof FontFace !== "undefined" &&
      typeof document.fonts !== "undefined"
    ) {
      try {
        const buffer = await file.arrayBuffer()
        const face = new FontFace(family, buffer)
        await face.load()
        document.fonts.add(face)
      } catch {
      }
    }
    setCustomFontName(family)
  }

  const cssOutput = `font-family: ${activeFamily};\nfont-size: ${fontSize}px;\nfont-weight: ${fontWeight};\nline-height: ${lineHeight};\nletter-spacing: ${letterSpacing}em;`
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Previewer"
      description="Preview built-in UI/code typefaces or uploaded TTF/OTF/WOFF files live with size, weight, tracking, and line-height controls"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="fp-preset" className="text-sm whitespace-nowrap">
              Typeface
            </Label>
            <Select
              value={selectedPreset}
              onValueChange={(v) => {
                setSelectedPreset(v)
                setCustomFontName("")
              }}
            >
              <SelectTrigger id="fp-preset" className="w-[175px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_PRESETS.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.name} ({f.category})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3">
            <Label htmlFor="fp-size" className="text-sm whitespace-nowrap">
              Size ({fontSize}px)
            </Label>
            <Slider
              id="fp-size"
              aria-label={`Size (${fontSize}px)`}
              min={12}
              max={72}
              step={1}
              value={[fontSize]}
              onValueChange={([v]) => setFontSize(v)}
              className="w-[120px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="fp-weight" className="text-sm whitespace-nowrap">
              Weight
            </Label>
            <Select
              value={String(fontWeight)}
              onValueChange={(v) => setFontWeight(Number(v))}
            >
              <SelectTrigger id="fp-weight" className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[300, 400, 500, 600, 700, 800].map((w) => (
                  <SelectItem key={w} value={String(w)}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Load Font File</span>
            <input
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              className="hidden"
              onChange={(e) => handleUploadFont(e.target.files?.[0])}
            />
          </label>

          <Button
            variant="outline"
            onClick={() => {
              setFontSize(32)
              setFontWeight(600)
              setLineHeight(1.4)
              setLetterSpacing(0)
              setSampleText(DEFAULT_PANGRAM)
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <CopyButton text={cssOutput} />
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Type className="h-5 w-5" />
                Live Specimen Canvas
              </CardTitle>
              <Badge variant="outline">
                {customFontName || preset.name} · {fontSize}px / {fontWeight}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fp-lh">Line Height ({lineHeight})</Label>
                <Slider
                  id="fp-lh"
                  aria-label="Line Height"
                  step={0.05}
                  min={0.9}
                  max={2.4}
                  value={[lineHeight]}
                  onValueChange={([v]) => setLineHeight(Number(v.toFixed(2)))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fp-ls">
                  Letter Spacing ({letterSpacing}em)
                </Label>
                <Slider
                  id="fp-ls"
                  aria-label="Letter Spacing"
                  step={0.01}
                  min={-0.1}
                  max={0.4}
                  value={[letterSpacing]}
                  onValueChange={([v]) =>
                    setLetterSpacing(Number(v.toFixed(2)))
                  }
                />
              </div>
            </div>

            <Textarea
              aria-label="Preview Sample Input"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="min-h-[80px] text-sm"
            />

            <div
              data-testid="font-preview-stage"
              className="bg-muted/20 rounded-xl border p-6"
              style={{
                fontFamily: activeFamily,
                fontSize: `${fontSize}px`,
                fontWeight,
                lineHeight,
                letterSpacing: `${letterSpacing}em`,
              }}
            >
              {sampleText || "Type text above to preview..."}
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
