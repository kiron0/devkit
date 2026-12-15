"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeSecurityHeaders } from "@/lib/tools/web-security"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"
import { EmptyOutput, FindingList } from "@/components/tools/shared/tool-panels"

const SAMPLE = `HTTP/2 200
server: nginx/1.24.0
content-type: text/html; charset=utf-8
strict-transport-security: max-age=31536000
content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.example.com; img-src * data:
x-frame-options: SAMEORIGIN
x-powered-by: Express
access-control-allow-origin: *
set-cookie: session=abc123; Path=/; HttpOnly
set-cookie: __Host-csrf=xyz; Path=/; Secure; HttpOnly; SameSite=Strict`

const GRADE_STYLE: Record<string, string> = {
  "A+": "bg-emerald-600 text-white",
  A: "bg-emerald-600 text-white",
  B: "bg-lime-600 text-white",
  C: "bg-amber-500 text-black",
  D: "bg-orange-600 text-white",
  F: "bg-red-600 text-white",
}

export function SecurityHeadersAnalyzer() {
  const [input, setInput] = useState(SAMPLE)
  const report = useMemo(
    () => (input.trim() ? analyzeSecurityHeaders(input) : null),
    [input]
  )

  const ordered = report
    ? [...report.findings].sort(
        (a, b) =>
          ["fail", "warn", "info", "pass"].indexOf(a.level) -
          ["fail", "warn", "info", "pass"].indexOf(b.level)
      )
    : []
  const counts = report
    ? (["fail", "warn", "info", "pass"] as const).map(
        (l) => [l, report.findings.filter((f) => f.level === l).length] as const
      )
    : []

  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])

  return (
    <ToolLayout
      title="HTTP Security Headers Analyzer"
      description="Paste response headers from DevTools or curl -I to grade HSTS, CSP, clickjacking, MIME sniffing, referrer, CORS, and cookie settings, with the exact header to add for each gap"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE)}>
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Response headers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              <Textarea
                aria-label="Response headers"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[360px] font-mono text-xs"
                spellCheck={false}
              />
              <p className="text-muted-foreground text-xs">
                Get them with{" "}
                <code className="font-mono">curl -sI https://your.site</code> or
                DevTools, Network tab, Response Headers.
              </p>
            </CardContent>
          </Card>
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-lg">Report</CardTitle>
                {report && (
                  <div className="flex items-center gap-2">
                    {counts.map(([l, n]) => (
                      <Badge key={l} variant="outline">
                        {n} {l}
                      </Badge>
                    ))}
                    <span
                      className={`rounded-md px-3 py-1 font-mono text-lg font-bold ${GRADE_STYLE[report.grade]}`}
                      aria-label={`Grade ${report.grade}`}
                    >
                      {report.grade}
                    </span>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {report ? (
                <FindingList items={ordered} />
              ) : (
                <EmptyOutput>Paste headers to analyze them</EmptyOutput>
              )}
            </CardContent>
          </Card>
        </div>
        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
