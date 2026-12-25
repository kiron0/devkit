"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeSentenceVariety } from "@/lib/tools/writing-analysis"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { BarChart3 } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "Varied Pacing",
    text: "Ship faster without breaking trust. When teams test edge cases early, releases stay calm and predictable. However, manual checklists alone rarely scale across complex multi-service architectures. Therefore, automated regression suites catch subtle regressions before users ever notice them. In short, speed and safety work together.",
  },
  {
    label: "Uniform Sentences",
    text: "The service starts cleanly on port three thousand. It reads the environment file from local disk. It opens a connection pool to Postgres storage. It logs startup metrics to standard output.",
  },
]

export function SentenceVarietyAnalyzer() {
  const [text, setText] = useState(SAMPLES[0].text)
  const report = useMemo(() => analyzeSentenceVariety(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  const maxLen = Math.max(1, ...report.sentences.map((s) => s.words))

  return (
    <ToolLayout
      title="Sentence Variety & Flow Analyzer"
      description="Visualize sentence-length rhythm, opener diversity, cadence standard deviation, and discourse transition coverage"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Article / Prose Draft"
            ariaLabel="Sentence Variety Text Input"
            value={text}
            onChange={setText}
            placeholder="Paste multi-sentence text to inspect pacing and transitions..."
            samples={SAMPLES}
          />

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="h-5 w-5" />
                    Sentence Length Rhythm
                  </CardTitle>
                  <Badge data-testid="variety-stddev" variant="secondary">
                    σ = {report.stdDevWords}w · avg {report.avgWords}w
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                {report.sentences.length === 0 ? (
                  <p className="text-muted-foreground text-xs">
                    Enter text to plot sentence pacing.
                  </p>
                ) : (
                  <svg
                    viewBox="0 0 360 110"
                    className="bg-muted/20 h-28 w-full rounded-md border p-2"
                    aria-label="Sentence length rhythm chart"
                  >
                    {report.sentences.slice(0, 36).map((s, idx) => {
                      const barW = Math.max(
                        4,
                        Math.floor(
                          340 /
                            Math.max(1, report.sentences.slice(0, 36).length)
                        ) - 3
                      )
                      const barH = Math.max(
                        6,
                        Math.round((s.words / maxLen) * 86)
                      )
                      const x = 10 + idx * (barW + 3)
                      const y = 98 - barH
                      const fill =
                        s.bucket === "Short"
                          ? "#10b981"
                          : s.bucket === "Medium"
                            ? "#3b82f6"
                            : s.bucket === "Long"
                              ? "#f59e0b"
                              : "#ef4444"
                      return (
                        <rect
                          key={s.index}
                          x={x}
                          y={y}
                          width={barW}
                          height={barH}
                          rx={2}
                          fill={fill}
                        >
                          <title>
                            {`Sentence #${s.index}: ${s.words} words (${s.bucket})`}
                          </title>
                        </rect>
                      )
                    })}
                  </svg>
                )}

                <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div className="bg-muted/30 rounded border p-2">
                    Short (≤8w): <strong>{report.buckets.short}</strong>
                  </div>
                  <div className="bg-muted/30 rounded border p-2">
                    Medium (9–20w): <strong>{report.buckets.medium}</strong>
                  </div>
                  <div className="bg-muted/30 rounded border p-2">
                    Long (21–35w): <strong>{report.buckets.long}</strong>
                  </div>
                  <div className="bg-muted/30 rounded border p-2">
                    Marathon (36+w): <strong>{report.buckets.marathon}</strong>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Opener Diversity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 pt-0 text-xs">
                  {report.openerBreakdown.map((item) => (
                    <div
                      key={item.type}
                      className="flex items-center justify-between"
                    >
                      <span className="text-muted-foreground">{item.type}</span>
                      <Badge variant="outline">{item.count}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Transition Flow</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 pt-0 text-xs">
                  {report.transitionsFound.map((t) => (
                    <div
                      key={t.group}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-muted-foreground">{t.group}</span>
                      <Badge variant={t.count > 0 ? "secondary" : "outline"}>
                        {t.count}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
