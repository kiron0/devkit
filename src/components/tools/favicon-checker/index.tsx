"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { auditFaviconHead } from "@/lib/tools/validators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { CheckCircle, FileText, RotateCcw, XCircle } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_HEAD = `<head>
  <link rel="icon" href="/favicon.ico" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <meta name="theme-color" content="#09090b" />
</head>`

export function FaviconChecker() {
  const [headHtml, setHeadHtml] = useState(SAMPLE_HEAD)

  const audit = useMemo(() => auditFaviconHead(headHtml), [headHtml])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Favicon Checker"
      description="Audit HTML <head> snippets for standard icons, vector SVG favicons, Apple touch icons, PWA manifests, and theme-color metadata"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setHeadHtml(SAMPLE_HEAD)}>
            <FileText className="h-4 w-4" />
            Sample &lt;head&gt;
          </Button>
          <Button
            variant="outline"
            onClick={() => setHeadHtml("")}
            disabled={!headHtml}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <Badge variant="secondary" className="ml-auto font-mono text-xs">
            Score: {audit.score}%
          </Badge>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">HTML &lt;head&gt; Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={headHtml}
                onChange={(e) => setHeadHtml(e.target.value)}
                placeholder="Paste your <head> HTML tags..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Checklist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {audit.checks.map((c) => (
                <div
                  key={c.id}
                  className="bg-secondary/25 flex items-start justify-between gap-2 rounded-md border p-3 text-sm"
                >
                  <div>
                    <div className="font-medium">{c.label}</div>
                    <div className="text-muted-foreground text-xs">
                      {c.detail}
                    </div>
                  </div>
                  {c.found ? (
                    <Badge variant="default" className="shrink-0 gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Found
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="shrink-0 gap-1">
                      <XCircle className="h-3 w-3" />
                      Missing
                    </Badge>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                Recommended Missing Tags
              </CardTitle>
              <CopyButton text={audit.recommendedHeadSnippet} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <CodeHighlighter language="html">
              {audit.recommendedHeadSnippet}
            </CodeHighlighter>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
