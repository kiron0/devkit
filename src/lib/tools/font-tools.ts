// Pure domain logic & SFNT/WOFF binary helpers for Wave 13 Font Tools

const decoder = new TextDecoder()

export interface FontPreset {
  id: string
  name: string
  family: string
  category: "sans-serif" | "serif" | "monospace"
  weights: number[]
}

export const FONT_PRESETS: FontPreset[] = [
  {
    id: "inter",
    name: "Inter",
    family: '"Inter", system-ui, sans-serif',
    category: "sans-serif",
    weights: [400, 500, 600, 700, 800],
  },
  {
    id: "onest",
    name: "Onest",
    family: '"Onest", system-ui, sans-serif',
    category: "sans-serif",
    weights: [400, 500, 600, 700],
  },
  {
    id: "playfair",
    name: "Playfair Display",
    family: '"Playfair Display", Georgia, serif',
    category: "serif",
    weights: [400, 600, 700, 800],
  },
  {
    id: "merriweather",
    name: "Merriweather",
    family: '"Merriweather", Georgia, serif',
    category: "serif",
    weights: [400, 700],
  },
  {
    id: "jetbrains",
    name: "JetBrains Mono",
    family: '"JetBrains Mono", ui-monospace, monospace',
    category: "monospace",
    weights: [400, 500, 700],
  },
  {
    id: "geist-mono",
    name: "Geist Mono",
    family: '"Geist Mono", ui-monospace, monospace',
    category: "monospace",
    weights: [400, 600, 700],
  },
  {
    id: "fira-code",
    name: "Fira Code",
    family: '"Fira Code", ui-monospace, monospace',
    category: "monospace",
    weights: [400, 500, 700],
  },
  {
    id: "system-ui",
    name: "System UI",
    family: "system-ui, -apple-system, sans-serif",
    category: "sans-serif",
    weights: [400, 600, 700],
  },
]

export interface FontPairPreset {
  id: string
  name: string
  vibe: string
  headingName: string
  headingFamily: string
  headingWeight: number
  bodyName: string
  bodyFamily: string
  bodyWeight: number
}

export const FONT_PAIRS: FontPairPreset[] = [
  {
    id: "editorial",
    name: "Editorial Contrast",
    vibe: "Classic serif authority paired with neutral UI sans",
    headingName: "Playfair Display",
    headingFamily: '"Playfair Display", Georgia, serif',
    headingWeight: 700,
    bodyName: "Inter",
    bodyFamily: '"Inter", system-ui, sans-serif',
    bodyWeight: 400,
  },
  {
    id: "developer",
    name: "Technical Docs",
    vibe: "Geometric heading clarity with crisp tabular mono",
    headingName: "Onest",
    headingFamily: '"Onest", system-ui, sans-serif',
    headingWeight: 700,
    bodyName: "JetBrains Mono",
    bodyFamily: '"JetBrains Mono", ui-monospace, monospace',
    bodyWeight: 400,
  },
  {
    id: "minimal-saas",
    name: "Minimal SaaS",
    vibe: "Clean modern grotesque harmony for product interfaces",
    headingName: "Onest",
    headingFamily: '"Onest", system-ui, sans-serif',
    headingWeight: 700,
    bodyName: "Inter",
    bodyFamily: '"Inter", system-ui, sans-serif',
    bodyWeight: 400,
  },
  {
    id: "longform",
    name: "Longform Journal",
    vibe: "Readable humanist body serif paired with bold sans display",
    headingName: "Inter",
    headingFamily: '"Inter", system-ui, sans-serif',
    headingWeight: 800,
    bodyName: "Merriweather",
    bodyFamily: '"Merriweather", Georgia, serif',
    bodyWeight: 400,
  },
]

export function buildFontPairCss(
  headingFamily: string,
  headingWeight: number,
  bodyFamily: string,
  bodyWeight: number
): string {
  return `:root {\n  --font-heading: ${headingFamily};\n  --font-body: ${bodyFamily};\n}\n\nh1, h2, h3 {\n  font-family: var(--font-heading);\n  font-weight: ${headingWeight};\n}\n\nbody, p {\n  font-family: var(--font-body);\n  font-weight: ${bodyWeight};\n}`
}

// ─── 1. OpenType Ligatures & Feature Tags ───────────────────────────────────

export interface OpenTypeFeatureInfo {
  tag: string
  name: string
  description: string
  sample: string
}

export const OPENTYPE_FEATURES: OpenTypeFeatureInfo[] = [
  {
    tag: "liga",
    name: "Standard Ligatures",
    description: "Combines fi, fl, ff glyphs automatically",
    sample: "fi fl ff ffi ffl",
  },
  {
    tag: "calt",
    name: "Contextual Alternates",
    description: "Coding arrows & operators (-> => !== >=)",
    sample: "-> => !== === >= <=",
  },
  {
    tag: "dlig",
    name: "Discretionary Ligatures",
    description: "Stylistic pairs such as ct, st, Th",
    sample: "ct st Th sp",
  },
  {
    tag: "smcp",
    name: "Small Caps",
    description: "Transforms lowercase glyphs into small caps",
    sample: "Small Caps UI",
  },
  {
    tag: "tnum",
    name: "Tabular Figures",
    description: "Uniform digit width for tables & metrics",
    sample: "0123456789 1,001",
  },
  {
    tag: "zero",
    name: "Slashed Zero",
    description: "Distinguishes digit 0 from capital O",
    sample: "0O0 100.00",
  },
  {
    tag: "ss01",
    name: "Stylistic Set 1",
    description: "Alternate single-story or geometric glyphs",
    sample: "a g 0 1 & @",
  },
]

export function buildFontFeatureSettings(enabledTags: string[]): string {
  if (enabledTags.length === 0) return "normal"
  return enabledTags.map((t) => `"${t}" 1`).join(", ")
}

// ─── 2. Fallback Font Metrics & @font-face Overrides ────────────────────────

export function buildFallbackCss(opts: {
  primaryFamily: string
  fallbackFamily: string
  sizeAdjust: number
  ascentOverride: number
  descentOverride: number
  lineGapOverride: number
}): string {
  const safeName = opts.primaryFamily.trim() || "PrimaryFont"
  const localSrc = opts.fallbackFamily.trim() || "Arial"
  return `@font-face {\n  font-family: "${safeName} Fallback";\n  src: local("${localSrc}");\n  size-adjust: ${opts.sizeAdjust}%;\n  ascent-override: ${opts.ascentOverride}%;\n  descent-override: ${opts.descentOverride}%;\n  line-gap-override: ${opts.lineGapOverride}%;\n}\n\n.prose {\n  font-family: "${safeName}", "${safeName} Fallback", sans-serif;\n}`
}

// ─── 3. Line Height Typography Evaluator ────────────────────────────────────

export function evaluateTypographyLineHeight(
  fontSizePx: number,
  lineHeight: number,
  measureCh: number
): {
  computedPx: number
  ratio: number
  wcagCompliant: boolean
  measureStatus: "narrow" | "optimal" | "wide"
  cssSnippet: string
} {
  const size = Math.max(8, fontSizePx || 16)
  const ratio = Math.max(0.8, lineHeight || 1.5)
  const computedPx = Math.round(size * ratio * 100) / 100
  const measureStatus =
    measureCh < 45 ? "narrow" : measureCh > 75 ? "wide" : "optimal"

  return {
    computedPx,
    ratio,
    wcagCompliant: ratio >= 1.5,
    measureStatus,
    cssSnippet: `.reading-prose {\n  font-size: ${size}px;\n  line-height: ${ratio};\n  max-width: ${measureCh}ch;\n}`,
  }
}

// ─── 4. SFNT / OpenType / WOFF Binary Parser & Converter ────────────────────

export interface ParsedFontMetadata {
  valid: boolean
  format: "TTF" | "OTF" | "WOFF" | "WOFF2" | "Unknown"
  byteLength: number
  numTables: number
  tables: Array<{ tag: string; length: number }>
  unitsPerEm?: number
  numGlyphs?: number
  names: {
    family?: string
    subfamily?: string
    fullName?: string
    version?: string
    postScriptName?: string
    copyright?: string
  }
  error?: string
}

function readU16(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 8) | bytes[offset + 1]) >>> 0
}

function readU32(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  )
}

function writeU16(bytes: Uint8Array, offset: number, value: number) {
  bytes[offset] = (value >> 8) & 0xff
  bytes[offset + 1] = value & 0xff
}

function writeU32(bytes: Uint8Array, offset: number, value: number) {
  bytes[offset] = (value >>> 24) & 0xff
  bytes[offset + 1] = (value >>> 16) & 0xff
  bytes[offset + 2] = (value >>> 8) & 0xff
  bytes[offset + 3] = value & 0xff
}

function readAscii(bytes: Uint8Array, offset: number, len: number): string {
  let out = ""
  for (let i = 0; i < len && offset + i < bytes.length; i++) {
    out += String.fromCharCode(bytes[offset + i])
  }
  return out
}

function decodeUtf16Be(bytes: Uint8Array): string {
  let out = ""
  for (let i = 0; i + 1 < bytes.length; i += 2) {
    out += String.fromCharCode((bytes[i] << 8) | bytes[i + 1])
  }
  return out
}

function parseSfntTables(
  bytes: Uint8Array,
  tableDefs: Array<{ tag: string; offset: number; length: number }>
) {
  let unitsPerEm: number | undefined
  let numGlyphs: number | undefined
  const names: ParsedFontMetadata["names"] = {}

  const headTable = tableDefs.find((t) => t.tag === "head")
  if (headTable && headTable.offset + 20 <= bytes.length) {
    unitsPerEm = readU16(bytes, headTable.offset + 18)
  }

  const maxpTable = tableDefs.find((t) => t.tag === "maxp")
  if (maxpTable && maxpTable.offset + 6 <= bytes.length) {
    numGlyphs = readU16(bytes, maxpTable.offset + 4)
  }

  const nameTable = tableDefs.find((t) => t.tag === "name")
  if (nameTable && nameTable.offset + 6 <= bytes.length) {
    const base = nameTable.offset
    const count = readU16(bytes, base + 2)
    const strOffset = base + readU16(bytes, base + 4)

    for (let i = 0; i < count; i++) {
      const rec = base + 6 + i * 12
      if (rec + 12 > bytes.length) break
      const platformId = readU16(bytes, rec)
      const nameId = readU16(bytes, rec + 6)
      const strLen = readU16(bytes, rec + 8)
      const relOff = readU16(bytes, rec + 10)
      const absOff = strOffset + relOff
      if (absOff + strLen > bytes.length) continue

      const slice = bytes.subarray(absOff, absOff + strLen)
      const text =
        platformId === 3 || platformId === 0
          ? decodeUtf16Be(slice)
          : decoder.decode(slice)

      if (nameId === 0 && !names.copyright) names.copyright = text
      if (nameId === 1 && (!names.family || platformId === 3))
        names.family = text
      if (nameId === 2 && (!names.subfamily || platformId === 3))
        names.subfamily = text
      if (nameId === 4 && (!names.fullName || platformId === 3))
        names.fullName = text
      if (nameId === 5 && (!names.version || platformId === 3))
        names.version = text
      if (nameId === 6 && (!names.postScriptName || platformId === 3)) {
        names.postScriptName = text
      }
    }
  }

  return { unitsPerEm, numGlyphs, names }
}

export function parseFontBinary(bytes: Uint8Array): ParsedFontMetadata {
  if (bytes.length < 12) {
    return {
      valid: false,
      format: "Unknown",
      byteLength: bytes.length,
      numTables: 0,
      tables: [],
      names: {},
      error: "File is too short to contain a valid font header",
    }
  }

  const sig = readU32(bytes, 0)
  const tagSig = readAscii(bytes, 0, 4)

  if (tagSig === "wOF2") {
    return {
      valid: true,
      format: "WOFF2",
      byteLength: bytes.length,
      numTables: readU16(bytes, 12),
      tables: [],
      names: { family: "Compressed WOFF2 Binary" },
    }
  }

  if (tagSig === "wOFF") {
    if (bytes.length < 44) {
      return {
        valid: false,
        format: "WOFF",
        byteLength: bytes.length,
        numTables: 0,
        tables: [],
        names: {},
        error: "Truncated WOFF header",
      }
    }
    const numTables = readU16(bytes, 12)
    const tableDefs: Array<{
      tag: string
      offset: number
      length: number
      compLength: number
    }> = []
    for (let i = 0; i < numTables; i++) {
      const rec = 44 + i * 20
      if (rec + 20 > bytes.length) break
      tableDefs.push({
        tag: readAscii(bytes, rec, 4),
        offset: readU32(bytes, rec + 4),
        compLength: readU32(bytes, rec + 8),
        length: readU32(bytes, rec + 12),
      })
    }
    const uncompressedDefs = tableDefs.filter((t) => t.compLength === t.length)
    const meta = parseSfntTables(bytes, uncompressedDefs)
    return {
      valid: true,
      format: "WOFF",
      byteLength: bytes.length,
      numTables,
      tables: tableDefs.map((t) => ({ tag: t.tag, length: t.length })),
      unitsPerEm: meta.unitsPerEm,
      numGlyphs: meta.numGlyphs,
      names: meta.names,
    }
  }

  const isTtf = sig === 0x00010000 || tagSig === "true"
  const isOtf = tagSig === "OTTO"
  if (!isTtf && !isOtf) {
    return {
      valid: false,
      format: "Unknown",
      byteLength: bytes.length,
      numTables: 0,
      tables: [],
      names: {},
      error: "Unsupported font signature (expected TTF, OTF, WOFF, or WOFF2)",
    }
  }

  const numTables = readU16(bytes, 4)
  const tableDefs: Array<{ tag: string; offset: number; length: number }> = []
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16
    if (rec + 16 > bytes.length) break
    tableDefs.push({
      tag: readAscii(bytes, rec, 4),
      offset: readU32(bytes, rec + 8),
      length: readU32(bytes, rec + 12),
    })
  }

  const meta = parseSfntTables(bytes, tableDefs)
  return {
    valid: true,
    format: isOtf ? "OTF" : "TTF",
    byteLength: bytes.length,
    numTables,
    tables: tableDefs.map((t) => ({ tag: t.tag, length: t.length })),
    unitsPerEm: meta.unitsPerEm,
    numGlyphs: meta.numGlyphs,
    names: meta.names,
  }
}

function encodeUtf16Be(str: string): Uint8Array {
  const out = new Uint8Array(str.length * 2)
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    out[i * 2] = (code >> 8) & 0xff
    out[i * 2 + 1] = code & 0xff
  }
  return out
}

function buildSfntContainer(
  tables: Array<{ tag: string; data: Uint8Array }>,
  sfntVersion = 0x00010000
): Uint8Array {
  const sorted = [...tables].sort((a, b) => a.tag.localeCompare(b.tag))
  const numTables = sorted.length
  const dirSize = 12 + numTables * 16
  let dataOffset = dirSize
  const paddedEntries = sorted.map((t) => {
    const paddedLen = (t.data.length + 3) & ~3
    const entry = { ...t, offset: dataOffset, paddedLen }
    dataOffset += paddedLen
    return entry
  })

  const out = new Uint8Array(dataOffset)
  writeU32(out, 0, sfntVersion)
  writeU16(out, 4, numTables)
  const entrySel = Math.floor(Math.log2(Math.max(1, numTables)))
  const searchRange = (1 << entrySel) * 16
  writeU16(out, 6, searchRange)
  writeU16(out, 8, entrySel)
  writeU16(out, 10, numTables * 16 - searchRange)

  paddedEntries.forEach((entry, i) => {
    const rec = 12 + i * 16
    for (let j = 0; j < 4; j++) {
      out[rec + j] = entry.tag.charCodeAt(j)
    }
    writeU32(out, rec + 4, 0)
    writeU32(out, rec + 8, entry.offset)
    writeU32(out, rec + 12, entry.data.length)
    out.set(entry.data, entry.offset)
  })

  return out
}

// Generate a spec-valid minimal TrueType SFNT binary with head, maxp, and name tables
export function buildMinimalSampleTtf(familyName = "DevKit Sans"): Uint8Array {
  const head = new Uint8Array(54)
  writeU32(head, 0, 0x00010000)
  writeU16(head, 18, 1000) // unitsPerEm

  const maxp = new Uint8Array(32)
  writeU32(maxp, 0, 0x00010000)
  writeU16(maxp, 4, 248) // numGlyphs

  const entries = [
    { nameId: 1, value: familyName },
    { nameId: 2, value: "Regular" },
    { nameId: 4, value: `${familyName} Regular` },
    { nameId: 5, value: "Version 1.000" },
    { nameId: 6, value: familyName.replace(/\s+/g, "") + "-Regular" },
  ]
  const encodedStrings = entries.map((e) => ({
    ...e,
    bytes: encodeUtf16Be(e.value),
  }))
  const stringLen = encodedStrings.reduce((s, e) => s + e.bytes.length, 0)
  const storageOffset = 6 + encodedStrings.length * 12
  const nameTable = new Uint8Array(storageOffset + stringLen)
  writeU16(nameTable, 0, 0)
  writeU16(nameTable, 2, encodedStrings.length)
  writeU16(nameTable, 4, storageOffset)

  let strCursor = 0
  encodedStrings.forEach((e, i) => {
    const rec = 6 + i * 12
    writeU16(nameTable, rec, 3) // platformID Windows
    writeU16(nameTable, rec + 2, 1) // Unicode BMP
    writeU16(nameTable, rec + 4, 0x0409)
    writeU16(nameTable, rec + 6, e.nameId)
    writeU16(nameTable, rec + 8, e.bytes.length)
    writeU16(nameTable, rec + 10, strCursor)
    nameTable.set(e.bytes, storageOffset + strCursor)
    strCursor += e.bytes.length
  })

  return buildSfntContainer([
    { tag: "head", data: head },
    { tag: "maxp", data: maxp },
    { tag: "name", data: nameTable },
  ])
}

export function convertSfntToWoff(sfntBytes: Uint8Array): Uint8Array {
  const sig = readU32(sfntBytes, 0)
  const numTables = readU16(sfntBytes, 4)
  const rawTables: Array<{ tag: string; data: Uint8Array }> = []
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16
    if (rec + 16 > sfntBytes.length) break
    const tag = readAscii(sfntBytes, rec, 4)
    const off = readU32(sfntBytes, rec + 8)
    const len = readU32(sfntBytes, rec + 12)
    rawTables.push({ tag, data: sfntBytes.subarray(off, off + len) })
  }

  let offset = 44 + rawTables.length * 20
  const chunks = rawTables.map((t) => {
    const padded = (t.data.length + 3) & ~3
    const item = { ...t, offset, padded }
    offset += padded
    return item
  })

  const out = new Uint8Array(offset)
  // "wOFF"
  out[0] = 0x77
  out[1] = 0x4f
  out[2] = 0x46
  out[3] = 0x46
  writeU32(out, 4, sig)
  writeU32(out, 8, offset)
  writeU16(out, 12, chunks.length)
  writeU16(out, 14, 0)
  writeU32(out, 16, sfntBytes.length)
  writeU16(out, 20, 1)
  writeU16(out, 22, 0)

  chunks.forEach((c, i) => {
    const rec = 44 + i * 20
    for (let j = 0; j < 4; j++) out[rec + j] = c.tag.charCodeAt(j)
    writeU32(out, rec + 4, c.offset)
    writeU32(out, rec + 8, c.data.length)
    writeU32(out, rec + 12, c.data.length)
    writeU32(out, rec + 16, 0)
    out.set(c.data, c.offset)
  })

  return out
}

export function convertWoffToSfnt(woffBytes: Uint8Array): Uint8Array {
  if (readAscii(woffBytes, 0, 4) !== "wOFF") {
    throw new Error("Input is not a valid WOFF 1.0 container")
  }
  const flavor = readU32(woffBytes, 4)
  const numTables = readU16(woffBytes, 12)
  const tables: Array<{ tag: string; data: Uint8Array }> = []
  for (let i = 0; i < numTables; i++) {
    const rec = 44 + i * 20
    if (rec + 20 > woffBytes.length) break
    const tag = readAscii(woffBytes, rec, 4)
    const off = readU32(woffBytes, rec + 4)
    const compLen = readU32(woffBytes, rec + 8)
    const origLen = readU32(woffBytes, rec + 12)
    if (compLen !== origLen) {
      throw new Error(
        `Table '${tag}' uses zlib deflate inside WOFF; decompress before unwrapping or load uncompressed WOFF`
      )
    }
    tables.push({ tag, data: woffBytes.subarray(off, off + origLen) })
  }
  return buildSfntContainer(tables, flavor || 0x00010000)
}

// ─── 5. Unicode Glyph Viewer ────────────────────────────────────────────────

export interface UnicodeBlockInfo {
  id: string
  name: string
  start: number
  end: number
}

export const UNICODE_BLOCKS: UnicodeBlockInfo[] = [
  {
    id: "basic-latin",
    name: "Basic Latin (Printable)",
    start: 0x0021,
    end: 0x007e,
  },
  { id: "latin-1", name: "Latin-1 Supplement", start: 0x00a1, end: 0x00ff },
  { id: "arrows", name: "Arrows", start: 0x2190, end: 0x21ff },
  {
    id: "math-ops",
    name: "Mathematical Operators",
    start: 0x2200,
    end: 0x224f,
  },
  { id: "geometric", name: "Geometric Shapes", start: 0x25a0, end: 0x25ff },
  { id: "symbols", name: "Misc UI Symbols", start: 0x2600, end: 0x264f },
]

export interface GlyphInfo {
  codePoint: number
  char: string
  hex: string
  unicode: string
  htmlEntity: string
  cssEscape: string
  jsEscape: string
}

export function getGlyphsInBlock(
  blockId: string,
  searchQuery = ""
): GlyphInfo[] {
  const block =
    UNICODE_BLOCKS.find((b) => b.id === blockId) ?? UNICODE_BLOCKS[0]
  const q = searchQuery.trim().toLowerCase()
  const list: GlyphInfo[] = []

  for (let cp = block.start; cp <= block.end; cp++) {
    const hex = cp.toString(16).toUpperCase().padStart(4, "0")
    const char = String.fromCodePoint(cp)
    const unicode = `U+${hex}`
    if (
      q &&
      !char.toLowerCase().includes(q) &&
      !unicode.toLowerCase().includes(q) &&
      !hex.toLowerCase().includes(q)
    ) {
      continue
    }
    list.push({
      codePoint: cp,
      char,
      hex,
      unicode,
      htmlEntity: `&#x${hex};`,
      cssEscape: `\\${hex}`,
      jsEscape: `\\u{${hex}}`,
    })
  }
  return list
}

// ─── 6. Font Subsetter ──────────────────────────────────────────────────────

export function analyzeFontSubset(text: string): {
  uniqueCount: number
  codePoints: number[]
  unicodeRange: string
  estimatedSavingsPercent: number
} {
  const set = new Set<number>()
  for (const ch of text) {
    const cp = ch.codePointAt(0)
    if (cp !== undefined && cp !== 0x0a && cp !== 0x0d) {
      set.add(cp)
    }
  }

  const codePoints = Array.from(set).sort((a, b) => a - b)
  if (codePoints.length === 0) {
    return {
      uniqueCount: 0,
      codePoints: [],
      unicodeRange: "",
      estimatedSavingsPercent: 0,
    }
  }

  const hex = (n: number) => n.toString(16).toUpperCase().padStart(4, "0")
  const formatRange = (a: number, b: number) =>
    a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`
  const ranges: string[] = []
  let start = codePoints[0]
  let prev = codePoints[0]

  for (let i = 1; i < codePoints.length; i++) {
    const curr = codePoints[i]
    if (curr === prev + 1) {
      prev = curr
    } else {
      ranges.push(formatRange(start, prev))
      start = curr
      prev = curr
    }
  }
  ranges.push(formatRange(start, prev))

  // Typical Latin + symbol webfont contains ~650 glyphs
  const estimatedSavingsPercent = Math.max(
    5,
    Math.min(98, Math.round((1 - codePoints.length / 650) * 100))
  )

  return {
    uniqueCount: codePoints.length,
    codePoints,
    unicodeRange: ranges.join(", "),
    estimatedSavingsPercent,
  }
}

export function buildSubsetCss(family: string, unicodeRange: string): string {
  const cleanFamily = family.trim() || "CustomSubset"
  const safeSlug = cleanFamily.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return `@font-face {\n  font-family: "${cleanFamily}";\n  src: url("/fonts/${safeSlug}-subset.woff2") format("woff2");\n  font-display: swap;\n  unicode-range: ${unicodeRange || "U+0020-007E"};\n}\n\n/* CLI equivalent (fonttools): */\n/* pyftsubset ${safeSlug}.ttf --unicodes="${unicodeRange || "U+0020-007E"}" --flavor=woff2 */`
}
