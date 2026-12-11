"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzePassiveVoice } from "@/lib/tools/writing-analysis"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { AlertTriangle, CheckCircle } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "Passive Heavy",
    text: "The release notes were written by the platform team yesterday. Several configuration files were deleted during migration, and the database password was rotated after the incident was reported. Engineers deployed the hotfix before midnight.",
  },
  {
    label: "Active Voice",
    text: "The platform team wrote the release notes yesterday. They cleaned up stale configuration files and rotated the database password immediately.",
  },
]

function renderHighlightedSentence(sentence: string, phrases: string[]) {
  if (phrases.length === 0) return sentence
  const escaped = phrases
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")
  const parts = sentence.split(new RegExp(`(${escaped})`, "gi"))
  return parts.map((part, idx) =>
    phrases.some((p) => p.toLowerCase() === part.toLowerCase()) ? (
      <mark
        key={`${part}-${idx}`}
        className="rounded bg-amber-500/25 px-1 font-medium text-foreground"
      >
        {part}
      </mark>
    ) : (
      <span key={`${part}-${idx}`}>{part}</span>
    )
  )
}

export function PassiveVoiceDetector() {
  const [text, setText] = useState(SAMPLES[0].text)
  const report = useMemo(() => analyzePassiveVoice(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Passive Voice Detector"
      description="Detect auxiliary + past participle passive constructions, measure passive ratio %, and review highlighted sentences offline"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Draft Text"
            ariaLabel="Passive Voice Text Input"
            value={text}
            onChange={setText}
            placeholder="Paste draft text to spot passive voice constructions..."
            samples={SAMPLES}
          />

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  {report.passiveSentences > 0 ? (
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                  )}
                  Passive Constructions
                </CardTitle>
                <div className="flex gap-2">
                  <Badge
                    data-testid="passive-percent"
                    variant={
                      report.passivePercent > 25 ? "destructive" : "secondary"
                    }
                  >
                    {report.passivePercent}% passive ({report.passiveSentences}/
                    {report.totalSentences})
                  </Badge>
                  <Badge variant="outline">{report.totalMatches} hits</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {report.items.length === 0 ? (
                <div className="bg-muted/30 rounded-md border p-4 text-sm text-muted-foreground">
                  No passive voice phrases detected. Aim for ≤15% passive
                  sentences in technical docs and UI copy.
                </div>
              ) : (
                <div className="max-h-[320px] space-y-2.5 overflow-y-auto pr-1">
                  {report.items.map((item) => (
                    <div
                      key={item.sentenceIndex}
                      className="bg-muted/30 space-y-1.5 rounded-md border p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">
                          Sentence #{item.sentenceIndex}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {item.matches.map((m, idx) => (
                            <Badge key={`${m}-${idx}`} variant="outline">
                              {m}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <p className="leading-relaxed">
                        {renderHighlightedSentence(item.sentence, item.matches)}
                      </p>
                      <p className="text-muted-foreground">
                        Tip: Name who performed the action as the subject of the
                        sentence.
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
