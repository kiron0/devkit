"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeSentiment } from "@/lib/tools/pdf-ai-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { RotateCcw, Zap } from "@/components/icons"

const SAMPLES = [
  {
    label: "Positive Launch",
    text: "The new release is super fast, reliable, and intuitive! Our team is really happy with how clean the workflow feels.",
  },
  {
    label: "Negative Bug Report",
    text: "The export dialog crashed twice and feels terribly slow. This update is frustrating and broken.",
  },
  {
    label: "Mixed / Negation",
    text: "The UI is not bad at all, but startup times are somewhat disappointing.",
  },
]

export function AiSentimentAnalyzer() {
  const [text, setText] = useState(SAMPLES[0].text)

  const analysis = useMemo(() => analyzeSentiment(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="AI Sentiment Analyzer"
      description="Analyze overall polarity, confidence, negation scopes, and per-sentence sentiment breakdown locally in your browser"
    >
      <div className="space-y-6">
        <ToolControls>
          {SAMPLES.map((s) => (
            <Button
              key={s.label}
              size="sm"
              variant="outline"
              onClick={() => setText(s.text)}
            >
              {s.label}
            </Button>
          ))}
          <Button
            variant="outline"
            onClick={() => setText("")}
            disabled={!text}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Zap className="h-5 w-5" />
                Input Text
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Sentiment Text Input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste a review, feedback message, or article excerpt..."
                className="min-h-[220px] text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Sentiment Breakdown</CardTitle>
                <div className="flex gap-2">
                  <Badge
                    data-testid="sentiment-label"
                    variant={
                      analysis.label === "Positive"
                        ? "secondary"
                        : analysis.label === "Negative"
                          ? "destructive"
                          : "outline"
                    }
                  >
                    {analysis.label} ({analysis.score})
                  </Badge>
                  <Badge variant="outline">
                    {analysis.confidence}% confidence
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="flex flex-wrap gap-2">
                {analysis.positiveHits.map((w) => (
                  <Badge key={`pos-${w}`} variant="secondary">
                    + {w}
                  </Badge>
                ))}
                {analysis.negativeHits.map((w) => (
                  <Badge key={`neg-${w}`} variant="destructive">
                    - {w}
                  </Badge>
                ))}
              </div>

              <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
                {analysis.sentences.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm"
                  >
                    <span>{s.text}</span>
                    <Badge variant="outline" className="shrink-0">
                      {s.label} ({s.score})
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
