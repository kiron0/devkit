"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeTextAccessibility } from "@/lib/tools/writing-analysis"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { CheckCircle, ShieldCheck } from "@/components/icons"
import {
  TextAnalyzerCard,
  type TextSampleOption,
} from "@/components/tools/shared/text-analyzer-card"

const SAMPLES: TextSampleOption[] = [
  {
    label: "Needs A11y Polish",
    text: "PLEASE CLICK HERE NOW! Our RBAC workflow updates the SLA threshold 🚀🚀🚀🚀 and runs a quick sanity check against the master whitelist before provisioning.",
  },
  {
    label: "Accessible Copy",
    text: "Review the Role-Based Access Control (RBAC) guide before updating your allowlist settings. Clear labels help screen readers announce links accurately.",
  },
]

export function TextAccessibilityChecker() {
  const [text, setText] = useState(SAMPLES[0].text)
  const report = useMemo(() => analyzeTextAccessibility(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Text Accessibility Checker"
      description="Audit WCAG AAA reading level, ambiguous CTA phrases, unexpanded acronyms, ALL-CAPS blocks, emoji runs, and inclusive terms"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TextAnalyzerCard
            title="UI Copy / Documentation"
            ariaLabel="Accessibility Text Input"
            value={text}
            onChange={setText}
            placeholder="Paste UI copy, documentation, or email newsletters to audit text accessibility..."
            samples={SAMPLES}
          />

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ShieldCheck className="h-5 w-5" />
                  Accessibility Audit
                </CardTitle>
                <div className="flex gap-2">
                  <Badge data-testid="a11y-score" variant="secondary">
                    Score: {report.score}/100
                  </Badge>
                  <Badge
                    variant={report.wcagAaaPass ? "outline" : "destructive"}
                  >
                    Grade {report.gradeLevel}{" "}
                    {report.wcagAaaPass ? "(WCAG AAA OK)" : "(> Grade 9)"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {report.issues.length === 0 ? (
                <div className="bg-muted/30 flex items-center gap-2 rounded-md border p-4 text-sm">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span>
                    All deterministic text accessibility checks passed cleanly.
                  </span>
                </div>
              ) : (
                <div className="max-h-[320px] space-y-2.5 overflow-y-auto pr-1">
                  {report.issues.map((issue, idx) => (
                    <div
                      key={`${issue.category}-${idx}`}
                      className="bg-muted/30 space-y-1 rounded-md border p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{issue.category}</span>
                        <Badge
                          variant={
                            issue.severity === "warning"
                              ? "destructive"
                              : "outline"
                          }
                        >
                          {issue.excerpt}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground">
                        {issue.recommendation}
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
