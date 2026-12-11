"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  analyzePlainLanguage,
  applyPlainLanguageFixes,
  type PlainIssueCategory,
} from "@/lib/tools/writing-analysis"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Check, CheckCircle } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "Corporate Jargon",
    text: "At this point in time, we actually want to leverage synergy and do a deep dive prior to our advance planning session. Please utilize this free gift in order to make a decision.",
  },
  {
    label: "Crisp Plain English",
    text: "Now we want to collaborate and review our planning options before the meeting. Please use this guide to decide.",
  },
]

const CATEGORY_LABELS: Record<PlainIssueCategory, string> = {
  buzzword: "Buzzword",
  redundancy: "Redundancy",
  filler: "Filler",
  nominalization: "Complex Phrasing",
}

export function PlainLanguageChecker() {
  const [text, setText] = useState(SAMPLES[0].text)
  const [filter, setFilter] = useState<"all" | PlainIssueCategory>("all")

  const report = useMemo(() => analyzePlainLanguage(text), [text])
  const visibleIssues = useMemo(
    () =>
      filter === "all"
        ? report.issues
        : report.issues.filter((issue) => issue.category === filter),
    [report.issues, filter]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  const handleApplyAll = () => {
    if (report.issues.length === 0) return
    setText(applyPlainLanguageFixes(text, report.issues))
  }

  return (
    <ToolLayout
      title="Plain Language & Buzzword Checker"
      description="Flag corporate buzzwords, redundant pleonasms, filler hedges, and wordy legalese with one-click plain-English replacements"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            type="button"
            size="sm"
            variant={filter === "all" ? "secondary" : "outline"}
            onClick={() => setFilter("all")}
          >
            All ({report.issues.length})
          </Button>
          {(Object.keys(CATEGORY_LABELS) as PlainIssueCategory[]).map((cat) => (
            <Button
              key={cat}
              type="button"
              size="sm"
              variant={filter === cat ? "secondary" : "outline"}
              onClick={() => setFilter(cat)}
            >
              {CATEGORY_LABELS[cat]} ({report.counts[cat]})
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            onClick={handleApplyAll}
            disabled={report.issues.length === 0}
          >
            <Check className="h-4 w-4" />
            Simplify All ({report.issues.length})
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="Source Text"
            ariaLabel="Plain Language Text Input"
            value={text}
            onChange={setText}
            placeholder="Paste emails, product docs, or marketing copy to simplify..."
            samples={SAMPLES}
          />

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CheckCircle className="h-5 w-5" />
                  Clarity Suggestions
                </CardTitle>
                <Badge data-testid="clarity-score" variant="secondary">
                  Clarity: {report.clarityScore}/100
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {visibleIssues.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Clean prose! No matching buzzwords, redundancies, or wordy
                  phrases in this filter.
                </p>
              ) : (
                <div className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
                  {visibleIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="bg-muted/30 flex items-center justify-between gap-3 rounded-md border p-2.5 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline">
                            {CATEGORY_LABELS[issue.category]}
                          </Badge>
                          <span className="font-medium line-through opacity-75">
                            {issue.match}
                          </span>
                          <span>→</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {issue.replacement || "(remove)"}
                          </span>
                        </div>
                        <p className="text-muted-foreground">{issue.reason}</p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setText(applyPlainLanguageFixes(text, [issue]))
                        }
                      >
                        Apply
                      </Button>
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
