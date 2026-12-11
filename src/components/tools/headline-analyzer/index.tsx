"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeHeadline } from "@/lib/tools/writing-analysis"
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
import { AlertCircle, CheckCircle, Eye, RotateCcw, TrendingUp } from "@/components/icons"

const SAMPLE_HEADLINES = [
  "7 Practical Tips to Speed Up Your Next.js Production Build",
  "How to Inspect EXIF Image Metadata Safely in Your Browser",
  "Why Client-Side Developer Utilities Protect Sensitive Secrets",
]

export function HeadlineAnalyzer() {
  const [headline, setHeadline] = useState(SAMPLE_HEADLINES[0])
  const report = useMemo(() => analyzeHeadline(headline), [headline])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Headline & SERP Title Analyzer"
      description="Score title length, Google 600px SERP truncation preview, power/emotional words, and structural hooks locally"
    >
      <div className="space-y-6">
        <ToolControls>
          {SAMPLE_HEADLINES.map((sample, idx) => (
            <Button
              key={sample}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setHeadline(sample)}
            >
              Sample {idx + 1}
            </Button>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => setHeadline("")}
            disabled={!headline}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={headline} />
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5" />
                Headline Input
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge data-testid="headline-score" variant="secondary">
                  Score: {report.score}/100 ({report.grade})
                </Badge>
                <Badge variant="outline">{report.headlineType}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <Label htmlFor="hl-input" className="text-xs">
              Title / H1 Tag
            </Label>
            <Input
              id="hl-input"
              aria-label="Headline Input"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Enter an article headline or SEO title tag..."
              className="text-base"
            />
            <div className="text-muted-foreground flex flex-wrap gap-4 font-mono text-xs">
              <span>{report.characters} chars</span>
              <span>{report.words} words</span>
              <span>
                Est. SERP width: {report.serpPixelWidth}px / 600px
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Eye className="h-5 w-5" />
                Google SERP Title Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="bg-background rounded-md border p-4">
                <div className="text-muted-foreground text-xs">
                  https://example.com › guides › optimization
                </div>
                <div
                  className="mt-1 truncate text-lg font-medium text-blue-600 dark:text-blue-400"
                  style={{ maxWidth: "600px" }}
                >
                  {headline.trim() || "Your SERP headline preview appears here"}
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  Live Google search snippet approximation with a 600px title
                  container width.
                </p>
              </div>
              <Badge
                variant={report.serpTruncated ? "destructive" : "secondary"}
              >
                {report.serpTruncated
                  ? `Likely truncated (~${report.serpPixelWidth}px > 600px)`
                  : "Fits cleanly inside 600px SERP limit"}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Headline Audit Checks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {report.checks.map((check) => (
                <div
                  key={check.label}
                  className="bg-muted/30 flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    {check.passed ? (
                      <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <AlertCircle className="text-muted-foreground h-4 w-4 shrink-0" />
                    )}
                    <span className="font-medium">{check.label}</span>
                  </div>
                  <span className="text-muted-foreground font-mono">
                    {check.detail}
                  </span>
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
