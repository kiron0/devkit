"use client"

import { useMemo, useState, type ReactNode } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import type { IndentChoice } from "@/lib/tools/code-formatters"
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

interface FormatterWorkbenchProps {
  title: string
  description: string
  language: string
  sample: string
  placeholder: string
  format: (input: string, indentSize: IndentChoice, minify: boolean) => string
  extraControls?: ReactNode
}

export function FormatterWorkbench({
  title,
  description,
  language,
  sample,
  placeholder,
  format,
  extraControls,
}: FormatterWorkbenchProps) {
  const [input, setInput] = useState(sample)
  const [indent, setIndent] = useState<IndentChoice>(2)
  const [minify, setMinify] = useState(false)

  const output = useMemo(
    () => format(input, indent, minify),
    [input, indent, minify, format]
  )
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout title={title} description={description}>
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="fmt-indent" className="text-sm whitespace-nowrap">
              Indent
            </Label>
            <Select
              value={String(indent)}
              onValueChange={(v) =>
                setIndent(v === "tab" ? "tab" : (Number(v) as 2 | 4))
              }
            >
              <SelectTrigger id="fmt-indent" className="w-[130px]">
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
            <Switch
              id="fmt-minify"
              checked={minify}
              onCheckedChange={setMinify}
            />
            <Label htmlFor="fmt-minify" className="text-sm">
              Minify
            </Label>
          </div>

          {extraControls}

          <Button variant="outline" onClick={() => setInput(sample)}>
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
              <CardTitle className="text-lg">Source Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={placeholder}
                className="min-h-[300px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {minify ? "Minified Output" : "Formatted Output"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {output ? (
                <CodeHighlighter language={language} className="min-h-[300px]">
                  {output}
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
