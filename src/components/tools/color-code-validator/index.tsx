"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateColorCode } from "@/lib/tools/color-lab"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { AlertCircle, CheckCircle } from "@/components/icons"

export function ColorCodeValidator() {
  const [input, setInput] = useState("oklch(0.62 0.21 255)")

  const result = useMemo(() => validateColorCode(input), [input])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Color Code Validator"
      description="Validate CSS HEX, RGB(A), HSL(A), OKLCH, LAB, and named colors with instant normalized format conversions"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            "#2563eb",
            "rgba(16, 185, 129, 0.8)",
            "hsl(210, 90%, 55%)",
            "oklch(0.62 0.21 255)",
            "rebeccapurple",
          ].map((preset) => (
            <Button
              key={preset}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setInput(preset)}
            >
              {preset}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">CSS Color Expression</CardTitle>
                <Badge variant={result.valid ? "default" : "destructive"}>
                  {result.valid ? result.detectedFormat : "Invalid"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ccv-input">Color Code</Label>
                <Input
                  id="ccv-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter HEX, rgb(), hsl(), oklch(), or named color..."
                  className="font-mono"
                />
              </div>

              {result.valid ? (
                <div className="bg-secondary/30 flex items-center gap-3 rounded-md border p-3">
                  <span
                    className="border-border h-10 w-10 shrink-0 rounded border"
                    style={{ backgroundColor: result.hex }}
                  />
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <span>Valid {result.detectedFormat} color</span>
                  </div>
                </div>
              ) : (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border p-3 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{result.error}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Normalized Outputs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "HEX", value: result.hex },
                { label: "RGB", value: result.rgb },
                { label: "HSL", value: result.hsl },
              ].map((row) => (
                <div
                  key={row.label}
                  className="border-border flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                >
                  <span className="text-muted-foreground font-medium">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">
                      {row.value || "—"}
                    </span>
                    <CopyButton text={row.value} size="sm" variant="ghost" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
