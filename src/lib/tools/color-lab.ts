import { colorUtils } from "@/utils/colors"
import { formatHex, formatHsl, formatRgb, parse } from "culori"

export interface ParsedHex {
  r: number
  g: number
  b: number
  a: number
  hex6: string
  hex8: string
}

export function parseHexFlexible(input: string): ParsedHex | null {
  const clean = input.trim().replace(/^#/, "")
  if (!/^[0-9a-fA-F]+$/.test(clean)) return null

  let rHex = ""
  let gHex = ""
  let bHex = ""
  let aHex = "ff"

  if (clean.length === 3 || clean.length === 4) {
    rHex = clean[0] + clean[0]
    gHex = clean[1] + clean[1]
    bHex = clean[2] + clean[2]
    if (clean.length === 4) aHex = clean[3] + clean[3]
  } else if (clean.length === 6 || clean.length === 8) {
    rHex = clean.slice(0, 2)
    gHex = clean.slice(2, 4)
    bHex = clean.slice(4, 6)
    if (clean.length === 8) aHex = clean.slice(6, 8)
  } else {
    return null
  }

  const r = parseInt(rHex, 16)
  const g = parseInt(gHex, 16)
  const b = parseInt(bHex, 16)
  const a = Number((parseInt(aHex, 16) / 255).toFixed(3))
  const hex6 = `#${rHex}${gHex}${bHex}`.toLowerCase()
  const hex8 = `#${rHex}${gHex}${bHex}${aHex}`.toLowerCase()

  return { r, g, b, a, hex6, hex8 }
}

export function rgbaToHex(r: number, g: number, b: number, a = 1): string {
  const hex6 = colorUtils.rgbToHex(r, g, b)
  const clampedA = Math.max(0, Math.min(1, Number.isFinite(a) ? a : 1))
  if (clampedA >= 0.999) return hex6
  const alphaByte = Math.round(clampedA * 255)
    .toString(16)
    .padStart(2, "0")
  return `${hex6}${alphaByte}`
}

export function generateScale50to950(
  hex: string
): Array<{ step: string; hex: string }> {
  const rgb = colorUtils.hexToRgb(hex) ?? { r: 59, g: 130, b: 246 }
  const { h, s } = colorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b)
  const stops: Array<{ step: string; lightness: number }> = [
    { step: "50", lightness: 97 },
    { step: "100", lightness: 93 },
    { step: "200", lightness: 85 },
    { step: "300", lightness: 74 },
    { step: "400", lightness: 62 },
    { step: "500", lightness: 50 },
    { step: "600", lightness: 41 },
    { step: "700", lightness: 33 },
    { step: "800", lightness: 25 },
    { step: "900", lightness: 18 },
    { step: "950", lightness: 11 },
  ]

  return stops.map(({ step, lightness }) => {
    const out = colorUtils.hslToRgb(h, s, lightness)
    return { step, hex: colorUtils.rgbToHex(out.r, out.g, out.b) }
  })
}

export function relativeLuminance(r: number, g: number, b: number): number {
  const toLin = (c: number) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b)
}

export interface WcagContrastReport {
  valid: boolean
  ratio: number
  ratioFormatted: string
  aaNormal: boolean
  aaLarge: boolean
  aaaNormal: boolean
  aaaLarge: boolean
}

export function calculateWcagContrast(
  fgHex: string,
  bgHex: string
): WcagContrastReport {
  const fg = parseHexFlexible(fgHex)
  const bg = parseHexFlexible(bgHex)
  if (!fg || !bg) {
    return {
      valid: false,
      ratio: 1,
      ratioFormatted: "1.00:1",
      aaNormal: false,
      aaLarge: false,
      aaaNormal: false,
      aaaLarge: false,
    }
  }
  const l1 = relativeLuminance(fg.r, fg.g, fg.b)
  const l2 = relativeLuminance(bg.r, bg.g, bg.b)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  const ratio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2))
  return {
    valid: true,
    ratio,
    ratioFormatted: `${ratio.toFixed(2)}:1`,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
    aaaLarge: ratio >= 4.5,
  }
}

export interface ColorHarmonyGroup {
  name: string
  description: string
  colors: string[]
}

export function generateColorHarmonies(hex: string): ColorHarmonyGroup[] {
  const parsed = parseHexFlexible(hex)
  const { r, g, b } = parsed ?? { r: 37, g: 99, b: 235 }
  const { h, s, l } = colorUtils.rgbToHsl(r, g, b)

  const fromHsl = (hue: number, sat = s, lig = l) => {
    const wrappedH = ((hue % 360) + 360) % 360
    const rgb = colorUtils.hslToRgb(
      wrappedH,
      Math.max(0, Math.min(100, sat)),
      Math.max(5, Math.min(95, lig))
    )
    return colorUtils.rgbToHex(rgb.r, rgb.g, rgb.b)
  }

  return [
    {
      name: "Complementary",
      description:
        "Opposite side of the color wheel (180°) for high visual contrast",
      colors: [fromHsl(h), fromHsl(h + 180)],
    },
    {
      name: "Analogous",
      description: "Adjacent 30° neighbors for calm, cohesive surfaces",
      colors: [fromHsl(h - 30), fromHsl(h), fromHsl(h + 30)],
    },
    {
      name: "Triadic",
      description: "Three evenly spaced 120° hues for balanced vibrancy",
      colors: [fromHsl(h), fromHsl(h + 120), fromHsl(h + 240)],
    },
    {
      name: "Split-Complementary",
      description: "Base hue paired with colors flanking its direct complement",
      colors: [fromHsl(h), fromHsl(h + 150), fromHsl(h + 210)],
    },
    {
      name: "Tetradic (Square)",
      description: "Four 90°-spaced hues for multi-category data palettes",
      colors: [fromHsl(h), fromHsl(h + 90), fromHsl(h + 180), fromHsl(h + 270)],
    },
    {
      name: "Monochromatic",
      description: "Single hue varied across tint and shade luminance steps",
      colors: [
        fromHsl(h, s, Math.min(90, l + 28)),
        fromHsl(h, s, Math.min(82, l + 14)),
        fromHsl(h, s, l),
        fromHsl(h, s, Math.max(15, l - 14)),
        fromHsl(h, s, Math.max(10, l - 28)),
      ],
    },
  ]
}

export interface CvdSimulationResult {
  id: string
  name: string
  prevalence: string
  hex: string
}

const CVD_MATRICES: Array<{
  id: string
  name: string
  prevalence: string
  matrix: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ]
}> = [
  {
    id: "protanopia",
    name: "Protanopia (No Red Cones)",
    prevalence: "~1% of males",
    matrix: [
      [0.152286, 1.052583, -0.204868],
      [0.114503, 0.786281, 0.099216],
      [-0.003882, -0.048116, 1.051998],
    ],
  },
  {
    id: "protanomaly",
    name: "Protanomaly (Weak Red)",
    prevalence: "~1% of males",
    matrix: [
      [0.458064, 0.679578, -0.137642],
      [0.092785, 0.846313, 0.060902],
      [-0.007494, -0.016807, 1.024301],
    ],
  },
  {
    id: "deuteranopia",
    name: "Deuteranopia (No Green Cones)",
    prevalence: "~1.1% of males",
    matrix: [
      [0.367322, 0.860646, -0.227968],
      [0.280085, 0.672501, 0.047413],
      [-0.01182, 0.04294, 0.968881],
    ],
  },
  {
    id: "deuteranomaly",
    name: "Deuteranomaly (Weak Green)",
    prevalence: "~5% of males",
    matrix: [
      [0.547494, 0.607765, -0.155259],
      [0.181692, 0.781742, 0.036566],
      [-0.01041, 0.027275, 0.983136],
    ],
  },
  {
    id: "tritanopia",
    name: "Tritanopia (No Blue Cones)",
    prevalence: "~0.002% overall",
    matrix: [
      [1.255528, -0.076749, -0.178779],
      [-0.078411, 0.930809, 0.147602],
      [0.004733, 0.691367, 0.3039],
    ],
  },
  {
    id: "tritanomaly",
    name: "Tritanomaly (Weak Blue)",
    prevalence: "~0.01% overall",
    matrix: [
      [1.017277, 0.027029, -0.044306],
      [-0.006113, 0.958479, 0.047634],
      [0.006379, 0.248708, 0.744913],
    ],
  },
  {
    id: "achromatopsia",
    name: "Achromatopsia (Monochromacy)",
    prevalence: "~0.003% overall",
    matrix: [
      [0.2126, 0.7152, 0.0722],
      [0.2126, 0.7152, 0.0722],
      [0.2126, 0.7152, 0.0722],
    ],
  },
]

export function simulateColorBlindness(hex: string): CvdSimulationResult[] {
  const rgb = parseHexFlexible(hex) ?? { r: 239, g: 68, b: 68 }
  const toLinear = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  const toSrgb = (v: number) => {
    const clamped = Math.max(0, Math.min(1, v))
    const s =
      clamped <= 0.0031308
        ? clamped * 12.92
        : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055
    return Math.round(s * 255)
  }

  const rl = toLinear(rgb.r)
  const gl = toLinear(rgb.g)
  const bl = toLinear(rgb.b)

  return CVD_MATRICES.map((def) => {
    const m = def.matrix
    const nr = toSrgb(m[0][0] * rl + m[0][1] * gl + m[0][2] * bl)
    const ng = toSrgb(m[1][0] * rl + m[1][1] * gl + m[1][2] * bl)
    const nb = toSrgb(m[2][0] * rl + m[2][1] * gl + m[2][2] * bl)
    return {
      id: def.id,
      name: def.name,
      prevalence: def.prevalence,
      hex: colorUtils.rgbToHex(nr, ng, nb),
    }
  })
}

export interface ColorMeaningProfile {
  family: string
  associations: string[]
  uiRole: string
  suggestedTextColor: "#000000" | "#ffffff"
  contrastOnBlack: string
  contrastOnWhite: string
}

export function analyzeColorMeaning(hex: string): ColorMeaningProfile {
  const rgb = parseHexFlexible(hex) ?? { r: 37, g: 99, b: 235 }
  const { h, s, l } = colorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b)

  let family = "Neutral / Grayscale"
  let associations = [
    "Balance",
    "Clarity",
    "Precision",
    "Typography & Surfaces",
  ]
  let uiRole =
    "Neutral background, borders, muted labels, and primary structural surfaces."

  if (s >= 12 && l > 6 && l < 96) {
    if (h < 18 || h >= 340) {
      family = "Red / Crimson"
      associations = ["Urgency", "Energy", "Passion", "Destructive States"]
      uiRole =
        "Error states, destructive CTAs, high-priority badges, and live indicators."
    } else if (h < 45) {
      family = "Orange / Amber"
      associations = ["Warmth", "Caution", "Enthusiasm", "Action"]
      uiRole = "Warnings, pending tags, streaks, and energetic accents."
    } else if (h < 70) {
      family = "Yellow / Gold"
      associations = ["Optimism", "Visibility", "Focus", "Highlights"]
      uiRole = "Callout highlights, search matches, and cautious notices."
    } else if (h <= 168) {
      family = "Green / Emerald"
      associations = ["Growth", "Verification", "Success", "Safety"]
      uiRole =
        "Success banners, passing checks, uptime status, and financial gains."
    } else if (h < 200) {
      family = "Teal / Cyan"
      associations = ["Freshness", "Technical Precision", "Clarity", "Calm"]
      uiRole =
        "Data visualizations, documentation callouts, and developer accents."
    } else if (h < 255) {
      family = "Blue / Cobalt"
      associations = ["Trust", "Reliability", "Focus", "Engineering"]
      uiRole = "Primary actions, links, focus rings, and informational banners."
    } else if (h < 295) {
      family = "Indigo / Violet"
      associations = ["Creativity", "Depth", "Innovation", "Synthesis"]
      uiRole = "Experimental features, secondary charts, and highlights."
    } else {
      family = "Magenta / Rose"
      associations = ["Expressiveness", "Contrast", "Playfulness", "Emphasis"]
      uiRole = "Promotional badges, decorative tags, and accent charts."
    }
  }

  const onWhite = calculateWcagContrast(
    "#ffffff",
    colorUtils.rgbToHex(rgb.r, rgb.g, rgb.b)
  )
  const onBlack = calculateWcagContrast(
    "#000000",
    colorUtils.rgbToHex(rgb.r, rgb.g, rgb.b)
  )

  return {
    family,
    associations,
    uiRole,
    suggestedTextColor: onWhite.ratio >= onBlack.ratio ? "#ffffff" : "#000000",
    contrastOnBlack: onBlack.ratioFormatted,
    contrastOnWhite: onWhite.ratioFormatted,
  }
}

export interface ColorValidationOutput {
  valid: boolean
  detectedFormat: string
  hex: string
  rgb: string
  hsl: string
  error?: string
}

export function validateColorCode(input: string): ColorValidationOutput {
  const raw = input.trim()
  if (!raw) {
    return {
      valid: false,
      detectedFormat: "Empty",
      hex: "",
      rgb: "",
      hsl: "",
      error:
        "Enter a color value (HEX, rgb(), hsl(), oklch(), or CSS color name)",
    }
  }

  let detectedFormat = "CSS Color"
  if (/^#?[0-9a-fA-F]{3,8}$/.test(raw) && raw.startsWith("#")) {
    detectedFormat = `HEX (${raw.length - 1}-digit)`
  } else if (/^rgba?\(/i.test(raw)) {
    detectedFormat = raw.toLowerCase().startsWith("rgba") ? "RGBA" : "RGB"
  } else if (/^hsla?\(/i.test(raw)) {
    detectedFormat = raw.toLowerCase().startsWith("hsla") ? "HSLA" : "HSL"
  } else if (/^oklch\(/i.test(raw)) {
    detectedFormat = "OKLCH"
  } else if (/^oklab\(/i.test(raw)) {
    detectedFormat = "OKLAB"
  } else if (/^(lab|lch)\(/i.test(raw)) {
    detectedFormat = raw.split("(")[0].toUpperCase()
  } else if (/^[a-zA-Z]+$/.test(raw)) {
    detectedFormat = "Named CSS Color"
  }

  const parsed = parse(raw)
  if (!parsed) {
    return {
      valid: false,
      detectedFormat: "Invalid",
      hex: "",
      rgb: "",
      hsl: "",
      error: `Unrecognized or malformed color syntax: "${raw}"`,
    }
  }

  return {
    valid: true,
    detectedFormat,
    hex: formatHex(parsed) ?? "",
    rgb: formatRgb(parsed) ?? "",
    hsl: formatHsl(parsed) ?? "",
  }
}
