"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { exploreJsonSizes } from "@/lib/tools/data-viewers"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { AlertCircle, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_JSON = `{
  "smallFlag": true,
  "items": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  "payload": {
    "description": "Large descriptive field taking more bytes in UTF-8 serialization",
    "code": 200
  }
}`

export function JsonSizeExplorer() {
  const [input, setInput] = useState(SAMPLE_JSON)

  const { result, error } = useMemo(() => {
    if (!input.trim())
      return { result: { totalBytes: 0, entries: [] }, error: "" }
    try {
      const parsed = JSON.parse(input) as unknown
      return { result: exploreJsonSizes(parsed), error: "" }
    } catch (err) {
      return {
        result: { totalBytes: 0, entries: [] },
        error: err instanceof Error ? err.message : "Invalid JSON",
      }
    }
  }, [input])

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="JSON Size Explorer"
      description="Inspect the serialized UTF-8 byte weight and share percentage of every top-level and nested property inside a JSON payload"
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
          <Badge variant="outline" className="ml-auto font-mono text-xs">
            Minified Total: {result.totalBytes} B
          </Badge>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">JSON Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste JSON document..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Byte Breakdown by Key</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[340px] space-y-2.5 overflow-y-auto pt-0 pr-1">
              {error ? (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border p-3 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : result.entries.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Paste valid JSON to inspect key weights.
                </p>
              ) : (
                result.entries.map((entry) => (
                  <div key={entry.path} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="min-w-0 font-mono font-medium break-all">
                        {entry.path}{" "}
                        <span className="text-muted-foreground">
                          ({entry.type})
                        </span>
                      </span>
                      <span className="shrink-0 font-mono">
                        {entry.bytes} B ({entry.percentage}%)
                      </span>
                    </div>
                    <div className="bg-secondary h-2 w-full overflow-hidden rounded-full">
                      <div
                        className="bg-primary h-full rounded-full"
                        style={{ width: `${Math.min(100, entry.percentage)}%` }}
                      />
                    </div>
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
