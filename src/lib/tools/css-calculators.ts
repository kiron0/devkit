export type CssUnit =
  "px" | "rem" | "em" | "%" | "pt" | "pc" | "in" | "cm" | "mm" | "vw" | "vh"

export interface CssUnitContext {
  rootPx: number
  parentPx: number
  viewportW: number
  viewportH: number
}

export const CSS_UNITS: Array<{ id: CssUnit; label: string; group: string }> = [
  { id: "px", label: "Pixels (px)", group: "Absolute / Reference" },
  { id: "rem", label: "Root EM (rem)", group: "Typography Relative" },
  { id: "em", label: "Element EM (em)", group: "Typography Relative" },
  { id: "%", label: "Percentage (%)", group: "Relative" },
  { id: "vw", label: "Viewport Width (vw)", group: "Viewport" },
  { id: "vh", label: "Viewport Height (vh)", group: "Viewport" },
  { id: "pt", label: "Points (pt)", group: "Print" },
  { id: "pc", label: "Picas (pc)", group: "Print" },
  { id: "in", label: "Inches (in)", group: "Physical" },
  { id: "cm", label: "Centimeters (cm)", group: "Physical" },
  { id: "mm", label: "Millimeters (mm)", group: "Physical" },
]

export function toPx(
  value: number,
  unit: CssUnit,
  ctx: CssUnitContext
): number {
  if (!Number.isFinite(value)) return 0
  switch (unit) {
    case "px":
      return value
    case "rem":
      return value * ctx.rootPx
    case "em":
      return value * ctx.parentPx
    case "%":
      return (value / 100) * ctx.parentPx
    case "pt":
      return value * (96 / 72)
    case "pc":
      return value * 16
    case "in":
      return value * 96
    case "cm":
      return value * (96 / 2.54)
    case "mm":
      return value * (96 / 25.4)
    case "vw":
      return (value / 100) * ctx.viewportW
    case "vh":
      return (value / 100) * ctx.viewportH
  }
}

export function convertCssUnit(
  value: number,
  from: CssUnit,
  to: CssUnit,
  ctx: CssUnitContext
): number {
  const px = toPx(value, from, ctx)
  switch (to) {
    case "px":
      return px
    case "rem":
      return ctx.rootPx ? px / ctx.rootPx : 0
    case "em":
      return ctx.parentPx ? px / ctx.parentPx : 0
    case "%":
      return ctx.parentPx ? (px / ctx.parentPx) * 100 : 0
    case "pt":
      return px * (72 / 96)
    case "pc":
      return px / 16
    case "in":
      return px / 96
    case "cm":
      return px * (2.54 / 96)
    case "mm":
      return px * (25.4 / 96)
    case "vw":
      return ctx.viewportW ? (px / ctx.viewportW) * 100 : 0
    case "vh":
      return ctx.viewportH ? (px / ctx.viewportH) * 100 : 0
  }
}

export function formatCssNum(num: number, decimals = 4): string {
  if (!Number.isFinite(num) || Object.is(num, -0)) return "0"
  return Number(num.toFixed(decimals)).toString()
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a))
  let y = Math.abs(Math.round(b))
  while (y !== 0) {
    const t = y
    y = x % y
    x = t
  }
  return x || 1
}

export function simplifyAspectRatio(
  width: number,
  height: number
): { w: number; h: number; decimal: number } {
  if (
    width <= 0 ||
    height <= 0 ||
    !Number.isFinite(width) ||
    !Number.isFinite(height)
  ) {
    return { w: 1, h: 1, decimal: 1 }
  }
  const decimals = Math.min(
    6,
    Math.max(
      ...[width, height].map((n) => String(n).split(".")[1]?.length ?? 0)
    )
  )
  const w = Math.round(width * 10 ** decimals)
  const h = Math.round(height * 10 ** decimals)
  const divisor = gcd(w, h)
  return {
    w: w / divisor,
    h: h / divisor,
    decimal: width / height,
  }
}

export interface ClampInput {
  minSizePx: number
  maxSizePx: number
  minWidthPx: number
  maxWidthPx: number
  rootPx: number
}

export interface ClampResult {
  valid: boolean
  error?: string
  minRem: number
  maxRem: number
  slopeVw: number
  interceptRem: number
  preferredExpr: string
  clampCss: string
}

export function calculateCssClamp(input: ClampInput): ClampResult {
  const { minSizePx, maxSizePx, minWidthPx, maxWidthPx, rootPx } = input
  if (rootPx <= 0 || minWidthPx <= 0 || maxWidthPx <= minWidthPx) {
    return {
      valid: false,
      error: "Max viewport width must be greater than min viewport width (> 0)",
      minRem: 0,
      maxRem: 0,
      slopeVw: 0,
      interceptRem: 0,
      preferredExpr: "",
      clampCss: "",
    }
  }

  const slope = (maxSizePx - minSizePx) / (maxWidthPx - minWidthPx)
  const yAxisIntersectionPx = -minWidthPx * slope + minSizePx
  const slopeVw = slope * 100
  const interceptRem = yAxisIntersectionPx / rootPx
  const minRem = Math.min(minSizePx, maxSizePx) / rootPx
  const maxRem = Math.max(minSizePx, maxSizePx) / rootPx

  const sign = interceptRem >= 0 ? "+" : "-"
  const absIntercept = formatCssNum(Math.abs(interceptRem), 4)
  const vwStr = formatCssNum(slopeVw, 4)
  const preferredExpr =
    Math.abs(interceptRem) < 0.0001
      ? `${vwStr}vw`
      : `${absIntercept}rem ${sign} ${vwStr}vw`

  const clampCss = `clamp(${formatCssNum(minRem, 4)}rem, ${preferredExpr}, ${formatCssNum(maxRem, 4)}rem)`

  return {
    valid: true,
    minRem,
    maxRem,
    slopeVw,
    interceptRem,
    preferredExpr,
    clampCss,
  }
}

export interface LineHeightResult {
  ratio: number
  lineHeightPx: number
  lineHeightRem: number
  meetsWcagBody: boolean
  recommendation: string
}

export function calculateOptimalLineHeight(
  fontSizePx: number,
  measureChars: number,
  rootPx = 16
): LineHeightResult {
  const size = Math.max(8, Math.min(144, fontSizePx || 16))
  const cpl = Math.max(20, Math.min(140, measureChars || 65))

  const base = size >= 32 ? 1.18 : size >= 24 ? 1.28 : size >= 18 ? 1.42 : 1.52
  const measureAdjustment = ((cpl - 60) / 40) * 0.08
  const rawRatio = Math.max(1.1, Math.min(2.0, base + measureAdjustment))
  const ratio = Number(rawRatio.toFixed(2))
  const lineHeightPx = Number((size * ratio).toFixed(2))
  const lineHeightRem = Number((lineHeightPx / rootPx).toFixed(4))

  const meetsWcagBody = ratio >= 1.5
  let recommendation = "Balanced for body reading (WCAG >= 1.5)"
  if (size >= 24) {
    recommendation = "Tighter leading suited for display/heading scale"
  } else if (!meetsWcagBody) {
    recommendation = "Increase ratio to at least 1.5 for WCAG body readability"
  } else if (cpl > 80) {
    recommendation = "Wide line measure; keep line-height >= 1.6 for tracking"
  }

  return {
    ratio,
    lineHeightPx,
    lineHeightRem,
    meetsWcagBody,
    recommendation,
  }
}

export interface GridCalcResult {
  usableWidth: number
  totalGutterWidth: number
  columnWidth: number
  spans: Array<{ span: number; width: number }>
  cssSnippet: string
}

export function calculateGridColumnWidths(
  containerWidth: number,
  columns: number,
  gutter: number,
  marginX: number
): GridCalcResult {
  const cols = Math.max(1, Math.min(24, Math.round(columns || 12)))
  const gap = Math.max(0, gutter || 0)
  const margin = Math.max(0, marginX || 0)
  const usableWidth = Math.max(0, (containerWidth || 0) - margin * 2)
  const totalGutterWidth = gap * (cols - 1)
  const columnWidth = Math.max(0, (usableWidth - totalGutterWidth) / cols)

  const spans = Array.from({ length: cols }, (_, idx) => {
    const span = idx + 1
    const width = span * columnWidth + (span - 1) * gap
    return { span, width: Number(width.toFixed(2)) }
  })

  const cssSnippet = `.grid-container {\n  max-width: ${containerWidth}px;\n  padding-inline: ${margin}px;\n  display: grid;\n  grid-template-columns: repeat(${cols}, minmax(0, 1fr));\n  gap: ${gap}px;\n}`

  return {
    usableWidth: Number(usableWidth.toFixed(2)),
    totalGutterWidth: Number(totalGutterWidth.toFixed(2)),
    columnWidth: Number(columnWidth.toFixed(2)),
    spans,
    cssSnippet,
  }
}
