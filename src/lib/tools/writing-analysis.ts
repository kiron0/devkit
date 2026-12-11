import {
  extractParagraphs,
  extractSentences,
  extractWords,
} from "./text-metrics"

const EXTENDED_STOPWORDS = new Set([
  "a",
  "about",
  "above",
  "after",
  "again",
  "against",
  "all",
  "am",
  "an",
  "and",
  "any",
  "are",
  "as",
  "at",
  "be",
  "because",
  "been",
  "before",
  "being",
  "below",
  "between",
  "both",
  "but",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "doing",
  "down",
  "during",
  "each",
  "few",
  "for",
  "from",
  "further",
  "had",
  "has",
  "have",
  "having",
  "he",
  "her",
  "here",
  "hers",
  "herself",
  "him",
  "himself",
  "his",
  "how",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "itself",
  "just",
  "me",
  "more",
  "most",
  "my",
  "myself",
  "no",
  "nor",
  "not",
  "now",
  "of",
  "off",
  "on",
  "once",
  "only",
  "or",
  "other",
  "our",
  "ours",
  "ourselves",
  "out",
  "over",
  "own",
  "same",
  "she",
  "should",
  "so",
  "some",
  "such",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "themselves",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "through",
  "to",
  "too",
  "under",
  "until",
  "up",
  "very",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "would",
  "you",
  "your",
  "yours",
  "yourself",
])

function roundTo(value: number, decimals = 1): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}

export function countSyllables(rawWord: string): number {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, "")
  if (!word) return 0
  if (word.length <= 3) return 1

  const endsWithConsonantLe =
    /[^aeiouy]le$/.test(word) && !/[^aeiouy]les$/.test(word)
  let stem = word
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "")
  if (!stem) stem = word

  const matches = stem.match(/[aeiouy]{1,2}/g)
  let syllables = matches ? matches.length : 1
  if (endsWithConsonantLe) syllables += 1
  return Math.max(1, syllables)
}

export interface ReadabilityReport {
  words: number
  sentences: number
  syllables: number
  letters: number
  polysyllables: number
  avgWordsPerSentence: number
  avgSyllablesPerWord: number
  fleschReadingEase: number
  fleschKincaidGrade: number
  gunningFog: number
  smog: number
  colemanLiau: number
  ari: number
  averageGradeLevel: number
  cefrLevel: "A2" | "B1" | "B2" | "C1" | "C2"
  readingEaseLabel: string
  lexicalDiversityPercent: number
  syllableDistribution: {
    one: number
    two: number
    threePlus: number
  }
  hardSentences: Array<{
    index: number
    text: string
    words: number
    reason: string
  }>
}

function getReadingEaseLabel(score: number): string {
  if (score >= 90) return "Very Easy (5th Grade)"
  if (score >= 80) return "Easy (6th Grade)"
  if (score >= 70) return "Fairly Easy (7th Grade)"
  if (score >= 60) return "Plain English (8th–9th Grade)"
  if (score >= 50) return "Fairly Difficult (10th–12th)"
  if (score >= 30) return "Difficult (College)"
  return "Very Difficult (Graduate)"
}

function getCefrLevel(grade: number): ReadabilityReport["cefrLevel"] {
  if (grade <= 4.5) return "A2"
  if (grade <= 7.5) return "B1"
  if (grade <= 10.5) return "B2"
  if (grade <= 13.5) return "C1"
  return "C2"
}

export function analyzeReadability(text: string): ReadabilityReport {
  const wordsRaw = extractWords(text)
  const alphaWords = wordsRaw
    .map((w) => w.replace(/[^a-zA-Z]/g, ""))
    .filter(Boolean)
  const sentencesList = extractSentences(text)
  const wordCount = alphaWords.length
  const sentenceCount = Math.max(wordCount > 0 ? 1 : 0, sentencesList.length)

  if (wordCount === 0) {
    return {
      words: 0,
      sentences: 0,
      syllables: 0,
      letters: 0,
      polysyllables: 0,
      avgWordsPerSentence: 0,
      avgSyllablesPerWord: 0,
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      gunningFog: 0,
      smog: 0,
      colemanLiau: 0,
      ari: 0,
      averageGradeLevel: 0,
      cefrLevel: "A2",
      readingEaseLabel: "No text analyzed",
      lexicalDiversityPercent: 0,
      syllableDistribution: { one: 0, two: 0, threePlus: 0 },
      hardSentences: [],
    }
  }

  let totalSyllables = 0
  let letters = 0
  let polysyllables = 0
  let one = 0
  let two = 0
  let threePlus = 0
  const uniqueSet = new Set<string>()

  for (const w of alphaWords) {
    uniqueSet.add(w.toLowerCase())
    letters += w.length
    const syl = countSyllables(w)
    totalSyllables += syl
    if (syl >= 3) {
      polysyllables += 1
      threePlus += 1
    } else if (syl === 2) {
      two += 1
    } else {
      one += 1
    }
  }

  const avgWPS = wordCount / sentenceCount
  const avgSPW = totalSyllables / wordCount
  const fleschReadingEase = roundTo(
    Math.max(0, Math.min(100, 206.835 - 1.015 * avgWPS - 84.6 * avgSPW))
  )
  const fleschKincaidGrade = roundTo(
    Math.max(0, 0.39 * avgWPS + 11.8 * avgSPW - 15.59)
  )
  const gunningFog = roundTo(
    Math.max(0, 0.4 * (avgWPS + 100 * (polysyllables / wordCount)))
  )
  const smog = roundTo(
    Math.max(0, 1.043 * Math.sqrt(polysyllables * (30 / sentenceCount)) + 3.1291)
  )
  const lMetric = (letters / wordCount) * 100
  const sMetric = (sentenceCount / wordCount) * 100
  const colemanLiau = roundTo(
    Math.max(0, 0.0588 * lMetric - 0.296 * sMetric - 15.8)
  )
  const ari = roundTo(
    Math.max(0, 4.71 * (letters / wordCount) + 0.5 * avgWPS - 21.43)
  )
  const averageGradeLevel = roundTo(
    (fleschKincaidGrade + gunningFog + smog + colemanLiau + ari) / 5
  )

  const hardSentences = sentencesList
    .map((sentence, idx) => {
      const sWords = extractWords(sentence)
        .map((w) => w.replace(/[^a-zA-Z]/g, ""))
        .filter(Boolean)
      const poly = sWords.filter((w) => countSyllables(w) >= 3).length
      const polyRatio = sWords.length > 0 ? poly / sWords.length : 0
      const reasons: string[] = []
      if (sWords.length > 24) reasons.push(`Long (${sWords.length} words)`)
      if (sWords.length >= 10 && polyRatio >= 0.3) {
        reasons.push(`Dense (${Math.round(polyRatio * 100)}% 3+ syllable words)`)
      }
      return reasons.length > 0
        ? {
            index: idx + 1,
            text: sentence,
            words: sWords.length,
            reason: reasons.join(" · "),
          }
        : null
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)

  return {
    words: wordCount,
    sentences: sentenceCount,
    syllables: totalSyllables,
    letters,
    polysyllables,
    avgWordsPerSentence: roundTo(avgWPS),
    avgSyllablesPerWord: roundTo(avgSPW, 2),
    fleschReadingEase,
    fleschKincaidGrade,
    gunningFog,
    smog,
    colemanLiau,
    ari,
    averageGradeLevel,
    cefrLevel: getCefrLevel(averageGradeLevel),
    readingEaseLabel: getReadingEaseLabel(fleschReadingEase),
    lexicalDiversityPercent: roundTo((uniqueSet.size / wordCount) * 100),
    syllableDistribution: { one, two, threePlus },
    hardSentences,
  }
}

export interface NGramEntry {
  phrase: string
  count: number
  densityPercent: number
}

export interface KeywordDensityReport {
  totalWords: number
  uniqueWords: number
  unigrams: NGramEntry[]
  bigrams: NGramEntry[]
  trigrams: NGramEntry[]
  targetCheck: {
    keyword: string
    count: number
    densityPercent: number
    status: "none" | "low" | "optimal" | "high"
  } | null
}

function buildNGramTable(
  tokens: string[],
  n: number,
  excludeStopwords: boolean,
  totalWords: number,
  limit = 20
): NGramEntry[] {
  if (tokens.length < n) return []
  const counts = new Map<string, number>()

  for (let i = 0; i <= tokens.length - n; i++) {
    const slice = tokens.slice(i, i + n)
    if (excludeStopwords) {
      if (n === 1 && (EXTENDED_STOPWORDS.has(slice[0]) || slice[0].length < 2)) {
        continue
      }
      if (
        n > 1 &&
        (EXTENDED_STOPWORDS.has(slice[0]) ||
          EXTENDED_STOPWORDS.has(slice[slice.length - 1]))
      ) {
        continue
      }
    }
    const phrase = slice.join(" ")
    counts.set(phrase, (counts.get(phrase) ?? 0) + 1)
  }

  const denominator = Math.max(1, totalWords - n + 1)
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([phrase, count]) => ({
      phrase,
      count,
      densityPercent: roundTo(((count * n) / denominator) * 100, 2),
    }))
}

export function analyzeKeywordDensity(
  text: string,
  options: { excludeStopwords?: boolean; targetKeyword?: string } = {}
): KeywordDensityReport {
  const excludeStopwords = options.excludeStopwords ?? true
  const tokens = (text.toLowerCase().match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/g) ?? [])
    .map((t) => t.replace(/^['’-]+|['’-]+$/g, ""))
    .filter(Boolean)

  const totalWords = tokens.length
  const uniqueWords = new Set(tokens).size

  const targetRaw = (options.targetKeyword ?? "").trim().toLowerCase()
  let targetCheck: KeywordDensityReport["targetCheck"] = null

  if (targetRaw) {
    const targetTokens =
      targetRaw.match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/g) ?? []
    let count = 0
    if (targetTokens.length > 0 && tokens.length >= targetTokens.length) {
      for (let i = 0; i <= tokens.length - targetTokens.length; i++) {
        let matched = true
        for (let j = 0; j < targetTokens.length; j++) {
          if (tokens[i + j] !== targetTokens[j]) {
            matched = false
            break
          }
        }
        if (matched) count += 1
      }
    }
    const densityPercent =
      totalWords > 0 && targetTokens.length > 0
        ? roundTo(((count * targetTokens.length) / totalWords) * 100, 2)
        : 0
    const status =
      count === 0
        ? "none"
        : densityPercent < 0.5
          ? "low"
          : densityPercent <= 2.5
            ? "optimal"
            : "high"
    targetCheck = {
      keyword: options.targetKeyword?.trim() ?? "",
      count,
      densityPercent,
      status,
    }
  }

  return {
    totalWords,
    uniqueWords,
    unigrams: buildNGramTable(tokens, 1, excludeStopwords, totalWords),
    bigrams: buildNGramTable(tokens, 2, excludeStopwords, totalWords),
    trigrams: buildNGramTable(tokens, 3, excludeStopwords, totalWords),
    targetCheck,
  }
}

export function keywordsToCsv(entries: NGramEntry[]): string {
  const lines = ["Phrase,Count,Density (%)"]
  for (const row of entries) {
    const safePhrase = `"${row.phrase.replace(/"/g, '""')}"`
    lines.push(`${safePhrase},${row.count},${row.densityPercent}`)
  }
  return lines.join("\n")
}

const POWER_WORDS = new Set([
  "proven",
  "essential",
  "complete",
  "ultimate",
  "instant",
  "simple",
  "fast",
  "practical",
  "free",
  "secret",
  "effortless",
  "step-by-step",
  "effective",
  "reliable",
  "critical",
  "backed",
  "best",
  "guaranteed",
  "powerful",
  "smart",
  "actionable",
  "verified",
  "modern",
  "tested",
])

const EMOTIONAL_WORDS = new Set([
  "amazing",
  "surprising",
  "unexpected",
  "brilliant",
  "fearless",
  "costly",
  "mistake",
  "mistakes",
  "never",
  "always",
  "stop",
  "avoid",
  "warning",
  "secret",
  "love",
  "hate",
  "breakthrough",
  "struggle",
  "confusing",
  "painful",
  "genius",
  "transform",
])

export interface HeadlineReport {
  characters: number
  words: number
  serpPixelWidth: number
  serpTruncated: boolean
  score: number
  grade: "Excellent" | "Strong" | "Fair" | "Needs Work"
  headlineType: string
  powerWordsFound: string[]
  emotionalWordsFound: string[]
  hasNumber: boolean
  checks: Array<{ label: string; passed: boolean; detail: string }>
}

export function estimateSerpPixelWidth(text: string): number {
  let px = 0
  for (const ch of text) {
    if ("ilI1!.,:;'|".includes(ch)) px += 5.2
    else if ("fjrt ".includes(ch)) px += 6.2
    else if ("MWmw@#%&".includes(ch)) px += 15.5
    else if (ch >= "A" && ch <= "Z") px += 12.2
    else px += 9.8
  }
  return Math.round(px)
}

export function analyzeHeadline(headline: string): HeadlineReport {
  const trimmed = headline.trim()
  const wordsList = extractWords(trimmed)
  const lowerTokens = wordsList.map((w) =>
    w.toLowerCase().replace(/^[^a-z0-9-]+|[^a-z0-9-]+$/g, "")
  )
  const chars = Array.from(trimmed).length
  const words = wordsList.length
  const serpPixelWidth = estimateSerpPixelWidth(trimmed)
  const serpTruncated = serpPixelWidth > 600

  const powerWordsFound = Array.from(
    new Set(lowerTokens.filter((w) => POWER_WORDS.has(w)))
  )
  const emotionalWordsFound = Array.from(
    new Set(lowerTokens.filter((w) => EMOTIONAL_WORDS.has(w)))
  )
  const hasNumber = /\b\d+\b/.test(trimmed)
  const isQuestion =
    trimmed.endsWith("?") ||
    /^(how|what|why|when|where|which|who|can|should|is|are|do)\b/i.test(trimmed)
  const isHowTo = /^how\s+to\b/i.test(trimmed)

  const headlineType = isHowTo
    ? "How-To Guide"
    : hasNumber
      ? "List / Numbered"
      : isQuestion
        ? "Question"
        : "Statement / Standard"

  const checks = [
    {
      label: "Character length (40–65 chars)",
      passed: chars >= 40 && chars <= 65,
      detail: `${chars} characters`,
    },
    {
      label: "Word count sweet spot (6–12 words)",
      passed: words >= 6 && words <= 12,
      detail: `${words} words`,
    },
    {
      label: "Google SERP title width (≤ 600px)",
      passed: trimmed.length > 0 && !serpTruncated,
      detail: `${serpPixelWidth}px / 600px`,
    },
    {
      label: "Includes power or emotional hook",
      passed: powerWordsFound.length > 0 || emotionalWordsFound.length > 0,
      detail:
        powerWordsFound.length + emotionalWordsFound.length > 0
          ? [...powerWordsFound, ...emotionalWordsFound].join(", ")
          : "None detected",
    },
    {
      label: "Contains specific trigger (number / how-to / question)",
      passed: hasNumber || isQuestion || isHowTo,
      detail: headlineType,
    },
  ]

  let score = 0
  if (trimmed) {
    if (chars >= 40 && chars <= 65) score += 25
    else if (chars >= 25 && chars <= 75) score += 15
    else score += 5

    if (words >= 6 && words <= 12) score += 25
    else if (words >= 4 && words <= 15) score += 15
    else score += 5

    if (!serpTruncated) score += 20
    if (powerWordsFound.length > 0) score += 12
    if (emotionalWordsFound.length > 0) score += 8
    if (hasNumber || isQuestion || isHowTo) score += 10
  }
  score = Math.min(100, score)

  const grade: HeadlineReport["grade"] =
    score >= 85
      ? "Excellent"
      : score >= 65
        ? "Strong"
        : score >= 45
          ? "Fair"
          : "Needs Work"

  return {
    characters: chars,
    words,
    serpPixelWidth,
    serpTruncated,
    score,
    grade,
    headlineType,
    powerWordsFound,
    emotionalWordsFound,
    hasNumber,
    checks,
  }
}

const BE_AUXILIARIES = new Set([
  "am",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "get",
  "gets",
  "got",
  "gotten",
])

const IRREGULAR_PARTICIPLES = new Set([
  "arisen",
  "awoken",
  "beaten",
  "begun",
  "bent",
  "bet",
  "bitten",
  "bled",
  "blown",
  "bought",
  "bound",
  "bred",
  "brought",
  "broadcast",
  "built",
  "burnt",
  "burst",
  "cast",
  "caught",
  "chosen",
  "clung",
  "cost",
  "crept",
  "cut",
  "dealt",
  "dug",
  "done",
  "drawn",
  "dreamt",
  "driven",
  "drunk",
  "eaten",
  "fallen",
  "fed",
  "felt",
  "fought",
  "found",
  "fled",
  "flung",
  "flown",
  "forbidden",
  "forecast",
  "forgiven",
  "forgotten",
  "forsaken",
  "frozen",
  "given",
  "ground",
  "grown",
  "hung",
  "heard",
  "hidden",
  "hit",
  "held",
  "hurt",
  "kept",
  "knelt",
  "known",
  "laid",
  "led",
  "leant",
  "leapt",
  "learnt",
  "left",
  "lent",
  "let",
  "lit",
  "lost",
  "made",
  "meant",
  "met",
  "misled",
  "mistaken",
  "overcome",
  "overseen",
  "overtaken",
  "paid",
  "proven",
  "put",
  "quit",
  "read",
  "rebuilt",
  "repaid",
  "rerun",
  "reset",
  "retold",
  "rewritten",
  "ridden",
  "rung",
  "risen",
  "run",
  "said",
  "sawed",
  "seen",
  "sought",
  "sold",
  "sent",
  "set",
  "sewn",
  "shaken",
  "shaved",
  "shed",
  "shone",
  "shot",
  "shown",
  "shrunk",
  "shut",
  "sung",
  "sunk",
  "sat",
  "slept",
  "slid",
  "slung",
  "slit",
  "smelt",
  "sown",
  "spoken",
  "sped",
  "spent",
  "spilt",
  "spun",
  "spat",
  "split",
  "spoilt",
  "spread",
  "sprung",
  "stood",
  "stolen",
  "stuck",
  "stung",
  "stunk",
  "struck",
  "strung",
  "striven",
  "sworn",
  "swept",
  "swollen",
  "swum",
  "swung",
  "taken",
  "taught",
  "torn",
  "told",
  "thought",
  "thrown",
  "thrust",
  "trodden",
  "understood",
  "undone",
  "upheld",
  "upset",
  "woken",
  "worn",
  "woven",
  "wept",
  "won",
  "wound",
  "withdrawn",
  "withheld",
  "withstood",
  "written",
])

const ADJECTIVAL_EXCLUSIONS = new Set([
  "advanced",
  "aged",
  "amazed",
  "amused",
  "annoyed",
  "anxious",
  "ashamed",
  "astonished",
  "balanced",
  "based",
  "beloved",
  "blessed",
  "bored",
  "broken",
  "calm",
  "charmed",
  "closed",
  "concerned",
  "confused",
  "convinced",
  "crowded",
  "curved",
  "damaged",
  "delighted",
  "depressed",
  "detailed",
  "determined",
  "devoted",
  "disappointed",
  "disciplined",
  "disgusted",
  "distinguished",
  "disturbed",
  "dressed",
  "drunk",
  "embarrassed",
  "engaged",
  "excited",
  "exhausted",
  "experienced",
  "fascinated",
  "finished",
  "fixed",
  "frightened",
  "frustrated",
  "grateful",
  "interested",
  "intrigued",
  "involved",
  "isolated",
  "limited",
  "located",
  "lost",
  "married",
  "mixed",
  "motivated",
  "organized",
  "pleased",
  "prepared",
  "qualified",
  "relaxed",
  "relieved",
  "reserved",
  "retired",
  "satisfied",
  "scared",
  "shocked",
  "skilled",
  "sophisticated",
  "stressed",
  "structured",
  "supposed",
  "surprised",
  "talented",
  "terrified",
  "thrilled",
  "tired",
  "troubled",
  "united",
  "upset",
  "used",
  "worried",
])

const ADVERB_BRIDGE = new Set([
  "not",
  "never",
  "always",
  "often",
  "usually",
  "still",
  "already",
  "just",
  "soon",
  "now",
  "then",
  "being",
  "been",
])

export interface PassiveMatch {
  sentenceIndex: number
  sentence: string
  matches: string[]
}

export interface PassiveVoiceReport {
  totalSentences: number
  passiveSentences: number
  passivePercent: number
  totalMatches: number
  items: PassiveMatch[]
}

function isParticipleToken(word: string): boolean {
  if (ADJECTIVAL_EXCLUSIONS.has(word)) return false
  if (IRREGULAR_PARTICIPLES.has(word)) return true
  if (word.length >= 4 && word.endsWith("ed")) {
    return true
  }
  return false
}

export function analyzePassiveVoice(text: string): PassiveVoiceReport {
  const sentences = extractSentences(text)
  const items: PassiveMatch[] = []
  let totalMatches = 0

  sentences.forEach((sentence, idx) => {
    const tokens = sentence.match(/[a-zA-Z'’-]+/g) ?? []
    const matches: string[] = []
    for (let i = 0; i < tokens.length - 1; i++) {
      const aux = tokens[i].toLowerCase()
      if (!BE_AUXILIARIES.has(aux)) continue

      let offset = 1
      let adverbs = 0
      while (i + offset < tokens.length && adverbs < 2) {
        const candidate = tokens[i + offset].toLowerCase()
        if (ADVERB_BRIDGE.has(candidate) || candidate.endsWith("ly")) {
          offset += 1
          adverbs += 1
        } else {
          break
        }
      }

      if (i + offset < tokens.length) {
        const nextWord = tokens[i + offset].toLowerCase()
        if (isParticipleToken(nextWord)) {
          const phrase = tokens.slice(i, i + offset + 1).join(" ")
          matches.push(phrase)
          i += offset
        }
      }
    }

    if (matches.length > 0) {
      totalMatches += matches.length
      items.push({
        sentenceIndex: idx + 1,
        sentence,
        matches,
      })
    }
  })

  const totalSentences = sentences.length
  const passiveSentences = items.length
  const passivePercent =
    totalSentences > 0
      ? roundTo((passiveSentences / totalSentences) * 100)
      : 0

  return {
    totalSentences,
    passiveSentences,
    passivePercent,
    totalMatches,
    items,
  }
}

export type PlainIssueCategory =
  | "buzzword"
  | "redundancy"
  | "filler"
  | "nominalization"

interface PlainRule {
  pattern: string
  category: PlainIssueCategory
  replacement: string
  reason: string
}

const PLAIN_RULES: PlainRule[] = [
  {
    pattern: "at this point in time",
    category: "nominalization",
    replacement: "now",
    reason: "Wordy prepositional phrase",
  },
  {
    pattern: "due to the fact that",
    category: "nominalization",
    replacement: "because",
    reason: "Wordy connector",
  },
  {
    pattern: "in order to",
    category: "nominalization",
    replacement: "to",
    reason: "Simpler infinitive phrasing",
  },
  {
    pattern: "with regard to",
    category: "nominalization",
    replacement: "about",
    reason: "Formal prepositional phrase",
  },
  {
    pattern: "make a decision",
    category: "nominalization",
    replacement: "decide",
    reason: "Hidden verb (nominalization)",
  },
  {
    pattern: "conduct an investigation",
    category: "nominalization",
    replacement: "investigate",
    reason: "Hidden verb (nominalization)",
  },
  {
    pattern: "utilize",
    category: "nominalization",
    replacement: "use",
    reason: "Simpler everyday verb",
  },
  {
    pattern: "facilitate",
    category: "nominalization",
    replacement: "help",
    reason: "Plain-English alternative",
  },
  {
    pattern: "commence",
    category: "nominalization",
    replacement: "start",
    reason: "Plain-English alternative",
  },
  {
    pattern: "terminate",
    category: "nominalization",
    replacement: "end",
    reason: "Plain-English alternative",
  },
  {
    pattern: "prior to",
    category: "nominalization",
    replacement: "before",
    reason: "Plain-English preposition",
  },
  {
    pattern: "subsequent to",
    category: "nominalization",
    replacement: "after",
    reason: "Plain-English preposition",
  },
  {
    pattern: "advance planning",
    category: "redundancy",
    replacement: "planning",
    reason: "Pleonasm — planning is already in advance",
  },
  {
    pattern: "free gift",
    category: "redundancy",
    replacement: "gift",
    reason: "Redundant modifier",
  },
  {
    pattern: "past history",
    category: "redundancy",
    replacement: "history",
    reason: "Redundant modifier",
  },
  {
    pattern: "end result",
    category: "redundancy",
    replacement: "result",
    reason: "Redundant modifier",
  },
  {
    pattern: "unexpected surprise",
    category: "redundancy",
    replacement: "surprise",
    reason: "Redundant modifier",
  },
  {
    pattern: "close proximity",
    category: "redundancy",
    replacement: "proximity",
    reason: "Redundant modifier",
  },
  {
    pattern: "true fact",
    category: "redundancy",
    replacement: "fact",
    reason: "Redundant modifier",
  },
  {
    pattern: "future plans",
    category: "redundancy",
    replacement: "plans",
    reason: "Redundant modifier",
  },
  {
    pattern: "each and every",
    category: "redundancy",
    replacement: "each",
    reason: "Doubled quantifier",
  },
  {
    pattern: "circle back",
    category: "buzzword",
    replacement: "follow up",
    reason: "Corporate cliché",
  },
  {
    pattern: "low-hanging fruit",
    category: "buzzword",
    replacement: "quick wins",
    reason: "Overused business idiom",
  },
  {
    pattern: "move the needle",
    category: "buzzword",
    replacement: "make measurable progress",
    reason: "Corporate buzzword",
  },
  {
    pattern: "touch base",
    category: "buzzword",
    replacement: "check in",
    reason: "Corporate cliché",
  },
  {
    pattern: "synergy",
    category: "buzzword",
    replacement: "collaboration",
    reason: "Corporate jargon",
  },
  {
    pattern: "leverage",
    category: "buzzword",
    replacement: "use",
    reason: "Jargon verb",
  },
  {
    pattern: "paradigm shift",
    category: "buzzword",
    replacement: "major change",
    reason: "Overused buzzword",
  },
  {
    pattern: "deep dive",
    category: "buzzword",
    replacement: "thorough review",
    reason: "Corporate cliché",
  },
  {
    pattern: "basically",
    category: "filler",
    replacement: "",
    reason: "Filler hedge word",
  },
  {
    pattern: "actually",
    category: "filler",
    replacement: "",
    reason: "Filler hedge word",
  },
  {
    pattern: "literally",
    category: "filler",
    replacement: "",
    reason: "Filler intensifier",
  },
  {
    pattern: "really",
    category: "filler",
    replacement: "",
    reason: "Weak intensifier",
  },
  {
    pattern: "very",
    category: "filler",
    replacement: "",
    reason: "Weak intensifier",
  },
  {
    pattern: "kind of",
    category: "filler",
    replacement: "",
    reason: "Hedge phrase",
  },
  {
    pattern: "sort of",
    category: "filler",
    replacement: "",
    reason: "Hedge phrase",
  },
]

export interface PlainLanguageIssue {
  id: string
  match: string
  index: number
  length: number
  category: PlainIssueCategory
  replacement: string
  reason: string
}

export interface PlainLanguageReport {
  words: number
  clarityScore: number
  counts: Record<PlainIssueCategory, number>
  issues: PlainLanguageIssue[]
}

function matchCase(source: string, replacement: string): string {
  if (!replacement) return ""
  const first = source[0]
  if (first && first === first.toUpperCase() && first !== first.toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1)
  }
  return replacement
}

export function analyzePlainLanguage(text: string): PlainLanguageReport {
  const words = extractWords(text).length
  const issues: PlainLanguageIssue[] = []
  const counts: Record<PlainIssueCategory, number> = {
    buzzword: 0,
    redundancy: 0,
    filler: 0,
    nominalization: 0,
  }

  for (const rule of PLAIN_RULES) {
    const escaped = rule.pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const re = new RegExp(`\\b${escaped}\\b`, "gi")
    let m: RegExpExecArray | null
    while ((m = re.exec(text)) !== null) {
      counts[rule.category] += 1
      issues.push({
        id: `${m.index}-${rule.pattern}`,
        match: m[0],
        index: m.index,
        length: m[0].length,
        category: rule.category,
        replacement: matchCase(m[0], rule.replacement),
        reason: rule.reason,
      })
    }
  }

  issues.sort((a, b) => a.index - b.index)
  const deduped: PlainLanguageIssue[] = []
  let lastEnd = -1
  for (const issue of issues) {
    if (issue.index >= lastEnd) {
      deduped.push(issue)
      lastEnd = issue.index + issue.length
    }
  }

  const density = words > 0 ? (deduped.length / words) * 100 : 0
  const clarityScore = Math.max(
    10,
    Math.min(100, Math.round(100 - density * 5.5))
  )

  return {
    words,
    clarityScore: words === 0 ? 100 : clarityScore,
    counts,
    issues: deduped,
  }
}

export function applyPlainLanguageFixes(
  text: string,
  issues: PlainLanguageIssue[]
): string {
  const sorted = [...issues].sort((a, b) => b.index - a.index)
  let updated = text
  for (const issue of sorted) {
    const before = updated.slice(0, issue.index)
    const after = updated.slice(issue.index + issue.length)
    updated = `${before}${issue.replacement}${after}`
  }
  return updated
    .replace(/ {2,}/g, " ")
    .replace(/ ([.,!?;:])/g, "$1")
    .trim()
}

export interface RepetitionEcho {
  word: string
  positions: number[]
  minGap: number
}

export interface RepetitiveWordsReport {
  totalWords: number
  doubledWords: Array<{ word: string; position: number }>
  proximityEchoes: RepetitionEcho[]
  repeatedSentenceStarters: Array<{ starter: string; count: number }>
  overusedWords: Array<{ word: string; count: number }>
}

export function analyzeRepetitiveWords(
  text: string,
  windowWords = 20
): RepetitiveWordsReport {
  const tokens = (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(Boolean)
  const doubledWords: Array<{ word: string; position: number }> = []
  const positionsMap = new Map<string, number[]>()

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i]
    if (i > 0 && tokens[i - 1] === word) {
      doubledWords.push({ word, position: i + 1 })
    }
    if (word.length >= 3 && !EXTENDED_STOPWORDS.has(word)) {
      const list = positionsMap.get(word) ?? []
      list.push(i)
      positionsMap.set(word, list)
    }
  }

  const proximityEchoes: RepetitionEcho[] = []
  const overusedWords: Array<{ word: string; count: number }> = []

  for (const [word, positions] of positionsMap.entries()) {
    if (positions.length >= 3) {
      overusedWords.push({ word, count: positions.length })
    }
    if (positions.length >= 2) {
      let minGap = Infinity
      for (let i = 1; i < positions.length; i++) {
        const gap = positions[i] - positions[i - 1]
        if (gap < minGap) minGap = gap
      }
      if (minGap <= windowWords) {
        proximityEchoes.push({ word, positions, minGap })
      }
    }
  }

  proximityEchoes.sort((a, b) => a.minGap - b.minGap || b.positions.length - a.positions.length)
  overusedWords.sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))

  const starterCounts = new Map<string, number>()
  for (const s of extractSentences(text)) {
    const first = (s.match(/^[a-zA-Z0-9]+/)?.[0] ?? "").toLowerCase()
    if (first) {
      starterCounts.set(first, (starterCounts.get(first) ?? 0) + 1)
    }
  }
  const repeatedSentenceStarters = Array.from(starterCounts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([starter, count]) => ({ starter, count }))

  return {
    totalWords: tokens.length,
    doubledWords,
    proximityEchoes: proximityEchoes.slice(0, 20),
    repeatedSentenceStarters,
    overusedWords: overusedWords.slice(0, 12),
  }
}

const PRONOUN_STARTERS = new Set([
  "i",
  "we",
  "you",
  "they",
  "he",
  "she",
  "it",
  "this",
  "that",
  "these",
  "those",
])
const ARTICLE_STARTERS = new Set(["a", "an", "the"])
const PREPOSITION_STARTERS = new Set([
  "in",
  "on",
  "at",
  "by",
  "for",
  "with",
  "from",
  "to",
  "during",
  "before",
  "after",
  "under",
  "over",
  "between",
  "through",
  "without",
])

const TRANSITION_GROUPS: Record<string, string[]> = {
  Additive: [
    "additionally",
    "also",
    "besides",
    "furthermore",
    "in addition",
    "moreover",
  ],
  Contrast: [
    "although",
    "but",
    "conversely",
    "despite",
    "even though",
    "however",
    "instead",
    "nevertheless",
    "on the other hand",
    "yet",
  ],
  "Cause & Effect": [
    "accordingly",
    "as a result",
    "because",
    "consequently",
    "hence",
    "since",
    "therefore",
    "thus",
  ],
  Sequence: [
    "finally",
    "first",
    "lastly",
    "meanwhile",
    "next",
    "second",
    "subsequently",
    "then",
  ],
  "Example & Summary": [
    "for example",
    "for instance",
    "in conclusion",
    "in short",
    "namely",
    "specifically",
    "to summarize",
  ],
}

export interface SentenceVarietyReport {
  sentences: Array<{
    index: number
    words: number
    bucket: "Short" | "Medium" | "Long" | "Marathon"
    openerType: string
    preview: string
  }>
  paragraphs: number
  minWords: number
  maxWords: number
  avgWords: number
  stdDevWords: number
  burstiness: number
  buckets: {
    short: number
    medium: number
    long: number
    marathon: number
  }
  openerBreakdown: Array<{ type: string; count: number }>
  transitionsFound: Array<{ group: string; phrases: string[]; count: number }>
}

export function analyzeSentenceVariety(text: string): SentenceVarietyReport {
  const rawSentences = extractSentences(text)
  const paragraphs = extractParagraphs(text).length
  const transitionSet = new Set(
    Object.values(TRANSITION_GROUPS)
      .flat()
      .map((p) => p.split(" ")[0])
  )

  const openerCounts = new Map<string, number>()
  const buckets = { short: 0, medium: 0, long: 0, marathon: 0 }

  const analyzed = rawSentences.map((sentence, idx) => {
    const words = extractWords(sentence).length
    const bucket: "Short" | "Medium" | "Long" | "Marathon" =
      words <= 8
        ? "Short"
        : words <= 20
          ? "Medium"
          : words <= 35
            ? "Long"
            : "Marathon"
    if (bucket === "Short") buckets.short += 1
    else if (bucket === "Medium") buckets.medium += 1
    else if (bucket === "Long") buckets.long += 1
    else buckets.marathon += 1

    const first = (sentence.match(/^[a-zA-Z]+/)?.[0] ?? "").toLowerCase()
    const openerType = PRONOUN_STARTERS.has(first)
      ? "Pronoun / Demonstrative"
      : ARTICLE_STARTERS.has(first)
        ? "Article"
        : transitionSet.has(first)
          ? "Transition / Conjunction"
          : PREPOSITION_STARTERS.has(first)
            ? "Preposition"
            : "Noun / Verb / Other"
    openerCounts.set(openerType, (openerCounts.get(openerType) ?? 0) + 1)

    return {
      index: idx + 1,
      words,
      bucket,
      openerType,
      preview: sentence.length > 90 ? `${sentence.slice(0, 87)}...` : sentence,
    }
  })

  const lengths = analyzed.map((s) => s.words)
  const n = lengths.length
  const avgWords = n > 0 ? lengths.reduce((a, b) => a + b, 0) / n : 0
  const variance =
    n > 0
      ? lengths.reduce((sum, len) => sum + Math.pow(len - avgWords, 2), 0) / n
      : 0
  const stdDevWords = Math.sqrt(variance)

  const lower = text.toLowerCase()
  const transitionsFound = Object.entries(TRANSITION_GROUPS).map(
    ([group, list]) => {
      const hits: string[] = []
      let total = 0
      for (const phrase of list) {
        const re = new RegExp(
          `\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
          "g"
        )
        const count = lower.match(re)?.length ?? 0
        if (count > 0) {
          hits.push(phrase)
          total += count
        }
      }
      return { group, phrases: hits, count: total }
    }
  )

  return {
    sentences: analyzed,
    paragraphs,
    minWords: n > 0 ? Math.min(...lengths) : 0,
    maxWords: n > 0 ? Math.max(...lengths) : 0,
    avgWords: roundTo(avgWords),
    stdDevWords: roundTo(stdDevWords),
    burstiness: avgWords > 0 ? roundTo(stdDevWords / avgWords, 2) : 0,
    buckets,
    openerBreakdown: Array.from(openerCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({ type, count })),
    transitionsFound,
  }
}

const COMMON_TYPOS: Record<string, string> = {
  teh: "the",
  recieve: "receive",
  seperate: "separate",
  occured: "occurred",
  definately: "definitely",
  untill: "until",
  wich: "which",
  accomodate: "accommodate",
  acheive: "achieve",
  enviroment: "environment",
  goverment: "government",
  independant: "independent",
  neccessary: "necessary",
  occassion: "occasion",
  priviledge: "privilege",
  publically: "publicly",
  refered: "referred",
  sucessful: "successful",
  tommorow: "tomorrow",
  wierd: "weird",
  thier: "their",
  beleive: "believe",
  calender: "calendar",
  commited: "committed",
  concious: "conscious",
  existance: "existence",
  febuary: "February",
  grammer: "grammar",
  happend: "happened",
  immediatly: "immediately",
  knowlege: "knowledge",
  maintainance: "maintenance",
  noticable: "noticeable",
  perserverance: "perseverance",
  recomend: "recommend",
  rythm: "rhythm",
  speach: "speech",
  truely: "truly",
}

const US_UK_PAIRS: Array<[string, string]> = [
  ["color", "colour"],
  ["favorite", "favourite"],
  ["honor", "honour"],
  ["behavior", "behaviour"],
  ["flavor", "flavour"],
  ["center", "centre"],
  ["meter", "metre"],
  ["theater", "theatre"],
  ["analyze", "analyse"],
  ["organize", "organise"],
  ["optimize", "optimise"],
  ["customize", "customise"],
  ["defense", "defence"],
  ["license", "licence"],
  ["catalog", "catalogue"],
  ["gray", "grey"],
  ["labeled", "labelled"],
  ["traveling", "travelling"],
]

const AN_EXCEPTIONS = new Set(["hour", "hours", "honest", "honor", "heir"])
const A_CONSONANT_VOWEL_PREFIXES = [
  "uni",
  "use",
  "user",
  "util",
  "euro",
  "one",
  "once",
]

export interface ProofreadIssue {
  id: string
  kind: "Typo" | "Repeated Word" | "Article" | "Spacing" | "Consistency" | "Bracket"
  excerpt: string
  suggestion: string
  detail: string
}

export interface ProofreadReport {
  issueCount: number
  usCount: number
  ukCount: number
  mixedLocale: boolean
  issues: ProofreadIssue[]
}

export function checkTyposAndConsistency(text: string): ProofreadReport {
  const issues: ProofreadIssue[] = []

  const repeatedRe = /\b([a-zA-Z]+)\s+\1\b/gi
  let m: RegExpExecArray | null
  while ((m = repeatedRe.exec(text)) !== null) {
    issues.push({
      id: `dup-${m.index}`,
      kind: "Repeated Word",
      excerpt: m[0],
      suggestion: m[1],
      detail: `Duplicated adjacent word "${m[1]}"`,
    })
  }

  const wordRe = /\b[a-zA-Z]+\b/g
  while ((m = wordRe.exec(text)) !== null) {
    const lower = m[0].toLowerCase()
    const correction = COMMON_TYPOS[lower]
    if (correction) {
      issues.push({
        id: `typo-${m.index}`,
        kind: "Typo",
        excerpt: m[0],
        suggestion: matchCase(m[0], correction),
        detail: `Common misspelling "${m[0]}" → "${correction}"`,
      })
    }
  }

  const articleRe = /\b(a|an)\s+([a-zA-Z]+)/gi
  while ((m = articleRe.exec(text)) !== null) {
    const art = m[1].toLowerCase()
    const next = m[2].toLowerCase()
    const startsVowelSound =
      AN_EXCEPTIONS.has(next) ||
      (/^[aeiou]/i.test(next) &&
        !A_CONSONANT_VOWEL_PREFIXES.some((p) => next.startsWith(p)))
    if (art === "a" && startsVowelSound) {
      issues.push({
        id: `art-${m.index}`,
        kind: "Article",
        excerpt: m[0],
        suggestion: `${matchCase(m[1], "an")} ${m[2]}`,
        detail: `Use "an" before "${m[2]}"`,
      })
    } else if (art === "an" && !startsVowelSound) {
      issues.push({
        id: `art-${m.index}`,
        kind: "Article",
        excerpt: m[0],
        suggestion: `${matchCase(m[1], "a")} ${m[2]}`,
        detail: `Use "a" before "${m[2]}"`,
      })
    }
  }

  if (/ {2,}/.test(text)) {
    issues.push({
      id: "spacing-double",
      kind: "Spacing",
      excerpt: "Multiple spaces",
      suggestion: "Single space",
      detail: "Consecutive spaces found",
    })
  }
  if (/ [.,!?;:]/.test(text)) {
    issues.push({
      id: "spacing-punct",
      kind: "Spacing",
      excerpt: "Space before punctuation",
      suggestion: "Attach punctuation directly",
      detail: "Unexpected space before punctuation mark",
    })
  }

  let usCount = 0
  let ukCount = 0
  const usHits: string[] = []
  const ukHits: string[] = []
  for (const [us, uk] of US_UK_PAIRS) {
    const usMatch = text.match(new RegExp(`\\b${us}\\b`, "gi"))
    const ukMatch = text.match(new RegExp(`\\b${uk}\\b`, "gi"))
    if (usMatch) {
      usCount += usMatch.length
      usHits.push(us)
    }
    if (ukMatch) {
      ukCount += ukMatch.length
      ukHits.push(uk)
    }
  }
  const mixedLocale = usCount > 0 && ukCount > 0
  if (mixedLocale) {
    issues.push({
      id: "locale-mix",
      kind: "Consistency",
      excerpt: `US (${usHits.slice(0, 3).join(", ")}) + UK (${ukHits.slice(0, 3).join(", ")})`,
      suggestion: usCount >= ukCount ? "Standardize to US" : "Standardize to UK",
      detail: "Mixed US and UK spelling variants in the same text",
    })
  }

  const stack: string[] = []
  const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}" }
  const closers = new Set([")", "]", "}"])
  for (const ch of text) {
    if (pairs[ch]) stack.push(pairs[ch])
    else if (closers.has(ch)) {
      if (stack.pop() !== ch) {
        issues.push({
          id: "bracket-mismatch",
          kind: "Bracket",
          excerpt: ch,
          suggestion: "Balance brackets",
          detail: `Unmatched closing "${ch}"`,
        })
        break
      }
    }
  }
  if (stack.length > 0) {
    issues.push({
      id: "bracket-unclosed",
      kind: "Bracket",
      excerpt: stack.join(" "),
      suggestion: `Add closing ${stack.join("")}`,
      detail: "Unclosed opening bracket or parenthesis",
    })
  }

  return {
    issueCount: issues.length,
    usCount,
    ukCount,
    mixedLocale,
    issues,
  }
}

export function autoFixTypos(text: string): string {
  let out = text
  out = out.replace(/\b([a-zA-Z]+)\s+\1\b/gi, "$1")
  out = out.replace(/\b[a-zA-Z]+\b/g, (word) => {
    const fix = COMMON_TYPOS[word.toLowerCase()]
    return fix ? matchCase(word, fix) : word
  })
  out = out.replace(/ {2,}/g, " ")
  out = out.replace(/ ([.,!?;:])/g, "$1")
  return out
}

const AMBIGUOUS_LINK_PHRASES = [
  "click here",
  "read more",
  "learn more",
  "tap here",
  "here",
  "more info",
]

const INCLUSIVE_TERMS: Array<{ term: string; suggestion: string }> = [
  { term: "blacklist", suggestion: "blocklist / denylist" },
  { term: "whitelist", suggestion: "allowlist" },
  { term: "sanity check", suggestion: "confidence check / quick check" },
  { term: "master", suggestion: "primary / main" },
  { term: "slave", suggestion: "replica / worker" },
  { term: "manpower", suggestion: "workforce / staffing" },
]

export interface AccessibilityIssue {
  category:
    | "Readability (WCAG AAA)"
    | "Ambiguous CTA"
    | "ALL CAPS"
    | "Unexpanded Acronym"
    | "Inclusive Language"
    | "Screen Reader Symbols"
  severity: "warning" | "info"
  excerpt: string
  recommendation: string
}

export interface TextAccessibilityReport {
  score: number
  gradeLevel: number
  wcagAaaPass: boolean
  issues: AccessibilityIssue[]
}

export function analyzeTextAccessibility(
  text: string
): TextAccessibilityReport {
  const readability = analyzeReadability(text)
  const issues: AccessibilityIssue[] = []
  const wcagAaaPass =
    readability.words === 0 || readability.fleschKincaidGrade <= 9

  if (readability.words > 0 && !wcagAaaPass) {
    issues.push({
      category: "Readability (WCAG AAA)",
      severity: "warning",
      excerpt: `Grade ${readability.fleschKincaidGrade}`,
      recommendation:
        "WCAG 3.1.5 targets lower secondary reading level (≤ Grade 9). Shorten long sentences or swap complex words.",
    })
  }

  for (const phrase of AMBIGUOUS_LINK_PHRASES) {
    if (phrase === "here") continue
    const re = new RegExp(`\\b${phrase}\\b`, "gi")
    if (re.test(text)) {
      issues.push({
        category: "Ambiguous CTA",
        severity: "warning",
        excerpt: phrase,
        recommendation:
          'Screen readers announce links out of context. Replace vague CTAs with descriptive text (e.g., "Download pricing PDF").',
      })
    }
  }

  const allCaps = Array.from(
    new Set(text.match(/\b[A-Z]{5,}\b/g) ?? [])
  )
  if (allCaps.length > 0) {
    issues.push({
      category: "ALL CAPS",
      severity: "info",
      excerpt: allCaps.slice(0, 5).join(", "),
      recommendation:
        "All-caps words can be read letter-by-letter by screen readers and reduce scannability. Prefer sentence case with CSS styling.",
    })
  }

  const acronyms = Array.from(
    new Set(text.match(/\b[A-Z]{2,4}\b/g) ?? [])
  ).filter((acr) => !["HTML", "CSS", "URL", "PDF", "FAQ", "USA", "UK"].includes(acr))
  for (const acr of acronyms) {
    const hasExpansion = new RegExp(`\\(${acr}\\)|${acr}\\s*\\([^)]+\\)`).test(
      text
    )
    if (!hasExpansion) {
      issues.push({
        category: "Unexpanded Acronym",
        severity: "info",
        excerpt: acr,
        recommendation: `Define "${acr}" on first use (WCAG 3.1.4 Abbreviations).`,
      })
    }
  }

  for (const item of INCLUSIVE_TERMS) {
    if (new RegExp(`\\b${item.term}\\b`, "i").test(text)) {
      issues.push({
        category: "Inclusive Language",
        severity: "info",
        excerpt: item.term,
        recommendation: `Consider "${item.suggestion}".`,
      })
    }
  }

  const symbolRuns = text.match(/[^\p{L}\p{N}\s.,!?;:'"()/-]{3,}/gu) ?? []
  if (symbolRuns.length > 0 && symbolRuns[0]) {
    issues.push({
      category: "Screen Reader Symbols",
      severity: "warning",
      excerpt: symbolRuns[0],
      recommendation:
        "Repeated symbols/emojis are read aloud individually by assistive tech; keep to 1–2 icons or hide decorative symbols.",
    })
  }

  const deductions = issues.reduce(
    (sum, item) => sum + (item.severity === "warning" ? 14 : 6),
    0
  )
  return {
    score: text.trim() ? Math.max(20, 100 - deductions) : 100,
    gradeLevel: readability.fleschKincaidGrade,
    wcagAaaPass,
    issues,
  }
}

const HEDGING_TERMS = new Set([
  "maybe",
  "perhaps",
  "might",
  "could",
  "possibly",
  "seem",
  "seems",
  "appear",
  "appears",
  "somewhat",
  "arguably",
  "generally",
  "often",
])

const ASSERTIVE_TERMS = new Set([
  "must",
  "always",
  "never",
  "clearly",
  "definitely",
  "proven",
  "guaranteed",
  "certainly",
  "undoubtedly",
  "essential",
  "critical",
])

const BOILERPLATE_PHRASES = [
  "delve into",
  "it is worth noting",
  "it's worth noting",
  "in today's fast-paced",
  "tapestry of",
  "testament to",
  "in conclusion",
  "moreover",
  "furthermore",
  "realm of",
  "pivotal role",
]

export interface StylometryReport {
  words: number
  sentences: number
  avgSentenceLength: number
  burstinessCv: number
  typeTokenRatio: number
  hapaxRatio: number
  formalityScore: number
  toneLabel: "Formal / Analytical" | "Conversational" | "Balanced" | "Hedged"
  hedgingCount: number
  assertiveCount: number
  boilerplateHits: string[]
}

export function analyzeTextStylometry(text: string): StylometryReport {
  const words = (text.toLowerCase().match(/[a-z0-9'’-]+/g) ?? []).filter(Boolean)
  const sentences = extractSentences(text)
  const wordCount = words.length

  if (wordCount === 0) {
    return {
      words: 0,
      sentences: 0,
      avgSentenceLength: 0,
      burstinessCv: 0,
      typeTokenRatio: 0,
      hapaxRatio: 0,
      formalityScore: 50,
      toneLabel: "Balanced",
      hedgingCount: 0,
      assertiveCount: 0,
      boilerplateHits: [],
    }
  }

  const freq = new Map<string, number>()
  let contractions = 0
  let firstSecondPerson = 0
  let longWords = 0
  let hedgingCount = 0
  let assertiveCount = 0

  for (const w of words) {
    freq.set(w, (freq.get(w) ?? 0) + 1)
    if (w.includes("'") || w.includes("’")) contractions += 1
    if (["i", "we", "you", "my", "our", "your"].includes(w)) {
      firstSecondPerson += 1
    }
    if (w.length >= 7) longWords += 1
    if (HEDGING_TERMS.has(w)) hedgingCount += 1
    if (ASSERTIVE_TERMS.has(w)) assertiveCount += 1
  }

  const unique = freq.size
  let hapax = 0
  for (const count of freq.values()) {
    if (count === 1) hapax += 1
  }

  const lengths = sentences.map((s) => extractWords(s).length)
  const avgLen =
    lengths.length > 0
      ? lengths.reduce((a, b) => a + b, 0) / lengths.length
      : wordCount
  const variance =
    lengths.length > 0
      ? lengths.reduce((sum, l) => sum + Math.pow(l - avgLen, 2), 0) /
        lengths.length
      : 0
  const burstinessCv = avgLen > 0 ? Math.sqrt(variance) / avgLen : 0

  const longRatio = longWords / wordCount
  const casualRatio = (contractions + firstSecondPerson) / wordCount
  const formalityScore = Math.max(
    5,
    Math.min(98, Math.round(55 + longRatio * 90 - casualRatio * 180))
  )

  const lower = text.toLowerCase()
  const boilerplateHits = BOILERPLATE_PHRASES.filter((phrase) =>
    lower.includes(phrase)
  )

  const toneLabel: StylometryReport["toneLabel"] =
    hedgingCount > assertiveCount + 1
      ? "Hedged"
      : formalityScore >= 68
        ? "Formal / Analytical"
        : formalityScore <= 42
          ? "Conversational"
          : "Balanced"

  return {
    words: wordCount,
    sentences: sentences.length,
    avgSentenceLength: roundTo(avgLen),
    burstinessCv: roundTo(burstinessCv, 2),
    typeTokenRatio: roundTo((unique / wordCount) * 100),
    hapaxRatio: roundTo((hapax / Math.max(1, unique)) * 100),
    formalityScore,
    toneLabel,
    hedgingCount,
    assertiveCount,
    boilerplateHits,
  }
}
