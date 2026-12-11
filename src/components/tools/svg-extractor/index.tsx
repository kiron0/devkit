"use client"

import { useMemo, useState } from "react"
import { FileText, RotateCcw } from "@/components/icons"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { extractSvgsFromSource, formatBytes } from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"

const SAMPLE_HTML = `<nav>
  <svg viewBox="0 0 24 24" width="24" height="24"><!-- home --><path d="M3 10L12 3l9 7v11H3z"/></svg>
  <svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 10L12 3l9 7v11H3z"/></svg>
  <svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="8"/></svg>
</nav>`

export function SvgExtractor() {
  const [source, setSource] = useState(SAMPLE_HTML)
  const [dedupe, setDedupe] = useState(true)
  const [optimizeOutput, setOptimizeOutput] = useState(true)

  const svgs = useMemo(
    () =>
      extractSvgsFromSource(source, {
        dedupe,
        optimize: optimizeOutput,
      }),
    [source, dedupe, optimizeOutput]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="SVG Extractor"
      description="Extract inline <svg> blocks from HTML or JSX markup, remove duplicate icons, and inspect optimized sizes"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Switch
              id="svge-dedupe"
              checked={dedupe}
              onCheckedChange={setDedupe}
            />
            <Label htmlFor="svge-dedupe" className="text-sm">
              Deduplicate Identical SVGs
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="svge-opt"
              checked={optimizeOutput}
              onCheckedChange={setOptimizeOutput}
            />
            <Label htmlFor="svge-opt" className="text-sm">
              Optimize Extracted SVGs
            </Label>
          </div>

          <Button variant="outline" onClick={() => setSource(SAMPLE_HTML)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setSource("")}
            disabled={!source}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">HTML / JSX Markup</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Markup Input"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Paste HTML containing inline <svg> icons..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Extracted SVGs</CardTitle>
                <Badge variant="secondary" data-testid="svge-count">
                  {svgs.length} unique SVG{svgs.length === 1 ? "" : "s"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {svgs.length === 0 ? (
                <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No inline &lt;svg&gt; elements detected.
                </div>
              ) : (
                svgs.map((item) => (
                  <div
                    key={item.index}
                    className="space-y-2 rounded-lg border p-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">#{item.index}</Badge>
                        <span className="font-mono text-muted-foreground">
                          viewBox: {item.viewBox} ·{" "}
                          {formatBytes(item.optimizedBytes)}
                        </span>
                      </div>
                      <CopyButton text={item.code} />
                    </div>
                    <pre className="overflow-x-auto rounded bg-muted/40 p-2 font-mono text-xs">
                      {item.code}
                    </pre>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
