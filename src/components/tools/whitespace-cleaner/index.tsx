"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { cleanWhitespace } from "@/lib/tools/text-transforms"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_MESSY = "  Hello    world!\r\n\r\n\tSecond\u200B   line   \r\n   "

export function WhitespaceCleaner() {
  const [input, setInput] = useState(SAMPLE_MESSY)
  const [trimLines, setTrimLines] = useState(true)
  const [collapseSpaces, setCollapseSpaces] = useState(true)
  const [removeEmptyLines, setRemoveEmptyLines] = useState(true)
  const [normalizeLineEndings, setNormalizeLineEndings] = useState(true)
  const [stripZeroWidth, setStripZeroWidth] = useState(true)
  const [tabsToSpaces, setTabsToSpaces] = useState(true)

  const output = useMemo(
    () =>
      cleanWhitespace(input, {
        trimLines,
        collapseSpaces,
        removeEmptyLines,
        normalizeLineEndings,
        stripZeroWidth,
        tabsToSpaces,
        spacesPerTab: 2,
      }),
    [
      input,
      trimLines,
      collapseSpaces,
      removeEmptyLines,
      normalizeLineEndings,
      stripZeroWidth,
      tabsToSpaces,
    ]
  )

  const removedChars = Math.max(0, input.length - output.length)
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Whitespace Cleaner"
      description="Strip extra spaces, blank lines, trailing whitespace, tabs, CRLF endings, and invisible zero-width characters"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE_MESSY)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <Badge variant="outline" className="font-mono text-xs">
            Removed: {removedChars} chars
          </Badge>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Cleaning Options</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              {
                id: "ws-trim",
                label: "Trim line edges",
                checked: trimLines,
                onChange: setTrimLines,
              },
              {
                id: "ws-collapse",
                label: "Collapse extra spaces",
                checked: collapseSpaces,
                onChange: setCollapseSpaces,
              },
              {
                id: "ws-empty",
                label: "Remove blank lines",
                checked: removeEmptyLines,
                onChange: setRemoveEmptyLines,
              },
              {
                id: "ws-crlf",
                label: "Normalize CRLF to LF",
                checked: normalizeLineEndings,
                onChange: setNormalizeLineEndings,
              },
              {
                id: "ws-zwsp",
                label: "Strip zero-width chars",
                checked: stripZeroWidth,
                onChange: setStripZeroWidth,
              },
              {
                id: "ws-tabs",
                label: "Convert tabs to spaces",
                checked: tabsToSpaces,
                onChange: setTabsToSpaces,
              },
            ].map((opt) => (
              <div
                key={opt.id}
                className="flex items-center justify-between gap-2"
              >
                <Label htmlFor={opt.id} className="text-sm">
                  {opt.label}
                </Label>
                <Switch
                  id={opt.id}
                  checked={opt.checked}
                  onCheckedChange={opt.onChange}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Messy Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste text containing extra whitespace or blank lines..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Cleaned Output</CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Cleaned text will appear here..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
