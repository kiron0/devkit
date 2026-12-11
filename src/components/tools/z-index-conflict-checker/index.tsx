"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeZIndexInput } from "@/lib/tools/css-analysis"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  AlertCircle,
  CheckCircle,
  FileText,
  RotateCcw,
} from "@/components/icons"

const SAMPLE_CSS = `.header {
  position: sticky;
  top: 0;
  z-index: 40;
}

.dropdown-menu {
  position: absolute;
  z-index: 50;
}

.modal-backdrop {
  position: fixed;
  z-index: 50;
  opacity: 0.9;
}

.legacy-tooltip {
  position: relative;
  z-index: 9999;
}`

export function ZIndexConflictChecker() {
  const [input, setInput] = useState(SAMPLE_CSS)

  const analysis = useMemo(() => analyzeZIndexInput(input), [input])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="Z-Index Conflict Checker"
      description="Inspect CSS rules and Tailwind z-index utilities, visualize stacking order from highest to lowest, and catch duplicate or extreme z-index values"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE_CSS)}>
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
              <CardTitle className="text-lg">CSS / Tailwind Snippet</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste CSS rules or Tailwind markup containing z-index / z-50 classes..."
                className="min-h-[300px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Conflicts & Diagnostics
                  </CardTitle>
                  <Badge
                    variant={
                      analysis.conflicts.length > 0 ? "destructive" : "default"
                    }
                  >
                    {analysis.conflicts.length} issue
                    {analysis.conflicts.length === 1 ? "" : "s"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {analysis.conflicts.length === 0 ? (
                  <div className="text-muted-foreground flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <span>
                      No z-index collisions or extreme values detected.
                    </span>
                  </div>
                ) : (
                  analysis.conflicts.map((conflict, i) => (
                    <div
                      key={`${conflict.type}-${conflict.zIndex}-${i}`}
                      className="border-destructive/30 bg-destructive/10 rounded-md border p-3 text-sm"
                    >
                      <div className="flex items-center gap-2 font-medium">
                        <AlertCircle className="text-destructive h-4 w-4 shrink-0" />
                        <span>{conflict.message}</span>
                      </div>
                      <div className="text-muted-foreground mt-1 font-mono text-xs">
                        {conflict.selectors.join(", ")}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">
                  Stacking Order ({analysis.layers.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {analysis.layers.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No z-index declarations found.
                  </p>
                ) : (
                  analysis.layers.map((layer) => (
                    <div
                      key={layer.id}
                      className="bg-secondary/30 flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-mono font-medium">
                          {layer.selector}
                        </div>
                        <div className="text-muted-foreground text-xs">
                          Line {layer.line}
                          {layer.reasons.length > 0
                            ? ` • ${layer.reasons.join(", ")}`
                            : ""}
                        </div>
                      </div>
                      <Badge variant="outline" className="font-mono">
                        z: {layer.zIndex}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
