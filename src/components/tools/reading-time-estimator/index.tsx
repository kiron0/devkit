"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatReadableDuration } from "@/lib/tools/text-metrics"
import { analyzeReadingStats } from "@/lib/tools/text-transforms"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_ARTICLE = `Software architecture succeeds when modules communicate through explicit contracts. Teams ship faster because each piece can be verified on its own without decoding implicit side effects across distant files.

Short, plain sentences make documentation welcoming for newcomers while keeping seasoned engineers aligned during stressful incident response.`

export function ReadingTimeEstimator() {
  const [text, setText] = useState(SAMPLE_ARTICLE)
  const [readWpm, setReadWpm] = useState(200)
  const [speakWpm, setSpeakWpm] = useState(130)

  const stats = useMemo(
    () => analyzeReadingStats(text, readWpm, speakWpm),
    [text, readWpm, speakWpm]
  )

  const features = getCommonFeatures(["REAL_TIME", "CUSTOMIZABLE", "PRIVACY"])

  return (
    <ToolLayout
      title="Reading & Speaking Time Estimator"
      description="Estimate silent reading and public speaking times at custom WPM speeds alongside Flesch-Kincaid readability scores"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="read-wpm" className="text-sm whitespace-nowrap">
              Reading WPM
            </Label>
            <Input
              id="read-wpm"
              type="number"
              min={50}
              max={600}
              value={readWpm}
              onChange={(e) => setReadWpm(Number(e.target.value) || 200)}
              className="w-24 font-mono"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="speak-wpm" className="text-sm whitespace-nowrap">
              Speaking WPM
            </Label>
            <Input
              id="speak-wpm"
              type="number"
              min={50}
              max={300}
              value={speakWpm}
              onChange={(e) => setSpeakWpm(Number(e.target.value) || 130)}
              className="w-24 font-mono"
            />
          </div>

          <Button variant="outline" onClick={() => setText(SAMPLE_ARTICLE)}>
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

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">Reading Time</div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {formatReadableDuration(stats.readingSeconds)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">Speaking Time</div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {formatReadableDuration(stats.speakingSeconds)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">Flesch Ease</div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {stats.fleschEase}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">Grade Level</div>
              <div className="mt-1 font-mono text-2xl font-semibold">
                {stats.gradeLevel}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg">Content</CardTitle>
              <div className="flex min-w-0 flex-wrap gap-2">
                <Badge
                  variant="outline"
                  className="font-mono text-xs whitespace-normal"
                >
                  {stats.words} words • {stats.sentences} sentences •{" "}
                  {stats.syllables} syllables
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {stats.readabilityLabel}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your blog post, speech script, or documentation..."
              className="min-h-[260px] text-sm"
            />
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
