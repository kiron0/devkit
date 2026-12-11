"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { hamlToHtml, htmlToHaml } from "@/lib/tools/code-formatters"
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

const SAMPLE_HAML = `%section#hero.card.featured
  %h1.title DevKit HAML
  %p(data-env="prod") Clean markup converter`

const SAMPLE_HTML = `<section id="hero" class="card featured">
  <h1 class="title">DevKit HAML</h1>
  <p data-env="prod">Clean markup converter</p>
</section>`

export function HamlHtmlConverter() {
  const [direction, setDirection] = useState<"haml-to-html" | "html-to-haml">(
    "haml-to-html"
  )
  const [input, setInput] = useState(SAMPLE_HAML)

  const output = useMemo(() => {
    if (!input.trim()) return ""
    return direction === "haml-to-html" ? hamlToHtml(input) : htmlToHaml(input)
  }, [input, direction])

  const swap = () => {
    setDirection((d) =>
      d === "haml-to-html" ? "html-to-haml" : "haml-to-html"
    )
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="HAML ⇄ HTML Converter"
      description="Convert indentation-based HAML templates (%tag#id.class) to clean HTML and back in real time"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={direction}
            onValueChange={(v) =>
              setDirection(v as "haml-to-html" | "html-to-haml")
            }
          >
            <TabsList>
              <TabsTrigger value="haml-to-html">HAML → HTML</TabsTrigger>
              <TabsTrigger value="html-to-haml">HTML → HAML</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={swap} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(direction === "haml-to-html" ? SAMPLE_HAML : SAMPLE_HTML)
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
                {direction === "haml-to-html" ? "HAML Input" : "HTML Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste HAML or HTML..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {direction === "haml-to-html" ? "HTML Output" : "HAML Output"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter
                language={direction === "haml-to-html" ? "html" : "haml"}
                className="min-h-[280px]"
              >
                {output || "/* Converted markup appears here */"}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
