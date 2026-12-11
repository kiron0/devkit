"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatBytes } from "@/lib/tools/image-tools"
import { extractPdfInsights, type PdfEntityReport } from "@/lib/tools/media-analysis"
import { buildSamplePdfBytes } from "@/lib/tools/pdf-ai-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, Loader2, Upload } from "@/components/icons"

const INITIAL_SAMPLE_PAGES = [
  {
    page: 1,
    text: "Invoice INV-2026-042 issued on 2026-11-15 by Acme Cloud Ltd (billing@acme-cloud.example, https://acme-cloud.example/billing). Total due: $1,450.00.",
  },
]

export function PdfInspector() {
  const [fileName, setFileName] = useState("sample-invoice.pdf")
  const [fileSize, setFileSize] = useState(0)
  const [metadata, setMetadata] = useState<Array<{ key: string; value: string }>>(
    [
      { key: "Title", value: "Sample Invoice Document" },
      { key: "Producer", value: "DevKit Client PDF" },
    ]
  )
  const [pages, setPages] = useState(INITIAL_SAMPLE_PAGES)
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState("")

  const insights: PdfEntityReport = useMemo(
    () => extractPdfInsights(pages),
    [pages]
  )

  const inspectPdfBytes = async (name: string, bytes: Uint8Array) => {
    setIsLoading(true)
    setStatus("Parsing PDF text & metadata...")
    try {
      const pdfjsLib = await import("pdfjs-dist")
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
      const doc = await pdfjsLib.getDocument({ data: bytes.slice() }).promise

      const metaObj = await doc.getMetadata().catch(() => null)
      const infoRecord = (metaObj?.info ?? {}) as Record<string, unknown>
      const metaEntries: Array<{ key: string; value: string }> = []
      for (const field of [
        "Title",
        "Author",
        "Subject",
        "Creator",
        "Producer",
        "CreationDate",
      ]) {
        const val = infoRecord[field]
        if (typeof val === "string" && val.trim()) {
          metaEntries.push({ key: field, value: val.trim() })
        }
      }

      const extractedPages: Array<{ page: number; text: string }> = []
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i)
        const content = await page.getTextContent()
        const text = content.items
          .map((item) =>
            "str" in item && typeof item.str === "string" ? item.str : ""
          )
          .join(" ")
        extractedPages.push({ page: i, text })
      }

      setFileName(name)
      setFileSize(bytes.byteLength)
      setMetadata(metaEntries)
      setPages(extractedPages)
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to inspect PDF")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpload = async (file?: File) => {
    if (!file) return
    const bytes = new Uint8Array(await file.arrayBuffer())
    await inspectPdfBytes(file.name, bytes)
  }

  const loadSample = async () => {
    const bytes = buildSamplePdfBytes([
      "Invoice INV-2026-042 Date 2026-11-15",
      "Contact billing@acme-cloud.example https://acme-cloud.example Total $1,450.00",
    ])
    await inspectPdfBytes("sample-invoice.pdf", bytes)
  }

  const reportJson = useMemo(
    () => JSON.stringify({ fileName, metadata, insights }, null, 2),
    [fileName, metadata, insights]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="PDF Document & Metadata Inspector"
      description="Inspect PDF document properties, extract text per page, and surface emails, URLs, dates, currency amounts, and keywords locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              aria-label="Upload PDF to inspect"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            <Button type="button" variant="outline" asChild>
              <span>
                <Upload className="h-4 w-4" />
                Upload PDF
              </span>
            </Button>
          </label>

          <Button
            type="button"
            variant="outline"
            onClick={loadSample}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            Load Sample PDF
          </Button>

          <CopyButton text={reportJson} />
          <Badge variant="outline">{fileName}</Badge>
          {fileSize > 0 && (
            <Badge variant="secondary">{formatBytes(fileSize)}</Badge>
          )}
        </ToolControls>

        {status && <Badge variant="outline">{status}</Badge>}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Pages</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {insights.totalPages}
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Words</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {insights.totalWords}
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Reading Time</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {insights.estimatedReadingMinutes} min
            </div>
          </div>
          <div className="bg-muted/30 rounded-md border p-3 text-xs">
            <div className="text-muted-foreground">Entities Found</div>
            <div className="mt-1 font-mono text-lg font-semibold">
              {insights.emails.length +
                insights.urls.length +
                insights.dates.length +
                insights.currencyAmounts.length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Extracted Entities &amp; Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0 text-xs">
              {metadata.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-medium">Document Properties</div>
                  {metadata.map((item) => (
                    <div
                      key={item.key}
                      className="bg-muted/20 flex justify-between gap-2 rounded border px-2.5 py-1.5"
                    >
                      <span className="font-medium">{item.key}</span>
                      <span className="text-muted-foreground font-mono">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="bg-muted/20 space-y-1 rounded border p-2.5">
                  <div className="font-medium">
                    Emails ({insights.emails.length})
                  </div>
                  <div className="text-muted-foreground font-mono">
                    {insights.emails.join(", ") || "None"}
                  </div>
                </div>
                <div className="bg-muted/20 space-y-1 rounded border p-2.5">
                  <div className="font-medium">
                    Currency ({insights.currencyAmounts.length})
                  </div>
                  <div className="text-muted-foreground font-mono">
                    {insights.currencyAmounts.join(", ") || "None"}
                  </div>
                </div>
                <div className="bg-muted/20 space-y-1 rounded border p-2.5">
                  <div className="font-medium">
                    Dates ({insights.dates.length})
                  </div>
                  <div className="text-muted-foreground font-mono">
                    {insights.dates.join(", ") || "None"}
                  </div>
                </div>
                <div className="bg-muted/20 space-y-1 rounded border p-2.5">
                  <div className="font-medium">
                    URLs ({insights.urls.length})
                  </div>
                  <div className="text-muted-foreground truncate font-mono">
                    {insights.urls.join(", ") || "None"}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-medium">Top Terms</div>
                <div className="flex flex-wrap gap-1.5">
                  {insights.topTerms.map((term) => (
                    <Badge key={term.term} variant="outline">
                      {term.term} ({term.count})
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Per-Page Text Breakdown ({insights.pageSummaries.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[380px] space-y-2.5 overflow-y-auto pt-0 pr-1">
              {insights.pageSummaries.map((pg) => (
                <div
                  key={pg.page}
                  className="bg-muted/30 space-y-1 rounded-md border p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Page {pg.page}</span>
                    <Badge variant="outline">{pg.words} words</Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    {pg.preview || "(No extractable text on this page)"}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
