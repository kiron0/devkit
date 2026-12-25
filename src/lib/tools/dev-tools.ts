const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"

export interface UlidMonotonicState {
  lastTime: number
  lastRandom: number[]
}

function randomBase32Digits(count: number): number[] {
  const bytes = new Uint8Array(count)
  globalThis.crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b % 32)
}

export function encodeUlidTime(ms: number): string {
  let time = Math.max(0, Math.floor(ms))
  const chars = new Array<string>(10)
  for (let i = 9; i >= 0; i--) {
    const mod = time % 32
    chars[i] = CROCKFORD_ALPHABET[mod]
    time = (time - mod) / 32
  }
  return chars.join("")
}

export function generateUlid(
  timestampMs: number = Date.now(),
  monotonicState?: UlidMonotonicState
): string {
  let digits: number[]
  if (monotonicState && timestampMs <= monotonicState.lastTime) {
    digits = monotonicState.lastRandom.slice()
    for (let i = digits.length - 1; i >= 0; i--) {
      if (digits[i] < 31) {
        digits[i] += 1
        break
      }
      digits[i] = 0
    }
    timestampMs = monotonicState.lastTime
  } else {
    digits = randomBase32Digits(16)
    if (monotonicState) {
      monotonicState.lastTime = timestampMs
    }
  }

  if (monotonicState) {
    monotonicState.lastRandom = digits.slice()
  }

  const timePart = encodeUlidTime(timestampMs)
  const randPart = digits.map((d) => CROCKFORD_ALPHABET[d]).join("")
  return `${timePart}${randPart}`
}

export function decodeUlid(ulid: string): {
  valid: boolean
  normalized: string
  timestampMs?: number
  isoDate?: string
  randomPart?: string
  error?: string
} {
  const cleaned = ulid
    .trim()
    .toUpperCase()
    .replace(/I|L/g, "1")
    .replace(/O/g, "0")

  if (cleaned.length !== 26) {
    return {
      valid: false,
      normalized: cleaned,
      error: `ULID must be 26 characters (received ${cleaned.length})`,
    }
  }

  for (const ch of cleaned) {
    if (!CROCKFORD_ALPHABET.includes(ch)) {
      return {
        valid: false,
        normalized: cleaned,
        error: `Invalid Crockford Base32 character '${ch}'`,
      }
    }
  }

  if (CROCKFORD_ALPHABET.indexOf(cleaned[0]) > 7) {
    return {
      valid: false,
      normalized: cleaned,
      error: "Timestamp overflows 48-bit ULID ceiling (> year 10889)",
    }
  }

  let timestampMs = 0
  for (let i = 0; i < 10; i++) {
    timestampMs = timestampMs * 32 + CROCKFORD_ALPHABET.indexOf(cleaned[i])
  }

  return {
    valid: true,
    normalized: cleaned,
    timestampMs,
    isoDate: new Date(timestampMs).toISOString(),
    randomPart: cleaned.slice(10),
  }
}

function coerceValue(raw: string): unknown {
  if (raw === "true") return true
  if (raw === "false") return false
  if (raw === "null") return null
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(raw)) {
    const n = Number(raw)
    if (Number.isSafeInteger(n) || raw.includes(".")) return n
  }
  return raw
}

export function queryStringToJson(
  input: string,
  opts: { coerceTypes?: boolean; pretty?: boolean } = {}
): { json: string; count: number; error?: string } {
  const trimmed = input.trim()
  if (!trimmed) return { json: "{}", count: 0 }

  let rawQuery = trimmed
  if (/^https?:\/\//i.test(trimmed)) {
    const qIdx = trimmed.indexOf("?")
    rawQuery = qIdx === -1 ? "" : trimmed.slice(qIdx + 1)
  } else if (trimmed.startsWith("?")) {
    rawQuery = trimmed.slice(1)
  }
  const hashIdx = rawQuery.indexOf("#")
  if (hashIdx !== -1) rawQuery = rawQuery.slice(0, hashIdx)

  if (!rawQuery) return { json: "{}", count: 0 }

  const params = new URLSearchParams(rawQuery)
  const out: Record<string, unknown> = {}
  let count = 0

  params.forEach((rawVal, rawKey) => {
    count++
    const val = opts.coerceTypes ? coerceValue(rawVal) : rawVal
    const nested = rawKey.match(/^([^[\]]+)((?:\[[^[\]]*\])+)$/)
    if (nested && !/^(\[\])$/.test(nested[2])) {
      const path = [
        nested[1],
        ...Array.from(nested[2].matchAll(/\[([^[\]]*)\]/g), (m) => m[1]),
      ]
      if (path.some((part) => part === "__proto__" || part === "constructor")) {
        return
      }
      let cursor: Record<string, unknown> | unknown[] = out
      path.forEach((part, i) => {
        const container = cursor as Record<string, unknown>
        const key = Array.isArray(cursor) && part === "" ? cursor.length : part
        if (i === path.length - 1) {
          container[key] = val
          return
        }
        const upcoming = path[i + 1]
        if (typeof container[key] !== "object" || container[key] === null) {
          container[key] = upcoming === "" || /^\d+$/.test(upcoming) ? [] : {}
        }
        cursor = container[key] as Record<string, unknown>
      })
      return
    }
    if (rawKey.endsWith("[]")) {
      const k = rawKey.slice(0, -2)
      const prev = Array.isArray(out[k]) ? (out[k] as unknown[]) : []
      out[k] = [...prev, val]
      return
    }
    if (rawKey in out) {
      const existing = out[rawKey]
      out[rawKey] = Array.isArray(existing)
        ? [...existing, val]
        : [existing, val]
    } else {
      out[rawKey] = val
    }
  })

  return {
    json: JSON.stringify(out, null, opts.pretty === false ? 0 : 2),
    count,
  }
}

function appendNested(
  params: URLSearchParams,
  prefix: string,
  value: unknown
): void {
  if (Array.isArray(value)) {
    value.forEach((item, i) => appendNested(params, `${prefix}[${i}]`, item))
  } else if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      appendNested(params, `${prefix}[${key}]`, item)
    }
  } else {
    params.append(prefix, value === null ? "null" : String(value))
  }
}

export function jsonToQueryString(
  jsonText: string,
  opts: {
    prefixQuestion?: boolean
    bracketArrays?: boolean
    baseUrl?: string
  } = {}
): { queryString: string; error?: string } {
  const trimmed = jsonText.trim()
  if (!trimmed) return { queryString: "" }

  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch (err) {
    return {
      queryString: "",
      error: err instanceof Error ? err.message : "Invalid JSON",
    }
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { queryString: "", error: "JSON root must be a key/value object" }
  }

  const params = new URLSearchParams()
  for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
    if (val === undefined) continue
    if (Array.isArray(val)) {
      const targetKey = opts.bracketArrays ? `${key}[]` : key
      for (const item of val) {
        params.append(targetKey, item === null ? "null" : String(item))
      }
    } else if (typeof val === "object" && val !== null) {
      appendNested(params, key, val as Record<string, unknown>)
    } else {
      params.append(key, val === null ? "null" : String(val))
    }
  }

  const qs = params.toString()
  if (opts.baseUrl?.trim()) {
    const cleanBase = opts.baseUrl.trim().replace(/\?$/, "")
    return { queryString: qs ? `${cleanBase}?${qs}` : cleanBase }
  }
  return {
    queryString: opts.prefixQuestion ? (qs ? `?${qs}` : "") : qs,
  }
}

export type FakerFieldType =
  | "uuid"
  | "fullName"
  | "email"
  | "company"
  | "role"
  | "city"
  | "price"
  | "boolean"
  | "isoDate"
  | "slug"

export type FakerOutputFormat = "json" | "csv" | "sql" | "typescript"

export interface FakerFieldConfig {
  id: string
  name: string
  type: FakerFieldType
}

const FIRST_NAMES = [
  "Ada",
  "Grace",
  "Alan",
  "Linus",
  "Margaret",
  "Ken",
  "Barbara",
  "Donald",
  "Leslie",
  "Frances",
  "Tim",
  "Radia",
  "Bjarne",
  "Hedy",
  "Katherine",
  "Yukihiro",
]
const LAST_NAMES = [
  "Lovelace",
  "Hopper",
  "Turing",
  "Torvalds",
  "Hamilton",
  "Thompson",
  "Liskov",
  "Knuth",
  "Lamport",
  "Allen",
  "Berners-Lee",
  "Perlman",
  "Stroustrup",
  "Johnson",
]
const COMPANIES = [
  "Northstar Labs",
  "Granite Systems",
  "Cascade Cloud",
  "Vertex Foundry",
  "Cobalt Mesh",
  "Harborline AI",
  "SignalBridge",
  "Anchorworks",
]
const ROLES = [
  "Staff Engineer",
  "Product Designer",
  "Security Architect",
  "Platform Lead",
  "Solutions Engineer",
  "Data Scientist",
  "Site Reliability Engineer",
]
const CITIES = [
  "Zurich",
  "Toronto",
  "Austin",
  "Tokyo",
  "Berlin",
  "Singapore",
  "Seattle",
  "Lisbon",
]
const SLUG_NOUNS = [
  "aurora",
  "beacon",
  "circuit",
  "delta",
  "ember",
  "falcon",
  "horizon",
  "prism",
]

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function deterministicUuid(rand: () => number): string {
  const hex = "0123456789abcdef"
  const parts = [8, 4, 4, 4, 12]
  return parts
    .map((len, idx) => {
      let s = ""
      for (let i = 0; i < len; i++) {
        if (idx === 2 && i === 0) s += "4"
        else if (idx === 3 && i === 0)
          s += hex[(8 + Math.floor(rand() * 4)) & 0xf]
        else s += hex[Math.floor(rand() * 16)]
      }
      return s
    })
    .join("-")
}

export function generateFakeDataset(
  fields: FakerFieldConfig[],
  count: number,
  format: FakerOutputFormat,
  seed = 42,
  tableName = "users"
): string {
  const cleanFields = fields.filter((f) => f.name.trim())
  if (cleanFields.length === 0) return ""
  const rowsCount = Math.max(1, Math.min(200, Math.round(count)))
  const rand = mulberry32(seed)
  const pick = <T>(arr: T[]) => arr[Math.floor(rand() * arr.length)]

  const rows: Array<Record<string, string | number | boolean>> = []
  for (let i = 0; i < rowsCount; i++) {
    const first = pick(FIRST_NAMES)
    const last = pick(LAST_NAMES)
    const record: Record<string, string | number | boolean> = {}

    for (const f of cleanFields) {
      const key = f.name.trim()
      switch (f.type) {
        case "uuid":
          record[key] = deterministicUuid(rand)
          break
        case "fullName":
          record[key] = `${first} ${last}`
          break
        case "email":
          record[key] =
            `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, "")}${Math.floor(rand() * 90 + 10)}@example.com`
          break
        case "company":
          record[key] = pick(COMPANIES)
          break
        case "role":
          record[key] = pick(ROLES)
          break
        case "city":
          record[key] = pick(CITIES)
          break
        case "price":
          record[key] = Number((10 + rand() * 490).toFixed(2))
          break
        case "boolean":
          record[key] = rand() > 0.35
          break
        case "isoDate": {
          const base = Date.UTC(2025, 0, 1)
          const offset = Math.floor(rand() * 365 * 86400 * 1000)
          record[key] = new Date(base + offset).toISOString().slice(0, 10)
          break
        }
        case "slug":
          record[key] = `${pick(SLUG_NOUNS)}-${i + 101}`
          break
      }
    }
    rows.push(record)
  }

  if (format === "json") {
    return JSON.stringify(rows, null, 2)
  }

  if (format === "typescript") {
    return `export const ${tableName.replace(/[^a-zA-Z0-9_]/g, "_") || "mockData"} = ${JSON.stringify(rows, null, 2)} as const;`
  }

  const cols = cleanFields.map((f) => f.name.trim())

  if (format === "csv") {
    const esc = (v: unknown) => {
      const s = String(v)
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    }
    return [
      cols.join(","),
      ...rows.map((r) => cols.map((c) => esc(r[c])).join(",")),
    ].join("\n")
  }

  const safeTable = tableName.replace(/[^a-zA-Z0-9_]/g, "") || "records"
  return rows
    .map((r) => {
      const vals = cols.map((c) => {
        const v = r[c]
        if (typeof v === "number") return String(v)
        if (typeof v === "boolean") return v ? "TRUE" : "FALSE"
        return `'${String(v).replace(/'/g, "''")}'`
      })
      return `INSERT INTO ${safeTable} (${cols.join(", ")}) VALUES (${vals.join(", ")});`
    })
    .join("\n")
}

export interface ChmodState {
  setuid: boolean
  setgid: boolean
  sticky: boolean
  owner: { read: boolean; write: boolean; execute: boolean }
  group: { read: boolean; write: boolean; execute: boolean }
  others: { read: boolean; write: boolean; execute: boolean }
}

function triadToDigit(t: {
  read: boolean
  write: boolean
  execute: boolean
}): number {
  return (t.read ? 4 : 0) + (t.write ? 2 : 0) + (t.execute ? 1 : 0)
}

function digitToTriad(d: number) {
  return {
    read: (d & 4) !== 0,
    write: (d & 2) !== 0,
    execute: (d & 1) !== 0,
  }
}

export function chmodStateToResult(state: ChmodState) {
  const s =
    (state.setuid ? 4 : 0) + (state.setgid ? 2 : 0) + (state.sticky ? 1 : 0)
  const o = triadToDigit(state.owner)
  const g = triadToDigit(state.group)
  const t = triadToDigit(state.others)

  const octal3 = `${o}${g}${t}`
  const octal4 = `${s}${octal3}`

  const symOwner = `${state.owner.read ? "r" : "-"}${state.owner.write ? "w" : "-"}${
    state.setuid
      ? state.owner.execute
        ? "s"
        : "S"
      : state.owner.execute
        ? "x"
        : "-"
  }`
  const symGroup = `${state.group.read ? "r" : "-"}${state.group.write ? "w" : "-"}${
    state.setgid
      ? state.group.execute
        ? "s"
        : "S"
      : state.group.execute
        ? "x"
        : "-"
  }`
  const symOthers = `${state.others.read ? "r" : "-"}${state.others.write ? "w" : "-"}${
    state.sticky
      ? state.others.execute
        ? "t"
        : "T"
      : state.others.execute
        ? "x"
        : "-"
  }`
  const symbolic = `${symOwner}${symGroup}${symOthers}`

  const toBin = (n: number) => n.toString(2).padStart(3, "0")
  const binary = `${toBin(o)} ${toBin(g)} ${toBin(t)}`

  const command = `chmod ${s > 0 ? octal4 : octal3} filename`

  return { octal3, octal4, symbolic, binary, command, hasSpecial: s > 0 }
}

export function parseChmodOctal(input: string): ChmodState | null {
  const clean = input.trim()
  if (!/^[0-7]{3,4}$/.test(clean)) return null
  const padded = clean.length === 3 ? `0${clean}` : clean
  const [s, o, g, t] = padded.split("").map(Number)
  return {
    setuid: (s & 4) !== 0,
    setgid: (s & 2) !== 0,
    sticky: (s & 1) !== 0,
    owner: digitToTriad(o),
    group: digitToTriad(g),
    others: digitToTriad(t),
  }
}

export function parseChmodSymbolic(input: string): ChmodState | null {
  const clean = input.trim().replace(/^[-dlcbps]/, "")
  if (clean.length !== 9) return null
  const rx = (chunk: string) => ({
    read: chunk[0] === "r",
    write: chunk[1] === "w",
    execute: /[xst]/.test(chunk[2]),
  })
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(clean)) {
    return null
  }
  return {
    setuid: /[sS]/.test(clean[2]),
    setgid: /[sS]/.test(clean[5]),
    sticky: /[tT]/.test(clean[8]),
    owner: rx(clean.slice(0, 3)),
    group: rx(clean.slice(3, 6)),
    others: rx(clean.slice(6, 9)),
  }
}

export type CodeLanguageMode = "javascript" | "python" | "html" | "css" | "sql"

export interface CodeLineReport {
  totalLines: number
  codeLines: number
  blankLines: number
  commentLines: number
  commentRatio: number
  characters: number
  nonWhitespaceChars: number
  longestLine: number
}

export function countCodeLines(
  source: string,
  language: CodeLanguageMode = "javascript"
): CodeLineReport {
  if (!source) {
    return {
      totalLines: 0,
      codeLines: 0,
      blankLines: 0,
      commentLines: 0,
      commentRatio: 0,
      characters: 0,
      nonWhitespaceChars: 0,
      longestLine: 0,
    }
  }

  const lines = source.replace(/\r?\n$/, "").split(/\r?\n/)
  let blankLines = 0
  let commentLines = 0
  let codeLines = 0
  let longestLine = 0
  let inBlockComment = false

  for (const rawLine of lines) {
    if (rawLine.length > longestLine) longestLine = rawLine.length
    const trimmed = rawLine.trim()
    if (!trimmed) {
      blankLines++
      continue
    }

    if (language === "python") {
      if (inBlockComment) {
        commentLines++
        if (/"""|'''/.test(trimmed)) inBlockComment = false
        continue
      }
      if (trimmed.startsWith("#")) {
        commentLines++
        continue
      }
      if (/^("""|''')/.test(trimmed)) {
        commentLines++
        const countQuotes = (trimmed.match(/"""|'''/g) || []).length
        if (countQuotes === 1) inBlockComment = true
        continue
      }
      codeLines++
      continue
    }

    const blockStart = language === "html" ? "<!--" : "/*"
    const blockEnd = language === "html" ? "-->" : "*/"
    const linePrefix = language === "sql" ? "--" : "//"

    if (inBlockComment) {
      commentLines++
      if (trimmed.includes(blockEnd)) inBlockComment = false
      continue
    }

    if (
      language !== "html" &&
      language !== "css" &&
      trimmed.startsWith(linePrefix)
    ) {
      commentLines++
      continue
    }

    if (trimmed.startsWith(blockStart)) {
      commentLines++
      if (!trimmed.includes(blockEnd, blockStart.length)) {
        inBlockComment = true
      }
      continue
    }

    codeLines++
  }

  const nonEmpty = codeLines + commentLines
  return {
    totalLines: lines.length,
    codeLines,
    blankLines,
    commentLines,
    commentRatio:
      nonEmpty > 0 ? Math.round((commentLines / nonEmpty) * 100) : 0,
    characters: source.length,
    nonWhitespaceChars: source.replace(/\s+/g, "").length,
    longestLine,
  }
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "the",
  "of",
  "in",
  "on",
  "at",
  "to",
  "for",
  "with",
  "by",
  "or",
])

const TRANSLITERATION: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  ı: "i",
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  ґ: "g",
  д: "d",
  е: "e",
  ё: "yo",
  є: "ye",
  ж: "zh",
  з: "z",
  и: "i",
  і: "i",
  ї: "yi",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
  α: "a",
  β: "v",
  γ: "g",
  δ: "d",
  ε: "e",
  ζ: "z",
  η: "i",
  θ: "th",
  ι: "i",
  κ: "k",
  λ: "l",
  μ: "m",
  ν: "n",
  ξ: "x",
  ο: "o",
  π: "p",
  ρ: "r",
  σ: "s",
  ς: "s",
  τ: "t",
  υ: "y",
  φ: "f",
  χ: "ch",
  ψ: "ps",
  ω: "o",
}

function transliterate(input: string): string {
  return Array.from(input.normalize("NFC"))
    .map((char) => {
      const lower = char.toLowerCase()
      const base = lower.normalize("NFD")[0]
      const mapped = TRANSLITERATION[lower] ?? TRANSLITERATION[base]
      if (mapped === undefined) return char
      return char === lower
        ? mapped
        : mapped.charAt(0).toUpperCase() + mapped.slice(1)
    })
    .join("")
}

export function generateSlug(
  input: string,
  opts: {
    separator?: "-" | "_" | "."
    lowercase?: boolean
    removeStopWords?: boolean
    maxLength?: number
  } = {}
): string {
  const sep = opts.separator ?? "-"
  const lowercase = opts.lowercase ?? true
  const maxLen = opts.maxLength ?? 0

  return input
    .split(/\r?\n/)
    .map((line) => {
      if (!line.trim()) return ""
      const normalized = transliterate(line)
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/['’]/g, "")
        .replace(/&/g, " and ")
      const cased = lowercase ? normalized.toLowerCase() : normalized
      let tokens = cased
        .replace(/[^a-zA-Z0-9\s]+/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean)

      if (opts.removeStopWords) {
        const filtered = tokens.filter((t) => !STOP_WORDS.has(t.toLowerCase()))
        if (filtered.length > 0) tokens = filtered
      }

      let slug = tokens.join(sep)
      if (maxLen > 0 && slug.length > maxLen) {
        slug = slug.slice(0, maxLen).replace(new RegExp(`\\${sep}+$`), "")
      }
      return slug
    })
    .filter(Boolean)
    .join("\n")
}

const SVG_ATTR_MAP: Record<string, string> = {
  class: "className",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-opacity": "strokeOpacity",
  "stroke-miterlimit": "strokeMiterlimit",
  "fill-rule": "fillRule",
  "fill-opacity": "fillOpacity",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "text-anchor": "textAnchor",
  "xmlns:xlink": "xmlnsXlink",
  tabindex: "tabIndex",
}

function cssPropToCamel(prop: string): string {
  return prop.trim().replace(/-([a-z])/g, (_, ch) => ch.toUpperCase())
}

export function convertSvgToReactComponent(
  rawSvg: string,
  opts: {
    componentName?: string
    typescript?: boolean
    useCurrentColor?: boolean
  } = {}
): { code: string; error?: string } {
  const trimmed = rawSvg.trim()
  if (!trimmed) return { code: "" }

  const svgMatch = trimmed.match(/<svg[\s\S]*<\/svg>/i)
  if (!svgMatch) {
    return {
      code: "",
      error: "Input must contain a complete <svg>...</svg> root",
    }
  }

  let jsx = svgMatch[0]
    .replace(/<!--([\s\S]*?)-->/g, "{/*$1*/}")
    .replace(/\sstyle="([^"]*)"/g, (_, styleText: string) => {
      const pairs = styleText
        .split(";")
        .map((p) => p.trim())
        .filter(Boolean)
        .map((decl) => {
          const idx = decl.indexOf(":")
          if (idx === -1) return ""
          const k = cssPropToCamel(decl.slice(0, idx))
          const v = decl
            .slice(idx + 1)
            .trim()
            .replace(/"/g, "'")
          return `${k}: "${v}"`
        })
        .filter(Boolean)
      return pairs.length ? ` style={{ ${pairs.join(", ")} }}` : ""
    })

  for (const [htmlAttr, reactAttr] of Object.entries(SVG_ATTR_MAP)) {
    const re = new RegExp(`(\\s)${htmlAttr}=`, "g")
    jsx = jsx.replace(re, `$1${reactAttr}=`)
  }

  jsx = jsx.replace(/(\s)([a-z]+-[a-z-]+)=/g, (full, ws, attr: string) => {
    if (attr.startsWith("aria-") || attr.startsWith("data-")) return full
    return `${ws}${cssPropToCamel(attr)}=`
  })

  if (opts.useCurrentColor) {
    jsx = jsx.replace(
      /(fill|stroke)="(#[0-9a-fA-F]{3,8}|black|rgb\([^)]+\))"/gi,
      '$1="currentColor"'
    )
  }

  jsx = jsx.replace(/<svg([^>]*)>/i, "<svg$1 {...props}>")

  const rawName = (opts.componentName || "CustomIcon").replace(
    /[^a-zA-Z0-9_]/g,
    ""
  )
  const safeName = /^[A-Za-z]/.test(rawName)
    ? rawName[0].toUpperCase() + rawName.slice(1)
    : `Icon${rawName}`
  const isTs = opts.typescript !== false

  const indented = jsx
    .split("\n")
    .map((line) => `    ${line.trim()}`)
    .join("\n")

  if (isTs) {
    return {
      code: [
        'import type { SVGProps } from "react"',
        "",
        `export function ${safeName}(props: SVGProps<SVGSVGElement>) {`,
        "  return (",
        indented,
        "  )",
        "}",
      ].join("\n"),
    }
  }

  return {
    code: [
      `export function ${safeName}(props) {`,
      "  return (",
      indented,
      "  )",
      "}",
    ].join("\n"),
  }
}

export interface SpecificityScore {
  selector: string
  ids: number
  classes: number
  elements: number
  tuple: string
  weight: number
  hasImportant: boolean
}

function computeSpecificityCounts(sel: string): [number, number, number] {
  let a = 0
  let b = 0
  let c = 0
  let s = sel.trim()
  if (!s) return [0, 0, 0]

  s = s.replace(/"[^"]*"|'[^']*'/g, '""')

  s = s.replace(/:where\(([^()]*)\)/gi, () => " ")
  s = s.replace(/:(?:is|not|has)\(([^()]*)\)/gi, (_, inner: string) => {
    const candidates = inner.split(",")
    let best: [number, number, number] = [0, 0, 0]
    for (const cand of candidates) {
      const [ca, cb, cc] = computeSpecificityCounts(cand)
      if (
        ca > best[0] ||
        (ca === best[0] && cb > best[1]) ||
        (ca === best[0] && cb === best[1] && cc > best[2])
      ) {
        best = [ca, cb, cc]
      }
    }
    a += best[0]
    b += best[1]
    c += best[2]
    return " "
  })

  s = s.replace(/\[[^\]]*\]/g, () => {
    b++
    return " "
  })

  s = s.replace(/::[a-zA-Z-]+(?:\([^)]*\))?/g, () => {
    c++
    return " "
  })

  s = s.replace(/#[a-zA-Z_-][\w-]*/g, () => {
    a++
    return " "
  })

  s = s.replace(/\.[a-zA-Z_-][\w-]*/g, () => {
    b++
    return " "
  })

  s = s.replace(/:[a-zA-Z-]+(?:\([^)]*\))?/g, () => {
    b++
    return " "
  })

  s = s.replace(/[*>+~]/g, " ")

  const types = s.trim().match(/\b[a-zA-Z][\w-]*/g)
  if (types) {
    c += types.length
  }

  return [a, b, c]
}

export function calculateCssSpecificity(selector: string): SpecificityScore {
  const hasImportant = /!important\s*$/i.test(selector)
  const cleaned = selector.replace(/!important\s*$/i, "").trim()
  const [a, b, c] = computeSpecificityCounts(cleaned)
  return {
    selector: selector.trim(),
    ids: a,
    classes: b,
    elements: c,
    tuple: `(${a}, ${b}, ${c})`,
    weight: a * 10000 + b * 100 + c,
    hasImportant,
  }
}

export function compareCssSelectors(multiline: string): SpecificityScore[] {
  return multiline
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map(calculateCssSpecificity)
    .sort((x, y) => {
      if (x.hasImportant !== y.hasImportant) return x.hasImportant ? -1 : 1
      return y.weight - x.weight
    })
}
