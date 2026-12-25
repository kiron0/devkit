"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildSamplePdfBytes,
  diffDocumentLines,
  extractRawPdfText,
} from "@/lib/tools/pdf-ai-tools"
import { extractPdfPages } from "@/lib/tools/pdf-engine"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Scale, Upload } from "@/components/icons"
import { ErrorNote } from "@/components/tools/shared/tool-panels"

const SAMPLE_LEFT = `Service Level Agreement v1.0
Uptime Guarantee: 99.9% monthly availability
Support Window: Business hours (Mon-Fri)
Data Retention: 30 days encrypted backup`

const SAMPLE_RIGHT = `Service Level Agreement v2.0
Uptime Guarantee: 99.99% monthly availability
Support Window: 24/7 priority incident response
Data Retention: 30 days encrypted backup
Compliance: SOC 2 Type II included`

export function ComparePdf() {
  const [leftName, setLeftName] = useState("contract-v1.pdf")
  const [rightName, setRightName] = useState("contract-v2.pdf")
  const [error, setError] = useState("")
  const [leftText, setLeftText] = useState(() =>
    extractRawPdfText(buildSamplePdfBytes(SAMPLE_LEFT.split("\n")))
  )
  const [rightText, setRightText] = useState(() =>
    extractRawPdfText(buildSamplePdfBytes(SAMPLE_RIGHT.split("\n")))
  )

  const diff = useMemo(
    () => diffDocumentLines(leftText, rightText),
    [leftText, rightText]
  )

  const handleUpload = async (side: "left" | "right", file?: File) => {
    if (!file) return
    setError("")
    const bytes = new Uint8Array(await file.arrayBuffer())
    let extracted: string
    try {
      const isPdf = new TextDecoder("latin1")
        .decode(bytes.subarray(0, 1024))
        .includes("%PDF-")
      extracted = isPdf
        ? (await extractPdfPages(bytes))
            .flatMap(({ lines }) => lines)
            .join("\n")
        : new TextDecoder().decode(bytes)
      if (!extracted.trim()) {
        setError(`${file.name} has no selectable text; it may be a scan`)
        return
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Could not read ${file.name}`
      )
      return
    }
    if (side === "left") {
      setLeftName(file.name)
      setLeftText(extracted)
    } else {
      setRightName(file.name)
      setRightText(extracted)
    }
  }

  const features = getCommonFeatures(["PRIVACY", "REAL_TIME"])

  return (
    <ToolLayout
      title="Compare PDF"
      description="Upload two PDFs (or paste extracted document text) to inspect line-by-line additions, removals, and similarity scores privately"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Load Left PDF</span>
            <input
              type="file"
              accept=".pdf,.txt"
              className="hidden"
              onChange={(e) => handleUpload("left", e.target.files?.[0])}
            />
          </label>

          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Load Right PDF</span>
            <input
              type="file"
              accept=".pdf,.txt"
              className="hidden"
              onChange={(e) => handleUpload("right", e.target.files?.[0])}
            />
          </label>

          <Button
            variant="outline"
            onClick={() => {
              setLeftName("contract-v1.pdf")
              setRightName("contract-v2.pdf")
              setLeftText(SAMPLE_LEFT)
              setRightText(SAMPLE_RIGHT)
            }}
          >
            Load Sample Revision
          </Button>
        </ToolControls>
        {error && <ErrorNote>{error}</ErrorNote>}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Original ({leftName})</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Original Document Text"
                value={leftText}
                onChange={(e) => setLeftText(e.target.value)}
                className="min-h-[160px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Revised ({rightName})</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Revised Document Text"
                value={rightText}
                onChange={(e) => setRightText(e.target.value)}
                className="min-h-[160px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Scale className="h-5 w-5" />
                Unified Document Diff
              </CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" data-testid="pdf-sim">
                  {diff.similarityPercent}% Similar
                </Badge>
                <Badge variant="secondary">+{diff.added} Added</Badge>
                <Badge variant="destructive">-{diff.removed} Removed</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-hidden rounded-lg border font-mono text-xs">
              {diff.rows.map((row, idx) => (
                <div
                  key={idx}
                  data-diff-type={row.type}
                  className={`flex gap-3 border-b px-3 py-1.5 last:border-b-0 ${
                    row.type === "added"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : row.type === "removed"
                        ? "bg-red-500/10 text-red-700 dark:text-red-300"
                        : "text-foreground"
                  }`}
                >
                  <span className="w-4 shrink-0 font-bold">
                    {row.type === "added"
                      ? "+"
                      : row.type === "removed"
                        ? "-"
                        : " "}
                  </span>
                  <span className="break-all">{row.text || " "}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
