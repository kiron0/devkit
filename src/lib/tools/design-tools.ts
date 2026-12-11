import { parseHexFlexible } from "@/lib/tools/color-lab"

export type TriangleDirection =
  | "top"
  | "top-right"
  | "right"
  | "bottom-right"
  | "bottom"
  | "bottom-left"
  | "left"
  | "top-left"

export interface TriangleConfig {
  direction: TriangleDirection
  width: number
  height: number
  color: string
}

export function generateCssTriangle(cfg: TriangleConfig): {
  borderCss: string
  clipPathCss: string
  clipPolygon: string
  previewStyle: Record<string, string | number>
} {
  const w = Math.max(4, cfg.width || 100)
  const h = Math.max(4, cfg.height || 100)
  const c = cfg.color || "#2563eb"
  const hw = w / 2
  const hh = h / 2

  let borders = ""
  let clipPolygon = "polygon(50% 0%, 0% 100%, 100% 100%)"
  let bw = ""
  let bc = ""

  switch (cfg.direction) {
    case "top":
      bw = `0 ${hw}px ${h}px ${hw}px`
      bc = `transparent transparent ${c} transparent`
      clipPolygon = "polygon(50% 0%, 0% 100%, 100% 100%)"
      break
    case "bottom":
      bw = `${h}px ${hw}px 0 ${hw}px`
      bc = `${c} transparent transparent transparent`
      clipPolygon = "polygon(0% 0%, 100% 0%, 50% 100%)"
      break
    case "left":
      bw = `${hh}px ${w}px ${hh}px 0`
      bc = `transparent ${c} transparent transparent`
      clipPolygon = "polygon(100% 0%, 0% 50%, 100% 100%)"
      break
    case "right":
      bw = `${hh}px 0 ${hh}px ${w}px`
      bc = `transparent transparent transparent ${c}`
      clipPolygon = "polygon(0% 0%, 100% 50%, 0% 100%)"
      break
    case "top-left":
      bw = `${h}px ${w}px 0 0`
      bc = `${c} transparent transparent transparent`
      clipPolygon = "polygon(0% 0%, 100% 0%, 0% 100%)"
      break
    case "top-right":
      bw = `0 ${w}px ${h}px 0`
      bc = `transparent ${c} transparent transparent`
      clipPolygon = "polygon(0% 0%, 100% 0%, 100% 100%)"
      break
    case "bottom-right":
      bw = `0 0 ${h}px ${w}px`
      bc = `transparent transparent ${c} transparent`
      clipPolygon = "polygon(100% 0%, 100% 100%, 0% 100%)"
      break
    case "bottom-left":
      bw = `${h}px 0 0 ${w}px`
      bc = `transparent transparent transparent ${c}`
      clipPolygon = "polygon(0% 0%, 100% 100%, 0% 100%)"
      break
  }

  borders = `.triangle {\n  width: 0;\n  height: 0;\n  border-style: solid;\n  border-width: ${bw};\n  border-color: ${bc};\n}`
  const clipPathCss = `.triangle-clip {\n  width: ${w}px;\n  height: ${h}px;\n  background-color: ${c};\n  clip-path: ${clipPolygon};\n}`

  return {
    borderCss: borders,
    clipPathCss,
    clipPolygon,
    previewStyle: {
      width: `${w}px`,
      height: `${h}px`,
      backgroundColor: c,
      clipPath: clipPolygon,
    },
  }
}

export interface GlassConfig {
  blur: number
  opacity: number
  saturation: number
  tintHex: string
  borderOpacity: number
  radius: number
}

export function generateGlassmorphismCss(cfg: GlassConfig) {
  const rgb = parseHexFlexible(cfg.tintHex) ?? { r: 255, g: 255, b: 255 }
  const bg = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${cfg.opacity})`
  const border = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${cfg.borderOpacity})`
  const backdrop = `blur(${cfg.blur}px) saturate(${cfg.saturation}%)`

  const css = `.glass-panel {\n  background: ${bg};\n  backdrop-filter: ${backdrop};\n  -webkit-backdrop-filter: ${backdrop};\n  border-radius: ${cfg.radius}px;\n  border: 1px solid ${border};\n}`

  const tailwind = `backdrop-blur-[${cfg.blur}px] backdrop-saturate-[${cfg.saturation}%] rounded-[${cfg.radius}px] bg-[${bg.replace(/\s+/g, "")}] border border-[${border.replace(/\s+/g, "")}]`

  return { bg, border, backdrop, css, tailwind }
}

export interface Text3dConfig {
  depth: number
  angleDeg: number
  shadowColor: string
  spreadStep: number
}

export function generateCss3dTextShadow(cfg: Text3dConfig): {
  textShadow: string
  css: string
} {
  const rad = (cfg.angleDeg * Math.PI) / 180
  const dx = Math.cos(rad)
  const dy = Math.sin(rad)
  const depth = Math.max(1, Math.min(24, Math.round(cfg.depth || 6)))

  const layers: string[] = []
  for (let i = 1; i <= depth; i++) {
    const x = (dx * i * cfg.spreadStep).toFixed(1)
    const y = (dy * i * cfg.spreadStep).toFixed(1)
    layers.push(`${x}px ${y}px 0 ${cfg.shadowColor}`)
  }
  layers.push(
    `${(dx * (depth + 3)).toFixed(1)}px ${(dy * (depth + 3)).toFixed(1)}px ${Math.round(depth * 1.5)}px rgba(0, 0, 0, 0.35)`
  )

  const textShadow = layers.join(", ")
  const css = `.text-3d {\n  text-shadow: ${textShadow};\n}`
  return { textShadow, css }
}

export function buildCodePreviewSvg(opts: {
  code: string
  title: string
  background: string
  cardBg: string
  textColor: string
  padding: number
}): string {
  const lines = opts.code.replace(/\r\n/g, "\n").split("\n")
  const lineH = 22
  const headerH = 44
  const pad = Math.max(16, opts.padding)
  const maxChars = Math.max(24, ...lines.map((l) => l.length))
  const cardW = Math.min(960, Math.max(420, maxChars * 8.4 + 48))
  const cardH = headerH + lines.length * lineH + 32
  const svgW = cardW + pad * 2
  const svgH = cardH + pad * 2

  const escapeXml = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")

  const tspans = lines
    .map(
      (line, idx) =>
        `<text x="${pad + 24}" y="${pad + headerH + 22 + idx * lineH}" fill="${opts.textColor}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13.5">${escapeXml(line || " ")}</text>`
    )
    .join("\n  ")

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">
  <rect width="${svgW}" height="${svgH}" fill="${opts.background}" rx="12" />
  <rect x="${pad}" y="${pad}" width="${cardW}" height="${cardH}" fill="${opts.cardBg}" rx="12" stroke="rgba(255,255,255,0.12)" />
  <circle cx="${pad + 22}" cy="${pad + 22}" r="5.5" fill="#ef4444" />
  <circle cx="${pad + 40}" cy="${pad + 22}" r="5.5" fill="#eab308" />
  <circle cx="${pad + 58}" cy="${pad + 22}" r="5.5" fill="#22c55e" />
  <text x="${pad + cardW / 2}" y="${pad + 26}" fill="#94a3b8" text-anchor="middle" font-family="sans-serif" font-size="12">${escapeXml(opts.title)}</text>
  ${tspans}
</svg>`
}

export interface SvgCssConversionResult {
  valid: boolean
  error?: string
  urlEncodedDataUri: string
  base64DataUri: string
  backgroundCss: string
  maskCss: string
  rawBytes: number
  urlEncodedBytes: number
  base64Bytes: number
}

export function convertSvgToCss(input: string): SvgCssConversionResult {
  const trimmed = input.trim()
  if (!trimmed || !/<svg[\s>]/i.test(trimmed)) {
    return {
      valid: false,
      error: "Paste valid <svg>...</svg> markup",
      urlEncodedDataUri: "",
      base64DataUri: "",
      backgroundCss: "",
      maskCss: "",
      rawBytes: 0,
      urlEncodedBytes: 0,
      base64Bytes: 0,
    }
  }

  let normalized = trimmed.replace(/\s+/g, " ").replace(/>\s+</g, "><")
  if (!/xmlns\s*=/i.test(normalized)) {
    normalized = normalized.replace(
      /<svg\b/i,
      '<svg xmlns="http://www.w3.org/2000/svg"'
    )
  }

  const miniEncoded = normalized
    .replace(/"/g, "'")
    .replace(/%/g, "%25")
    .replace(/#/g, "%23")
    .replace(/{/g, "%7B")
    .replace(/}/g, "%7D")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")

  const urlEncodedDataUri = `data:image/svg+xml,${miniEncoded}`
  const bytes = new TextEncoder().encode(normalized)
  let bin = ""
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  const base64DataUri = `data:image/svg+xml;base64,${btoa(bin)}`

  const backgroundCss = `.svg-icon {\n  background-image: url("${urlEncodedDataUri}");\n  background-repeat: no-repeat;\n  background-size: contain;\n}`
  const maskCss = `.svg-mask {\n  background-color: currentColor;\n  -webkit-mask: url("${urlEncodedDataUri}") no-repeat center / contain;\n  mask: url("${urlEncodedDataUri}") no-repeat center / contain;\n}`

  return {
    valid: true,
    urlEncodedDataUri,
    base64DataUri,
    backgroundCss,
    maskCss,
    rawBytes: bytes.length,
    urlEncodedBytes: new TextEncoder().encode(urlEncodedDataUri).length,
    base64Bytes: new TextEncoder().encode(base64DataUri).length,
  }
}
