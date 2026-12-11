"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeFontSubset, buildSubsetCss } from "@/lib/tools/font-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_SUBSET_TEXT = "ABCDabcd0123"

export function FontSubsetter() {
  const [family, setFamily] = useState("DevKit Display")
  const [charsInput, setCharsInput] = useState(SAMPLE_SUBSET_TEXT)

  const analysis = useMemo(() => analyzeFontSubset(charsInput), [charsInput])
  const css = useMemo(
    () => buildSubsetCss(family, analysis.unicodeRange),
    [family, analysis.unicodeRange]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Subsetter"
      description="Compute minimal collapsed CSS unicode-range descriptors, glyph deduplication stats, and pyftsubset rules for any character set"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="fsub-fam" className="text-sm whitespace-nowrap">
              Font Family
            </Label>
            <Input
              id="fsub-fam"
              value={family}
              onChange={(e) => setFamily(e.target.value)}
              className="w-[175px]"
            />
          </div>

          <Button
            variant="outline"
            onClick={() =>
              setCharsInput(
                "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?-"
              )
            }
          >
            ASCII Alphanumeric
          </Button>
          <Button
            variant="outline"
            onClick={() => setCharsInput("")}
            disabled={!charsInput}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={analysis.unicodeRange} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Target Characters</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" data-testid="fsub-count">
                    {analysis.uniqueCount} unique glyphs
                  </Badge>
                  <Badge variant="secondary">
                    ~{analysis.estimatedSavingsPercent}% smaller
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="Characters to Retain"
                value={charsInput}
                onChange={(e) => setCharsInput(e.target.value)}
                placeholder="Paste headings or characters needed in your font subset..."
                className="min-h-[160px] font-mono text-sm"
              />
              <div className="space-y-1.5">
                <Label htmlFor="fsub-range">Collapsed CSS unicode-range</Label>
                <Input
                  id="fsub-range"
                  readOnly
                  value={analysis.unicodeRange}
                  className="font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  @font-face &amp; pyftsubset Output
                </CardTitle>
                <CopyButton text={css} />
              </div>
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
