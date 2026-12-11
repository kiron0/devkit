"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  escapeTextByFormat,
  unescapeTextByFormat,
  type EscapeFormat,
} from "@/lib/tools/text-transforms"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import {
  AlertCircle,
  ArrowLeftRight,
  FileText,
  RotateCcw,
} from "@/components/icons"

const FORMAT_LABELS: Record<EscapeFormat, string> = {
  json: "JSON String",
  js: "JavaScript String",
  html: "HTML Special Chars",
  url: "URL Component",
  regex: "RegExp Pattern",
  csv: "CSV Field",
  sql: "SQL Single-Quoted",
}

export function EscapeUnescape() {
  const [mode, setMode] = useState<"escape" | "unescape">("escape")
  const [format, setFormat] = useState<EscapeFormat>("json")
  const [input, setInput] = useState('Line 1\nLine "2"\tC:\\devkit')

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: "" }
    try {
      return mode === "escape"
        ? { output: escapeTextByFormat(input, format), error: "" }
        : { output: unescapeTextByFormat(input, format), error: "" }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Failed to convert string",
      }
    }
  }, [input, mode, format])

  const swapMode = () => {
    setMode((m) => (m === "escape" ? "unescape" : "escape"))
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Escape / Unescape"
      description="Escape and unescape strings safely for JSON, JavaScript, HTML, URLs, Regular Expressions, CSV cells, and SQL literals"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as "escape" | "unescape")}
          >
            <TabsList>
              <TabsTrigger value="escape">Escape</TabsTrigger>
              <TabsTrigger value="unescape">Unescape</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <Label
              htmlFor="escape-format"
              className="text-sm whitespace-nowrap"
            >
              Context
            </Label>
            <Select
              value={format}
              onValueChange={(v) => setFormat(v as EscapeFormat)}
            >
              <SelectTrigger id="escape-format" className="w-[190px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(FORMAT_LABELS) as EscapeFormat[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {FORMAT_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="outline" onClick={swapMode} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(
                format === "regex"
                  ? "price: $12.99 (usd) [v2]?"
                  : 'Line 1\nLine "2"\tC:\\devkit'
              )
            }
          >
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
              <CardTitle className="text-lg">
                {mode === "escape"
                  ? "Raw Input"
                  : `Escaped (${FORMAT_LABELS[format]})`}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter text..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {mode === "escape"
                    ? `Escaped (${FORMAT_LABELS[format]})`
                    : "Unescaped Output"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Converted output will appear here..."
                className="min-h-[240px] font-mono text-sm"
              />
              {error && (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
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
