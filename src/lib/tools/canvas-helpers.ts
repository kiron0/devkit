export async function readImageFilePayload(file: File): Promise<{
  dataUrl: string
  bytes: Uint8Array
  name: string
  size: number
}> {
  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      resolve(typeof reader.result === "string" ? reader.result : "")
    reader.onerror = () => reject(new Error("Failed to read image file"))
    reader.readAsDataURL(file)
  })
  return { dataUrl, bytes, name: file.name, size: file.size }
}

export async function rasterizeImagePixels(
  src: string,
  maxDim = 512
): Promise<{
  width: number
  height: number
  naturalWidth: number
  naturalHeight: number
  pixels: Uint8ClampedArray
}> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error("Could not decode image pixels"))
    el.src = src
  })

  const naturalWidth = Math.max(1, img.naturalWidth || img.width || 1)
  const naturalHeight = Math.max(1, img.naturalHeight || img.height || 1)
  const scale = Math.min(1, maxDim / Math.max(naturalWidth, naturalHeight))
  const width = Math.max(1, Math.round(naturalWidth * scale))
  const height = Math.max(1, Math.round(naturalHeight * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable")
  }
  ctx.drawImage(img, 0, 0, width, height)
  const imageData = ctx.getImageData(0, 0, width, height)

  return {
    width,
    height,
    naturalWidth,
    naturalHeight,
    pixels: imageData.data,
  }
}

export function triggerFileDownload(href: string, filename: string): void {
  const link = document.createElement("a")
  link.href = href
  link.download = filename
  link.click()
}
