"use client"

import { useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatBytes } from "@/lib/tools/image-tools"
import { buildSamplePdfBytes } from "@/lib/tools/pdf-ai-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from "@/components/icons"

interface PdfItem {
  id: string
  name: string
  size: number
  pageCount: number
  bytes: Uint8Array
}

export function PdfMerger() {
  const [files, setFiles] = useState<PdfItem[]>([])
  const [isMerging, setIsMerging] = useState(false)
  const [status, setStatus] = useState("")
  const idCounterRef = useRef(0)

  const readPdfInfo = async (
    name: string,
    bytes: Uint8Array
  ): Promise<PdfItem> => {
    const pdfjsLib = await import("pdfjs-dist")
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
    const doc = await pdfjsLib.getDocument({ data: bytes.slice() }).promise
    return {
      id: `pdf-${++idCounterRef.current}`,
      name,
      size: bytes.byteLength,
      pageCount: doc.numPages,
      bytes,
    }
  }

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList) return
    const selected = Array.from(fileList).filter(
      (f) => f.type.includes("pdf") || f.name.toLowerCase().endsWith(".pdf")
    )
    if (selected.length === 0) {
      setStatus("Please select valid PDF files")
      return
    }
    setStatus("Inspecting PDF files...")
    try {
      const items: PdfItem[] = []
      for (const f of selected) {
        const bytes = new Uint8Array(await f.arrayBuffer())
        items.push(await readPdfInfo(f.name, bytes))
      }
      setFiles((prev) => [...prev, ...items])
      setStatus("")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to read PDF")
    }
  }

  const loadSamplePdfs = async () => {
    const a = buildSamplePdfBytes([
      "Document 1 - Cover Page",
      "Prepared by DevKit",
    ])
    const b = buildSamplePdfBytes([
      "Document 2 - Appendix",
      "Client-side PDF merge",
    ])
    setFiles([
      {
        id: `pdf-${++idCounterRef.current}`,
        name: "cover.pdf",
        size: a.byteLength,
        pageCount: 1,
        bytes: a,
      },
      {
        id: `pdf-${++idCounterRef.current}`,
        name: "appendix.pdf",
        size: b.byteLength,
        pageCount: 1,
        bytes: b,
      },
    ])
    setStatus("")
  }

  const moveItem = (index: number, delta: number) => {
    const target = index + delta
    if (target < 0 || target >= files.length) return
    setFiles((prev) => {
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }

  const removeItem = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const mergePdfs = async () => {
    if (files.length === 0) {
      setStatus("Upload at least one PDF to merge")
      return
    }
    setIsMerging(true)
    setStatus("Merging PDF pages...")
    try {
      const [pdfjsLib, { jsPDF }] = await Promise.all([
        import("pdfjs-dist"),
        import("jspdf"),
      ])
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

      let pdf: InstanceType<typeof jsPDF> | null = null

      for (const item of files) {
        const doc = await pdfjsLib.getDocument({ data: item.bytes.slice() })
          .promise
        for (let p = 1; p <= doc.numPages; p++) {
          const page = await doc.getPage(p)
          const baseVp = page.getViewport({ scale: 1 })
          const renderVp = page.getViewport({ scale: 2 })
          const canvas = document.createElement("canvas")
          canvas.width = Math.max(1, Math.round(renderVp.width))
          canvas.height = Math.max(1, Math.round(renderVp.height))
          const ctx = canvas.getContext("2d")
          if (!ctx) throw new Error("Canvas context unavailable")
          await page.render({ canvasContext: ctx, viewport: renderVp, canvas })
            .promise
          const imgData = canvas.toDataURL("image/jpeg", 0.92)
          const orientation =
            baseVp.width > baseVp.height ? "landscape" : "portrait"

          if (!pdf) {
            pdf = new jsPDF({
              orientation,
              unit: "pt",
              format: [baseVp.width, baseVp.height],
            })
          } else {
            pdf.addPage([baseVp.width, baseVp.height], orientation)
          }
          pdf.addImage(imgData, "JPEG", 0, 0, baseVp.width, baseVp.height)
        }
      }

      if (pdf) {
        pdf.save(`merged-${Date.now()}.pdf`)
      }
      setStatus("Merged PDF downloaded.")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to merge PDFs")
    } finally {
      setIsMerging(false)
    }
  }

  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0)
  const features = getCommonFeatures(["PRIVACY", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="PDF Merger"
      description="Combine and reorder multiple PDF documents into a single downloadable PDF completely locally in your browser"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Add PDFs</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
          <Button
            type="button"
            onClick={mergePdfs}
            disabled={files.length === 0 || isMerging}
          >
            {isMerging ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Merge & Download
          </Button>
          <Button type="button" variant="outline" onClick={loadSamplePdfs}>
            <FileText className="h-4 w-4" />
            Load Samples
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setFiles([])}
            disabled={files.length === 0}
          >
            Clear
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                PDF Queue ({files.length} files · {totalPages} pages)
              </CardTitle>
              <Badge variant="outline">100% Local Processing</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {files.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                Upload two or more PDFs or click &ldquo;Load Samples&rdquo; to
                arrange and merge pages.
              </p>
            ) : (
              files.map((item, idx) => (
                <div
                  key={item.id}
                  className="border-border bg-secondary/20 flex items-center justify-between rounded-md border p-3"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <Badge variant="secondary">{idx + 1}</Badge>
                    <div className="overflow-hidden">
                      <div className="truncate text-sm font-medium">
                        {item.name}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {item.pageCount} page{item.pageCount !== 1 ? "s" : ""} ·{" "}
                        {formatBytes(item.size)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Move up"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Move down"
                      disabled={idx === files.length - 1}
                      onClick={() => moveItem(idx, 1)}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Remove PDF"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
            {status && (
              <p className="text-muted-foreground pt-2 text-xs">{status}</p>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
