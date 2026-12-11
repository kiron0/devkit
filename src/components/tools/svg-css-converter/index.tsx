"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertSvgToCss } from "@/lib/tools/design-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { AlertCircle, FileText, RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_SVG = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#2563eb" stroke-width="2">
  <circle cx="12" cy="12" r="9" />
  <path d="m9 12 2 2 4-4" />
</svg>`

export function SvgCssConverter() {
  const [svg, setSvg] = useState(SAMPLE_SVG)

  const result = useMemo(() => convertSvgToCss(svg), [svg])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="SVG ⇄ CSS"
      description="Convert inline SVG markup into optimized URL-encoded CSS background-image, CSS mask-image, and Base64 data URIs"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setSvg(SAMPLE_SVG)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button variant="outline" onClick={() => setSvg("")} disabled={!svg}>
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          {result.valid && (
            <div className="ml-auto flex flex-wrap gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Raw SVG: {result.rawBytes} B
              </Badge>
              <Badge variant="outline" className="font-mono text-xs">
                URL Data URI: {result.urlEncodedBytes} B
              </Badge>
              <Badge variant="secondary" className="font-mono text-xs">
                Base64 URI: {result.base64Bytes} B
              </Badge>
            </div>
          )}
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">SVG Markup Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                value={svg}
                onChange={(e) => setSvg(e.target.value)}
                placeholder="Paste <svg>...</svg> markup..."
                className="min-h-[260px] font-mono text-sm"
              />
              {!result.valid && result.error && (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{result.error}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">CSS Outputs</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Tabs defaultValue="bg">
                <TabsList className="mb-3">
                  <TabsTrigger value="bg">background-image</TabsTrigger>
                  <TabsTrigger value="mask">mask-image</TabsTrigger>
                  <TabsTrigger value="uri">Data URIs</TabsTrigger>
                </TabsList>

                <TabsContent value="bg" className="space-y-2">
                  <div className="flex justify-end">
                    <CopyButton text={result.backgroundCss} />
                  </div>
                  <CodeHighlighter language="css">
                    {result.backgroundCss || "/* Paste valid SVG */"}
                  </CodeHighlighter>
                </TabsContent>

                <TabsContent value="mask" className="space-y-2">
                  <div className="flex justify-end">
                    <CopyButton text={result.maskCss} />
                  </div>
                  <CodeHighlighter language="css">
                    {result.maskCss || "/* Paste valid SVG */"}
                  </CodeHighlighter>
                </TabsContent>

                <TabsContent value="uri" className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>URL-Encoded URI</span>
                      <CopyButton
                        text={result.urlEncodedDataUri}
                        size="sm"
                        variant="ghost"
                      />
                    </div>
                    <Textarea
                      readOnly
                      value={result.urlEncodedDataUri}
                      className="min-h-[90px] font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>Base64 Data URI</span>
                      <CopyButton
                        text={result.base64DataUri}
                        size="sm"
                        variant="ghost"
                      />
                    </div>
                    <Textarea
                      readOnly
                      value={result.base64DataUri}
                      className="min-h-[90px] font-mono text-xs"
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
