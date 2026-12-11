"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildFontPairCss,
  FONT_PAIRS,
  FONT_PRESETS,
} from "@/lib/tools/font-tools"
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
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function FontPairPreviewer() {
  const [headingId, setHeadingId] = useState("playfair")
  const [bodyId, setBodyId] = useState("inter")
  const [headingSize, setHeadingSize] = useState(36)
  const [bodySize, setBodySize] = useState(16)
  const [headline, setHeadline] = useState(
    "Craft readable developer documentation"
  )

  const headingFont =
    FONT_PRESETS.find((f) => f.id === headingId) ?? FONT_PRESETS[0]
  const bodyFont = FONT_PRESETS.find((f) => f.id === bodyId) ?? FONT_PRESETS[0]

  const css = useMemo(
    () => buildFontPairCss(headingFont.family, 700, bodyFont.family, 400),
    [headingFont.family, bodyFont.family]
  )

  const applyPair = (pairId: string) => {
    const pair = FONT_PAIRS.find((p) => p.id === pairId)
    if (!pair) return
    const hMatch = FONT_PRESETS.find((f) => f.name === pair.headingName)
    const bMatch = FONT_PRESETS.find((f) => f.name === pair.bodyName)
    if (hMatch) setHeadingId(hMatch.id)
    if (bMatch) setBodyId(bMatch.id)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Pair Previewer"
      description="Test heading and body typography pairings live with curated contrast presets and export-ready CSS tokens"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="fpp-h" className="text-sm whitespace-nowrap">
              Heading
            </Label>
            <Select value={headingId} onValueChange={setHeadingId}>
              <SelectTrigger id="fpp-h" className="w-[165px]">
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
            <Label htmlFor="fpp-b" className="text-sm whitespace-nowrap">
              Body
            </Label>
            <Select value={bodyId} onValueChange={setBodyId}>
              <SelectTrigger id="fpp-b" className="w-[165px]">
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

          {FONT_PAIRS.map((p) => (
            <Button
              key={p.id}
              size="sm"
              variant="outline"
              onClick={() => applyPair(p.id)}
            >
              {p.name}
            </Button>
          ))}

          <CopyButton text={css} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Typography Specimen</CardTitle>
                <Badge variant="outline">
                  {headingFont.name} + {bodyFont.name}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="fpp-hs">Heading Size (px)</Label>
                  <Input
                    id="fpp-hs"
                    type="number"
                    min={20}
                    max={64}
                    value={headingSize}
                    onChange={(e) =>
                      setHeadingSize(Number(e.target.value) || 36)
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fpp-bs">Body Size (px)</Label>
                  <Input
                    id="fpp-bs"
                    type="number"
                    min={12}
                    max={24}
                    value={bodySize}
                    onChange={(e) => setBodySize(Number(e.target.value) || 16)}
                  />
                </div>
              </div>

              <Input
                aria-label="Headline Text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />

              <div className="bg-muted/20 space-y-3 rounded-xl border p-5">
                <h3
                  data-testid="pair-heading"
                  style={{
                    fontFamily: headingFont.family,
                    fontSize: `${headingSize}px`,
                    fontWeight: 700,
                    lineHeight: 1.15,
                  }}
                >
                  {headline}
                </h3>
                <p
                  data-testid="pair-body"
                  className="text-muted-foreground"
                  style={{
                    fontFamily: bodyFont.family,
                    fontSize: `${bodySize}px`,
                    lineHeight: 1.65,
                  }}
                >
                  Strong font pairing contrasts clear display personality with
                  effortless body legibility across cards, tables, and long-form
                  guides.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">CSS Variables</CardTitle>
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
