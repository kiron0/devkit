const CATEGORIES: Array<[string, string, RegExp]> = [
  ["Lu", "Uppercase letter", /\p{Lu}/u],
  ["Ll", "Lowercase letter", /\p{Ll}/u],
  ["Lt", "Titlecase letter", /\p{Lt}/u],
  ["Lm", "Modifier letter", /\p{Lm}/u],
  ["Lo", "Other letter", /\p{Lo}/u],
  ["Mn", "Nonspacing mark", /\p{Mn}/u],
  ["Mc", "Spacing mark", /\p{Mc}/u],
  ["Me", "Enclosing mark", /\p{Me}/u],
  ["Nd", "Decimal digit", /\p{Nd}/u],
  ["Nl", "Letter number", /\p{Nl}/u],
  ["No", "Other number", /\p{No}/u],
  ["Pc", "Connector punctuation", /\p{Pc}/u],
  ["Pd", "Dash punctuation", /\p{Pd}/u],
  ["Ps", "Open punctuation", /\p{Ps}/u],
  ["Pe", "Close punctuation", /\p{Pe}/u],
  ["Pi", "Initial quote", /\p{Pi}/u],
  ["Pf", "Final quote", /\p{Pf}/u],
  ["Po", "Other punctuation", /\p{Po}/u],
  ["Sm", "Math symbol", /\p{Sm}/u],
  ["Sc", "Currency symbol", /\p{Sc}/u],
  ["Sk", "Modifier symbol", /\p{Sk}/u],
  ["So", "Other symbol", /\p{So}/u],
  ["Zs", "Space separator", /\p{Zs}/u],
  ["Zl", "Line separator", /\p{Zl}/u],
  ["Zp", "Paragraph separator", /\p{Zp}/u],
  ["Cc", "Control", /\p{Cc}/u],
  ["Cf", "Format", /\p{Cf}/u],
  ["Co", "Private use", /\p{Co}/u],
  ["Cs", "Surrogate", /\p{Cs}/u],
]

const SCRIPTS = [
  "Latin",
  "Greek",
  "Cyrillic",
  "Armenian",
  "Hebrew",
  "Arabic",
  "Devanagari",
  "Bengali",
  "Thai",
  "Georgian",
  "Hangul",
  "Hiragana",
  "Katakana",
  "Han",
  "Tamil",
  "Ethiopic",
  "Cherokee",
].map((name) => [name, new RegExp(`\\p{Script=${name}}`, "u")] as const)

const SPECIAL_NAMES: Record<number, string> = {
  0x09: "CHARACTER TABULATION",
  0x0a: "LINE FEED",
  0x0d: "CARRIAGE RETURN",
  0x20: "SPACE",
  0xa0: "NO-BREAK SPACE",
  0xad: "SOFT HYPHEN",
  0x034f: "COMBINING GRAPHEME JOINER",
  0x061c: "ARABIC LETTER MARK",
  0x115f: "HANGUL CHOSEONG FILLER",
  0x1160: "HANGUL JUNGSEONG FILLER",
  0x180e: "MONGOLIAN VOWEL SEPARATOR",
  0x2000: "EN QUAD",
  0x2001: "EM QUAD",
  0x2002: "EN SPACE",
  0x2003: "EM SPACE",
  0x2009: "THIN SPACE",
  0x200a: "HAIR SPACE",
  0x200b: "ZERO WIDTH SPACE",
  0x200c: "ZERO WIDTH NON-JOINER",
  0x200d: "ZERO WIDTH JOINER",
  0x200e: "LEFT-TO-RIGHT MARK",
  0x200f: "RIGHT-TO-LEFT MARK",
  0x2028: "LINE SEPARATOR",
  0x2029: "PARAGRAPH SEPARATOR",
  0x202a: "LEFT-TO-RIGHT EMBEDDING",
  0x202b: "RIGHT-TO-LEFT EMBEDDING",
  0x202c: "POP DIRECTIONAL FORMATTING",
  0x202d: "LEFT-TO-RIGHT OVERRIDE",
  0x202e: "RIGHT-TO-LEFT OVERRIDE",
  0x202f: "NARROW NO-BREAK SPACE",
  0x205f: "MEDIUM MATHEMATICAL SPACE",
  0x2060: "WORD JOINER",
  0x2066: "LEFT-TO-RIGHT ISOLATE",
  0x2067: "RIGHT-TO-LEFT ISOLATE",
  0x2068: "FIRST STRONG ISOLATE",
  0x2069: "POP DIRECTIONAL ISOLATE",
  0x3000: "IDEOGRAPHIC SPACE",
  0x3164: "HANGUL FILLER",
  0xfe0f: "VARIATION SELECTOR-16",
  0xfeff: "ZERO WIDTH NO-BREAK SPACE (BOM)",
  0xfffd: "REPLACEMENT CHARACTER",
}

const BIDI_CONTROLS = new Set([
  0x061c, 0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066,
  0x2067, 0x2068, 0x2069,
])

const CONFUSABLES: Record<string, string> = {
  а: "a",
  в: "B",
  е: "e",
  к: "K",
  м: "M",
  н: "H",
  о: "o",
  р: "p",
  с: "c",
  т: "T",
  у: "y",
  х: "x",
  і: "i",
  ј: "j",
  ѕ: "s",
  ԁ: "d",
  ԛ: "q",
  ԝ: "w",
  һ: "h",
  ӏ: "l",
  ү: "y",
  А: "A",
  В: "B",
  Е: "E",
  К: "K",
  М: "M",
  Н: "H",
  О: "O",
  Р: "P",
  С: "C",
  Т: "T",
  Х: "X",
  І: "I",
  Ј: "J",
  Ѕ: "S",
  α: "a",
  ο: "o",
  ν: "v",
  ι: "i",
  κ: "k",
  ρ: "p",
  τ: "t",
  υ: "u",
  χ: "x",
  Α: "A",
  Β: "B",
  Ε: "E",
  Ζ: "Z",
  Η: "H",
  Ι: "I",
  Κ: "K",
  Μ: "M",
  Ν: "N",
  Ο: "O",
  Ρ: "P",
  Τ: "T",
  Υ: "Y",
  Χ: "X",
  ı: "i",
  ℓ: "l",
  ⅼ: "l",
  ǀ: "l",
  Ɩ: "l",
  ꓲ: "l",
  "０": "0",
  "‐": "-",
  "‑": "-",
  "‒": "-",
  "–": "-",
  "—": "-",
  "−": "-",
  "＂": '"',
  "＇": "'",
  "‘": "'",
  "’": "'",
  "“": '"',
  "”": '"',
}

export interface CharInfo {
  index: number
  char: string
  codePoint: number
  hex: string
  category: string
  categoryName: string
  script: string
  name: string | null
  utf8: string
  utf16: string
  invisible: boolean
  bidi: boolean
  confusableWith: string | null
}

function utf8Hex(ch: string): string {
  return Array.from(new TextEncoder().encode(ch), (b) =>
    b.toString(16).toUpperCase().padStart(2, "0")
  ).join(" ")
}

function utf16Hex(ch: string): string {
  const out: string[] = []
  for (let i = 0; i < ch.length; i++)
    out.push(ch.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0"))
  return out.join(" ")
}

function categoryOf(ch: string): [string, string] {
  for (const [code, name, re] of CATEGORIES)
    if (re.test(ch)) return [code, name]
  return ["Cn", "Unassigned"]
}

function scriptOf(ch: string): string {
  for (const [name, re] of SCRIPTS) if (re.test(ch)) return name
  if (/\p{Script=Common}/u.test(ch)) return "Common"
  if (/\p{Script=Inherited}/u.test(ch)) return "Inherited"
  return "Other"
}

export function codePointLabel(cp: number): string {
  return `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`
}

export function inspectCharacters(text: string, limit = 2000): CharInfo[] {
  const out: CharInfo[] = []
  let index = 0
  for (const char of text) {
    if (out.length >= limit) break
    const cp = char.codePointAt(0)!
    const [category, categoryName] = categoryOf(char)
    const invisible =
      category === "Cf" ||
      category === "Zl" ||
      category === "Zp" ||
      (category === "Zs" && cp !== 0x20) ||
      (category === "Cc" && cp !== 0x0a && cp !== 0x09 && cp !== 0x0d) ||
      cp === 0x3164 ||
      cp === 0x115f ||
      cp === 0x1160
    out.push({
      index,
      char,
      codePoint: cp,
      hex: codePointLabel(cp),
      category,
      categoryName,
      script: scriptOf(char),
      name: SPECIAL_NAMES[cp] ?? null,
      utf8: utf8Hex(char),
      utf16: utf16Hex(char),
      invisible,
      bidi: BIDI_CONTROLS.has(cp),
      confusableWith: CONFUSABLES[char] ?? null,
    })
    index++
  }
  return out
}

export interface TextSummary {
  codePoints: number
  utf16Units: number
  utf8Bytes: number
  graphemes: number
  invisible: number
  bidi: number
  confusables: number
  scripts: string[]
  mixedScripts: boolean
  forms: Record<
    "NFC" | "NFD" | "NFKC" | "NFKD",
    { equal: boolean; length: number }
  >
}

export function countGraphemes(text: string): number {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" })
    return [...seg.segment(text)].length
  }
  return [...text].length
}

export function summarizeText(text: string): TextSummary {
  const chars = inspectCharacters(text, Number.MAX_SAFE_INTEGER)
  const scripts = [
    ...new Set(
      chars
        .map((c) => c.script)
        .filter((s) => s !== "Common" && s !== "Inherited")
    ),
  ]
  const forms = Object.fromEntries(
    (["NFC", "NFD", "NFKC", "NFKD"] as const).map((f) => {
      const n = text.normalize(f)
      return [f, { equal: n === text, length: [...n].length }]
    })
  ) as TextSummary["forms"]
  return {
    codePoints: chars.length,
    utf16Units: text.length,
    utf8Bytes: new TextEncoder().encode(text).length,
    graphemes: countGraphemes(text),
    invisible: chars.filter((c) => c.invisible).length,
    bidi: chars.filter((c) => c.bidi).length,
    confusables: chars.filter((c) => c.confusableWith).length,
    scripts,
    mixedScripts: scripts.length > 1,
    forms,
  }
}

export function toSkeleton(text: string): string {
  return [...text.normalize("NFKC")].map((c) => CONFUSABLES[c] ?? c).join("")
}

export function stripInvisible(text: string): string {
  return inspectCharacters(text, Number.MAX_SAFE_INTEGER)
    .filter((c) => !c.invisible && !c.bidi)
    .map((c) => c.char)
    .join("")
}

export type EscapeStyle =
  "js" | "json" | "html" | "css" | "url" | "python" | "rust"

export function escapeCodePoint(cp: number, style: EscapeStyle): string {
  const hex = cp.toString(16).toUpperCase()
  switch (style) {
    case "js":
      return cp > 0xffff ? `\\u{${hex}}` : `\\u${hex.padStart(4, "0")}`
    case "json": {
      if (cp <= 0xffff) return `\\u${hex.padStart(4, "0")}`
      const v = cp - 0x10000
      const hi = (0xd800 + (v >> 10)).toString(16).toUpperCase()
      const lo = (0xdc00 + (v & 0x3ff)).toString(16).toUpperCase()
      return `\\u${hi}\\u${lo}`
    }
    case "html":
      return `&#x${hex};`
    case "css":
      return `\\${hex} `
    case "url":
      return encodeURIComponent(String.fromCodePoint(cp))
    case "python":
      return cp > 0xffff
        ? `\\U${hex.padStart(8, "0")}`
        : `\\u${hex.padStart(4, "0")}`
    case "rust":
      return `\\u{${hex}}`
  }
}

export function escapeText(
  text: string,
  style: EscapeStyle,
  onlyNonAscii = true
): string {
  let out = ""
  for (const ch of text) {
    const cp = ch.codePointAt(0)!
    out +=
      onlyNonAscii && cp >= 0x20 && cp < 0x7f ? ch : escapeCodePoint(cp, style)
  }
  return out
}

const BASE = 36
const T_MIN = 1
const T_MAX = 26
const SKEW = 38
const DAMP = 700
const INITIAL_BIAS = 72
const INITIAL_N = 128

function adapt(delta: number, numPoints: number, first: boolean): number {
  delta = first ? Math.floor(delta / DAMP) : delta >> 1
  delta += Math.floor(delta / numPoints)
  let k = 0
  while (delta > ((BASE - T_MIN) * T_MAX) >> 1) {
    delta = Math.floor(delta / (BASE - T_MIN))
    k += BASE
  }
  return k + Math.floor(((BASE - T_MIN + 1) * delta) / (delta + SKEW))
}

function digitToChar(d: number): string {
  return String.fromCharCode(d < 26 ? d + 97 : d + 22)
}

function charToDigit(c: number): number {
  if (c >= 48 && c <= 57) return c - 22
  if (c >= 65 && c <= 90) return c - 65
  if (c >= 97 && c <= 122) return c - 97
  return BASE
}

export function punycodeEncode(input: string): string {
  const cps = [...input].map((c) => c.codePointAt(0)!)
  let n = INITIAL_N
  let delta = 0
  let bias = INITIAL_BIAS
  let output = cps
    .filter((c) => c < 0x80)
    .map((c) => String.fromCharCode(c))
    .join("")
  const basic = output.length
  let handled = basic
  if (basic > 0) output += "-"
  while (handled < cps.length) {
    let m = Infinity
    for (const c of cps) if (c >= n && c < m) m = c
    if ((m - n) * (handled + 1) > 0x7fffffff - delta)
      throw new Error("Punycode overflow")
    delta += (m - n) * (handled + 1)
    n = m
    for (const c of cps) {
      if (c < n) delta++
      if (c === n) {
        let q = delta
        for (let k = BASE; ; k += BASE) {
          const t = k <= bias ? T_MIN : k >= bias + T_MAX ? T_MAX : k - bias
          if (q < t) break
          output += digitToChar(t + ((q - t) % (BASE - t)))
          q = Math.floor((q - t) / (BASE - t))
        }
        output += digitToChar(q)
        bias = adapt(delta, handled + 1, handled === basic)
        delta = 0
        handled++
      }
    }
    delta++
    n++
  }
  return output
}

export function punycodeDecode(input: string): string {
  const output: number[] = []
  const lastDash = input.lastIndexOf("-")
  const basicEnd = lastDash > 0 ? lastDash : 0
  for (let j = 0; j < basicEnd; j++) {
    const c = input.charCodeAt(j)
    if (c >= 0x80) throw new Error("Invalid Punycode: non-ASCII in basic part")
    output.push(c)
  }
  let n = INITIAL_N
  let bias = INITIAL_BIAS
  let i = 0
  for (let idx = basicEnd > 0 ? basicEnd + 1 : 0; idx < input.length;) {
    const oldi = i
    let w = 1
    for (let k = BASE; ; k += BASE) {
      if (idx >= input.length)
        throw new Error("Invalid Punycode: truncated input")
      const digit = charToDigit(input.charCodeAt(idx++))
      if (digit >= BASE) throw new Error("Invalid Punycode digit")
      i += digit * w
      const t = k <= bias ? T_MIN : k >= bias + T_MAX ? T_MAX : k - bias
      if (digit < t) break
      w *= BASE - t
    }
    const len = output.length + 1
    bias = adapt(i - oldi, len, oldi === 0)
    n += Math.floor(i / len)
    i %= len
    if (n > 0x10ffff)
      throw new Error("Invalid Punycode: code point out of range")
    output.splice(i, 0, n)
    i++
  }
  return String.fromCodePoint(...output)
}

const LABEL_SEPARATORS = /[.。．｡]/

export interface LabelInfo {
  unicode: string
  ascii: string
  scripts: string[]
  mixed: boolean
}

export interface DomainConversion {
  ascii: string
  unicode: string
  labels: LabelInfo[]
  warnings: string[]
}

export function convertDomain(input: string): DomainConversion {
  const raw = input.trim()
  if (!raw) throw new Error("Enter a domain or email address")
  const at = raw.lastIndexOf("@")
  const local = at >= 0 ? raw.slice(0, at + 1) : ""
  const domain = at >= 0 ? raw.slice(at + 1) : raw
  const warnings: string[] = []
  const labels: LabelInfo[] = domain.split(LABEL_SEPARATORS).map((label) => {
    let unicode: string
    let ascii: string
    if (/^xn--/i.test(label)) {
      unicode = punycodeDecode(label.slice(4).toLowerCase())
      ascii = label.toLowerCase()
    } else {
      unicode = label.normalize("NFC").toLowerCase()
      ascii = /[^\x00-\x7f]/.test(unicode)
        ? `xn--${punycodeEncode(unicode)}`
        : unicode
    }
    const scripts = [
      ...new Set(
        [...unicode]
          .map(scriptOf)
          .filter((s) => s !== "Common" && s !== "Inherited")
      ),
    ]
    const mixed = scripts.length > 1
    if (mixed)
      warnings.push(
        `Label '${unicode}' mixes ${scripts.join(" and ")} scripts, a common spoofing sign`
      )
    if (ascii.length > 63)
      warnings.push(
        `Label '${unicode}' is ${ascii.length} characters in ASCII; the limit is 63`
      )
    if (/^-|-$/.test(ascii))
      warnings.push(`Label '${ascii}' starts or ends with a hyphen`)
    return { unicode, ascii, scripts, mixed }
  })
  const asciiDomain = labels.map((l) => l.ascii).join(".")
  if (asciiDomain.length > 253)
    warnings.push(
      `Domain is ${asciiDomain.length} characters; the limit is 253`
    )
  if (at >= 0 && /[^\x00-\x7f]/.test(local)) {
    warnings.push(
      "The local part has non-ASCII characters; it needs SMTPUTF8 and cannot be Punycode-encoded"
    )
  }
  return {
    ascii: local + asciiDomain,
    unicode: local + labels.map((l) => l.unicode).join("."),
    labels,
    warnings,
  }
}
