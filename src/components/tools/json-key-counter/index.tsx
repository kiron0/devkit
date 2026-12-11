"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeJsonKeys } from "@/lib/tools/data-viewers"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { AlertCircle, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_JSON = `{
  "users": [
    { "id": 1, "name": "Alice", "active": true },
    { "id": 2, "name": "Bob", "active": false }
  ],
  "meta": { "total": 2 }
}`

export function JsonKeyCounter() {
  const [input, setInput] = useState(SAMPLE_JSON)
  const [filter, setFilter] = useState("")

  const { analysis, error } = useMemo(() => {
    if (!input.trim()) {
      return {
        analysis: {
          totalKeys: 0,
          uniqueKeys: 0,
          maxDepth: 0,
          typeCounts: {},
          keyFrequency: [],
        },
        error: "",
      }
    }
    try {
      const parsed = JSON.parse(input) as unknown
      return { analysis: analyzeJsonKeys(parsed), error: "" }
    } catch (err) {
      return {
        analysis: {
          totalKeys: 0,
          uniqueKeys: 0,
          maxDepth: 0,
          typeCounts: {},
          keyFrequency: [],
        },
        error: err instanceof Error ? err.message : "Invalid JSON",
      }
    }
  }, [input])

  const visibleKeys = analysis.keyFrequency.filter((k) =>
    k.key.toLowerCase().includes(filter.trim().toLowerCase())
  )

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="JSON Key Counter"
      description="Recursively count total keys, unique keys, maximum object depth, value type counts, and searchable per-key frequency"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE_JSON)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter key names..."
            className="ml-auto w-56"
          />
        </ToolControls>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">
                Total Key Occurrences
              </div>
              <div
                className="mt-1 font-mono text-2xl font-semibold"
                data-testid="total-keys"
              >
                {analysis.totalKeys}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">
                Unique Key Names
              </div>
              <div
                className="mt-1 font-mono text-2xl font-semibold"
                data-testid="unique-keys"
              >
                {analysis.uniqueKeys}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-muted-foreground text-xs">
                Max Nesting Depth
              </div>
              <div
                className="mt-1 font-mono text-2xl font-semibold"
                data-testid="max-depth"
              >
                {analysis.maxDepth}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">JSON Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste JSON object or array..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Key Frequency & Types</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              {error ? (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border p-3 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(analysis.typeCounts).map(([t, cnt]) => (
                      <Badge
                        key={t}
                        variant="secondary"
                        className="font-mono text-xs"
                      >
                        {t}: {cnt}
                      </Badge>
                    ))}
                  </div>
                  <div className="max-h-[200px] space-y-1.5 overflow-y-auto">
                    {visibleKeys.map((entry) => (
                      <div
                        key={entry.key}
                        className="bg-secondary/30 flex items-center justify-between rounded px-3 py-1.5 font-mono text-xs"
                      >
                        <span>{entry.key}</span>
                        <Badge variant="outline">{entry.count}×</Badge>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
