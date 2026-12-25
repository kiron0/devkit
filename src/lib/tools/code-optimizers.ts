import { parseJsonLossless, sortJsonKeys } from "@/lib/tools/json-xml"

export interface MinifyResult {
  output: string
  originalBytes: number
  minifiedBytes: number
  savedPercent: number
  error?: string
}

function makeResult(
  original: string,
  output: string,
  error?: string
): MinifyResult {
  const originalBytes = new TextEncoder().encode(original).length
  const minifiedBytes = new TextEncoder().encode(output).length
  const savedPercent =
    originalBytes > 0 && !error
      ? Math.max(
          0,
          Math.round(((originalBytes - minifiedBytes) / originalBytes) * 1000) /
            10
        )
      : 0
  return { output, originalBytes, minifiedBytes, savedPercent, error }
}

const CSS_TOKEN_RE =
  /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|url\(\s*[^"'\s)][^)]*\)|[#@]\{[^{}]*\}/gi

const ZERO_LENGTH_RE =
  /(^|[\s,/])([+-]?)0*(?:\.0+)?0(?:px|r?em|ex|ch|v[wh]|vmin|vmax|pt|pc|in|cm|mm|q)(?=$|[\s,/!])/gi

function outsideParens(
  input: string,
  transform: (part: string) => string
): string {
  let out = ""
  let depth = 0
  let part = ""
  for (const ch of input) {
    if (ch === "(" || ch === "[") {
      if (depth === 0) {
        out += transform(part)
        part = ""
      }
      depth++
    }
    part += ch
    if ((ch === ")" || ch === "]") && depth > 0) {
      depth--
      if (depth === 0) {
        out += part
        part = ""
      }
    }
  }
  return out + (depth === 0 ? transform(part) : part)
}

function minifyCssPrelude(raw: string): string {
  const prelude = raw.trim().replace(/\s+/g, " ")
  if (prelude.startsWith("@")) {
    return prelude
      .replace(/\s*([,:])\s*/g, "$1")
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
  }
  return outsideParens(prelude, (part) => part.replace(/\s*([,>~+])\s*/g, "$1"))
}

function minifyCssDeclaration(raw: string, shortenZeroUnits: boolean): string {
  const declaration = raw.trim()
  if (!declaration) return ""
  if (declaration.startsWith("@")) return declaration.replace(/\s+/g, " ")
  const colon = declaration.indexOf(":")
  if (colon === -1) return declaration.replace(/\s+/g, " ")
  const property = declaration.slice(0, colon).trim()
  const value = declaration.slice(colon + 1).trim()
  if (property.startsWith("--")) return `${property}:${value || " "}`
  const compact = value
    .replace(/\s+/g, " ")
    .replace(/\s*,\s*/g, ",")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s*!\s*important/gi, "!important")
  const shortened =
    shortenZeroUnits && !/^(-webkit-)?flex/i.test(property)
      ? outsideParens(compact, (part) => part.replace(ZERO_LENGTH_RE, "$10"))
      : compact
  return `${property}:${shortened}`
}

export function minifyCssCode(
  css: string,
  shortenZeroUnits = true
): MinifyResult {
  if (!css.trim()) return makeResult(css, "")

  const kept: string[] = []
  const masked = css.replace(CSS_TOKEN_RE, (token) => {
    if (token.startsWith("/*")) {
      return token.startsWith("/*!")
        ? `\uE000${kept.push(token) - 1}\uE001`
        : " "
    }
    return `\uE000${kept.push(token) - 1}\uE001`
  })

  let out = ""
  let segment = ""
  let depth = 0
  for (const ch of masked) {
    if (ch === "(" || ch === "[") depth++
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1)
    if (depth > 0 || !"{};".includes(ch)) {
      segment += ch
      continue
    }
    if (ch === "{") {
      out += `${minifyCssPrelude(segment)}{`
    } else {
      out += minifyCssDeclaration(segment, shortenZeroUnits)
      if (ch === "}") out = `${out.replace(/;$/, "")}}`
      else if (out && !/[{};]$/.test(out)) out += ";"
    }
    segment = ""
  }
  out += minifyCssDeclaration(segment, shortenZeroUnits)

  const restored = out
    .replace(/\uE000(\d+)\uE001/g, (_, idx) => kept[Number(idx)])
    .trim()

  return makeResult(css, restored)
}

type JsTokenKind = "word" | "string" | "template" | "regex" | "punct"

interface JsToken {
  kind: JsTokenKind
  text: string
  newlineBefore: boolean
  spaceBefore: boolean
}

const REGEX_PRECEDING_WORDS = new Set([
  "await",
  "case",
  "delete",
  "do",
  "else",
  "in",
  "instanceof",
  "new",
  "of",
  "return",
  "throw",
  "typeof",
  "void",
  "yield",
])

const PUNCTUATORS = [
  ">>>=",
  "...",
  "===",
  "!==",
  "**=",
  "<<=",
  ">>=",
  ">>>",
  "&&=",
  "||=",
  "??=",
  "=>",
  "==",
  "!=",
  "<=",
  ">=",
  "&&",
  "||",
  "??",
  "?.",
  "++",
  "--",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "<<",
  ">>",
  "**",
]

const WORD_RE = /[\p{L}\p{N}_$#\\@\u200c\u200d]/u

function readQuoted(js: string, start: number): number {
  const quote = js[start]
  let i = start + 1
  while (i < js.length && js[i] !== quote && js[i] !== "\n") {
    i += js[i] === "\\" ? 2 : 1
  }
  return Math.min(js.length, i + 1)
}

function readTemplate(js: string, start: number): number {
  let i = start + 1
  while (i < js.length) {
    if (js[i] === "\\") {
      i += 2
    } else if (js[i] === "`") {
      return i + 1
    } else if (js[i] === "$" && js[i + 1] === "{") {
      i = readTemplateExpression(js, i + 2)
    } else {
      i++
    }
  }
  return js.length
}

function readTemplateExpression(js: string, start: number): number {
  let depth = 1
  let i = start
  while (i < js.length) {
    const ch = js[i]
    if (ch === "`") {
      i = readTemplate(js, i)
      continue
    }
    if (ch === "'" || ch === '"') {
      i = readQuoted(js, i)
      continue
    }
    if (ch === "/" && js[i + 1] === "*") {
      const end = js.indexOf("*/", i + 2)
      i = end === -1 ? js.length : end + 2
      continue
    }
    i++
    if (ch === "{") depth++
    else if (ch === "}" && --depth === 0) return i
  }
  return js.length
}

function readRegex(js: string, start: number): number {
  let i = start + 1
  let inClass = false
  while (i < js.length && js[i] !== "\n") {
    if (js[i] === "\\") {
      i += 2
      continue
    }
    if (js[i] === "[") inClass = true
    else if (js[i] === "]") inClass = false
    else if (js[i] === "/" && !inClass) {
      i++
      while (i < js.length && /[a-z]/i.test(js[i])) i++
      return i
    }
    i++
  }
  return i
}

function allowsRegex(prev: JsToken | undefined): boolean {
  if (!prev) return true
  if (prev.kind === "word") return REGEX_PRECEDING_WORDS.has(prev.text)
  if (prev.kind !== "punct") return false
  return ![")", "]", "}", "++", "--"].includes(prev.text)
}

function tokenizeJs(js: string): JsToken[] {
  const tokens: JsToken[] = []
  let i = 0
  let newlineBefore = false
  let spaceBefore = false
  const push = (kind: JsTokenKind, end: number) => {
    tokens.push({ kind, text: js.slice(i, end), newlineBefore, spaceBefore })
    newlineBefore = false
    spaceBefore = false
    i = end
  }

  if (js.startsWith("#!")) {
    const end = js.indexOf("\n")
    push("template", end === -1 ? js.length : end)
  }

  while (i < js.length) {
    const ch = js[i]
    if (/\s/.test(ch)) {
      if (ch === "\n" || ch === "\u2028" || ch === "\u2029")
        newlineBefore = true
      spaceBefore = true
      i++
    } else if (ch === "/" && js[i + 1] === "/") {
      const end = js.indexOf("\n", i)
      i = end === -1 ? js.length : end
      spaceBefore = true
    } else if (ch === "/" && js[i + 1] === "*") {
      const end = js.indexOf("*/", i + 2)
      const stop = end === -1 ? js.length : end + 2
      if (js[i + 2] === "!") {
        push("template", stop)
      } else {
        if (js.slice(i, stop).includes("\n")) newlineBefore = true
        spaceBefore = true
        i = stop
      }
    } else if (ch === "'" || ch === '"') {
      push("string", readQuoted(js, i))
    } else if (ch === "`") {
      push("template", readTemplate(js, i))
    } else if (ch === "/" && allowsRegex(tokens[tokens.length - 1])) {
      push("regex", readRegex(js, i))
    } else if (WORD_RE.test(ch) || (ch === "." && /\d/.test(js[i + 1] ?? ""))) {
      let end = i + 1
      const numeric = /[\d.]/.test(ch)
      while (
        end < js.length &&
        (WORD_RE.test(js[end]) ||
          (numeric &&
            (js[end] === "." ||
              (/[+-]/.test(js[end]) &&
                /e/i.test(js[end - 1]) &&
                !/^0x/i.test(js.slice(i, end))))))
      ) {
        end++
      }
      push("word", end)
    } else {
      const op = PUNCTUATORS.find((candidate) => js.startsWith(candidate, i))
      push("punct", i + (op?.length ?? 1))
    }
  }
  return tokens
}

function newlineMatters(prev: JsToken, next: JsToken): boolean {
  if (next.text === "++" || next.text === "--") return true
  if (prev.kind === "punct" && ![")", "]", "}", "++", "--"].includes(prev.text))
    return false
  if (next.kind === "punct" && !["{", "(", "[", "!", "~"].includes(next.text))
    return false
  return true
}

function spaceMatters(prev: JsToken, next: JsToken): boolean {
  const last = prev.text[prev.text.length - 1]
  const first = next.text[0]
  if (prev.kind === "word" || prev.kind === "regex") {
    if (next.kind === "word") return true
    if (/^\d+$/.test(prev.text) && first === ".") return true
  }
  if (last === first && (last === "+" || last === "-")) return true
  if (last === "/" && first === "/") return true
  if (last === "<" && first === "!") return true
  return last === "-" && first === ">"
}

export function minifyJsCode(js: string): MinifyResult {
  if (!js.trim()) return makeResult(js, "")

  const tokens = tokenizeJs(js)
  let out = ""
  tokens.forEach((token, i) => {
    const prev = tokens[i - 1]
    const next = tokens[i + 1]
    if (
      token.text === ";" &&
      next?.text === "}" &&
      prev &&
      ![")", "else", "do", "{", "}"].includes(prev.text)
    ) {
      return
    }
    if (prev) {
      if (token.newlineBefore && newlineMatters(prev, token)) out += "\n"
      else if (spaceMatters(prev, token)) out += " "
    }
    out += token.text
  })

  return makeResult(js, out.trim())
}

export function minifyJsonCode(json: string, sortKeys = false): MinifyResult {
  if (!json.trim()) return makeResult(json, "")
  try {
    const parsed = parseJsonLossless(json)
    const target = sortKeys ? sortJsonKeys(parsed) : parsed
    return makeResult(json, JSON.stringify(target))
  } catch (err) {
    return makeResult(
      json,
      "",
      err instanceof Error ? err.message : "Invalid JSON"
    )
  }
}

const HTML_TAG_RE =
  /<!--[\s\S]*?-->|<\/?[a-zA-Z!?](?:"[^"]*"|'[^']*'|[^'">])*>/g

const HTML_BLOCK_RE =
  /^<[/!?]?(?:address|article|aside|base|blockquote|body|br|canvas|col|colgroup|dd|details|dialog|div|dl|doctype|dt|fieldset|figcaption|figure|footer|form|h[1-6]|head|header|hr|html|li|link|main|meta|nav|noscript|ol|optgroup|option|p|picture|pre|script|section|source|style|summary|table|tbody|td|template|tfoot|th|thead|title|tr|track|ul|video)\b/i

function minifyHtmlTag(tag: string): string {
  return tag
    .split(/("[^"]*"|'[^']*')/)
    .map((part, i) =>
      i % 2 === 1 ? part : part.replace(/\s+/g, " ").replace(/\s*=\s*/g, "=")
    )
    .join("")
    .replace(/\s+(\/?>)$/, "$1")
}

export function minifyHtmlCode(
  html: string,
  removeComments = true
): MinifyResult {
  if (!html.trim()) return makeResult(html, "")

  const parts: Array<{ kind: "text" | "tag" | "keep"; value: string }> = []
  const addText = (value: string) => {
    if (!value) return
    const last = parts[parts.length - 1]
    if (last?.kind === "text") last.value += value
    else parts.push({ kind: "text", value })
  }

  let cursor = 0
  let m: RegExpExecArray | null
  HTML_TAG_RE.lastIndex = 0
  while ((m = HTML_TAG_RE.exec(html)) !== null) {
    addText(html.slice(cursor, m.index))
    cursor = HTML_TAG_RE.lastIndex
    if (m[0].startsWith("<!--")) {
      if (!removeComments || /^<!--\[if/i.test(m[0])) {
        parts.push({ kind: "keep", value: m[0] })
      }
      continue
    }
    const raw = m[0].match(/^<(pre|textarea|script|style)\b/i)?.[1]
    if (raw && !m[0].endsWith("/>")) {
      const close = html.slice(cursor).match(new RegExp(`</${raw}\\s*>`, "i"))
      const end = close
        ? cursor + (close.index ?? 0) + close[0].length
        : html.length
      parts.push({
        kind: "keep",
        value: minifyHtmlTag(m[0]) + html.slice(cursor, end),
      })
      cursor = end
      HTML_TAG_RE.lastIndex = end
      continue
    }
    parts.push({ kind: "tag", value: minifyHtmlTag(m[0]) })
  }
  addText(html.slice(cursor))

  const isEdge = (index: number) => {
    const part = parts[index]
    return !part || (part.kind !== "text" && HTML_BLOCK_RE.test(part.value))
  }
  const output = parts
    .map((part, i) => {
      if (part.kind !== "text") return part.value
      let text = part.value.replace(/[ \t\r\n\f]+/g, " ")
      if (isEdge(i - 1)) text = text.replace(/^ /, "")
      if (isEdge(i + 1)) text = text.replace(/ $/, "")
      return text
    })
    .join("")

  return makeResult(html, output)
}
