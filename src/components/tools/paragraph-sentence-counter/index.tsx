"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeParagraphsSentences } from "@/lib/tools/text-transforms"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_PROSE = `Keep functions small. Focus on one clear responsibility per module.

Long paragraphs overwhelm readers when complex branching logic lacks concrete visual examples? Always break dense concepts into digestible blocks.`

export function ParagraphSentenceCounter() {
  const [text, setText] = useState(SAMPLE_PROSE)

  const stats = useMemo(() => analyzeParagraphsSentences(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Paragraph & Sentence Counter"
      description="Analyze paragraph count, sentence structure, averages per block, and longest/shortest sentences"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setText(SAMPLE_PROSE)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setText("")}
            disabled={!text}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: "Paragraphs", value: stats.paragraphs },
            { label: "Sentences", value: stats.sentences },
            { label: "Words", value: stats.words },
            { label: "Avg Words/Sent", value: stats.avgWordsPerSentence },
            { label: "Avg Sent/Para", value: stats.avgSentencesPerParagraph },
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="p-4">
                <div className="text-muted-foreground text-xs">
                  {item.label}
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold">
                  {item.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Text Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste paragraphs and sentences to inspect block structure..."
                className="min-h-[260px] text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Sentence Extremes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  Longest Sentence ({stats.longestSentence?.words ?? 0} words)
                </div>
                <p className="mt-1 text-xs leading-relaxed">
                  {stats.longestSentence?.text || "—"}
                </p>
              </div>
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  Shortest Sentence ({stats.shortestSentence?.words ?? 0} words)
                </div>
                <p className="mt-1 text-xs leading-relaxed">
                  {stats.shortestSentence?.text || "—"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
