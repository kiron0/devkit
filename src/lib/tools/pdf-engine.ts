export async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist")
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString()
  return pdfjs
}

export async function openPdf(bytes: Uint8Array) {
  const pdfjs = await loadPdfJs()
  try {
    return await pdfjs.getDocument({ data: bytes.slice() }).promise
  } catch (err) {
    const name = err instanceof Error ? err.name : ""
    if (name === "PasswordException") {
      throw new Error("This PDF is password-protected")
    }
    if (name === "InvalidPDFException") {
      throw new Error("This file is not a readable PDF")
    }
    throw err
  }
}

export async function countPdfPages(bytes: Uint8Array): Promise<number> {
  const doc = await openPdf(bytes)
  const count = doc.numPages
  await doc.loadingTask.destroy()
  return count
}

export async function extractPdfPages(
  bytes: Uint8Array
): Promise<
  Array<{ page: number; width: number; height: number; lines: string[] }>
> {
  const doc = await openPdf(bytes)
  const pages = []
  for (let page = 1; page <= doc.numPages; page++) {
    const source = await doc.getPage(page)
    const viewport = source.getViewport({ scale: 1 })
    const content = await source.getTextContent()
    let text = ""
    for (const item of content.items) {
      if (!("str" in item)) continue
      text += item.str + (item.hasEOL ? "\n" : "")
    }
    pages.push({
      page,
      width: viewport.width,
      height: viewport.height,
      lines: text
        .split("\n")
        .map((line) => line.replace(/\s+/g, " ").trim())
        .filter(Boolean),
    })
  }
  await doc.loadingTask.destroy()
  return pages
}

async function openForEditing(bytes: Uint8Array, name: string) {
  const { EncryptedPDFError, PDFDocument } = await import("pdf-lib")
  try {
    return await PDFDocument.load(bytes)
  } catch (err) {
    throw new Error(
      err instanceof EncryptedPDFError
        ? `${name} is encrypted; remove its password first`
        : `${name} is not a readable PDF`
    )
  }
}

export async function mergePdfFiles(
  files: Array<{ name: string; bytes: Uint8Array }>
): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib")
  const merged = await PDFDocument.create()
  for (const file of files) {
    const source = await openForEditing(file.bytes, file.name)
    const pages = await merged.copyPages(source, source.getPageIndices())
    for (const page of pages) merged.addPage(page)
  }
  return merged.save()
}

export async function extractPdfRange(
  bytes: Uint8Array,
  pages: number[],
  name = "The file"
): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib")
  const source = await openForEditing(bytes, name)
  const target = await PDFDocument.create()
  const copied = await target.copyPages(
    source,
    pages.map((page) => page - 1)
  )
  for (const page of copied) target.addPage(page)
  return target.save()
}

export type PdfPageSize = "fit" | "a4" | "letter"

export interface PdfImage {
  name: string
  bytes: Uint8Array
  type: "image/jpeg" | "image/png"
}

const PAGE_SIZES: Record<Exclude<PdfPageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
}

export function placeImage(
  image: { width: number; height: number },
  options: { pageSize: PdfPageSize; margin: number }
) {
  const { margin } = options
  if (options.pageSize === "fit") {
    const width = image.width * 0.75
    const height = image.height * 0.75
    return {
      page: [width + margin * 2, height + margin * 2] as [number, number],
      x: margin,
      y: margin,
      width,
      height,
    }
  }
  const [short, long] = PAGE_SIZES[options.pageSize]
  const page: [number, number] =
    image.width > image.height ? [long, short] : [short, long]
  const scale = Math.min(
    (page[0] - margin * 2) / image.width,
    (page[1] - margin * 2) / image.height
  )
  const width = image.width * scale
  const height = image.height * scale
  return {
    page,
    x: (page[0] - width) / 2,
    y: (page[1] - height) / 2,
    width,
    height,
  }
}

export async function imagesToPdf(
  images: PdfImage[],
  options: { pageSize: PdfPageSize; margin: number }
): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib")
  const doc = await PDFDocument.create()
  for (const image of images) {
    const embedded =
      image.type === "image/jpeg"
        ? await doc.embedJpg(image.bytes)
        : await doc.embedPng(image.bytes)
    const placed = placeImage(embedded, options)
    doc.addPage(placed.page).drawImage(embedded, {
      x: placed.x,
      y: placed.y,
      width: placed.width,
      height: placed.height,
    })
  }
  return doc.save()
}

export function downloadBytes(
  bytes: Uint8Array,
  filename: string,
  type = "application/pdf"
): void {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
