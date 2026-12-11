"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  autoFixTypos,
  checkTyposAndConsistency,
} from "@/lib/tools/writing-analysis"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { AlertCircle, Check, CheckCircle } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "Sample With Typos",
    text: "Teh color palette looks recieve ready, untill you notice the the colour contrast on an user profile. Please seperate spacing ,and balance (unclosed brackets cleanly.",
  },
  {
    label: "Clean Sample",
    text: "The color palette looks consistent across every button and card component.",
  },
]

export function TypoGrammarChecker() {
  const [text, setText] = useState(SAMPLES[0].text)
  const report = useMemo(() => checkTyposAndConsistency(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Typo & Consistency Proofreader"
      description="Catch doubled words, common misspellings, a/an article errors, mixed US/UK spelling, spacing bugs, and unclosed brackets offline"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            type="button"
            size="sm"
            onClick={() => setText(autoFixTypos(text))}
            disabled={report.issueCount === 0}
          >
            <Check className="h-4 w-4" />
            Auto-Fix Typos & Spacing
          </Button>
          <Badge variant="outline">
            US: {report.usCount} · UK: {report.ukCount}
          </Badge>
          {report.mixedLocale && (
            <Badge variant="destructive">Mixed US / UK Spelling</Badge>
          )}
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Document Text"
            ariaLabel="Typo Proofreader Input"
            value={text}
            onChange={setText}
            placeholder="Paste text to check spelling consistency, typos, and punctuation..."
            samples={SAMPLES}
          />

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  {report.issueCount === 0 ? (
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-amber-500" />
                  )}
                  Proofread Findings ({report.issueCount})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {report.issues.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No deterministic spelling, spacing, article, or bracket issues
                  detected.
                </p>
              ) : (
                <div className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
                  {report.issues.map((issue) => (
                    <div
                      key={issue.id}
                      className="bg-muted/30 space-y-1 rounded-md border p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="outline">{issue.kind}</Badge>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400">
                          {issue.suggestion}
                        </span>
                      </div>
                      <div className="font-medium">{issue.excerpt}</div>
                      <p className="text-muted-foreground">{issue.detail}</p>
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
