import {
  css as cssBeautify,
  html as htmlBeautify,
  js as jsBeautify,
} from "js-beautify"

import {
  minifyCssCode,
  minifyHtmlCode,
  minifyJsCode,
} from "@/lib/tools/code-optimizers"
import { minifyGraphql, printGraphql } from "@/lib/tools/graphql-format"

export type IndentChoice = 2 | 4 | "tab"

function indentOpts(indentSize: IndentChoice) {
  return indentSize === "tab"
    ? { indent_size: 1, indent_with_tabs: true }
    : { indent_size: indentSize, indent_with_tabs: false }
}

export function formatHtmlSource(
  html: string,
  opts: { indentSize?: IndentChoice; minify?: boolean } = {}
): string {
  if (!html.trim()) return ""
  if (opts.minify) return minifyHtmlCode(html).output
  return htmlBeautify(html, {
    ...indentOpts(opts.indentSize ?? 2),
    wrap_line_length: 0,
    preserve_newlines: true,
    max_preserve_newlines: 2,
  })
}

export function formatCssSource(
  css: string,
  opts: {
    indentSize?: IndentChoice
    newlineBetweenRules?: boolean
    minify?: boolean
  } = {}
): string {
  if (!css.trim()) return ""
  if (opts.minify) return minifyCssCode(css).output
  return cssBeautify(css, {
    ...indentOpts(opts.indentSize ?? 2),
    newline_between_rules: opts.newlineBetweenRules ?? true,
  })
}

export function formatJsSource(
  js: string,
  opts: {
    indentSize?: IndentChoice
    braceStyle?: "collapse" | "expand"
    minify?: boolean
  } = {}
): string {
  if (!js.trim()) return ""
  if (opts.minify) return minifyJsCode(js).output
  return jsBeautify(js, {
    ...indentOpts(opts.indentSize ?? 2),
    brace_style: opts.braceStyle ?? "collapse",
    space_in_empty_paren: false,
  })
}

const XML_TOKEN_RE =
  /<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^[>]*(?:\[[\s\S]*?\])?\s*>|<\/?[^\s>/][^\s>/]*(?:"[^"]*"|'[^']*'|[^'">])*>/gi

interface XmlNode {
  raw: string
  close?: string
  isText: boolean
  children?: XmlNode[]
}

function parseXmlNodes(xml: string): XmlNode[] {
  const root: XmlNode = { raw: "", isText: false, children: [] }
  const stack = [root]
  const top = () => stack[stack.length - 1].children!
  const addText = (text: string) => {
    if (text.trim()) top().push({ raw: text, isText: true })
  }
  let cursor = 0
  for (const m of xml.matchAll(XML_TOKEN_RE)) {
    addText(xml.slice(cursor, m.index))
    cursor = m.index + m[0].length
    const token = m[0]
    if (token.startsWith("<![CDATA[")) {
      top().push({ raw: token, isText: true })
    } else if (/^<[!?]/.test(token) || token.endsWith("/>")) {
      top().push({ raw: token, isText: false })
    } else if (token.startsWith("</")) {
      if (stack.length > 1) stack.pop()!.close = token
      else top().push({ raw: token, isText: false })
    } else {
      const node: XmlNode = { raw: token, isText: false, children: [] }
      top().push(node)
      stack.push(node)
    }
  }
  addText(xml.slice(cursor))
  return root.children!
}

function serializeXmlInline(node: XmlNode): string {
  if (!node.children)
    return node.raw.replace(/\s*\n\s*/g, node.isText ? " " : "\n")
  return (
    node.raw +
    node.children.map(serializeXmlInline).join("") +
    (node.close ?? "")
  )
}

export function formatXmlSource(
  xml: string,
  opts: { indentSize?: IndentChoice; minify?: boolean } = {}
): string {
  const trimmed = xml.trim()
  if (!trimmed) return ""

  if (opts.minify) {
    let out = ""
    let cursor = 0
    const text = (part: string) =>
      part.trim() ? part.replace(/\s+/g, " ") : ""
    for (const m of trimmed.matchAll(XML_TOKEN_RE)) {
      out += text(trimmed.slice(cursor, m.index)) + m[0]
      cursor = m.index + m[0].length
    }
    return out + text(trimmed.slice(cursor))
  }

  const unit =
    opts.indentSize === "tab" ? "\t" : " ".repeat(opts.indentSize ?? 2)

  const print = (node: XmlNode, depth: number): string[] => {
    const pad = unit.repeat(depth)
    if (!node.children) return [pad + node.raw.trim()]
    if (node.children.length === 0) return [pad + node.raw + (node.close ?? "")]
    if (node.children.some((child) => child.isText)) {
      const body = node.children.map(serializeXmlInline).join("").trim()
      return [pad + node.raw + body + (node.close ?? "")]
    }
    return [
      pad + node.raw,
      ...node.children.flatMap((child) => print(child, depth + 1)),
      ...(node.close ? [pad + node.close] : []),
    ]
  }

  return parseXmlNodes(trimmed)
    .flatMap((node) => print(node, 0))
    .join("\n")
}

export function formatGraphqlSource(
  gql: string,
  opts: { indentSize?: IndentChoice; minify?: boolean } = {}
): string {
  if (!gql.trim()) return ""
  if (opts.minify) return minifyGraphql(gql)
  return printGraphql(
    gql,
    opts.indentSize === "tab" ? "\t" : " ".repeat(opts.indentSize ?? 2)
  )
}

const STYLESHEET_COMMENT_RE =
  /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|url\(\s*[^"'\s)][^)]*\)|\/\/[^\n]*/gi

function stripLineComments(source: string): string {
  return source.replace(STYLESHEET_COMMENT_RE, (token) =>
    token.startsWith("//") ? "" : token
  )
}

export function formatScssSource(
  scss: string,
  opts: { indentSize?: IndentChoice; minify?: boolean } = {}
): string {
  if (!scss.trim()) return ""
  if (opts.minify) return minifyCssCode(stripLineComments(scss), false).output
  return cssBeautify(scss, {
    ...indentOpts(opts.indentSize ?? 2),
    newline_between_rules: false,
  }).replace(/([^\s;{}/*,])(\n\s*\})/g, "$1;$2")
}

export { convertCssToScssOrSass } from "@/lib/tools/css-nesting"

const ERB_TOKEN_RE =
  /<%[\s\S]*?%>|<!--[\s\S]*?-->|<\/?[a-zA-Z!](?:<%[\s\S]*?%>|"(?:<%[\s\S]*?%>|[^"])*"|'(?:<%[\s\S]*?%>|[^'])*'|[^'">])*>/g

const ERB_MIDDLE = /^<%-?\s*(else|elsif|when|in|rescue|ensure)\b/
const ERB_END = /^<%-?\s*(end\b|\})/
const ERB_OPEN =
  /^<%[-=]?\s*(if|unless|case|while|until|for|begin)\b|\b(do|\{)(\s*\|[^|]*\|)?\s*-?%>$/
const HTML_VOID =
  /^<(!|area\b|base\b|br\b|col\b|embed\b|hr\b|img\b|input\b|link\b|meta\b|source\b|track\b|wbr\b)/i

type ErbTokenKind = "open" | "close" | "middle" | "inline"

function classifyErb(token: string): ErbTokenKind {
  if (ERB_END.test(token)) return "close"
  if (ERB_MIDDLE.test(token)) return "middle"
  if (token.startsWith("<%")) return ERB_OPEN.test(token) ? "open" : "inline"
  if (token.startsWith("</")) return "close"
  if (!/^<[a-zA-Z]/.test(token)) return "inline"
  return token.endsWith("/>") || HTML_VOID.test(token) ? "inline" : "open"
}

export function formatErbTemplate(
  erb: string,
  opts: { indentSize?: IndentChoice; minify?: boolean } = {}
): string {
  const trimmed = erb.trim()
  if (!trimmed) return ""

  if (opts.minify) {
    return trimmed
      .replace(/<%#[\s\S]*?%>/g, "")
      .replace(/>\s+</g, "><")
      .replace(/\s+/g, " ")
      .trim()
  }

  const unit =
    opts.indentSize === "tab" ? "\t" : " ".repeat(opts.indentSize ?? 2)
  const tokens: Array<{ kind: ErbTokenKind; text: string }> = []
  const addText = (text: string) => {
    for (const line of text.split(/\r?\n/)) {
      const clean = line.trim()
      if (clean) tokens.push({ kind: "inline", text: clean })
    }
  }
  let cursor = 0
  for (const m of trimmed.matchAll(ERB_TOKEN_RE)) {
    addText(trimmed.slice(cursor, m.index))
    cursor = m.index + m[0].length
    tokens.push({ kind: classifyErb(m[0]), text: m[0] })
  }
  addText(trimmed.slice(cursor))

  const out: string[] = []
  let depth = 0
  for (let i = 0; i < tokens.length; i++) {
    const { kind, text } = tokens[i]
    if (kind === "close" || kind === "middle") depth = Math.max(0, depth - 1)
    if (kind === "open" && !text.startsWith("<%")) {
      let end = i + 1
      while (tokens[end]?.kind === "inline") end++
      const closes =
        tokens[end]?.kind === "close" && tokens[end].text.startsWith("</")
      const body = tokens.slice(i + 1, end).map((token) => token.text)
      const single = text + body.join(" ") + (tokens[end]?.text ?? "")
      if (closes && body.length <= 3 && single.length <= 100) {
        out.push(unit.repeat(depth) + single)
        i = end
        continue
      }
    }
    out.push(unit.repeat(depth) + text)
    if (kind === "open" || kind === "middle") depth++
  }
  return out.join("\n")
}

function readBalanced(input: string, open: string, close: string): number {
  let depth = 0
  let quote = ""
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (quote) {
      if (ch === "\\") i++
      else if (ch === quote) quote = ""
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === open) {
      depth++
    } else if (ch === close && --depth === 0) {
      return i
    }
  }
  return -1
}

function splitHashEntries(body: string): string[] {
  const entries: string[] = []
  let current = ""
  let depth = 0
  let quote = ""
  for (const ch of body) {
    if (quote) {
      if (ch === quote) quote = ""
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if ("{[(".includes(ch)) {
      depth++
    } else if ("}])".includes(ch)) {
      depth--
    } else if (ch === "," && depth === 0) {
      entries.push(current)
      current = ""
      continue
    }
    current += ch
  }
  return [...entries, current].map((entry) => entry.trim()).filter(Boolean)
}

function rubyHashToAttributes(body: string, prefix = ""): string[] {
  return splitHashEntries(body).flatMap((entry) => {
    const m = entry.match(
      /^(?::?["']([^"']+)["']|:?([\w-]+))\s*(?:=>|:)\s*([\s\S]+)$/
    )
    if (!m) return []
    const name = prefix + (m[1] ?? m[2]).replace(prefix ? /_/g : /$^/, "-")
    const value = m[3].trim()
    if (value.startsWith("{") && value.endsWith("}")) {
      return rubyHashToAttributes(value.slice(1, -1), `${name}-`)
    }
    if (value === "true") return [name]
    if (value === "false" || value === "nil") return []
    const literal = value.match(/^(["'])([\s\S]*)\1$/)
    if (literal) return [`${name}="${literal[2].replace(/"/g, "&quot;")}"`]
    return [
      `${name}="${/^-?\d+(\.\d+)?$/.test(value) ? value : `<%= ${value} %>`}"`,
    ]
  })
}

const HAML_VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
])

function interpolateRuby(text: string): string {
  return text.replace(/#\{([^}]*)\}/g, "<%= $1 %>")
}

function parseHamlTag(line: string) {
  const head = line.match(/^(?:%([\w:-]+))?((?:[#.][\w-]+)*)/)!
  let rest = line.slice(head[0].length)
  const classes: string[] = []
  let id = ""
  for (const part of head[2].match(/[#.][\w-]+/g) ?? []) {
    if (part.startsWith("#")) id = part.slice(1)
    else classes.push(part.slice(1))
  }
  const attributes: string[] = []
  while (rest.startsWith("(") || rest.startsWith("{")) {
    const isHash = rest.startsWith("{")
    const end = readBalanced(rest, isHash ? "{" : "(", isHash ? "}" : ")")
    if (end === -1) break
    const body = rest.slice(1, end).trim()
    attributes.push(...(isHash ? rubyHashToAttributes(body) : [body]))
    rest = rest.slice(end + 1)
  }
  for (let i = attributes.length - 1; i >= 0; i--) {
    const m = attributes[i].match(/^class="([^"]*)"$/)
    if (!m) continue
    classes.push(m[1])
    attributes.splice(i, 1)
  }
  const selfClosing = rest.startsWith("/")
  if (selfClosing) rest = rest.slice(1)
  rest = rest.replace(/^[<>]+/, "")
  const isScript = /^[!&]?=/.test(rest)
  const text = isScript
    ? `<%= ${rest.replace(/^[!&]?=\s*/, "").trim()} %>`
    : interpolateRuby(rest.trim())
  const all = [
    ...(id ? [`id="${id}"`] : []),
    ...(classes.length ? [`class="${classes.join(" ")}"`] : []),
    ...attributes,
  ]
  return {
    tag: head[1] ?? "div",
    attributes: all.length ? ` ${all.join(" ")}` : "",
    selfClosing,
    text,
  }
}

export function hamlToHtml(haml: string): string {
  const out: string[] = []
  const stack: Array<{ indent: number; close: string }> = []
  let skipDeeperThan = -1

  const lines = haml.split(/\r?\n/).filter((line) => line.trim())
  lines.forEach((raw, index) => {
    const indent = raw.length - raw.trimStart().length
    const line = raw.trim()
    const pad = " ".repeat(indent)
    if (skipDeeperThan >= 0) {
      if (indent > skipDeeperThan) return
      skipDeeperThan = -1
    }
    if (line.startsWith("-#")) {
      skipDeeperThan = indent
      return
    }

    const continuesBlock = /^-\s*(else|elsif|when|rescue|ensure)\b/.test(line)
    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      const closed = stack.pop()!
      if (
        continuesBlock &&
        closed.indent === indent &&
        closed.close === "<% end %>"
      ) {
        break
      }
      out.push(`${" ".repeat(closed.indent)}${closed.close}`)
    }

    const next = lines[index + 1]
    const hasChildren =
      next !== undefined && next.length - next.trimStart().length > indent

    if (line.startsWith("!!!")) {
      out.push(`${pad}<!DOCTYPE html>`)
    } else if (line.startsWith("/")) {
      const text = line.slice(1).trim()
      if (hasChildren) {
        out.push(`${pad}<!--${text ? ` ${text}` : ""}`)
        stack.push({ indent, close: "-->" })
      } else {
        out.push(`${pad}<!-- ${text} -->`)
      }
    } else if (line.startsWith("-")) {
      out.push(`${pad}<% ${line.slice(1).trim()} %>`)
      if (hasChildren) stack.push({ indent, close: "<% end %>" })
    } else if (/^[!&]?=/.test(line)) {
      out.push(`${pad}<%= ${line.replace(/^[!&]?=\s*/, "")} %>`)
      if (hasChildren) stack.push({ indent, close: "<% end %>" })
    } else if (/^(%[\w]|\.[A-Za-z_-]|#[A-Za-z_-])/.test(line)) {
      const { tag, attributes, selfClosing, text } = parseHamlTag(line)
      if (selfClosing || HAML_VOID.has(tag.toLowerCase())) {
        out.push(`${pad}<${tag}${attributes} />`)
      } else if (hasChildren) {
        out.push(`${pad}<${tag}${attributes}>${text}`)
        stack.push({ indent, close: `</${tag}>` })
      } else {
        out.push(`${pad}<${tag}${attributes}>${text}</${tag}>`)
      }
    } else {
      out.push(pad + interpolateRuby(line.replace(/^\\/, "")))
    }
  })

  while (stack.length > 0) {
    const closed = stack.pop()!
    out.push(`${" ".repeat(closed.indent)}${closed.close}`)
  }
  return out.join("\n")
}

export function htmlToHaml(html: string): string {
  const cleaned = html
    .replace(/<!DOCTYPE[^>]*>/gi, "!!!")
    .replace(/>\s+</g, ">\n<")
    .trim()
  if (!cleaned) return ""

  const tokens = cleaned
    .split(/(<[^>]+>)/g)
    .map((t) => t.trim())
    .filter(Boolean)

  const out: string[] = []
  let depth = 0

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]
    if (tok === "!!!") {
      out.push("!!!")
      continue
    }
    if (tok.startsWith("</")) {
      depth = Math.max(0, depth - 1)
      continue
    }
    if (tok.startsWith("<")) {
      const m = tok.match(/^<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/)
      if (!m) continue
      const tag = m[1].toLowerCase()
      const rawAttrs = m[2].replace(/\/\s*$/, "").trim()
      const isSelf =
        tok.endsWith("/>") ||
        ["br", "hr", "img", "input", "meta", "link"].includes(tag)

      const idMatch = rawAttrs.match(/\bid\s*=\s*["']([^"']+)["']/i)
      const classMatch = rawAttrs.match(/\bclass\s*=\s*["']([^"']+)["']/i)
      const restAttrs = rawAttrs
        .replace(/\bid\s*=\s*["'][^"']*["']/gi, "")
        .replace(/\bclass\s*=\s*["'][^"']*["']/gi, "")
        .trim()

      let selector = `%${tag}`
      if (idMatch) selector += `#${idMatch[1]}`
      if (classMatch) {
        const cls = classMatch[1].trim().split(/\s+/).filter(Boolean).join(".")
        if (cls) selector += `.${cls}`
      }
      if (restAttrs) selector += `(${restAttrs})`

      const pad = "  ".repeat(depth)
      const next = tokens[i + 1]
      const nextNext = tokens[i + 2]
      if (
        !isSelf &&
        next &&
        !next.startsWith("<") &&
        nextNext === `</${tag}>`
      ) {
        out.push(`${pad}${selector} ${next}`)
        i += 2
      } else {
        out.push(`${pad}${selector}`)
        if (!isSelf) depth++
      }
    } else {
      out.push(`${"  ".repeat(depth)}${tok}`)
    }
  }

  return out.join("\n")
}
