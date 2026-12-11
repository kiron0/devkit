"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { buildResponsiveFontTable } from "@/lib/tools/dev-tools-part2"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { AlertTriangle, Type } from "@/components/icons"

const PRESETS = [
  "clamp(1rem, 2.5vw + 0.5rem, 2.25rem)",
  "clamp(0.875rem, 1.5vw, 1.125rem)",
  "calc(1rem + 1vw)",
  "1.125rem",
]

export function ResponsiveFontChecker() {
  const [expression, setExpression] = useState(PRESETS[0])
  const [rootPx, setRootPx] = useState(16)
  const [sampleText, setSampleText] = useState(
    "The quick brown fox jumps over the lazy dog"
  )

  const table = useMemo(
    () => buildResponsiveFontTable(expression, rootPx),
    [expression, rootPx]
  )

  const cssSnippet = `font-size: ${expression};`
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Responsive Font Checker"
      description="Evaluate CSS clamp(), min(), max(), calc(), rem, and vw typography sizes across 320px-1920px viewports"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex min-w-[240px] flex-1 items-center gap-2">
            <Label htmlFor="rfc-expr" className="text-sm whitespace-nowrap">
              Font Size CSS
            </Label>
            <Input
              id="rfc-expr"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder="clamp(1rem, 2.5vw, 2rem)"
              className="font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="rfc-root" className="text-sm whitespace-nowrap">
              Root (px)
            </Label>
            <Input
              id="rfc-root"
              type="number"
              min={8}
              max={32}
              value={rootPx}
              onChange={(e) => setRootPx(Number(e.target.value) || 16)}
              className="w-[75px]"
            />
          </div>

          <CopyButton text={cssSnippet} />
        </ToolControls>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p}
              size="sm"
              variant={expression === p ? "secondary" : "outline"}
              className="font-mono text-xs"
              onClick={() => setExpression(p)}
            >
              {p}
            </Button>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Type className="h-5 w-5" />
                Viewport Breakpoints
              </CardTitle>
              {!table.error && (
                <Badge variant={table.isFluid ? "secondary" : "outline"}>
                  {table.isFluid ? "Fluid Scaling" : "Fixed Size"}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-1.5">
              <Label htmlFor="rfc-preview-text">Preview Sample Text</Label>
              <Input
                id="rfc-preview-text"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
              />
            </div>

            {table.error ? (
              <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                {table.error}
              </div>
            ) : (
              <div className="space-y-2.5">
                {table.rows.map((row) => (
                  <div
                    key={row.viewport}
                    data-testid={`bp-${row.viewport}`}
                    className="rounded-lg border p-3"
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium">
                        {row.label} ({row.viewport}px)
                      </span>
                      <div className="flex items-center gap-2">
                        {row.warning && (
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {row.warning}
                          </span>
                        )}
                        <Badge variant="outline" className="font-mono">
                          {row.px}px · {row.rem}rem
                        </Badge>
                      </div>
                    </div>
                    <p
                      className="text-foreground truncate"
                      style={{ fontSize: `${Math.min(row.px, 48)}px` }}
                    >
                      {sampleText}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
