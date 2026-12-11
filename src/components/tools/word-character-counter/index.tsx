"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  analyzeWordCharacters,
  formatReadableDuration,
} from "@/lib/tools/text-metrics"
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
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_TEXT = `Developer productivity relies on clear naming, small functions, and deterministic feedback loops.

When a function does one job well, tests stay concise, reviews go faster, and bugs have nowhere to hide.`

export function WordCharacterCounter() {
  const [text, setText] = useState("")

  const metrics = useMemo(() => analyzeWordCharacters(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Word & Character Counter"
      description="Analyze words, characters, sentences, paragraphs, reading time, and top keyword frequency in real time"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setText(SAMPLE_TEXT)}>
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
          <CopyButton
            text={`Words: ${metrics.words}\nCharacters: ${metrics.charactersWithSpaces}\nCharacters (no spaces): ${metrics.charactersWithoutSpaces}\nSentences: ${metrics.sentences}\nParagraphs: ${metrics.paragraphs}`}
          />
        </ToolControls>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Words", value: metrics.words },
            { label: "Characters", value: metrics.charactersWithSpaces },
            { label: "No Spaces", value: metrics.charactersWithoutSpaces },
            { label: "Sentences", value: metrics.sentences },
            { label: "Paragraphs", value: metrics.paragraphs },
            { label: "Unique Words", value: metrics.uniqueWords },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="text-muted-foreground text-xs">
                  {stat.label}
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold">
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Input Text</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    Read: {formatReadableDuration(metrics.readingTimeSeconds)}
                  </Badge>
                  <Badge variant="outline" className="font-mono text-xs">
                    Speak: {formatReadableDuration(metrics.speakingTimeSeconds)}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste or type your text to analyze word and character statistics..."
                className="min-h-[280px] text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Details & Top Keywords</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-border flex items-center justify-between border-b pb-2 text-sm">
                <span className="text-muted-foreground">Avg. Word Length</span>
                <span className="font-mono font-medium">
                  {metrics.averageWordLength.toFixed(1)} chars
                </span>
              </div>
              {metrics.topKeywords.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-muted-foreground text-xs font-medium">
                    Frequent Keywords
                  </div>
                  {metrics.topKeywords.map((kw) => (
                    <div
                      key={kw.word}
                      className="bg-secondary/30 flex items-center justify-between rounded-md px-2.5 py-1.5 text-sm"
                    >
                      <span className="font-mono">{kw.word}</span>
                      <span className="text-muted-foreground font-mono text-xs">
                        {kw.count}x ({kw.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Start typing to inspect keyword density and word length.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
