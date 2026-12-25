import {
  decodeHtmlEntities,
  encodeHtmlEntities,
} from "@/lib/tools/string-encoders"
import {
  extractParagraphs,
  extractSentences,
  extractWords,
} from "@/lib/tools/text-metrics"

export function splitIdentifierWords(input: string): string[] {
  return input
    .replace(/(\p{L})['\u2019](\p{L})/gu, "$1$2")
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean)
}

export function convertAllCases(input: string) {
  const words = splitIdentifierWords(input)
  const lowerWords = words.map((w) => w.toLowerCase())
  const cap = (w: string) =>
    w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()

  const alternating = Array.from(input)
    .map((ch, i) => (i % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
    .join("")

  const inverse = Array.from(input)
    .map((ch) =>
      ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()
    )
    .join("")

  const sentence = input
    .toLowerCase()
    .replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (m) => m.toUpperCase())

  const isProse = /\s/.test(input.trim())
  const titleCase = isProse
    ? input
        .toLowerCase()
        .replace(/(^|[^\p{L}\p{M}\p{N}'\u2019])(\p{L})/gu, (m) =>
          m.toUpperCase()
        )
    : lowerWords.map(cap).join(" ")

  return {
    uppercase: input.toUpperCase(),
    lowercase: input.toLowerCase(),
    titleCase,
    sentenceCase: sentence,
    camelCase:
      lowerWords.length > 0
        ? lowerWords[0] + lowerWords.slice(1).map(cap).join("")
        : "",
    pascalCase: lowerWords.map(cap).join(""),
    snakeCase: lowerWords.join("_"),
    screamingSnake: lowerWords.join("_").toUpperCase(),
    kebabCase: lowerWords.join("-"),
    dotCase: lowerWords.join("."),
    pathCase: lowerWords.join("/"),
    alternating,
    inverse,
  }
}

export function applyCaesarCipher(input: string, shift = 13): string {
  const norm = ((shift % 26) + 26) % 26
  return input.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97
    return String.fromCharCode(((ch.charCodeAt(0) - base + norm) % 26) + base)
  })
}

export function applyRot47(input: string): string {
  return input.replace(/[!-~]/g, (ch) => {
    const code = ch.charCodeAt(0)
    return String.fromCharCode(33 + ((code - 33 + 47) % 94))
  })
}

export interface WhitespaceOptions {
  trimLines: boolean
  collapseSpaces: boolean
  removeEmptyLines: boolean
  normalizeLineEndings: boolean
  stripZeroWidth: boolean
  tabsToSpaces: boolean
  spacesPerTab: number
}

export function cleanWhitespace(
  input: string,
  opts: WhitespaceOptions
): string {
  let out = input
  if (opts.stripZeroWidth) {
    out = out.replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")
  }
  if (opts.normalizeLineEndings) {
    out = out.replace(/\r\n/g, "\n").replace(/\r/g, "\n")
  }
  if (opts.tabsToSpaces) {
    out = out.replace(/\t/g, " ".repeat(Math.max(1, opts.spacesPerTab || 2)))
  }
  const lineBreak = out.includes("\r\n") ? "\r\n" : "\n"
  let lines = out.split(/\r\n|\n/)
  if (opts.collapseSpaces) {
    lines = lines.map((l) => l.replace(/ {2,}/g, " "))
  }
  if (opts.trimLines) {
    lines = lines.map((l) => l.trim())
  }
  if (opts.removeEmptyLines) {
    lines = lines.filter((l) => l.trim().length > 0)
  }
  return lines.join(lineBreak)
}

export function compressTextLzwBase64(input: string): string {
  if (!input) return ""
  const bytes = new TextEncoder().encode(input)
  const dict = new Map<string, number>()
  for (let i = 0; i < 256; i++) {
    dict.set(String.fromCharCode(i), i)
  }

  let current = ""
  const codes: number[] = []
  let nextCode = 256

  for (let i = 0; i < bytes.length; i++) {
    const ch = String.fromCharCode(bytes[i])
    const combined = current + ch
    if (dict.has(combined)) {
      current = combined
    } else {
      codes.push(dict.get(current)!)
      if (nextCode < 65535) {
        dict.set(combined, nextCode++)
      }
      current = ch
    }
  }
  if (current !== "") {
    codes.push(dict.get(current)!)
  }

  const out = new Uint8Array(4 + codes.length * 2)
  out[0] = 76
  out[1] = 90
  out[2] = 87
  out[3] = 49
  for (let i = 0; i < codes.length; i++) {
    out[4 + i * 2] = (codes[i] >> 8) & 0xff
    out[4 + i * 2 + 1] = codes[i] & 0xff
  }

  let bin = ""
  for (let i = 0; i < out.length; i++) {
    bin += String.fromCharCode(out[i])
  }
  return btoa(bin)
}

export function decompressTextLzwBase64(encoded: string): string {
  const cleaned = encoded.trim()
  if (!cleaned) return ""

  let bin: string
  try {
    bin = atob(cleaned)
  } catch {
    throw new Error("Invalid Base64 compressed payload")
  }

  if (
    bin.length < 4 ||
    bin.charCodeAt(0) !== 76 ||
    bin.charCodeAt(1) !== 90 ||
    bin.charCodeAt(2) !== 87 ||
    bin.charCodeAt(3) !== 49 ||
    (bin.length - 4) % 2 !== 0
  ) {
    throw new Error("Unrecognized compressed payload header")
  }

  const codes: number[] = []
  for (let i = 4; i < bin.length; i += 2) {
    codes.push((bin.charCodeAt(i) << 8) | bin.charCodeAt(i + 1))
  }
  if (codes.length === 0) return ""

  const dict = new Map<number, string>()
  for (let i = 0; i < 256; i++) {
    dict.set(i, String.fromCharCode(i))
  }

  let prev = dict.get(codes[0])
  if (prev === undefined) throw new Error("Corrupted LZW code stream")
  let result = prev
  let nextCode = 256

  for (let i = 1; i < codes.length; i++) {
    const code = codes[i]
    let entry: string
    if (dict.has(code)) {
      entry = dict.get(code)!
    } else if (code === nextCode) {
      entry = prev + prev[0]
    } else {
      throw new Error(`Invalid LZW code (${code}) in stream`)
    }
    result += entry
    if (nextCode < 65535) {
      dict.set(nextCode++, prev + entry[0])
    }
    prev = entry
  }

  const rawBytes = new Uint8Array(result.length)
  for (let i = 0; i < result.length; i++) {
    rawBytes[i] = result.charCodeAt(i)
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(rawBytes)
}

export function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "")
  if (!clean) return 0
  if (clean.length <= 3) return 1
  const trimmed = clean
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "")
  const matches = trimmed.match(/[aeiouy]{1,2}/g)
  return Math.max(1, matches ? matches.length : 1)
}

export interface ReadingAnalysis {
  words: number
  sentences: number
  syllables: number
  readingSeconds: number
  speakingSeconds: number
  fleschEase: number
  gradeLevel: number
  readabilityLabel: string
}

export function analyzeReadingStats(
  text: string,
  readWpm = 200,
  speakWpm = 130
): ReadingAnalysis {
  const wordList = extractWords(text)
  const words = wordList.length
  const sentencesList = extractSentences(text)
  const sentences = Math.max(words > 0 ? 1 : 0, sentencesList.length)
  const syllables = wordList.reduce((acc, w) => acc + countSyllables(w), 0)

  const readingSeconds =
    words > 0 ? Math.max(1, Math.ceil((words / Math.max(1, readWpm)) * 60)) : 0
  const speakingSeconds =
    words > 0 ? Math.max(1, Math.ceil((words / Math.max(1, speakWpm)) * 60)) : 0

  let fleschEase = 0
  let gradeLevel = 0
  let readabilityLabel = "Enter text to evaluate"

  if (words > 0 && sentences > 0) {
    const asl = words / sentences
    const asw = syllables / words
    fleschEase = Math.max(
      0,
      Math.min(100, Number((206.835 - 1.015 * asl - 84.6 * asw).toFixed(1)))
    )
    gradeLevel = Math.max(
      0,
      Number((0.39 * asl + 11.8 * asw - 15.59).toFixed(1))
    )

    if (fleschEase >= 80) readabilityLabel = "Very Easy (Conversational)"
    else if (fleschEase >= 60) readabilityLabel = "Plain English (Standard)"
    else if (fleschEase >= 40)
      readabilityLabel = "Moderate (Technical / Editorial)"
    else readabilityLabel = "Dense (Academic / Legal)"
  }

  return {
    words,
    sentences: sentencesList.length,
    syllables,
    readingSeconds,
    speakingSeconds,
    fleschEase,
    gradeLevel,
    readabilityLabel,
  }
}

export interface ParagraphSentenceAnalysis {
  paragraphs: number
  sentences: number
  words: number
  avgWordsPerSentence: number
  avgSentencesPerParagraph: number
  longestSentence: { text: string; words: number } | null
  shortestSentence: { text: string; words: number } | null
}

export function analyzeParagraphsSentences(
  text: string
): ParagraphSentenceAnalysis {
  const paragraphsList = extractParagraphs(text)
  const sentencesList = extractSentences(text)
  const wordCount = extractWords(text).length

  let longestSentence: { text: string; words: number } | null = null
  let shortestSentence: { text: string; words: number } | null = null

  for (const sentence of sentencesList) {
    const wc = extractWords(sentence).length
    if (!longestSentence || wc > longestSentence.words) {
      longestSentence = { text: sentence, words: wc }
    }
    if (!shortestSentence || wc < shortestSentence.words) {
      shortestSentence = { text: sentence, words: wc }
    }
  }

  return {
    paragraphs: paragraphsList.length,
    sentences: sentencesList.length,
    words: wordCount,
    avgWordsPerSentence:
      sentencesList.length > 0
        ? Number((wordCount / sentencesList.length).toFixed(1))
        : 0,
    avgSentencesPerParagraph:
      paragraphsList.length > 0
        ? Number((sentencesList.length / paragraphsList.length).toFixed(1))
        : 0,
    longestSentence,
    shortestSentence,
  }
}

export type EscapeFormat =
  "json" | "js" | "html" | "url" | "regex" | "csv" | "sql"

export function escapeTextByFormat(
  input: string,
  format: EscapeFormat
): string {
  switch (format) {
    case "json":
      return JSON.stringify(input).slice(1, -1)
    case "js":
      return input
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r")
        .replace(/\t/g, "\\t")
    case "html":
      return encodeHtmlEntities(input, "minimal")
    case "url":
      return encodeURIComponent(input)
    case "regex":
      return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    case "csv":
      if (/[",\n\r]/.test(input)) {
        return `"${input.replace(/"/g, '""')}"`
      }
      return input
    case "sql":
      return `'${input.replace(/'/g, "''")}'`
  }
}

export function unescapeTextByFormat(
  input: string,
  format: EscapeFormat
): string {
  switch (format) {
    case "json": {
      const wrapped =
        input.startsWith('"') && input.endsWith('"') ? input : `"${input}"`
      return JSON.parse(wrapped) as string
    }
    case "js":
      return input
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, "\r")
        .replace(/\\t/g, "\t")
        .replace(/\\'/g, "'")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\")
    case "html":
      return decodeHtmlEntities(input)
    case "url":
      return decodeURIComponent(input)
    case "regex":
      return input.replace(/\\([.*+?^${}()|[\]\\])/g, "$1")
    case "csv": {
      const t = input.trim()
      if (t.startsWith('"') && t.endsWith('"')) {
        return t.slice(1, -1).replace(/""/g, '"')
      }
      return input
    }
    case "sql": {
      const t = input.trim()
      const unwrapped =
        t.startsWith("'") && t.endsWith("'") ? t.slice(1, -1) : t
      return unwrapped.replace(/''/g, "'")
    }
  }
}

export type SortMode =
  "none" | "asc" | "desc" | "natural" | "length-asc" | "length-desc" | "reverse"

export interface LineProcessOptions {
  sortMode: SortMode
  dedupe: boolean
  caseSensitive: boolean
  trimLines: boolean
  removeEmpty: boolean
  prefix: string
  suffix: string
}

export function processLines(input: string, opts: LineProcessOptions) {
  let lines = input.split(/\r?\n/)
  const inputCount = lines.length

  if (opts.trimLines) {
    lines = lines.map((l) => l.trim())
  }
  if (opts.removeEmpty) {
    lines = lines.filter((l) => l.length > 0)
  }

  let duplicatesRemoved = 0
  if (opts.dedupe) {
    const seen = new Set<string>()
    const deduped: string[] = []
    for (const line of lines) {
      const key = opts.caseSensitive ? line : line.toLowerCase()
      if (seen.has(key)) {
        duplicatesRemoved++
      } else {
        seen.add(key)
        deduped.push(line)
      }
    }
    lines = deduped
  }

  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: opts.caseSensitive ? "variant" : "base",
  })

  switch (opts.sortMode) {
    case "asc":
      lines = [...lines].sort((a, b) =>
        opts.caseSensitive
          ? a < b
            ? -1
            : a > b
              ? 1
              : 0
          : a.toLowerCase().localeCompare(b.toLowerCase())
      )
      break
    case "desc":
      lines = [...lines].sort((a, b) =>
        opts.caseSensitive
          ? b < a
            ? -1
            : b > a
              ? 1
              : 0
          : b.toLowerCase().localeCompare(a.toLowerCase())
      )
      break
    case "natural":
      lines = [...lines].sort((a, b) => collator.compare(a, b))
      break
    case "length-asc":
      lines = [...lines].sort(
        (a, b) => a.length - b.length || a.localeCompare(b)
      )
      break
    case "length-desc":
      lines = [...lines].sort(
        (a, b) => b.length - a.length || a.localeCompare(b)
      )
      break
    case "reverse":
      lines = [...lines].reverse()
      break
  }

  if (opts.prefix || opts.suffix) {
    lines = lines.map((l) => `${opts.prefix}${l}${opts.suffix}`)
  }

  return {
    output: lines.join("\n"),
    inputCount,
    outputCount: lines.length,
    duplicatesRemoved,
  }
}

export type QuoteWrap = "none" | "single" | "double" | "backtick"

export function splitWithDelimiter(
  input: string,
  delimiter: string,
  csvAware = true
): string[] {
  if (!input) return []
  if (!csvAware || delimiter === "\n") {
    return input.split(delimiter)
  }

  const items: string[] = []
  let current = ""
  let inQuotes = false
  let quoteChar = ""

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (inQuotes) {
      if (ch === quoteChar && input[i + 1] === quoteChar) {
        current += quoteChar
        i++
      } else if (ch === quoteChar) {
        inQuotes = false
      } else {
        current += ch
      }
    } else if ((ch === '"' || ch === "'") && current.trim() === "") {
      inQuotes = true
      quoteChar = ch
    } else if (delimiter && input.startsWith(delimiter, i)) {
      items.push(current)
      current = ""
      i += delimiter.length - 1
    } else {
      current += ch
    }
  }
  items.push(current)
  return items
}

export function transformDelimitedText(
  input: string,
  opts: {
    inDelim: string
    outDelim: string
    quoteWrap: QuoteWrap
    trimItems: boolean
    ignoreEmpty: boolean
    csvAware: boolean
  }
): { output: string; itemCount: number } {
  let items = splitWithDelimiter(input, opts.inDelim, opts.csvAware)
  if (opts.trimItems) items = items.map((s) => s.trim())
  if (opts.ignoreEmpty) items = items.filter((s) => s.length > 0)

  const quoteChar =
    opts.quoteWrap === "single"
      ? "'"
      : opts.quoteWrap === "double"
        ? '"'
        : opts.quoteWrap === "backtick"
          ? "`"
          : ""

  const formatted = quoteChar
    ? items.map((item) => `${quoteChar}${item}${quoteChar}`)
    : items

  return {
    output: formatted.join(opts.outDelim),
    itemCount: items.length,
  }
}
