"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeReadability } from "@/lib/tools/writing-analysis"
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
    label: "Plain Guide",
    text: "Good documentation explains one idea at a time. Short sentences help readers find answers fast. Use concrete verbs and clear headings so people can scan every section with ease.",
  },
  {
    label: "Academic / Dense",
    text: "Notwithstanding the architectural sophistication inherent in distributed consensus protocols, algorithmic implementations frequently encounter non-deterministic synchronization bottlenecks when orchestrating asynchronous state transitions across geographically dispersed clusters.",
  },
]

export function ReadabilityScore() {
  const [text, setText] = useState(SAMPLES[0].text)
  const report = useMemo(() => analyzeReadability(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  const metrics = [
    { label: "Flesch Reading Ease", value: report.fleschReadingEase },
    { label: "Flesch-Kincaid Grade", value: report.fleschKincaidGrade },
    { label: "Gunning Fog Index", value: report.gunningFog },
    { label: "SMOG Grade", value: report.smog },
    { label: "Coleman-Liau Index", value: report.colemanLiau },
    { label: "Automated Readability (ARI)", value: report.ari },
  ]

  const totalSylWords =
    report.syllableDistribution.one +
    report.syllableDistribution.two +
    report.syllableDistribution.threePlus

  return (
    <ToolLayout
      title="Readability & Complexity Analyzer"
      description="Score reading ease, grade levels (Flesch-Kincaid, Gunning Fog, SMOG, Coleman-Liau, ARI), CEFR level, and dense sentences offline"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Source Text"
            ariaLabel="Readability Source Text"
            value={text}
            onChange={setText}
            placeholder="Paste an article, documentation page, or essay to score readability..."
            samples={SAMPLES}
          />

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="h-5 w-5" />
                    Readability Summary
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
                    <Badge data-testid="cefr-badge" variant="secondary">
                      CEFR {report.cefrLevel}
                    </Badge>
                    <Badge data-testid="avg-grade-badge" variant="outline">
                      Avg Grade {report.averageGradeLevel}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <div className="bg-muted/40 rounded-md border p-3">
                  <div className="text-sm font-medium">
                    {report.readingEaseLabel}
                  </div>
                  <div className="text-muted-foreground mt-1 text-xs">
                    {report.avgWordsPerSentence} words/sentence ·{" "}
                    {report.avgSyllablesPerWord} syllables/word ·{" "}
                    {report.lexicalDiversityPercent}% lexical diversity
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="bg-background rounded-md border p-2.5"
                    >
                      <div className="text-muted-foreground text-xs">
                        {metric.label}
                      </div>
                      <div className="mt-1 font-mono text-lg font-semibold">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium">
                    Syllable Breakdown ({report.words} words)
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-muted/30 rounded border p-2">
                      1 syllable: {report.syllableDistribution.one} (
                      {totalSylWords > 0
                        ? Math.round(
                            (report.syllableDistribution.one / totalSylWords) *
                              100
                          )
                        : 0}
                      %)
                    </div>
                    <div className="bg-muted/30 rounded border p-2">
                      2 syllables: {report.syllableDistribution.two}
                    </div>
                    <div className="bg-muted/30 rounded border p-2">
                      3+ syllables: {report.syllableDistribution.threePlus}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Dense / Long Sentences ({report.hardSentences.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {report.hardSentences.length === 0 ? (
                  <p className="text-muted-foreground text-xs">
                    No overly long or syllable-heavy sentences detected.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {report.hardSentences.slice(0, 6).map((item) => (
                      <li
                        key={item.index}
                        className="bg-muted/30 rounded border p-2.5 text-xs"
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 font-medium">
                          <span>Sentence #{item.index}</span>
                          <Badge variant="outline">{item.reason}</Badge>
                        </div>
                        <p className="text-muted-foreground">{item.text}</p>
                      </li>
                    ))}
                  </ul>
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
