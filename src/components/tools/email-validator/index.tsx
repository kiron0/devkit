"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateEmailAddress } from "@/lib/tools/validators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  AlertCircle,
  CheckCircle,
  FileText,
  RotateCcw,
} from "@/components/icons"

const SAMPLE_EMAILS = `alice+work@gmail.com
bob@gmial.com
admin@company.co
throwaway@mailinator.com
bad@@example`

export function EmailValidator() {
  const [input, setInput] = useState(SAMPLE_EMAILS)

  const results = useMemo(
    () =>
      input
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map(validateEmailAddress),
    [input]
  )

  const validCount = results.filter((r) => r.valid).length
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Email Validator"
      description="Validate single or batch email addresses, detect common domain typos, flag disposable domains, and identify role-based or subaddressed accounts"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE_EMAILS)}>
            <FileText className="h-4 w-4" />
            Sample Batch
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <div className="ml-auto flex gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              Valid: {validCount} / {results.length}
            </Badge>
          </div>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Email Address(es)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter one or more emails (one per line)..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Verification Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {results.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Enter an email address to validate.
                </p>
              ) : (
                results.map((r, idx) => (
                  <div
                    key={`${r.email}-${idx}`}
                    className="bg-secondary/25 space-y-1.5 rounded-md border p-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-medium">
                        {r.valid ? (
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <AlertCircle className="text-destructive h-4 w-4" />
                        )}
                        <span>{r.email}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant={r.valid ? "default" : "destructive"}>
                          {r.valid ? "Valid" : "Invalid"}
                        </Badge>
                        {r.isDisposable && (
                          <Badge variant="secondary">Disposable</Badge>
                        )}
                        {r.isRoleBased && (
                          <Badge variant="outline">Role Account</Badge>
                        )}
                        {r.hasSubaddress && (
                          <Badge variant="outline">+Subaddress</Badge>
                        )}
                      </div>
                    </div>
                    {r.suggestedFix && (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        Did you mean {r.suggestedFix}?
                      </p>
                    )}
                    {r.error && (
                      <p className="text-destructive text-xs">{r.error}</p>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
