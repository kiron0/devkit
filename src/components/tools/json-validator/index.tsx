"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateJsonDocument } from "@/lib/tools/validators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import {
  AlertCircle,
  CheckCircle,
  FileText,
  RotateCcw,
} from "@/components/icons"
import { WarningList } from "@/components/tools/shared/tool-panels"

const SAMPLE_JSON = `{
  "service": "devkit",
  "version": "2.0.0",
  "features": ["validators", "formatters"]
}`

export function JsonValidator() {
  const [input, setInput] = useState(SAMPLE_JSON)

  const report = useMemo(() => validateJsonDocument(input), [input])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="JSON Validator"
      description="Validate JSON syntax strictly with exact error line/column lookup plus instant Pretty Print and Minify actions"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            variant="outline"
            onClick={() => report.formatted && setInput(report.formatted)}
            disabled={!report.valid}
          >
            Format
          </Button>
          <Button
            variant="outline"
            onClick={() => report.minified && setInput(report.minified)}
            disabled={!report.valid}
          >
            Minify
          </Button>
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
          <CopyButton text={input} />
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg">JSON Document</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge variant={report.valid ? "default" : "destructive"}>
                  {report.valid ? "Valid JSON" : "Invalid JSON"}
                </Badge>
                <Badge variant="outline" className="font-mono text-xs">
                  Type: {report.rootType}
                </Badge>
                <Badge variant="outline" className="font-mono text-xs">
                  {report.bytes} B
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste JSON payload to validate..."
              className="min-h-[260px] font-mono text-sm"
            />

            {report.valid ? (
              <div className="bg-secondary/30 flex items-center gap-2 rounded-md border px-3 py-2.5 text-sm">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>Well-formed JSON ({report.rootType}).</span>
              </div>
            ) : null}
            {report.valid ? (
              <WarningList
                items={(report.duplicateKeys ?? []).map(
                  (key) =>
                    `Duplicate key "${key}". Parsers keep only the last value.`
                )}
              />
            ) : (
              <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  {report.line !== undefined && (
                    <span className="font-mono text-xs font-semibold">
                      Line {report.line}, Col {report.column}:{" "}
                    </span>
                  )}
                  <span>{report.error}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
