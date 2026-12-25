export interface JsonRepair {
  output: string
  fixes: Array<{ line: number; message: string }>
}

const CLOSERS: Record<string, string> = { "{": "}", "[": "]" }

const QUOTES: Record<string, string[]> = {
  '"': ['"'],
  "'": ["'"],
  "`": ["`"],
  "\u201c": ["\u201d", "\u201c"],
  "\u2018": ["\u2019", "\u2018"],
}

const WORDS: Record<string, string> = {
  true: "true",
  false: "false",
  null: "null",
  True: "true",
  False: "false",
  None: "null",
  undefined: "null",
  NaN: "null",
  Infinity: "null",
}

export function repairJson(input: string, indent = 2): JsonRepair {
  const fixes: JsonRepair["fixes"] = []
  let text = input.replace(/^\uFEFF/, "")
  let i = 0
  let lineOffset = 0

  const fence = text.match(
    /```(?:json[c5l]?|javascript|js)?[ \t]*\n([\s\S]*?)(?:```|$)/i
  )
  if (fence) {
    lineOffset =
      text.slice(0, text.indexOf(fence[1], fence.index)).split("\n").length - 1
    text = fence[1]
    fixes.push({ line: 1, message: "Removed the Markdown code fence" })
  }

  const lineAt = (index: number) =>
    lineOffset + text.slice(0, index).split("\n").length
  const note = (message: string, index = i) => {
    const line = lineAt(index)
    if (!fixes.some((fix) => fix.line === line && fix.message === message)) {
      fixes.push({ line, message })
    }
  }

  const skip = () => {
    for (;;) {
      while (i < text.length && /[\s\u00a0]/.test(text[i])) i++
      if (text.startsWith("//", i) || text[i] === "#") {
        note("Removed a comment")
        const end = text.indexOf("\n", i)
        i = end === -1 ? text.length : end
      } else if (text.startsWith("/*", i)) {
        note("Removed a comment")
        const end = text.indexOf("*/", i + 2)
        i = end === -1 ? text.length : end + 2
      } else {
        return
      }
    }
  }

  const readString = (): string => {
    const open = text[i]
    const start = i
    const closers = QUOTES[open]
    if (open !== '"') note("Changed quotes to double quotes")
    i++
    let out = ""
    while (i < text.length) {
      const ch = text[i]
      if (ch === "\\") {
        const next = text[i + 1] ?? ""
        const unicode = text.slice(i).match(/^\\u([0-9a-fA-F]{4})/)
        const hex = text.slice(i).match(/^\\x([0-9a-fA-F]{2})/)
        if (unicode || hex) {
          out += String.fromCharCode(parseInt((unicode ?? hex)![1], 16))
          i += (unicode ?? hex)![0].length
          continue
        }
        const known: Record<string, string> = {
          n: "\n",
          r: "\r",
          t: "\t",
          b: "\b",
          f: "\f",
        }
        if (next !== "\n") out += known[next] ?? next
        if (!/["\\/bfnrtu]/.test(next)) note("Fixed an invalid escape")
        i += 2
        continue
      }
      if (closers.includes(ch)) {
        const rest = text.slice(i + 1).match(/^[\s]*(.?)/)?.[1] ?? ""
        if (
          rest === "" ||
          /[,:}\])/#+]/.test(rest) ||
          /^\s*\n/.test(text.slice(i + 1))
        ) {
          i++
          return out
        }
        if (open === '"' && /^\s*["'\w]+\s*:/.test(text.slice(i + 1))) {
          i++
          return out
        }
        note("Escaped a quote inside a string")
        out += ch
        i++
        continue
      }
      if (ch === "\n") {
        const ahead = text.slice(i + 1)
        if (/^\s*(?:["'][^"'\n]*["']\s*:|[}\]])/.test(ahead)) {
          note("Closed a string", start)
          return out.replace(/,\s*$/, "")
        }
        note("Escaped a line break inside a string")
      }
      out += ch
      i++
    }
    note("Closed a string", start)
    return out
  }

  const readValue = (): unknown => {
    skip()
    const ch = text[i]
    if (ch === undefined) {
      note("Filled a missing value with null")
      return null
    }
    if (ch === "{") return readObject()
    if (ch === "[") return readArray()
    if (ch in QUOTES) {
      let value = readString()
      for (;;) {
        const mark = i
        skip()
        if (text[i] !== "+") {
          i = mark
          return value
        }
        i++
        skip()
        if (!(text[i] in QUOTES)) return value
        note("Joined split strings")
        value += readString()
      }
    }
    const number = text
      .slice(i)
      .match(
        /^[+-]?(?:0x[\da-f]+|(?:\d[\d_]*\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?=[\s,}\]/#]|$)/i
      )
    if (number) {
      const raw = number[0]
      i += raw.length
      const valid = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(raw)
      if (valid) return new RawNumber(raw)
      note(`Rewrote the number ${raw}`)
      const clean = raw.replace(/_/g, "").replace(/^\+/, "")
      const value = clean.startsWith("-")
        ? -Number(clean.slice(1))
        : Number(clean)
      return Number.isFinite(value) ? value : null
    }
    const word = text.slice(i).match(/^[^\s,:{}[\]"']+/)?.[0]
    if (!word) {
      note("Filled a missing value with null")
      return null
    }
    const call = text
      .slice(i)
      .match(/^(ObjectId|ISODate|Date|NumberLong|NumberInt|Decimal)\(\s*/)
    if (call) {
      note(`Unwrapped ${call[1]}()`)
      i += call[0].length
      const value = readValue()
      skip()
      if (text[i] === ")") i++
      return value
    }
    if (word in WORDS) {
      i += word.length
      if (word !== WORDS[word]) note(`Changed ${word} to ${WORDS[word]}`)
      return JSON.parse(WORDS[word])
    }
    const bare = text.slice(i).match(/^[^\n,}\]]+/)?.[0] ?? word
    note("Quoted a bare value")
    i += bare.length
    return bare.trim()
  }

  const readKey = (): string => {
    if (text[i] in QUOTES) return readString()
    const key = text.slice(i).match(/^[^\s:,{}[\]]+/)?.[0] ?? ""
    note("Quoted a key")
    i += key.length
    return key
  }

  const readItems = (open: "{" | "[", readItem: () => boolean) => {
    const close = CLOSERS[open]
    const start = i
    i++
    let afterComma = false
    for (;;) {
      skip()
      const ch = text[i]
      if (ch === undefined) {
        note(`Added a missing ${close}`, start)
        return
      }
      if (ch === close) {
        if (afterComma) note("Removed a trailing comma")
        i++
        return
      }
      if (ch === "}" || ch === "]") {
        note(`Added a missing ${close}`, start)
        return
      }
      if (ch === ",") {
        note("Removed an extra comma")
        i++
        continue
      }
      if (text.startsWith("...", i)) {
        note("Removed an ellipsis")
        i += 3
        continue
      }
      const before = i
      if (!readItem() || i === before) i++
      const valueEnd = i
      skip()
      if (text[i] === ",") {
        i++
        afterComma = true
      } else {
        afterComma = false
        if (text[i] === ";") {
          note("Changed ; to ,")
          i++
        } else if (text[i] !== undefined && !/[}\]]/.test(text[i])) {
          note("Added a missing comma", valueEnd)
        }
      }
    }
  }

  const readObject = (): Map<string, unknown> => {
    const out = new Map<string, unknown>()
    readItems("{", () => {
      const key = readKey()
      skip()
      if (text[i] === ":") i++
      else if (text[i] === "=") {
        note("Changed = to :")
        i += text[i + 1] === ">" ? 2 : 1
      } else {
        note("Added a missing colon")
      }
      skip()
      if (text[i] === "," || text[i] === "}") {
        note("Filled a missing value with null")
        out.set(key, null)
        return true
      }
      out.set(key, readValue())
      return true
    })
    return out
  }

  const readArray = (): unknown[] => {
    const out: unknown[] = []
    readItems("[", () => {
      out.push(readValue())
      return true
    })
    return out
  }

  skip()
  if (!/[{["'`\u201c\u2018\d-]/.test(text[i] ?? "")) {
    const start = text.slice(i).search(/[{[]/)
    if (start > 0) {
      const lead = text.slice(i, i + start).trim()
      if (!(lead in WORDS)) {
        note("Removed text before the JSON")
        i += start
      }
    }
  }
  if (i >= text.length) throw new Error("There is no JSON to repair")

  const values = [readValue()]
  for (;;) {
    skip()
    if (text[i] === "," || text[i] === ";") {
      i++
      continue
    }
    if (text[i] === "{" || text[i] === "[") {
      values.push(readValue())
      continue
    }
    if (i < text.length) note("Removed text after the JSON")
    break
  }
  if (values.length > 1) note("Wrapped several values in one array", 0)
  return {
    output: write(values.length > 1 ? values : values[0], indent),
    fixes: fixes.sort((a, b) => a.line - b.line),
  }
}

class RawNumber {
  constructor(readonly text: string) {}
}

function write(value: unknown, indent: number, depth = 0): string {
  if (value instanceof RawNumber) return value.text
  const isMap = value instanceof Map
  if (!isMap && !Array.isArray(value)) return JSON.stringify(value)
  const pad = indent ? `\n${" ".repeat(indent * (depth + 1))}` : ""
  const end = indent ? `\n${" ".repeat(indent * depth)}` : ""
  const items = isMap
    ? [...value].map(
        ([key, item]) =>
          `${JSON.stringify(key)}:${indent ? " " : ""}${write(item, indent, depth + 1)}`
      )
    : value.map((item) => write(item, indent, depth + 1))
  const [open, close] = isMap ? ["{", "}"] : ["[", "]"]
  return items.length
    ? `${open}${items.map((item) => pad + item).join(",")}${end}${close}`
    : open + close
}
