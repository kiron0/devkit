// Pure domain logic for Compare PDF, AI Sentiment Analyzer, and AI Text Summarizer

const decoder = new TextDecoder("latin1")

// ─── 1. Compare PDF & Document Diff ─────────────────────────────────────────

export function extractRawPdfText(bytes: Uint8Array): string {
  const raw = decoder.decode(bytes)
  const chunks: string[] = []

  // Extract string literals from standard PDF text operators: (text) Tj or [(a) -10 (b)] TJ
  const tjBlocks = raw.match(/BT[\s\S]*?ET/g) ?? [raw]
  for (const block of tjBlocks) {
    const literalRe =
      /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?=Tj|'|")|\[\s*([\s\S]*?)\s*\]\s*TJ/g
    let m: RegExpExecArray | null
    const lineParts: string[] = []
    while ((m = literalRe.exec(block)) !== null) {
      if (m[1] !== undefined) {
        lineParts.push(unescapePdfString(m[1]))
      } else if (m[2] !== undefined) {
        const innerRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g
        let sub: RegExpExecArray | null
        let joined = ""
        while ((sub = innerRe.exec(m[2])) !== null) {
          joined += unescapePdfString(sub[1])
        }
        if (joined) lineParts.push(joined)
      }
    }
    if (lineParts.length > 0) {
      chunks.push(lineParts.join(" "))
    }
  }

  return chunks.join("\n").replace(/\r\n/g, "\n").trim()
}

function unescapePdfString(s: string): string {
  return s
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\")
}

export function buildSamplePdfBytes(lines: string[]): Uint8Array {
  const contentStream =
    "BT\n/F1 12 Tf\n72 720 Td\n" +
    lines
      .map(
        (l) =>
          `(${l.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")}) Tj\n0 -18 Td`
      )
      .join("\n") +
    "\nET"
  const pdf = `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /Contents 4 0 R >> endobj\n4 0 obj << /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\ntrailer << /Root 1 0 R >>\n%%EOF`
  return new TextEncoder().encode(pdf)
}

export interface DocumentDiffLine {
  type: "same" | "added" | "removed"
  text: string
  leftNum?: number
  rightNum?: number
}

export function diffDocumentLines(
  leftText: string,
  rightText: string
): {
  rows: DocumentDiffLine[]
  added: number
  removed: number
  unchanged: number
  similarityPercent: number
} {
  const left = leftText ? leftText.split(/\r?\n/) : []
  const right = rightText ? rightText.split(/\r?\n/) : []
  const m = left.length
  const n = right.length

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  )
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] =
        left[i] === right[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const rows: DocumentDiffLine[] = []
  let i = 0
  let j = 0
  let added = 0
  let removed = 0
  let unchanged = 0

  while (i < m && j < n) {
    if (left[i] === right[j]) {
      rows.push({
        type: "same",
        text: left[i],
        leftNum: i + 1,
        rightNum: j + 1,
      })
      unchanged++
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "removed", text: left[i], leftNum: i + 1 })
      removed++
      i++
    } else {
      rows.push({ type: "added", text: right[j], rightNum: j + 1 })
      added++
      j++
    }
  }
  while (i < m) {
    rows.push({ type: "removed", text: left[i], leftNum: i + 1 })
    removed++
    i++
  }
  while (j < n) {
    rows.push({ type: "added", text: right[j], rightNum: j + 1 })
    added++
    j++
  }

  const maxLines = Math.max(m, n)
  const similarityPercent =
    maxLines === 0 ? 100 : Math.round((unchanged / maxLines) * 100)

  return { rows, added, removed, unchanged, similarityPercent }
}

// ─── 2. AI Client-Side Sentiment Analyzer ───────────────────────────────────

const LEXICON: Record<string, number> = {
  // Strong positive
  amazing: 3.0,
  awesome: 3.0,
  brilliant: 3.0,
  excellent: 3.0,
  exceptional: 3.0,
  fantastic: 3.0,
  outstanding: 3.0,
  superb: 3.0,
  phenomenal: 3.0,
  wonderful: 2.8,
  love: 2.8,
  loved: 2.8,
  delight: 2.5,
  delighted: 2.6,
  ecstatic: 3.0,
  // Moderate positive
  great: 2.2,
  good: 1.8,
  happy: 2.0,
  fast: 1.6,
  clean: 1.5,
  reliable: 2.0,
  helpful: 1.8,
  smooth: 1.7,
  intuitive: 1.8,
  clear: 1.4,
  solid: 1.5,
  recommend: 2.0,
  enjoyable: 2.0,
  impressive: 2.3,
  pleased: 2.0,
  praise: 2.0,
  works: 1.1,
  improved: 1.7,
  fixed: 1.6,
  win: 1.8,
  easy: 1.5,
  better: 1.5,
  best: 2.5,
  nice: 1.5,
  thanks: 1.5,
  thank: 1.5,
  // Moderate negative
  slow: -1.6,
  confusing: -1.8,
  broken: -2.4,
  buggy: -2.2,
  crash: -2.5,
  crashed: -2.5,
  crashes: -2.5,
  frustrating: -2.3,
  frustrated: -2.2,
  bad: -2.0,
  poor: -2.0,
  fail: -2.2,
  failed: -2.2,
  failure: -2.4,
  disappointing: -2.2,
  disappointed: -2.2,
  laggy: -1.8,
  hard: -1.1,
  difficult: -1.3,
  annoying: -1.8,
  issue: -1.2,
  problem: -1.4,
  ugly: -1.8,
  miss: -1.0,
  lacking: -1.5,
  // Strong negative
  terrible: -3.0,
  horrible: -3.0,
  awful: -3.0,
  worst: -3.0,
  hate: -2.8,
  hated: -2.8,
  unusable: -2.9,
  disaster: -3.0,
  garbage: -2.9,
  trash: -2.8,
  furious: -2.8,
  disastrous: -3.0,
  pathetic: -2.7,
  useless: -2.6,
}

const NEGATIONS = new Set([
  "not",
  "never",
  "no",
  "dont",
  "don't",
  "didnt",
  "didn't",
  "isnt",
  "isn't",
  "wasnt",
  "wasn't",
  "wont",
  "won't",
  "cant",
  "can't",
  "cannot",
  "hardly",
  "barely",
  "neither",
  "nothing",
])

const INTENSIFIERS: Record<string, number> = {
  very: 1.35,
  extremely: 1.6,
  incredibly: 1.55,
  really: 1.3,
  super: 1.4,
  absolutely: 1.5,
  totally: 1.4,
  completely: 1.45,
  slightly: 0.6,
  somewhat: 0.7,
}

export interface SentimentAnalysisResult {
  label: "Positive" | "Neutral" | "Negative"
  score: number // -1 to +1
  confidence: number // 0 to 100
  positiveHits: string[]
  negativeHits: string[]
  sentences: Array<{
    text: string
    label: "Positive" | "Neutral" | "Negative"
    score: number
  }>
}

function scoreSentence(sentence: string): {
  rawScore: number
  pos: string[]
  neg: string[]
} {
  const tokens = sentence
    .toLowerCase()
    .replace(/[^\w\s'-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)

  let rawScore = 0
  const pos: string[] = []
  const neg: string[] = []

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i]
    const base = LEXICON[word]
    if (base === undefined) continue

    let weight = base
    // Check 1-2 word lookback for negation and intensifiers
    const prev1 = tokens[i - 1]
    const prev2 = tokens[i - 2]
    if (prev1 && INTENSIFIERS[prev1]) weight *= INTENSIFIERS[prev1]
    else if (prev2 && INTENSIFIERS[prev2]) weight *= INTENSIFIERS[prev2]

    const isNegated =
      (prev1 && NEGATIONS.has(prev1)) || (prev2 && NEGATIONS.has(prev2))
    if (isNegated) {
      weight = -weight * 0.85
    }

    // Contrast clause weighting after "but" / "however"
    const hasContrastBefore = tokens
      .slice(Math.max(0, i - 6), i)
      .some((t) => t === "but" || t === "however" || t === "though")
    if (hasContrastBefore) weight *= 1.35

    rawScore += weight
    if (weight > 0) pos.push(isNegated ? `not ${word}` : word)
    else if (weight < 0) neg.push(isNegated ? `not ${word}` : word)
  }

  return { rawScore, pos, neg }
}

export function analyzeSentiment(text: string): SentimentAnalysisResult {
  const trimmed = text.trim()
  if (!trimmed) {
    return {
      label: "Neutral",
      score: 0,
      confidence: 0,
      positiveHits: [],
      negativeHits: [],
      sentences: [],
    }
  }

  const rawSentences = trimmed
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)

  let totalScore = 0
  const allPos: string[] = []
  const allNeg: string[] = []

  const sentences = rawSentences.map((s) => {
    const res = scoreSentence(s)
    totalScore += res.rawScore
    allPos.push(...res.pos)
    allNeg.push(...res.neg)
    const norm = Math.tanh(res.rawScore / 3.5)
    const label: "Positive" | "Neutral" | "Negative" =
      norm > 0.15 ? "Positive" : norm < -0.15 ? "Negative" : "Neutral"
    return {
      text: s,
      label,
      score: Math.round(norm * 100) / 100,
    }
  })

  const normalized = Math.round(Math.tanh(totalScore / 4) * 100) / 100
  const label: SentimentAnalysisResult["label"] =
    normalized >= 0.18
      ? "Positive"
      : normalized <= -0.18
        ? "Negative"
        : "Neutral"
  const confidence = Math.min(
    99,
    Math.max(45, Math.round(45 + Math.abs(normalized) * 54))
  )

  return {
    label,
    score: normalized,
    confidence,
    positiveHits: Array.from(new Set(allPos)),
    negativeHits: Array.from(new Set(allNeg)),
    sentences,
  }
}

// ─── 3. AI Client-Side Text Summarizer (TF-IDF Extractive) ──────────────────

const SUMMARY_STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "from",
  "has",
  "have",
  "he",
  "in",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "to",
  "was",
  "were",
  "will",
  "with",
  "this",
  "these",
  "those",
  "they",
  "their",
  "we",
  "you",
  "your",
  "can",
  "into",
  "more",
  "than",
  "also",
  "been",
  "being",
  "which",
])

export function summarizeText(
  text: string,
  opts: { sentences?: number; mode?: "paragraph" | "bullets" } = {}
): {
  summary: string
  selectedSentences: string[]
  keywords: string[]
  originalWords: number
  summaryWords: number
  compressionPercent: number
} {
  const trimmed = text.trim()
  if (!trimmed) {
    return {
      summary: "",
      selectedSentences: [],
      keywords: [],
      originalWords: 0,
      summaryWords: 0,
      compressionPercent: 0,
    }
  }

  const allSentences = trimmed
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)

  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !SUMMARY_STOPWORDS.has(w))

  const freq = new Map<string, number>()
  const sentTokens = allSentences.map((s) => {
    const words = tokenize(s)
    for (const w of words) {
      freq.set(w, (freq.get(w) ?? 0) + 1)
    }
    return words
  })

  const maxFreq = Math.max(1, ...freq.values())
  const normalizedFreq = new Map<string, number>()
  freq.forEach((count, term) => normalizedFreq.set(term, count / maxFreq))

  const keywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([term]) => term)

  const targetCount = Math.max(
    1,
    Math.min(allSentences.length, opts.sentences ?? 3)
  )

  const scored = allSentences.map((sentence, idx) => {
    const words = sentTokens[idx]
    const tfScore =
      words.length > 0
        ? words.reduce((acc, w) => acc + (normalizedFreq.get(w) ?? 0), 0) /
          Math.sqrt(words.length)
        : 0
    // Lead bias for topic sentence
    const positionBonus =
      idx === 0 ? 0.35 : idx === allSentences.length - 1 ? 0.1 : 0
    return {
      idx,
      sentence,
      tokens: new Set(words),
      score: tfScore + positionBonus,
    }
  })

  // Select top sentences preserving original document order
  const top = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.idx - b.idx)

  const selectedSentences = top.map((item) => item.sentence)
  const summary =
    opts.mode === "bullets"
      ? selectedSentences.map((s) => `• ${s}`).join("\n")
      : selectedSentences.join(" ")

  const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
  const originalWords = countWords(trimmed)
  const summaryWords = countWords(summary)
  const compressionPercent =
    originalWords > 0
      ? Math.max(
          0,
          Math.round(((originalWords - summaryWords) / originalWords) * 100)
        )
      : 0

  return {
    summary,
    selectedSentences,
    keywords,
    originalWords,
    summaryWords,
    compressionPercent,
  }
}
