"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatLess } from "@/lib/tools/css-analysis"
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
import { FileText, RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_LESS = `@primary: #2563eb; @radius: 8px;
.rounded(@r: @radius) { border-radius: @r; }
// Card styles
.card { background: #fff; .rounded(12px); &:hover { border-color: @primary; } .card-title { color: @primary; font-weight: 600; } }`

export function LessFormatter() {
  const [input, setInput] = useState(SAMPLE_LESS)
  const [indent, setIndent] = useState<"2" | "4" | "tab">("2")
  const [minify, setMinify] = useState(false)

  const formatted = useMemo(
    () =>
      formatLess(input, {
        indentSize: indent === "tab" ? "tab" : (Number(indent) as 2 | 4),
        minify,
      }),
    [input, indent, minify]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="LESS Formatter"
      description="Beautify or minify LESS stylesheets while preserving variables, nested selectors, mixins, and comments"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="less-indent" className="text-sm whitespace-nowrap">
              Indent
            </Label>
            <Select
              value={indent}
              onValueChange={(v) => setIndent(v as "2" | "4" | "tab")}
            >
              <SelectTrigger id="less-indent" className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2 Spaces</SelectItem>
                <SelectItem value="4">4 Spaces</SelectItem>
                <SelectItem value="tab">Tab</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="less-minify" className="text-sm">
              Minify
            </Label>
            <Switch
              id="less-minify"
              checked={minify}
              onCheckedChange={setMinify}
            />
          </div>

          <Button variant="outline" onClick={() => setInput(SAMPLE_LESS)}>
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
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">LESS Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste LESS stylesheet..."
                className="min-h-[300px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {minify ? "Minified LESS" : "Formatted LESS"}
                </CardTitle>
                <CopyButton text={formatted} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {formatted ? (
                <CodeHighlighter language="less" className="min-h-[300px]">
                  {formatted}
                </CodeHighlighter>
              ) : (
                <div className="text-muted-foreground border-border flex min-h-[300px] items-center justify-center rounded-md border text-sm">
                  Formatted output will appear here
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
