"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateCss } from "@/lib/tools/css-analysis"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  FileText,
  RotateCcw,
} from "@/components/icons"

const VALID_SAMPLE = `.card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 24px;
  border-radius: 12px;
}`

const BROKEN_SAMPLE = `.card {
  display: flex
  color: #111;
  colr: #222;
`

export function CssValidator() {
  const [css, setCss] = useState(VALID_SAMPLE)

  const report = useMemo(() => validateCss(css), [css])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="CSS Validator"
      description="Check CSS syntax for unclosed braces or strings, missing semicolons, duplicate properties, and unknown declarations"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setCss(VALID_SAMPLE)}>
            <FileText className="h-4 w-4" />
            Valid Sample
          </Button>
          <Button variant="outline" onClick={() => setCss(BROKEN_SAMPLE)}>
            <AlertTriangle className="h-4 w-4" />
            Error Sample
          </Button>
          <Button variant="outline" onClick={() => setCss("")} disabled={!css}>
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">CSS Source</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    {report.ruleCount} rules
                  </Badge>
                  <Badge variant="outline" className="font-mono text-xs">
                    {report.declarationCount} decls
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={css}
                onChange={(e) => setCss(e.target.value)}
                placeholder="Paste CSS to validate syntax and property names..."
                className="min-h-[300px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Validation Diagnostics
                </CardTitle>
                <Badge variant={report.valid ? "default" : "destructive"}>
                  {report.valid
                    ? "Valid CSS"
                    : `${report.errors.length} Error(s)`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.errors.length === 0 && report.warnings.length === 0 ? (
                <div className="bg-secondary/30 flex items-center gap-2 rounded-md border p-4 text-sm">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span>No syntax errors or warnings found.</span>
                </div>
              ) : (
                <>
                  {report.errors.map((err, i) => (
                    <div
                      key={`err-${i}`}
                      className="border-destructive/40 bg-destructive/10 flex items-start gap-2 rounded-md border p-3 text-sm"
                    >
                      <AlertCircle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <span className="font-mono text-xs font-semibold">
                          Line {err.line}:{" "}
                        </span>
                        <span>{err.message}</span>
                      </div>
                    </div>
                  ))}
                  {report.warnings.map((warn, i) => (
                    <div
                      key={`warn-${i}`}
                      className="border-border bg-secondary/40 flex items-start gap-2 rounded-md border p-3 text-sm"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      <div>
                        <span className="font-mono text-xs font-semibold">
                          Line {warn.line}:{" "}
                        </span>
                        <span>{warn.message}</span>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
