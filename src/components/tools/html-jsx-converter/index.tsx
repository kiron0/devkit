"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { htmlToJsx, jsxToHtml } from "@/lib/tools/dev-tools-part2"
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
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_HTML = `<!-- Hero CTA -->
<label for="email" class="field-label">Email</label>
<input id="email" type="email" tabindex="1" readonly style="border-color: #2563eb; padding-left: 12px">`

const SAMPLE_JSX = `{/* Hero CTA */}
<label htmlFor="email" className="field-label">Email</label>
<input id="email" type="email" tabIndex="1" readOnly style={{ borderColor: "#2563eb", paddingLeft: "12px" }} />`

export function HtmlJsxConverter() {
  const [direction, setDirection] = useState<"html-to-jsx" | "jsx-to-html">(
    "html-to-jsx"
  )
  const [input, setInput] = useState(SAMPLE_HTML)

  const output = useMemo(
    () => (direction === "html-to-jsx" ? htmlToJsx(input) : jsxToHtml(input)),
    [input, direction]
  )

  const swap = () => {
    setDirection((d) => (d === "html-to-jsx" ? "jsx-to-html" : "html-to-jsx"))
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="HTML ⇄ JSX Converter"
      description="Convert HTML templates to React JSX (className, htmlFor, style objects, void tags, comments) and back"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={direction}
            onValueChange={(v) =>
              setDirection(v as "html-to-jsx" | "jsx-to-html")
            }
          >
            <TabsList>
              <TabsTrigger value="html-to-jsx">HTML → JSX</TabsTrigger>
              <TabsTrigger value="jsx-to-html">JSX → HTML</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={swap} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(direction === "html-to-jsx" ? SAMPLE_HTML : SAMPLE_JSX)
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
                {direction === "html-to-jsx" ? "HTML Input" : "JSX Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="HTML JSX Input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {direction === "html-to-jsx" ? "JSX Output" : "HTML Output"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter
                language={direction === "html-to-jsx" ? "tsx" : "html"}
                className="max-h-[320px]"
              >
                {output}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
