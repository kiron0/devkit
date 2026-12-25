"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatBytes } from "@/lib/tools/image-tools"
import {
  downloadBytes,
  imagesToPdf,
  type PdfImage,
  type PdfPageSize,
} from "@/lib/tools/pdf-engine"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  ArrowDown,
  ArrowUp,
  Download,
  Loader2,
  Trash2,
} from "@/components/icons"
import {
  EmptyOutput,
  errorMessage,
  ErrorNote,
  FileButton,
  SelectField,
} from "@/components/tools/shared/tool-panels"

interface QueuedImage {
  id: number
  file: File
  url: string
  width: number
  height: number
}

const PAGE_SIZES: Array<{ id: PdfPageSize; label: string }> = [
  { id: "a4", label: "A4" },
  { id: "letter", label: "US Letter" },
  { id: "fit", label: "Same as image" },
]

const MARGINS = [
  { id: "0", label: "None" },
  { id: "18", label: "Small (6 mm)" },
  { id: "36", label: "Medium (13 mm)" },
  { id: "72", label: "Large (25 mm)" },
]

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = document.createElement("img")
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("not a readable image"))
    image.src = url
  })
}

async function readOrientation(file: File): Promise<number> {
  const view = new DataView(await file.slice(0, 131072).arrayBuffer())
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return 1
  let offset = 2
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset)
    const length = view.getUint16(offset + 2)
    if (marker === 0xffe1 && view.getUint32(offset + 4) === 0x45786966) {
      const tiff = offset + 10
      const little = view.getUint16(tiff) === 0x4949
      const directory = tiff + view.getUint32(tiff + 4, little)
      if (directory + 2 > view.byteLength) return 1
      const count = view.getUint16(directory, little)
      for (let i = 0; i < count; i++) {
        const entry = directory + 2 + i * 12
        if (entry + 10 > view.byteLength) return 1
        if (view.getUint16(entry, little) === 0x0112) {
          return view.getUint16(entry + 8, little)
        }
      }
      return 1
    }
    if ((marker & 0xff00) !== 0xff00) return 1
    offset += 2 + length
  }
  return 1
}

async function toPdfImage(item: QueuedImage): Promise<PdfImage> {
  const { file } = item
  const isJpeg = file.type === "image/jpeg"
  if (
    file.type === "image/png" ||
    (isJpeg && (await readOrientation(file)) === 1)
  ) {
    return {
      name: file.name,
      bytes: new Uint8Array(await file.arrayBuffer()),
      type: isJpeg ? "image/jpeg" : "image/png",
    }
  }
  const canvas = document.createElement("canvas")
  canvas.width = item.width
  canvas.height = item.height
  const context = canvas.getContext("2d")
  if (!context) throw new Error("This browser blocked canvas drawing")
  context.drawImage(await loadImage(item.url), 0, 0, item.width, item.height)
  const type = isJpeg ? "image/jpeg" : "image/png"
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.95)
  )
  if (!blob) throw new Error(`${file.name} is too large to convert`)
  return {
    name: file.name,
    bytes: new Uint8Array(await blob.arrayBuffer()),
    type,
  }
}

export function ImagesToPdf() {
  const [images, setImages] = useState<QueuedImage[]>([])
  const [pageSize, setPageSize] = useState<PdfPageSize>("a4")
  const [margin, setMargin] = useState("18")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState("")
  const nextId = useRef(0)
  const urls = useRef(new Set<string>())

  useEffect(() => {
    const created = urls.current
    return () => created.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const add = async (files: File[]) => {
    setError("")
    setResult("")
    const added: QueuedImage[] = []
    const failed: string[] = []
    for (const file of files) {
      const url = URL.createObjectURL(file)
      try {
        const image = await loadImage(url)
        urls.current.add(url)
        added.push({
          id: ++nextId.current,
          file,
          url,
          width: image.naturalWidth || 1000,
          height: image.naturalHeight || 1000,
        })
      } catch {
        URL.revokeObjectURL(url)
        failed.push(file.name)
      }
    }
    setImages((current) => [...current, ...added])
    if (failed.length) setError(`Could not read ${failed.join(", ")}`)
  }

  const move = (index: number, step: number) =>
    setImages((current) => {
      const next = [...current]
      const [item] = next.splice(index, 1)
      next.splice(index + step, 0, item)
      return next
    })

  const remove = (item: QueuedImage) => {
    URL.revokeObjectURL(item.url)
    urls.current.delete(item.url)
    setImages((current) => current.filter(({ id }) => id !== item.id))
  }

  const build = async () => {
    setBusy(true)
    setError("")
    setResult("")
    try {
      const converted: PdfImage[] = []
      for (const item of images) converted.push(await toPdfImage(item))
      const pdf = await imagesToPdf(converted, {
        pageSize,
        margin: Number(margin),
      })
      downloadBytes(pdf, "images.pdf")
      setResult(
        `Created images.pdf with ${images.length} ${images.length === 1 ? "page" : "pages"} (${formatBytes(pdf.length)})`
      )
    } catch (err) {
      setError(errorMessage(err, "Could not create the PDF"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout
      title="Images to PDF"
      description="Combine photos, scans and screenshots into one PDF. Set the order, page size and margins; JPEG and PNG files keep their original quality"
    >
      <div className="space-y-6">
        <ToolControls className="items-end gap-3">
          <FileButton
            label="Add images"
            accept="image/*"
            multiple
            onFiles={(files) => void add(files)}
          >
            Add Images
          </FileButton>
          <SelectField
            id="itp-size"
            label="Page size"
            value={pageSize}
            options={PAGE_SIZES}
            onChange={setPageSize}
            className="w-40"
          />
          <SelectField
            id="itp-margin"
            label="Margin"
            value={margin}
            options={MARGINS}
            onChange={setMargin}
            className="w-44"
          />
          <Button
            disabled={images.length === 0 || busy}
            onClick={() => void build()}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Create PDF
          </Button>
        </ToolControls>

        {error && <ErrorNote>{error}</ErrorNote>}
        {result && (
          <p role="status" className="text-muted-foreground text-sm">
            {result}
          </p>
        )}

        {images.length === 0 ? (
          <EmptyOutput>
            Add images to begin. Each one becomes a page, in the order shown.
          </EmptyOutput>
        ) : (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {images.length} {images.length === 1 ? "page" : "pages"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {images.map((item, index) => (
                  <li key={item.id} className="min-w-0 rounded-md border p-2">
                    <Image
                      unoptimized
                      width={item.width}
                      height={item.height}
                      src={item.url}
                      alt={`Page ${index + 1}: ${item.file.name}`}
                      className="bg-muted/50 h-36 w-full rounded object-contain"
                    />
                    <p className="mt-2 truncate text-xs" title={item.file.name}>
                      {index + 1}. {item.file.name}
                    </p>
                    <p className="text-muted-foreground font-mono text-xs">
                      {item.width} × {item.height}
                    </p>
                    <div className="mt-1 flex justify-between">
                      <div className="flex">
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={index === 0}
                          aria-label={`Move ${item.file.name} earlier`}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp className="h-4 w-4 -rotate-90" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={index === images.length - 1}
                          aria-label={`Move ${item.file.name} later`}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown className="h-4 w-4 -rotate-90" />
                        </Button>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Remove ${item.file.name}`}
                        onClick={() => remove(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        )}

        <FeatureGrid
          features={getCommonFeatures(["FILE_SUPPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
