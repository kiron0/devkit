"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeTextStylometry } from "@/lib/tools/writing-analysis"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Zap } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "Uniform / Formal",
    text: "In conclusion, it is worth noting that modern infrastructure plays a pivotal role in distributed architectures. Furthermore, comprehensive observability mechanisms guarantee operational resilience. Moreover, deterministic validation demonstrates a testament to engineering rigor.",
  },
  {
    label: "Personal / Bursty",
    text: "We hit a weird bug on Friday! Our staging queue stalled for six minutes, so I grabbed a quick heap dump. Turns out an unclosed stream sat idle since Tuesday.",
  },
]

export function TextStylometryAnalyzer() {
  const [text, setText] = useState(SAMPLES[0].text)
  const report = useMemo(() => analyzeTextStylometry(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  const metrics = [
    { label: "Burstiness (CV)", value: report.burstinessCv },
    { label: "Lexical TTR", value: `${report.typeTokenRatio}%` },
    { label: "Hapax Ratio", value: `${report.hapaxRatio}%` },
    { label: "Avg Sentence", value: `${report.avgSentenceLength}w` },
    { label: "Formality Score", value: `${report.formalityScore}/100` },
    {
      label: "Assertive / Hedge",
      value: `${report.assertiveCount} / ${report.hedgingCount}`,
    },
  ]

  return (
    <ToolLayout
      title="Tone & Stylometry Analyzer"
      description="Inspect quantitative writing signals — sentence burstiness, lexical richness, formality, hedging tone, and boilerplate clichés"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Source Excerpt"
            ariaLabel="Stylometry Text Input"
            value={text}
            onChange={setText}
            placeholder="Paste an essay, email, or article to measure statistical style and tone..."
            samples={SAMPLES}
          />

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Zap className="h-5 w-5" />
                  Stylometry & Tone Profile
                </CardTitle>
                <Badge data-testid="tone-badge" variant="secondary">
                  {report.toneLabel}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="bg-muted/30 rounded-md border p-2.5"
                  >
                    <div className="text-muted-foreground text-xs">
                      {metric.label}
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-muted/20 space-y-2 rounded-md border p-3 text-xs">
                <div className="font-medium">
                  Boilerplate / Formulaic Phrases (
                  {report.boilerplateHits.length})
                </div>
                {report.boilerplateHits.length === 0 ? (
                  <p className="text-muted-foreground">
                    No common AI/template boilerplate phrases detected.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {report.boilerplateHits.map((phrase) => (
                      <Badge key={phrase} variant="outline">
                        {phrase}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <p className="text-muted-foreground text-xs">
                These metrics are transparent statistical style measurements
                (burstiness, vocabulary spread, hedging, and cliché markers), not
                a black-box authorship classifier.
              </p>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
