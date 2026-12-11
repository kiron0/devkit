"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateHtmlDocument } from "@/lib/tools/validators"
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

const VALID_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Sample Page</title>
  </head>
  <body>
    <main id="app">
      <img src="/logo.png" alt="DevKit logo" />
      <p>Ready for production.</p>
    </main>
  </body>
</html>`

const BROKEN_HTML = `<html lang="en">
  <body>
    <div id="dup"><span>Unclosed span</div>
    <div id="dup">Missing alt <img src="/a.png"></div>
  </body>`

export function HtmlValidator() {
  const [html, setHtml] = useState(VALID_HTML)

  const report = useMemo(() => validateHtmlDocument(html), [html])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="HTML Validator"
      description="Inspect HTML nesting, void tags, duplicate element IDs, DOCTYPE presence, and missing alt/lang attributes"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setHtml(VALID_HTML)}>
            <FileText className="h-4 w-4" />
            Valid Sample
          </Button>
          <Button variant="outline" onClick={() => setHtml(BROKEN_HTML)}>
            <AlertTriangle className="h-4 w-4" />
            Broken Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setHtml("")}
            disabled={!html}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">HTML Input</CardTitle>
                <Badge variant="outline" className="font-mono text-xs">
                  {report.tagCount} tags
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder="Paste HTML markup..."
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
                    ? "Valid HTML"
                    : `${report.errors.length} Error(s)`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.errors.length === 0 && report.warnings.length === 0 ? (
                <div className="bg-secondary/30 flex items-center gap-2 rounded-md border p-4 text-sm">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span>No structural errors or warnings detected.</span>
                </div>
              ) : (
                <>
                  {report.errors.map((e, idx) => (
                    <div
                      key={`err-${idx}`}
                      className="border-destructive/40 bg-destructive/10 flex items-start gap-2 rounded-md border p-3 text-sm"
                    >
                      <AlertCircle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <span className="font-mono text-xs font-semibold">
                          Line {e.line}:{" "}
                        </span>
                        <span>{e.message}</span>
                      </div>
                    </div>
                  ))}
                  {report.warnings.map((w, idx) => (
                    <div
                      key={`warn-${idx}`}
                      className="border-border bg-secondary/40 flex items-start gap-2 rounded-md border p-3 text-sm"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      <div>
                        <span className="font-mono text-xs font-semibold">
                          Line {w.line}:{" "}
                        </span>
                        <span>{w.message}</span>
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
