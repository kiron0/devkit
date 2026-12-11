"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeRepetitiveWords } from "@/lib/tools/writing-analysis"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { RefreshCw } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "Repetitive Draft",
    text: "The system processes the request quickly. The system validates every request before the request reaches storage. Storage latency matters because latency affects throughput. Throughput also stays fast when the the pipeline batches disk writes.",
  },
  {
    label: "Varied Prose",
    text: "Incoming API requests pass strict schema validation at the edge. Compact payloads then reach our distributed queue, keeping response latency low even under heavy load.",
  },
]

export function RepetitiveWordDetector() {
  const [text, setText] = useState(SAMPLES[0].text)
  const [windowWords, setWindowWords] = useState(20)

  const report = useMemo(
    () => analyzeRepetitiveWords(text, windowWords),
    [text, windowWords]
  )
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Repetitive Word & Echo Detector"
      description="Find doubled adjacent words, close-proximity word echoes, repeated sentence openers, and overused vocabulary locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="rw-window" className="text-sm whitespace-nowrap">
              Echo Window (words)
            </Label>
            <Input
              id="rw-window"
              type="number"
              min={5}
              max={60}
              value={windowWords}
              onChange={(e) => {
                const parsed = Number(e.target.value)
                setWindowWords(
                  Number.isFinite(parsed) && parsed >= 5
                    ? Math.min(60, Math.floor(parsed))
                    : 20
                )
              }}
              className="w-20 font-mono"
            />
          </div>
          <Badge variant="outline">
            {report.doubledWords.length} doubled words
          </Badge>
          <Badge variant="secondary">
            {report.proximityEchoes.length} proximity echoes
          </Badge>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Draft Text"
            ariaLabel="Repetitive Word Text Input"
            value={text}
            onChange={setText}
            placeholder="Paste draft writing to spot word echoes and accidental doubles..."
            samples={SAMPLES}
          />

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <RefreshCw className="h-4 w-4" />
                  Proximity Echoes (≤ {windowWords} words apart)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {report.proximityEchoes.length === 0 ? (
                  <p className="text-muted-foreground text-xs">
                    No close word repetitions detected within {windowWords}{" "}
                    words.
                  </p>
                ) : (
                  <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1">
                    {report.proximityEchoes.map((echo) => (
                      <div
                        key={echo.word}
                        className="bg-muted/30 flex items-center justify-between gap-2 rounded border px-3 py-2 text-xs"
                      >
                        <span className="font-medium">{echo.word}</span>
                        <div className="flex items-center gap-2 font-mono">
                          <Badge variant="outline">
                            {echo.positions.length}x total
                          </Badge>
                          <Badge variant="secondary">
                            min gap: {echo.minGap}w
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">
                    Doubled Adjacent Words ({report.doubledWords.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {report.doubledWords.length === 0 ? (
                    <p className="text-muted-foreground text-xs">None found.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {report.doubledWords.map((item, idx) => (
                        <Badge
                          key={`${item.word}-${idx}`}
                          variant="destructive"
                        >
                          {item.word} {item.word} (#{item.position})
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">
                    Repeated Sentence Starters
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {report.repeatedSentenceStarters.length === 0 ? (
                    <p className="text-muted-foreground text-xs">
                      Varied sentence openers.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {report.repeatedSentenceStarters.map((item) => (
                        <Badge key={item.starter} variant="outline">
                          &ldquo;{item.starter}...&rdquo; ({item.count}x)
                        </Badge>
                      ))}
                    </div>
                  )}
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
