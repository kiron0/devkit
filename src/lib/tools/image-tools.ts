// Pure domain logic for Wave 12 Image Tools (100% browser + Node/jsdom safe)

const encoder = new TextEncoder()
const decoder = new TextDecoder()

export function bytesLength(text: string): number {
  return encoder.encode(text).length
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatByteDelta(before: number, after: number) {
  const saved = before - after
  const savedPercent =
    before > 0 ? Math.round(((before - after) / before) * 1000) / 10 : 0
  return { before, after, saved, savedPercent }
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = ""
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(bin)
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/\s+/g, "")
  const bin = atob(clean)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i)
  }
  return out
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

// ─── 1. SVG Optimizer ───────────────────────────────────────────────────────

export interface SvgOptimizeOptions {
  precision?: number
  removeComments?: boolean
  removeMetadata?: boolean
  collapseWhitespace?: boolean
  removeDimensions?: boolean
}

export function optimizeSvg(
  svg: string,
  opts: SvgOptimizeOptions = {}
): {
  output: string
  originalBytes: number
  optimizedBytes: number
  savedPercent: number
} {
  const originalBytes = bytesLength(svg)
  if (!svg.trim()) {
    return { output: "", originalBytes: 0, optimizedBytes: 0, savedPercent: 0 }
  }

  let out = svg.trim()
  const precision = Math.max(0, Math.min(6, opts.precision ?? 2))

  if (opts.removeComments !== false) {
    out = out.replace(/<!--[\s\S]*?-->/g, "")
  }

  if (opts.removeMetadata !== false) {
    out = out
      .replace(/<\?xml[\s\S]*?\?>/gi, "")
      .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
      .replace(/<(metadata|title|desc)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/\s(?:id|data-name)="Layer_?\d*"/gi, "")
      .replace(
        /\sxmlns:(?:xlink|dc|cc|rdf|svg|sodipodi|inkscape)="[^"]*"/gi,
        ""
      )
      .replace(/<(?:sodipodi|inkscape):[^>]*\/>/gi, "")
      .replace(
        /<(?:sodipodi|inkscape):[^>]*>[\s\S]*?<\/(?:sodipodi|inkscape):[^>]*>/gi,
        ""
      )
  }

  if (opts.removeDimensions) {
    out = out.replace(/<svg\b([^>]*)>/i, (full, attrs: string) => {
      if (!/viewBox=/i.test(attrs)) return full
      const stripped = attrs.replace(/\s(?:width|height)="[^"]*"/gi, "")
      return `<svg${stripped}>`
    })
  }

  // Round overly long floating point numbers inside paths and coordinates
  out = out.replace(/-?\d+\.\d{3,}/g, (numStr) => {
    const rounded = Number(numStr).toFixed(precision)
    return rounded.replace(/\.?0+$/, "") || "0"
  })

  // Remove empty attributes or redundant group wrappers with no attributes
  out = out.replace(/<g>\s*([\s\S]*?)\s*<\/g>/g, "$1")

  if (opts.collapseWhitespace !== false) {
    out = out
      .replace(/>\s+</g, "><")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+>/g, ">")
      .replace(/\s+\/>/g, "/>")
      .trim()
  }

  const optimizedBytes = bytesLength(out)
  const savedPercent =
    originalBytes > 0
      ? Math.round(((originalBytes - optimizedBytes) / originalBytes) * 1000) /
        10
      : 0

  return { output: out, originalBytes, optimizedBytes, savedPercent }
}

// ─── 2. SVG Extractor ───────────────────────────────────────────────────────

export interface ExtractedSvgItem {
  index: number
  code: string
  optimizedCode: string
  viewBox: string
  bytes: number
  optimizedBytes: number
}

export function extractSvgsFromSource(
  source: string,
  opts: { dedupe?: boolean; optimize?: boolean } = {}
): ExtractedSvgItem[] {
  if (!source.trim()) return []
  const matches = source.match(/<svg\b[\s\S]*?<\/svg>/gi) ?? []
  const seen = new Set<string>()
  const items: ExtractedSvgItem[] = []

  for (const raw of matches) {
    const clean = raw.trim()
    const opt = optimizeSvg(clean, {
      removeComments: true,
      removeMetadata: true,
      collapseWhitespace: true,
    })
    const key = opt.output
    if (opts.dedupe !== false) {
      if (seen.has(key)) continue
      seen.add(key)
    }
    const vbMatch = clean.match(/viewBox=["']([^"']+)["']/i)
    items.push({
      index: items.length + 1,
      code: opts.optimize ? opt.output : clean,
      optimizedCode: opt.output,
      viewBox: vbMatch?.[1] ?? "auto",
      bytes: bytesLength(clean),
      optimizedBytes: opt.optimizedBytes,
    })
  }
  return items
}

// ─── 3. Text to SVG Converter ───────────────────────────────────────────────

export interface TextToSvgOptions {
  text: string
  fontFamily?: string
  fontSize?: number
  fontWeight?: "400" | "500" | "600" | "700" | "800"
  letterSpacing?: number
  color?: string
  background?: string
  borderRadius?: number
  paddingX?: number
  paddingY?: number
  strokeColor?: string
  strokeWidth?: number
}

export function generateTextSvg(opts: TextToSvgOptions): {
  svg: string
  width: number
  height: number
} {
  const lines = (opts.text || "DevKit").split(/\r?\n/)
  const fontSize = Math.max(12, Math.min(180, opts.fontSize ?? 48))
  const fontFamily = opts.fontFamily || "Inter, system-ui, sans-serif"
  const fontWeight = opts.fontWeight ?? "700"
  const letterSpacing = opts.letterSpacing ?? 0
  const paddingX = Math.max(0, opts.paddingX ?? 32)
  const paddingY = Math.max(0, opts.paddingY ?? 24)
  const lineHeight = Math.round(fontSize * 1.25)

  const longestLine = Math.max(...lines.map((l) => l.length), 1)
  const approxCharWidth = fontSize * 0.62 + Math.max(0, letterSpacing)
  const width = Math.max(
    64,
    Math.ceil(longestLine * approxCharWidth + paddingX * 2)
  )
  const height = Math.max(
    48,
    Math.ceil(lines.length * lineHeight + paddingY * 2)
  )

  const bg = opts.background ?? "transparent"
  const radius = Math.max(0, opts.borderRadius ?? 12)
  const fill = opts.color ?? "#111827"
  const strokeAttr =
    opts.strokeColor && (opts.strokeWidth ?? 0) > 0
      ? ` stroke="${escapeXml(opts.strokeColor)}" stroke-width="${opts.strokeWidth}" paint-order="stroke"`
      : ""

  const bgRect =
    bg !== "transparent"
      ? `  <rect width="${width}" height="${height}" rx="${radius}" fill="${escapeXml(bg)}" />\n`
      : ""

  const textNodes = lines
    .map((line, idx) => {
      const y = paddingY + fontSize * 0.85 + idx * lineHeight
      return `  <text x="${paddingX}" y="${Math.round(y)}" fill="${escapeXml(fill)}" font-family="${escapeXml(fontFamily)}" font-size="${fontSize}" font-weight="${fontWeight}" letter-spacing="${letterSpacing}"${strokeAttr}>${escapeXml(line)}</text>`
    })
    .join("\n")

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${bgRect}${textNodes}\n</svg>`
  return { svg, width, height }
}

// ─── 4. Image Extractor ─────────────────────────────────────────────────────

export interface ExtractedImageItem {
  url: string
  resolvedUrl: string
  sourceType: "html-img" | "css-url" | "markdown" | "data-uri"
  format: string
  alt?: string
}

function guessImageFormat(url: string): string {
  if (/^data:image\/([a-z0-9+.-]+)/i.test(url)) {
    const m = url.match(/^data:image\/([a-z0-9+.-]+)/i)
    return (m?.[1] ?? "data").replace("+xml", "").toUpperCase()
  }
  const extMatch = url.split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i)
  return extMatch ? extMatch[1].toUpperCase() : "IMG"
}

export function extractImagesFromSource(
  source: string,
  baseUrl = ""
): ExtractedImageItem[] {
  if (!source.trim()) return []
  const results: ExtractedImageItem[] = []
  const seen = new Set<string>()

  const pushUrl = (
    rawUrl: string,
    sourceType: ExtractedImageItem["sourceType"],
    alt?: string
  ) => {
    const clean = rawUrl.trim().replace(/^['"]|['"]$/g, "")
    if (!clean || seen.has(clean)) return
    seen.add(clean)

    let resolvedUrl = clean
    if (baseUrl.trim() && !/^(data:|https?:\/\/|\/\/)/i.test(clean)) {
      try {
        resolvedUrl = new URL(clean, baseUrl.trim()).toString()
      } catch {
        resolvedUrl = clean
      }
    }

    results.push({
      url: clean,
      resolvedUrl,
      sourceType,
      format: guessImageFormat(clean),
      alt,
    })
  }

  // <img ... src="..." alt="...">
  const imgTagRe = /<img\b[^>]*?>/gi
  let m: RegExpExecArray | null
  while ((m = imgTagRe.exec(source)) !== null) {
    const tag = m[0]
    const srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i)
    const altMatch = tag.match(/\balt=["']([^"']*)["']/i)
    if (srcMatch?.[1]) {
      pushUrl(
        srcMatch[1],
        srcMatch[1].startsWith("data:") ? "data-uri" : "html-img",
        altMatch?.[1]
      )
    }
  }

  // Markdown images ![alt](url)
  const mdRe = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g
  while ((m = mdRe.exec(source)) !== null) {
    pushUrl(
      m[2],
      m[2].startsWith("data:") ? "data-uri" : "markdown",
      m[1] || undefined
    )
  }

  // CSS url(...)
  const cssRe = /url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi
  while ((m = cssRe.exec(source)) !== null) {
    pushUrl(m[2], m[2].startsWith("data:") ? "data-uri" : "css-url")
  }

  return results
}

// ─── 5. Base64 Image Converter & Detector ───────────────────────────────────

export function detectImageMimeFromBase64(input: string): {
  mime: string
  extension: string
  cleanBase64: string
  byteLength: number
  dataUrl: string
  valid: boolean
  error?: string
} {
  const trimmed = input.trim()
  if (!trimmed) {
    return {
      mime: "",
      extension: "",
      cleanBase64: "",
      byteLength: 0,
      dataUrl: "",
      valid: false,
      error: "Input is empty",
    }
  }

  const dataMatch = trimmed.match(
    /^data:(image\/[a-z0-9+.-]+)(?:;[^,]*)?;base64,([\s\S]+)$/i
  )
  const declaredMime = dataMatch?.[1]?.toLowerCase() ?? ""
  const cleanBase64 = (dataMatch ? dataMatch[2] : trimmed).replace(/\s+/g, "")

  let bytes: Uint8Array
  try {
    bytes = base64ToBytes(cleanBase64)
  } catch {
    return {
      mime: "",
      extension: "",
      cleanBase64: "",
      byteLength: 0,
      dataUrl: "",
      valid: false,
      error: "Invalid Base64 image payload",
    }
  }

  let mime = declaredMime
  let ext = "bin"

  if (
    bytes.length >= 4 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    mime = "image/png"
    ext = "png"
  } else if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    mime = "image/jpeg"
    ext = "jpg"
  } else if (
    bytes.length >= 4 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    mime = "image/gif"
    ext = "gif"
  } else if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    mime = "image/webp"
    ext = "webp"
  } else if (
    bytes.length >= 4 &&
    bytes[0] === 0x00 &&
    bytes[1] === 0x00 &&
    bytes[2] === 0x01 &&
    bytes[3] === 0x00
  ) {
    mime = "image/x-icon"
    ext = "ico"
  } else {
    const headText = decoder.decode(bytes.subarray(0, 128)).trimStart()
    if (headText.startsWith("<svg") || headText.includes("<svg")) {
      mime = "image/svg+xml"
      ext = "svg"
    }
  }

  if (!mime) mime = "image/png"
  if (ext === "bin") {
    ext = mime.replace("image/", "").replace("+xml", "")
  }

  return {
    mime,
    extension: ext,
    cleanBase64,
    byteLength: bytes.length,
    dataUrl: `data:${mime};base64,${cleanBase64}`,
    valid: true,
  }
}

export function optimizeBase64SvgDataUrl(input: string): {
  valid: boolean
  optimizedBase64Url: string
  optimizedUtf8Url: string
  originalBytes: number
  optimizedBase64Bytes: number
  optimizedUtf8Bytes: number
  error?: string
} {
  const detected = detectImageMimeFromBase64(input)
  if (!detected.valid) {
    return {
      valid: false,
      optimizedBase64Url: "",
      optimizedUtf8Url: "",
      originalBytes: bytesLength(input.trim()),
      optimizedBase64Bytes: 0,
      optimizedUtf8Bytes: 0,
      error: detected.error,
    }
  }

  if (detected.mime !== "image/svg+xml") {
    return {
      valid: true,
      optimizedBase64Url: detected.dataUrl,
      optimizedUtf8Url: detected.dataUrl,
      originalBytes: bytesLength(input.trim()),
      optimizedBase64Bytes: bytesLength(detected.dataUrl),
      optimizedUtf8Bytes: bytesLength(detected.dataUrl),
    }
  }

  const svgText = decoder.decode(base64ToBytes(detected.cleanBase64))
  const opt = optimizeSvg(svgText, {
    removeComments: true,
    removeMetadata: true,
    collapseWhitespace: true,
  })
  const optBytes = encoder.encode(opt.output)
  const optimizedBase64Url = `data:image/svg+xml;base64,${bytesToBase64(optBytes)}`
  const optimizedUtf8Url = `data:image/svg+xml;utf8,${encodeURIComponent(opt.output)}`

  return {
    valid: true,
    optimizedBase64Url,
    optimizedUtf8Url,
    originalBytes: bytesLength(input.trim()),
    optimizedBase64Bytes: bytesLength(optimizedBase64Url),
    optimizedUtf8Bytes: bytesLength(optimizedUtf8Url),
  }
}

// ─── 6. Scaled Dimensions & Raster Helpers ──────────────────────────────────

export function computeScaledDimensions(
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  const w = Math.max(1, width)
  const h = Math.max(1, height)
  const mw = maxWidth > 0 ? maxWidth : w
  const mh = maxHeight > 0 ? maxHeight : h
  const scale = Math.min(1, mw / w, mh / h)
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  }
}

export async function reencodeImageDataUrl(
  sourceDataUrl: string,
  opts: {
    format: "image/webp" | "image/jpeg" | "image/png"
    quality: number
    maxWidth?: number
    maxHeight?: number
  }
): Promise<{
  dataUrl: string
  width: number
  height: number
  bytes: number
}> {
  if (
    opts.format === "image/png" &&
    sourceDataUrl.startsWith("data:image/svg+xml")
  ) {
    // Allow fallback in headless jsdom
  }

  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const target = computeScaledDimensions(
        img.naturalWidth || 128,
        img.naturalHeight || 128,
        opts.maxWidth ?? img.naturalWidth,
        opts.maxHeight ?? img.naturalHeight
      )
      const canvas = document.createElement("canvas")
      canvas.width = target.width
      canvas.height = target.height
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        resolve({
          dataUrl: sourceDataUrl,
          width: target.width,
          height: target.height,
          bytes: detectImageMimeFromBase64(sourceDataUrl).byteLength,
        })
        return
      }
      ctx.drawImage(img, 0, 0, target.width, target.height)
      const dataUrl = canvas.toDataURL(
        opts.format,
        Math.max(0.1, Math.min(1, opts.quality))
      )
      const bytes = detectImageMimeFromBase64(dataUrl).byteLength
      resolve({ dataUrl, width: target.width, height: target.height, bytes })
    }
    img.onerror = () =>
      reject(new Error("Failed to decode image in browser canvas"))
    img.src = sourceDataUrl
  })
}

// ─── 7. Favicon & Icon Pack Builders (SVG + Binary ICO + Binary ICNS) ───────

export interface MonogramIconOptions {
  text: string
  bgStart: string
  bgEnd?: string
  fg: string
  shape: "square" | "rounded" | "circle"
  size?: number
}

export function buildMonogramSvg(opts: MonogramIconOptions): string {
  const size = opts.size ?? 512
  const label = escapeXml((opts.text || "DK").slice(0, 3).toUpperCase())
  const rx =
    opts.shape === "circle"
      ? size / 2
      : opts.shape === "rounded"
        ? Math.round(size * 0.22)
        : 0
  const hasGrad = !!opts.bgEnd && opts.bgEnd !== opts.bgStart
  const fillRef = hasGrad ? "url(#dk-grad)" : escapeXml(opts.bgStart)
  const defs = hasGrad
    ? `<defs><linearGradient id="dk-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${escapeXml(opts.bgStart)}"/><stop offset="100%" stop-color="${escapeXml(opts.bgEnd!)}"/></linearGradient></defs>`
    : ""
  const fontSize = Math.round(
    size * (label.length >= 3 ? 0.36 : label.length === 2 ? 0.44 : 0.56)
  )

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${defs}<rect width="${size}" height="${size}" rx="${rx}" fill="${fillRef}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${escapeXml(opts.fg)}" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="${fontSize}">${label}</text></svg>`
}

// Windows ICO container with embedded PNG frames (spec: ICONDIR 6B + 16B entries)
export function buildIcoBinary(
  frames: Array<{ width: number; height: number; pngBytes: Uint8Array }>
): Uint8Array {
  const headerSize = 6
  const dirEntrySize = 16
  const totalBytes =
    headerSize +
    frames.length * dirEntrySize +
    frames.reduce((sum, f) => sum + f.pngBytes.length, 0)

  const buf = new Uint8Array(totalBytes)
  const view = new DataView(buf.buffer)

  view.setUint16(0, 0, true) // Reserved = 0
  view.setUint16(2, 1, true) // Type = 1 (ICO)
  view.setUint16(4, frames.length, true)

  let offset = headerSize + frames.length * dirEntrySize
  frames.forEach((frame, idx) => {
    const entryOffset = headerSize + idx * dirEntrySize
    buf[entryOffset] = frame.width >= 256 ? 0 : frame.width
    buf[entryOffset + 1] = frame.height >= 256 ? 0 : frame.height
    buf[entryOffset + 2] = 0 // Color palette count
    buf[entryOffset + 3] = 0 // Reserved
    view.setUint16(entryOffset + 4, 1, true) // Color planes
    view.setUint16(entryOffset + 6, 32, true) // Bits per pixel
    view.setUint32(entryOffset + 8, frame.pngBytes.length, true)
    view.setUint32(entryOffset + 12, offset, true)
    buf.set(frame.pngBytes, offset)
    offset += frame.pngBytes.length
  })

  return buf
}

// Apple ICNS binary container ("icns" header + big-endian chunk blocks)
export function buildIcnsBinary(
  entries: Array<{ osType: string; pngBytes: Uint8Array }>
): Uint8Array {
  const totalSize =
    8 + entries.reduce((sum, e) => sum + 8 + e.pngBytes.length, 0)
  const buf = new Uint8Array(totalSize)
  const view = new DataView(buf.buffer)

  // Magic "icns"
  buf[0] = 0x69
  buf[1] = 0x63
  buf[2] = 0x6e
  buf[3] = 0x73
  view.setUint32(4, totalSize, false)

  let offset = 8
  for (const entry of entries) {
    const typeCode = entry.osType.padEnd(4, " ").slice(0, 4)
    for (let i = 0; i < 4; i++) {
      buf[offset + i] = typeCode.charCodeAt(i)
    }
    view.setUint32(offset + 4, 8 + entry.pngBytes.length, false)
    buf.set(entry.pngBytes, offset + 8)
    offset += 8 + entry.pngBytes.length
  }

  return buf
}

export function buildFaviconHtmlTags(appName = "DevKit App"): string {
  return [
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />`,
    `<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />`,
    `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`,
    `<link rel="manifest" href="/site.webmanifest" />`,
    `<meta name="application-name" content="${escapeXml(appName)}" />`,
  ].join("\n")
}

export function buildWebManifest(opts: {
  name: string
  themeColor: string
  bgColor: string
}): string {
  return JSON.stringify(
    {
      name: opts.name || "DevKit App",
      short_name: opts.name || "DevKit",
      icons: [
        {
          src: "/android-chrome-192x192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/android-chrome-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
      theme_color: opts.themeColor,
      background_color: opts.bgColor,
      display: "standalone",
    },
    null,
    2
  )
}
