"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  analyzeKeywordDensity,
  keywordsToCsv,
} from "@/lib/tools/writing-analysis"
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
import { Search, Target } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "SEO Article",
    text: "Client-side developer tools process JSON formatting, regex testing, and image compression locally inside your browser. By keeping sensitive configuration files off third-party servers, client-side developer tools eliminate data exposure while giving engineering teams instant offline performance.",
  },
  {
    label: "Product Copy",
    text: "Fast static websites load images quickly and preserve core web vitals. Static site optimization combines lightweight stylesheets, responsive images, and minimal client scripts.",
  },
]

export function KeywordDensity() {
  const [text, setText] = useState(SAMPLES[0].text)
  const [targetKeyword, setTargetKeyword] = useState("developer tools")
  const [excludeStopwords, setExcludeStopwords] = useState(true)
  const [gramSize, setGramSize] = useState<1 | 2 | 3>(1)

  const report = useMemo(
    () =>
      analyzeKeywordDensity(text, {
        excludeStopwords,
        targetKeyword,
      }),
    [text, excludeStopwords, targetKeyword]
  )

  const activeRows =
    gramSize === 1
      ? report.unigrams
      : gramSize === 2
        ? report.bigrams
        : report.trigrams

  const csvExport = useMemo(() => keywordsToCsv(activeRows), [activeRows])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Keyword Density & N-Gram Analyzer"
      description="Inspect 1-word, 2-word, and 3-word phrase frequency, TF density %, stopword filtering, and target keyword stuffing warnings"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex min-w-[220px] flex-1 items-center gap-2">
            <Label htmlFor="kd-target" className="text-sm whitespace-nowrap">
              Target Keyword
            </Label>
            <Input
              id="kd-target"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder="e.g. developer tools"
              className="max-w-xs text-sm"
            />
          </div>

          <Button
            type="button"
            size="sm"
            variant={excludeStopwords ? "secondary" : "outline"}
            onClick={() => setExcludeStopwords((prev) => !prev)}
          >
            {excludeStopwords ? "Stopwords Filtered" : "Including Stopwords"}
          </Button>

          <CopyButton text={csvExport} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Article / Page Text"
            ariaLabel="Keyword Density Input"
            value={text}
            onChange={setText}
            placeholder="Paste article copy, landing page HTML text, or blog draft..."
            samples={SAMPLES}
          />

          <div className="space-y-4">
            {report.targetCheck && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Target className="h-4 w-4" />
                    Target Keyword Check
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-2 pt-0 text-sm">
                  <span>
                    &ldquo;{report.targetCheck.keyword}&rdquo;:{" "}
                    <strong className="font-mono">
                      {report.targetCheck.count}
                    </strong>{" "}
                    matches ({report.targetCheck.densityPercent}%)
                  </span>
                  <Badge
                    variant={
                      report.targetCheck.status === "high"
                        ? "destructive"
                        : report.targetCheck.status === "optimal"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {report.targetCheck.status === "high"
                      ? "Over-optimized (>2.5%)"
                      : report.targetCheck.status === "optimal"
                        ? "Optimal (0.5%–2.5%)"
                        : report.targetCheck.status === "low"
                          ? "Low (<0.5%)"
                          : "Not Found"}
                  </Badge>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Search className="h-5 w-5" />
                    N-Gram Frequency ({report.uniqueWords} unique /{" "}
                    {report.totalWords} total)
                  </CardTitle>
                  <div className="flex gap-1.5">
                    {([1, 2, 3] as const).map((size) => (
                      <Button
                        key={size}
                        type="button"
                        size="sm"
                        variant={gramSize === size ? "secondary" : "outline"}
                        onClick={() => setGramSize(size)}
                      >
                        {size}-gram
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {activeRows.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    Enter longer text to generate {gramSize}-gram phrases.
                  </p>
                ) : (
                  <div className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
                    {activeRows.map((row) => (
                      <div
                        key={row.phrase}
                        className="bg-muted/30 flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-xs"
                      >
                        <span className="truncate font-medium">
                          {row.phrase}
                        </span>
                        <div className="flex shrink-0 items-center gap-2 font-mono">
                          <Badge variant="outline">{row.count}x</Badge>
                          <span className="text-muted-foreground w-14 text-right">
                            {row.densityPercent}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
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
