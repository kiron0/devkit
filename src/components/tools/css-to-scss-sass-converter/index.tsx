"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertCssToScssOrSass } from "@/lib/tools/code-formatters"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_CSS = `.card {
  background: #ffffff;
  border-color: #e2e8f0;
  padding: 16px;
}

.card .card-title {
  color: #0f172a;
  font-weight: 600;
}

.card:hover {
  border-color: #2563eb;
}`

export function CssToScssSassConverter() {
  const [css, setCss] = useState(SAMPLE_CSS)
  const [target, setTarget] = useState<"scss" | "sass">("scss")
  const [extractColors, setExtractColors] = useState(true)

  const output = useMemo(
    () => convertCssToScssOrSass(css, { target, extractColors }),
    [css, target, extractColors]
  )
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="CSS to SCSS/SASS Converter"
      description="Convert flat CSS rules into nested SCSS or indented Sass stylesheets with pseudo-selector '&' folding and optional color variable extraction"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={target}
            onValueChange={(v) => setTarget(v as "scss" | "sass")}
          >
            <TabsList>
              <TabsTrigger value="scss">SCSS</TabsTrigger>
              <TabsTrigger value="sass">Sass (Indented)</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <Switch
              id="scss-colors"
              checked={extractColors}
              onCheckedChange={setExtractColors}
            />
            <Label htmlFor="scss-colors" className="text-sm">
              Extract Color Variables
            </Label>
          </div>

          <Button variant="outline" onClick={() => setCss(SAMPLE_CSS)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button variant="outline" onClick={() => setCss("")} disabled={!css}>
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Flat CSS Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={css}
                onChange={(e) => setCss(e.target.value)}
                placeholder="Paste flat CSS rules..."
                className="min-h-[300px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {target.toUpperCase()} Output
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="scss" className="min-h-[300px]">
                {output || "/* Paste CSS to convert */"}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
