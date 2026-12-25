"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parsePageRanges } from "@/lib/tools/finance-math"
import { formatBytes } from "@/lib/tools/image-tools"
import { buildSamplePdfBytes } from "@/lib/tools/pdf-ai-tools"
import {
  countPdfPages,
  downloadBytes,
  extractPdfRange,
} from "@/lib/tools/pdf-engine"
import { createZip } from "@/lib/tools/zip"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  Download,
  FileText,
  Loader2,
  Scissors,
  Upload,
} from "@/components/icons"

export function PdfSplitter() {
  const [fileName, setFileName] = useState("")
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null)
  const [totalPages, setTotalPages] = useState(0)
  const [rangeExpr, setRangeExpr] = useState("1")
  const [isProcessing, setIsProcessing] = useState(false)
  const [status, setStatus] = useState("")

  const selectedPages = useMemo(
    () => parsePageRanges(rangeExpr, totalPages),
    [rangeExpr, totalPages]
  )

  const inspectPdf = async (name: string, bytes: Uint8Array) => {
    setStatus("Inspecting pages...")
    try {
      const pageCount = await countPdfPages(bytes)
      setFileName(name)
      setFileBytes(bytes)
      setTotalPages(pageCount)
      setRangeExpr(pageCount > 1 ? `1-${pageCount}` : "1")
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to inspect PDF")
    }
  }

  const handleUpload = async (file?: File) => {
    if (!file) return
    const bytes = new Uint8Array(await file.arrayBuffer())
    await inspectPdf(file.name, bytes)
  }

  const loadSample = async () => {
    const bytes = buildSamplePdfBytes(["Sample Document", "Extractable Page 1"])
    await inspectPdf("sample.pdf", bytes)
  }

  const extractPages = async (separateFiles: boolean) => {
    if (!fileBytes || selectedPages.length === 0) {
      setStatus("Select valid page numbers first")
      return
    }
    setIsProcessing(true)
    setStatus("Extracting selected pages...")
    try {
      const baseName = fileName.replace(/\.pdf$/i, "") || "document"

      if (!separateFiles) {
        downloadBytes(
          await extractPdfRange(fileBytes, selectedPages, fileName),
          `${baseName}-extracted.pdf`
        )
      } else if (selectedPages.length === 1) {
        downloadBytes(
          await extractPdfRange(fileBytes, selectedPages, fileName),
          `${baseName}-page-${selectedPages[0]}.pdf`
        )
      } else {
        const parts = []
        for (const page of selectedPages) {
          parts.push({
            name: `${baseName}-page-${page}.pdf`,
            bytes: await extractPdfRange(fileBytes, [page], fileName),
          })
        }
        downloadBytes(
          await createZip(parts),
          `${baseName}-pages.zip`,
          "application/zip"
        )
      }
      setStatus(`Extracted ${selectedPages.length} page(s).`)
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Extraction failed")
    } finally {
      setIsProcessing(false)
    }
  }

  const features = getCommonFeatures(["PRIVACY", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="PDF Splitter"
      description="Extract specific page ranges into a new PDF or split pages into individual files locally in your browser"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Upload PDF</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>
          <Button type="button" variant="outline" onClick={loadSample}>
            <FileText className="h-4 w-4" />
            Load Sample
          </Button>
          <Button
            type="button"
            disabled={!fileBytes || selectedPages.length === 0 || isProcessing}
            onClick={() => extractPages(false)}
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Extract Range PDF
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!fileBytes || selectedPages.length === 0 || isProcessing}
            onClick={() => extractPages(true)}
          >
            <Scissors className="h-4 w-4" />
            Split Pages (ZIP)
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Page Selection</CardTitle>
              {fileBytes && (
                <Badge variant="secondary">
                  {fileName} · {totalPages} pages (
                  {formatBytes(fileBytes.byteLength)})
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pdf-page-ranges">
                Page Ranges (1-3, 5, 8-, odd, even)
              </Label>
              <Input
                id="pdf-page-ranges"
                value={rangeExpr}
                onChange={(e) => setRangeExpr(e.target.value)}
                placeholder="1-3, 5"
                disabled={!fileBytes}
              />
            </div>

            {fileBytes && (
              <div className="flex flex-wrap gap-1.5">
                {selectedPages.length > 0 ? (
                  selectedPages.map((p) => (
                    <Badge key={p} variant="outline">
                      Page {p}
                    </Badge>
                  ))
                ) : (
                  <span className="text-destructive text-xs">
                    No valid pages matched in 1–{totalPages}.
                  </span>
                )}
              </div>
            )}

            {status && (
              <p className="text-muted-foreground text-xs">{status}</p>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
