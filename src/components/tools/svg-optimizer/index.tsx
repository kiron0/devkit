"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatBytes, optimizeSvg } from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RotateCcw, Scissors } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Exported from Design Tool -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="128" height="128" viewBox="0 0 24 24" id="Layer_1">
  <metadata>Author metadata</metadata>
  <title>Demo Circle</title>
  <g>
    <circle cx="12.00000" cy="12.00000" r="9.50000" fill="#2563eb" />
  </g>
</svg>`

export function SvgOptimizer() {
  const [input, setInput] = useState(SAMPLE_SVG)
  const [precision, setPrecision] = useState(2)
  const [removeComments, setRemoveComments] = useState(true)
  const [removeMetadata, setRemoveMetadata] = useState(true)
  const [removeDimensions, setRemoveDimensions] = useState(false)

  const result = useMemo(
    () =>
      optimizeSvg(input, {
        precision,
        removeComments,
        removeMetadata,
        removeDimensions,
      }),
    [input, precision, removeComments, removeMetadata, removeDimensions]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="SVG Optimizer"
      description="Strip SVG metadata, XML prologs, comments, empty <g> groups, and redundant decimal precision offline"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-3">
            <Label htmlFor="svgo-prec" className="text-sm whitespace-nowrap">
              Decimals ({precision})
            </Label>
            <Slider
              id="svgo-prec"
              aria-label="Decimals"
              min={0}
              max={6}
              step={1}
              value={[precision]}
              onValueChange={([v]) => setPrecision(v)}
              className="w-24"
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="svgo-comments"
              checked={removeComments}
              onCheckedChange={setRemoveComments}
            />
            <Label htmlFor="svgo-comments" className="text-sm">
              Strip Comments
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="svgo-meta"
              checked={removeMetadata}
              onCheckedChange={setRemoveMetadata}
            />
            <Label htmlFor="svgo-meta" className="text-sm">
              Strip Metadata &amp; Titles
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="svgo-dims"
              checked={removeDimensions}
              onCheckedChange={setRemoveDimensions}
            />
            <Label htmlFor="svgo-dims" className="text-sm">
              Remove Width/Height
            </Label>
          </div>

          <Button variant="outline" onClick={() => setInput(SAMPLE_SVG)}>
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
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Scissors className="h-5 w-5" />
                  Raw SVG
                </CardTitle>
                <Badge variant="outline">
                  {formatBytes(result.originalBytes)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Raw SVG"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste raw <svg> markup..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">Optimized SVG</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" data-testid="svgo-savings">
                    {formatBytes(result.optimizedBytes)} ({result.savedPercent}%
                    saved)
                  </Badge>
                  <CopyButton text={result.output} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="xml" className="max-h-[320px]">
                {result.output}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
