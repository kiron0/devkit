"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildFontFeatureSettings,
  FONT_PRESETS,
  OPENTYPE_FEATURES,
} from "@/lib/tools/font-tools"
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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const DEFAULT_SAMPLE =
  "const eq = (a, b) => a !== b && a >= b;\nCoffee waffles flit gracefully: 0123456789 0O0"

export function FontLigatureTester() {
  const [fontId, setFontId] = useState("jetbrains")
  const [enabledTags, setEnabledTags] = useState<string[]>([
    "liga",
    "calt",
    "zero",
  ])
  const [sample, setSample] = useState(DEFAULT_SAMPLE)

  const font = FONT_PRESETS.find((f) => f.id === fontId) ?? FONT_PRESETS[0]
  const featureCssValue = useMemo(
    () => buildFontFeatureSettings(enabledTags),
    [enabledTags]
  )
  const cssCode = `font-family: ${font.family};\nfont-feature-settings: ${featureCssValue};`

  const toggleTag = (tag: string, checked: boolean) => {
    setEnabledTags((prev) =>
      checked
        ? prev.includes(tag)
          ? prev
          : [...prev, tag]
        : prev.filter((t) => t !== tag)
    )
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Ligature Tester"
      description="Toggle OpenType feature tags (liga, calt, dlig, smcp, tnum, zero, ss01) and inspect generated font-feature-settings CSS"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="flt-font" className="text-sm whitespace-nowrap">
              Font Family
            </Label>
            <Select value={fontId} onValueChange={setFontId}>
              <SelectTrigger id="flt-font" className="w-[180px]">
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

          <Button
            variant="outline"
            onClick={() => setEnabledTags(["liga", "calt", "zero"])}
          >
            <RotateCcw className="h-4 w-4" />
            Default Features
          </Button>
          <CopyButton text={cssCode} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">OpenType Feature Tags</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {OPENTYPE_FEATURES.map((feat) => {
                const checked = enabledTags.includes(feat.tag)
                return (
                  <div
                    key={feat.tag}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Badge variant="outline" className="font-mono text-xs">
                          {feat.tag}
                        </Badge>
                        <span>{feat.name}</span>
                      </div>
                      <div className="text-muted-foreground mt-1 text-xs">
                        {feat.description} ·{" "}
                        <span className="font-mono">{feat.sample}</span>
                      </div>
                    </div>
                    <Switch
                      aria-label={`Toggle ${feat.tag}`}
                      checked={checked}
                      onCheckedChange={(v) => toggleTag(feat.tag, v)}
                    />
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Live Comparison &amp; CSS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="Ligature Sample Text"
                value={sample}
                onChange={(e) => setSample(e.target.value)}
                className="min-h-[84px] font-mono text-sm"
              />

              <div className="grid grid-cols-1 gap-3">
                <div className="rounded-lg border p-4">
                  <div className="text-muted-foreground mb-1 text-xs font-medium">
                    With Features Enabled
                  </div>
                  <div
                    data-testid="ligature-enabled-stage"
                    className="text-xl whitespace-pre-wrap"
                    style={{
                      fontFamily: font.family,
                      fontFeatureSettings: featureCssValue,
                    }}
                  >
                    {sample}
                  </div>
                </div>
                <div className="bg-muted/30 rounded-lg border p-4">
                  <div className="text-muted-foreground mb-1 text-xs font-medium">
                    Baseline (Features Off)
                  </div>
                  <div
                    className="text-xl whitespace-pre-wrap"
                    style={{
                      fontFamily: font.family,
                      fontFeatureSettings: '"liga" 0, "calt" 0',
                    }}
                  >
                    {sample}
                  </div>
                </div>
              </div>

              <CodeHighlighter language="css">{cssCode}</CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
