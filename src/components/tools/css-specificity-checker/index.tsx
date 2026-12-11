"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { compareCssSelectors } from "@/lib/tools/dev-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Layers, RotateCcw } from "@/components/icons"

const SAMPLE_SELECTORS = `#nav .menu > li.active a:hover
:where(#nav) .btn.primary
ul#sidebar li:nth-child(2)::before
.card[data-state="open"]:not(.disabled)
body div main article h1`

export function CssSpecificityChecker() {
  const [selectors, setSelectors] = useState(SAMPLE_SELECTORS)

  const ranked = useMemo(() => compareCssSelectors(selectors), [selectors])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="CSS Specificity Checker"
      description="Calculate CSS Selectors Level 4 (ID, Class/Attr/Pseudo, Element) weights, handle :where()/:is()/:not(), and rank competing selectors"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            variant="outline"
            onClick={() => setSelectors(SAMPLE_SELECTORS)}
          >
            Sample Selectors
          </Button>
          <Button
            variant="outline"
            onClick={() => setSelectors("")}
            disabled={!selectors}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Layers className="h-5 w-5" />
                Selectors (one per line)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="CSS Selectors Input"
                value={selectors}
                onChange={(e) => setSelectors(e.target.value)}
                placeholder="Enter CSS selectors, one per line..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Ranked Specificity Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[360px] space-y-3 overflow-y-auto pt-0 pr-1">
              {ranked.length === 0 ? (
                <div className="text-muted-foreground rounded-md border border-dashed p-6 text-center text-sm">
                  Enter one or more selectors to compare their weights.
                </div>
              ) : (
                ranked.map((row, idx) => (
                  <div
                    key={`${row.selector}-${idx}`}
                    data-testid={`spec-row-${idx}`}
                    className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono text-sm font-medium">
                        #{idx + 1} · {row.selector}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {row.ids} ID · {row.classes} Class/Attr · {row.elements}{" "}
                        Element
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {row.hasImportant && (
                        <Badge variant="destructive">!important</Badge>
                      )}
                      <Badge variant="secondary" className="font-mono">
                        {row.tuple}
                      </Badge>
                    </div>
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
