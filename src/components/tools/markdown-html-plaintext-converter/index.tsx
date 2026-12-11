"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  convertHtmlToMarkdown,
  convertHtmlToPlainText,
  convertMarkdownToHtml,
} from "@/lib/tools/data-converters"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_MD = `# Release Notes

**DevKit** ships fast client-side utilities:

- Zero server uploads
- Instant copy buttons

> Built for daily engineering workflows.`

export function MarkdownHtmlPlaintextConverter() {
  const [sourceType, setSourceType] = useState<"markdown" | "html">("markdown")
  const [targetType, setTargetType] = useState<
    "html" | "markdown" | "plaintext"
  >("html")
  const [input, setInput] = useState(SAMPLE_MD)

  const output = useMemo(() => {
    if (!input.trim()) return ""
    if (sourceType === "markdown") {
      const html = convertMarkdownToHtml(input)
      if (targetType === "html") return html
      if (targetType === "plaintext") return convertHtmlToPlainText(html)
      return input
    }
    if (targetType === "markdown") return convertHtmlToMarkdown(input)
    if (targetType === "plaintext") return convertHtmlToPlainText(input)
    return input
  }, [input, sourceType, targetType])

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Markdown ↔ HTML ↔ Plaintext"
      description="Convert Markdown documents into clean semantic HTML or stripped plain text, or translate HTML back to Markdown"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={sourceType}
            onValueChange={(v) => {
              const next = v as "markdown" | "html"
              setSourceType(next)
              if (next === "html" && targetType === "html") {
                setTargetType("markdown")
              }
            }}
          >
            <TabsList>
              <TabsTrigger value="markdown">From Markdown</TabsTrigger>
              <TabsTrigger value="html">From HTML</TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs
            value={targetType}
            onValueChange={(v) =>
              setTargetType(v as "html" | "markdown" | "plaintext")
            }
          >
            <TabsList>
              <TabsTrigger value="html">To HTML</TabsTrigger>
              <TabsTrigger value="markdown">To Markdown</TabsTrigger>
              <TabsTrigger value="plaintext">To Plain Text</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            variant="outline"
            onClick={() =>
              setInput(
                sourceType === "markdown"
                  ? SAMPLE_MD
                  : "<h1>Release Notes</h1><p><strong>DevKit</strong> ships fast utilities.</p>"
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
                Source ({sourceType.toUpperCase()})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste Markdown or HTML..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Output ({targetType.toUpperCase()})
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                readOnly
                value={output}
                placeholder="Converted output will appear here..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
