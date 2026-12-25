"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parsePageRanges } from "@/lib/tools/finance-math"
import { formatBytes } from "@/lib/tools/image-tools"
import { buildSamplePdfBytes } from "@/lib/tools/pdf-ai-tools"
import { countPdfPages, downloadBytes, openPdf } from "@/lib/tools/pdf-engine"
import { createZip } from "@/lib/tools/zip"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Download, FileText, Image as ImageIcon } from "@/components/icons"
import {
  EmptyOutput,
  errorMessage,
  ErrorNote,
  FileButton,
  SelectField,
} from "@/components/tools/shared/tool-panels"

type ImageType = "image/png" | "image/jpeg" | "image/webp"

const TYPES: Array<{ id: ImageType; label: string; extension: string }> = [
  { id: "image/png", label: "PNG", extension: "png" },
  { id: "image/jpeg", label: "JPEG", extension: "jpg" },
  { id: "image/webp", label: "WebP", extension: "webp" },
]

const RESOLUTIONS = [
  { id: "96", label: "96 DPI (screen)" },
  { id: "150", label: "150 DPI" },
  { id: "300", label: "300 DPI (print)" },
]

const MAX_SIDE = 8192

interface RenderedPage {
  page: number
  name: string
  url: string
  bytes: Uint8Array
  width: number
  height: number
}

export function PdfToImages() {
  const [source, setSource] = useState<{
    name: string
    bytes: Uint8Array
    pageCount: number
  } | null>(null)
  const [range, setRange] = useState("1-")
  const [type, setType] = useState<ImageType>("image/png")
  const [dpi, setDpi] = useState("150")
  const [pages, setPages] = useState<RenderedPage[]>([])
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState("")
  const urls = useRef<string[]>([])
  const run = useRef(0)

  const selected = useMemo(
    () => (source ? parsePageRanges(range, source.pageCount) : []),
    [range, source]
  )

  const clearPages = () => {
    urls.current.forEach((url) => URL.revokeObjectURL(url))
    urls.current = []
    setPages([])
  }

  useEffect(
    () => () => {
      run.current++
      urls.current.forEach((url) => URL.revokeObjectURL(url))
    },
    []
  )

  const open = async (name: string, bytes: Uint8Array) => {
    run.current++
    setProgress(null)
    setError("")
    clearPages()
    try {
      setSource({ name, bytes, pageCount: await countPdfPages(bytes) })
      setRange("1-")
    } catch (err) {
      setSource(null)
      setError(errorMessage(err, "Could not open this PDF"))
    }
  }

  const render = async () => {
    if (!source) return
    const current = ++run.current
    const format = TYPES.find(({ id }) => id === type)!
    const stem = source.name.replace(/\.pdf$/i, "")
    const digits = String(source.pageCount).length
    setError("")
    clearPages()
    setProgress(0)
    try {
      const doc = await openPdf(source.bytes)
      for (const [index, number] of selected.entries()) {
        const page = await doc.getPage(number)
        const natural = page.getViewport({ scale: 1 })
        const scale = Math.min(
          Number(dpi) / 72,
          MAX_SIDE / Math.max(natural.width, natural.height)
        )
        const viewport = page.getViewport({ scale })
        const canvas = document.createElement("canvas")
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        await page.render({ canvas, viewport, background: "#ffffff" }).promise
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, type, 0.92)
        )
        if (current !== run.current) return
        if (!blob) throw new Error(`Page ${number} is too large at this size`)
        const url = URL.createObjectURL(blob)
        urls.current.push(url)
        const rendered: RenderedPage = {
          page: number,
          name: `${stem}-${String(number).padStart(digits, "0")}.${format.extension}`,
          url,
          bytes: new Uint8Array(await blob.arrayBuffer()),
          width: canvas.width,
          height: canvas.height,
        }
        setPages((list) => [...list, rendered])
        setProgress((index + 1) / selected.length)
      }
      await doc.loadingTask.destroy()
    } catch (err) {
      if (current === run.current) {
        setError(errorMessage(err, "Could not convert this PDF"))
      }
    } finally {
      if (current === run.current) setProgress(null)
    }
  }

  const downloadAll = async () => {
    try {
      const zip = await createZip(pages)
      downloadBytes(
        zip,
        `${source?.name.replace(/\.pdf$/i, "") ?? "pages"}-images.zip`,
        "application/zip"
      )
    } catch (err) {
      setError(errorMessage(err, "Could not create the ZIP"))
    }
  }

  return (
    <ToolLayout
      title="PDF to Images"
      description="Save PDF pages as PNG, JPEG or WebP at screen or print resolution, one by one or together in a ZIP"
    >
      <div className="space-y-6">
        <ToolControls>
          <FileButton
            label="Open a PDF"
            accept=".pdf,application/pdf"
            onFiles={([file]) =>
              void file
                .arrayBuffer()
                .then((buffer) => open(file.name, new Uint8Array(buffer)))
            }
          >
            Open PDF
          </FileButton>
          <Button
            variant="outline"
            onClick={() =>
              void open(
                "sample.pdf",
                buildSamplePdfBytes(["Sample page", "Rendered in your browser"])
              )
            }
          >
            <FileText className="h-4 w-4" />
            Sample
          </Button>
        </ToolControls>

        {error && <ErrorNote>{error}</ErrorNote>}
        {!source && !error && (
          <EmptyOutput>Open a PDF to turn its pages into images</EmptyOutput>
        )}

        {source && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg break-all">
                {source.name} · {source.pageCount}{" "}
                {source.pageCount === 1 ? "page" : "pages"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="pti-range">Pages (1-3, 5, 8-)</Label>
                  <Input
                    id="pti-range"
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                    className="w-44 font-mono"
                  />
                </div>
                <SelectField
                  id="pti-type"
                  label="Format"
                  value={type}
                  options={TYPES}
                  onChange={setType}
                  className="w-32"
                />
                <SelectField
                  id="pti-dpi"
                  label="Resolution"
                  value={dpi}
                  options={RESOLUTIONS}
                  onChange={setDpi}
                  className="w-44"
                />
                <Button
                  disabled={selected.length === 0 || progress !== null}
                  onClick={() => void render()}
                >
                  <ImageIcon className="h-4 w-4" />
                  Convert {selected.length}{" "}
                  {selected.length === 1 ? "page" : "pages"}
                </Button>
              </div>
              {selected.length === 0 && (
                <p className="text-destructive text-xs">
                  Choose pages between 1 and {source.pageCount}
                </p>
              )}
              {progress !== null && (
                <Progress
                  value={progress * 100}
                  aria-label="Converting pages"
                />
              )}
            </CardContent>
          </Card>
        )}

        {pages.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Images</CardTitle>
                <Button
                  variant="outline"
                  disabled={progress !== null}
                  onClick={() => void downloadAll()}
                >
                  <Download className="h-4 w-4" />
                  Download ZIP
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {pages.map((page) => (
                  <li key={page.page} className="min-w-0 rounded-md border p-2">
                    <Image
                      unoptimized
                      width={page.width}
                      height={page.height}
                      src={page.url}
                      alt={`Page ${page.page}`}
                      className="bg-muted/50 h-44 w-full rounded object-contain"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="min-w-0 text-xs">
                        <p>Page {page.page}</p>
                        <p className="text-muted-foreground font-mono">
                          {page.width} × {page.height} ·{" "}
                          {formatBytes(page.bytes.length)}
                        </p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Download page ${page.page}`}
                        onClick={() =>
                          downloadBytes(page.bytes, page.name, type)
                        }
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <FeatureGrid
          features={getCommonFeatures(["CUSTOMIZABLE", "EXPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
