"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertDomain } from "@/lib/tools/unicode-tools"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { ErrorNote, WarningList } from "@/components/tools/shared/tool-panels"

const SAMPLE = `bücher.example
xn--e1afmkfd.xn--80akhbyknj4f
ana@münchen.de
例え.テスト
pаypal.com`

export function PunycodeConverter() {
  const [input, setInput] = useState(SAMPLE)

  const results = useMemo(
    () =>
      input
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) => {
          try {
            return { line, r: convertDomain(line), error: "" }
          } catch (err) {
            return {
              line,
              r: null,
              error: err instanceof Error ? err.message : "Invalid input",
            }
          }
        }),
    [input]
  )

  const asciiAll = results.map((x) => x.r?.ascii ?? "").join("\n")
  const unicodeAll = results.map((x) => x.r?.unicode ?? "").join("\n")
  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])

  return (
    <ToolLayout
      title="Punycode / IDN Converter"
      description="Convert internationalized domain names and email domains between Unicode and xn-- ASCII form with an RFC 3492 encoder, and flag mixed-script labels used for spoofing"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">
              Domains or emails, one per line
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              aria-label="Domains or emails"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[140px] font-mono text-sm"
              spellCheck={false}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg">Results</CardTitle>
              <div className="flex gap-2">
                <CopyButton text={asciiAll} showText title="ASCII" />
                <CopyButton text={unicodeAll} showText title="Unicode" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {results.map(({ line, r, error }, i) => (
              <div
                key={`${i}-${line}`}
                className="space-y-2 rounded-md border p-3"
              >
                {error || !r ? (
                  <ErrorNote>
                    {line}: {error}
                  </ErrorNote>
                ) : (
                  <>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="min-w-0">
                        <div className="text-muted-foreground text-xs">
                          Unicode
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="font-mono text-sm break-all">
                            {r.unicode}
                          </code>
                          <CopyButton text={r.unicode} />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-muted-foreground text-xs">
                          ASCII (Punycode)
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="font-mono text-sm break-all">
                            {r.ascii}
                          </code>
                          <CopyButton text={r.ascii} />
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {r.labels.map((l, j) => (
                        <Badge
                          key={j}
                          variant={l.mixed ? "destructive" : "outline"}
                          className="font-normal"
                        >
                          {l.unicode}
                          {l.scripts.length > 0 && (
                            <span className="ml-1 opacity-70">
                              · {l.scripts.join("+")}
                            </span>
                          )}
                        </Badge>
                      ))}
                    </div>
                    <WarningList items={r.warnings} />
                  </>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
