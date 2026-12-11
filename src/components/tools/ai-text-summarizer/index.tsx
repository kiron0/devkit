"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { summarizeText } from "@/lib/tools/pdf-ai-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { AlignLeft, RotateCcw } from "@/components/icons"

const SAMPLE_ARTICLE = `Client-side developer utilities process sensitive code, configuration files, and credentials without uploading anything to third-party servers. By running transformations inside modern browser Web Crypto and WebAssembly APIs, engineering teams reduce security review friction while gaining instant zero-latency feedback. Deterministic offline tooling also remains usable on restricted corporate networks, flights, and air-gapped environments. Clear typography, accessible keyboard navigation, and repeatable automated test suites ensure these utilities stay reliable as software stacks evolve. Adopting local-first architecture protects user privacy by design.`

export function AiTextSummarizer() {
  const [text, setText] = useState(SAMPLE_ARTICLE)
  const [sentenceCount, setSentenceCount] = useState(2)
  const [mode, setMode] = useState<"paragraph" | "bullets">("paragraph")

  const result = useMemo(
    () => summarizeText(text, { sentences: sentenceCount, mode }),
    [text, sentenceCount, mode]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="AI Text Summarizer"
      description="Extract key sentences using TF-IDF scoring, lead weighting, and keyword ranking completely offline in your browser"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="sum-count" className="text-sm whitespace-nowrap">
              Key Sentences
            </Label>
            <Input
              id="sum-count"
              type="number"
              min={1}
              max={10}
              value={sentenceCount}
              onChange={(e) => {
                const parsed = Number(e.target.value)
                setSentenceCount(
                  Number.isFinite(parsed) && parsed >= 1
                    ? Math.min(10, Math.floor(parsed))
                    : 2
                )
              }}
              className="w-[75px]"
            />
          </div>

          <Button
            size="sm"
            variant={mode === "paragraph" ? "secondary" : "outline"}
            onClick={() => setMode("paragraph")}
          >
            Paragraph
          </Button>
          <Button
            size="sm"
            variant={mode === "bullets" ? "secondary" : "outline"}
            onClick={() => setMode("bullets")}
          >
            Bullet Points
          </Button>

          <Button variant="outline" onClick={() => setText(SAMPLE_ARTICLE)}>
            Sample Article
          </Button>
          <Button
            variant="outline"
            onClick={() => setText("")}
            disabled={!text}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={result.summary} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlignLeft className="h-5 w-5" />
                  Source Text
                </CardTitle>
                <Badge variant="outline">{result.originalWords} words</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Article Text Input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste article, release notes, or meeting transcript..."
                className="min-h-[240px] text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Extracted Summary</CardTitle>
                <Badge variant="secondary" data-testid="sum-stats">
                  {result.summaryWords} words ({result.compressionPercent}%
                  shorter)
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="Summary Output"
                readOnly
                value={result.summary}
                className="min-h-[180px] text-sm"
              />
              {result.keywords.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-muted-foreground text-xs">Topics:</span>
                  {result.keywords.map((kw) => (
                    <Badge key={kw} variant="outline" className="text-xs">
                      {kw}
                    </Badge>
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
