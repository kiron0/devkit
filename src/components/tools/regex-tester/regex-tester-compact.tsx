"use client"

import { useState } from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { useRegex } from "@/hooks/use-regex"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { EmptyState } from "@/components/common"
import { ExternalLink, Hash, Mail, Phone, Regex } from "@/components/icons"

import { MatchDisplay } from "./match-display"
import { MatchStats } from "./match-stats"
import { PatternInput } from "./pattern-input"
import { TestStringInput } from "./test-string-input"

interface RegexTesterCompactProps {
  debounceMs?: number
  className?: string
}

export function RegexTesterCompact({
  debounceMs = 500,
  className,
}: RegexTesterCompactProps) {
  const {
    pattern,
    testString,
    result,
    isProcessing,
    updatePattern,
    updateTestString,
  } = useRegex(debounceMs)

  const [showResults, setShowResults] = useState(false)

  const handlePatternChange = (value: string) => {
    updatePattern(value)
    setShowResults(value.trim().length > 0)
  }

  const handleTestStringChange = (value: string) => {
    updateTestString(value)
    setShowResults(pattern.trim().length > 0)
  }

  const handleLoadExample = (patternValue: string, testValue: string) => {
    updatePattern(patternValue)
    updateTestString(testValue)
    setShowResults(patternValue.trim().length > 0)
  }

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="border-border border-b pb-4">
        <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base font-medium">
          <div className="flex items-center gap-2">
            <Regex className="text-subtle-foreground size-4 stroke-[1.5]" />
            <span>Quick regex tester</span>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5 font-mono text-xs"
          >
            <Link href="/tools/regex-tester">
              Open full tester
              <ExternalLink className="size-3.5 stroke-[1.5]" />
            </Link>
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <PatternInput
              value={pattern}
              onChange={handlePatternChange}
              placeholder="Pattern, e.g. \d+"
              showCopyButton={false}
            />
            <TestStringInput
              value={testString}
              onChange={handleTestStringChange}
              placeholder="Text to test"
              textareaClassName="resize-none min-h-[112px] font-mono text-sm"
              rows={5}
              showCopyButton={false}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Matches</Label>
            </div>

            {!showResults ? (
              <div className="border-border bg-secondary/40 rounded-[8px] border p-3">
                <EmptyState
                  title="Enter a pattern to inspect matches"
                  className="min-h-[144px]"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <MatchDisplay
                  result={result}
                  isProcessing={isProcessing}
                  showEmptyIcon={false}
                  className="min-h-[144px]"
                />
                <MatchStats result={result} showResults={showResults} />
              </div>
            )}
          </div>
        </div>

        <div className="border-border border-t pt-6">
          <div className="text-subtle-foreground mb-3 font-mono text-xs">
            Sample patterns
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Button
              variant={
                pattern === "\\b[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}\\b"
                  ? "default"
                  : "outline"
              }
              size="sm"
              onClick={() =>
                handleLoadExample(
                  "\\b[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}\\b",
                  "Contact billing@acme-cloud.io or ops@company.org"
                )
              }
              className="h-auto justify-start gap-3 p-3 text-left"
            >
              <Mail className="size-4 shrink-0 stroke-[1.5]" />
              <div className="min-w-0">
                <div className="text-xs font-medium">Email addresses</div>
                <div className="truncate font-mono text-[0.6875rem] opacity-70">
                  \b[\w.-]+@[\w.-]+\.[a-zA-Z]&#123;2,&#125;\b
                </div>
              </div>
            </Button>
            <Button
              variant={
                pattern === "\\d{3}[-.]?\\d{3}[-.]?\\d{4}"
                  ? "default"
                  : "outline"
              }
              size="sm"
              onClick={() =>
                handleLoadExample(
                  "\\d{3}[-.]?\\d{3}[-.]?\\d{4}",
                  "Primary desk: 555-123-4567, backup: 555.987.6543"
                )
              }
              className="h-auto justify-start gap-3 p-3 text-left"
            >
              <Phone className="size-4 shrink-0 stroke-[1.5]" />
              <div className="min-w-0">
                <div className="text-xs font-medium">Phone numbers</div>
                <div className="truncate font-mono text-[0.6875rem] opacity-70">
                  \d&#123;3&#125;[-.]?\d&#123;3&#125;[-.]?\d&#123;4&#125;
                </div>
              </div>
            </Button>
            <Button
              variant={pattern === "\\d+" ? "default" : "outline"}
              size="sm"
              onClick={() =>
                handleLoadExample(
                  "\\d+",
                  "Processed 42 batches in 180 ms across 4 workers"
                )
              }
              className="h-auto justify-start gap-3 p-3 text-left"
            >
              <Hash className="size-4 shrink-0 stroke-[1.5]" />
              <div className="min-w-0">
                <div className="text-xs font-medium">Integers</div>
                <div className="truncate font-mono text-[0.6875rem] opacity-70">
                  \d+
                </div>
              </div>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
