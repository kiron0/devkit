"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertSvgToReactComponent } from "@/lib/tools/dev-tools"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" class="icon-bolt" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111827" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <!-- Lightning bolt -->
  <path d="M13 2 3 14h9l-1 8 10-12h-9z" style="fill-opacity: 0.2" />
</svg>`

export function SvgToReactComponent() {
  const [svg, setSvg] = useState(SAMPLE_SVG)
  const [componentName, setComponentName] = useState("BoltIcon")
  const [typescript, setTypescript] = useState(true)
  const [useCurrentColor, setUseCurrentColor] = useState(true)

  const result = useMemo(
    () =>
      convertSvgToReactComponent(svg, {
        componentName,
        typescript,
        useCurrentColor,
      }),
    [svg, componentName, typescript, useCurrentColor]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="SVG to React Component"
      description="Convert raw SVG markup into typed TSX/JSX functional components with camelCased attributes, style objects, currentColor support, and prop spreading"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label
              htmlFor="svg-comp-name"
              className="text-sm whitespace-nowrap"
            >
              Component Name
            </Label>
            <Input
              id="svg-comp-name"
              value={componentName}
              onChange={(e) => setComponentName(e.target.value)}
              className="w-[150px] font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="svg-ts"
              checked={typescript}
              onCheckedChange={setTypescript}
            />
            <Label htmlFor="svg-ts" className="text-sm">
              TypeScript (.tsx)
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="svg-curr"
              checked={useCurrentColor}
              onCheckedChange={setUseCurrentColor}
            />
            <Label htmlFor="svg-curr" className="text-sm">
              Use currentColor
            </Label>
          </div>

          <Button variant="outline" onClick={() => setSvg(SAMPLE_SVG)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button variant="outline" onClick={() => setSvg("")} disabled={!svg}>
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Raw SVG Markup</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Raw SVG Markup"
                value={svg}
                onChange={(e) => setSvg(e.target.value)}
                placeholder="Paste <svg>...</svg> markup..."
                className="min-h-[300px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  React Component Output
                </CardTitle>
                <CopyButton text={result.code} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {result.error ? (
                <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                  {result.error}
                </div>
              ) : (
                <CodeHighlighter
                  language={typescript ? "tsx" : "jsx"}
                  className="max-h-[340px]"
                >
                  {result.code}
                </CodeHighlighter>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
