export interface KeywordCount {
  word: string
  count: number
  percentage: number
}

export interface WordCharacterMetrics {
  words: number
  charactersWithSpaces: number
  charactersWithoutSpaces: number
  sentences: number
  paragraphs: number
  uniqueWords: number
  averageWordLength: number
  readingTimeSeconds: number
  speakingTimeSeconds: number
  topKeywords: KeywordCount[]
}

const STOP_WORDS = new Set([
  "the",
  "be",
  "to",
  "of",
  "and",
  "a",
  "in",
  "that",
  "have",
  "i",
  "it",
  "for",
  "not",
  "on",
  "with",
  "he",
  "as",
  "you",
  "do",
  "at",
  "this",
  "but",
  "his",
  "by",
  "from",
  "they",
  "we",
  "say",
  "her",
  "she",
  "or",
  "an",
  "will",
  "my",
  "one",
  "all",
  "would",
  "there",
  "their",
  "is",
  "are",
  "was",
  "were",
])

export function extractWords(text: string): string[] {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token))
}

const ABBREVIATION_RE =
  /(?:^|[\s("'])(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|etc|e\.g|i\.e|cf|approx|dept|est|fig|inc|ltd|co|corp|no|vol|[a-z]|(?:[a-z]\.)+[a-z])\.$/i

export function extractSentences(text: string): string[] {
  const sentences: string[] = []
  for (const block of text.split(/\n+/)) {
    let current = ""
    for (const piece of block.trim().split(/(?<=[.!?]["'\u201d\u2019)]*)\s+/)) {
      current = current ? `${current} ${piece}` : piece
      if (!ABBREVIATION_RE.test(current)) {
        sentences.push(current)
        current = ""
      }
    }
    if (current) sentences.push(current)
  }
  return sentences
    .map((sentence) => sentence.trim())
    .filter((sentence) => /[\p{L}\p{N}]/u.test(sentence))
}

export function extractParagraphs(text: string): string[] {
  const trimmed = text.trim()
  if (!trimmed) return []
  return trimmed
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export function analyzeWordCharacters(text: string): WordCharacterMetrics {
  const wordsList = extractWords(text)
  const words = wordsList.length
  const charactersWithSpaces = Array.from(text).length
  const charactersWithoutSpaces = Array.from(text.replace(/\s/g, "")).length
  const sentences = extractSentences(text).length
  const paragraphs = extractParagraphs(text).length

  const normalizedWords = wordsList
    .map((w) => w.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, ""))
    .filter(Boolean)

  const freq = new Map<string, number>()
  let totalAlphaLen = 0
  for (const word of normalizedWords) {
    totalAlphaLen += word.length
    if (!STOP_WORDS.has(word) && word.length > 1) {
      freq.set(word, (freq.get(word) ?? 0) + 1)
    }
  }

  const uniqueWords = new Set(normalizedWords).size
  const averageWordLength =
    normalizedWords.length > 0 ? totalAlphaLen / normalizedWords.length : 0

  const readingTimeSeconds =
    words > 0 ? Math.max(1, Math.ceil((words / 200) * 60)) : 0
  const speakingTimeSeconds =
    words > 0 ? Math.max(1, Math.ceil((words / 130) * 60)) : 0

  const topKeywords: KeywordCount[] = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([word, count]) => ({
      word,
      count,
      percentage: words > 0 ? Math.round((count / words) * 1000) / 10 : 0,
    }))

  return {
    words,
    charactersWithSpaces,
    charactersWithoutSpaces,
    sentences,
    paragraphs,
    uniqueWords,
    averageWordLength,
    readingTimeSeconds,
    speakingTimeSeconds,
    topKeywords,
  }
}

export interface LineSpaceMetrics {
  totalLines: number
  nonEmptyLines: number
  blankLines: number
  spaces: number
  tabs: number
  newlines: number
  totalWhitespace: number
  maxLineLength: number
  averageLineLength: number
  spaceIndentedLines: number
  tabIndentedLines: number
  dominantIndent: "Spaces" | "Tabs" | "Mixed" | "None"
}

export function analyzeLinesAndSpaces(text: string): LineSpaceMetrics {
  if (text.length === 0) {
    return {
      totalLines: 0,
      nonEmptyLines: 0,
      blankLines: 0,
      spaces: 0,
      tabs: 0,
      newlines: 0,
      totalWhitespace: 0,
      maxLineLength: 0,
      averageLineLength: 0,
      spaceIndentedLines: 0,
      tabIndentedLines: 0,
      dominantIndent: "None",
    }
  }

  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n")
  const lines = normalized.split("\n")
  const totalLines = lines.length
  const nonEmptyLines = lines.filter((line) => line.trim().length > 0).length
  const blankLines = totalLines - nonEmptyLines

  let spaces = 0
  let tabs = 0
  let newlines = 0
  let totalWhitespace = 0

  for (const ch of normalized) {
    if (ch === " ") spaces++
    else if (ch === "\t") tabs++
    else if (ch === "\n") newlines++
    if (/\s/.test(ch)) totalWhitespace++
  }

  let maxLineLength = 0
  let totalLineChars = 0
  let spaceIndentedLines = 0
  let tabIndentedLines = 0

  for (const line of lines) {
    const len = line.length
    if (len > maxLineLength) maxLineLength = len
    totalLineChars += len
    if (/^ +/.test(line)) spaceIndentedLines++
    else if (/^\t+/.test(line)) tabIndentedLines++
  }

  const averageLineLength = totalLines > 0 ? totalLineChars / totalLines : 0

  let dominantIndent: LineSpaceMetrics["dominantIndent"] = "None"
  if (spaceIndentedLines > 0 && tabIndentedLines > 0) {
    dominantIndent = "Mixed"
  } else if (spaceIndentedLines > 0) {
    dominantIndent = "Spaces"
  } else if (tabIndentedLines > 0) {
    dominantIndent = "Tabs"
  }

  return {
    totalLines,
    nonEmptyLines,
    blankLines,
    spaces,
    tabs,
    newlines,
    totalWhitespace,
    maxLineLength,
    averageLineLength,
    spaceIndentedLines,
    tabIndentedLines,
    dominantIndent,
  }
}

export interface ByteMetrics {
  utf8Bytes: number
  utf16Bytes: number
  utf16CodeUnits: number
  codePoints: number
  asciiCount: number
  multiByteCount: number
  base64Bytes: number
  urlEncodedBytes: number
}

export function analyzeBytes(text: string): ByteMetrics {
  const utf8Bytes = new TextEncoder().encode(text).length
  const utf16CodeUnits = text.length
  const utf16Bytes = utf16CodeUnits * 2
  const codePointsList = Array.from(text)
  const codePoints = codePointsList.length
  let asciiCount = 0
  let multiByteCount = 0

  for (const ch of codePointsList) {
    const cp = ch.codePointAt(0) ?? 0
    if (cp <= 0x7f) asciiCount++
    else multiByteCount++
  }

  const base64Bytes = utf8Bytes === 0 ? 0 : Math.ceil(utf8Bytes / 3) * 4
  const urlEncodedBytes = new TextEncoder().encode(
    encodeURIComponent(text)
  ).length

  return {
    utf8Bytes,
    utf16Bytes,
    utf16CodeUnits,
    codePoints,
    asciiCount,
    multiByteCount,
    base64Bytes,
    urlEncodedBytes,
  }
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatReadableDuration(seconds: number): string {
  if (seconds === 0) return "0 sec"
  if (seconds < 60) return `${seconds} sec`
  const mins = Math.floor(seconds / 60)
  const rem = seconds % 60
  return rem === 0 ? `${mins} min` : `${mins} min ${rem} sec`
}
