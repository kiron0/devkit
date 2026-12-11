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

export function formatXmlSource(
  xml: string,
  opts: { indentSize?: IndentChoice; minify?: boolean } = {}
): string {
  const trimmed = xml.trim()
  if (!trimmed) return ""

  if (opts.minify) {
    return trimmed
      .split(/(<!\[CDATA\[[\s\S]*?\]\]>)/g)
      .map((part) =>
        part.startsWith("<![CDATA[")
          ? part
          : part.replace(/>\s+</g, "><").replace(/\s+/g, " ")
      )
      .join("")
      .trim()
  }

  const unit =
    opts.indentSize === "tab" ? "\t" : " ".repeat(opts.indentSize ?? 2)
  const tokens = trimmed
    .split(/(<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<[^>]+>)/g)
    .filter((t) => t.trim().length > 0)

  const out: string[] = []
  let depth = 0

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i].trim()
    const next = tokens[i + 1]?.trim()
    const nextNext = tokens[i + 2]?.trim()

    if (tok.startsWith("<?") || tok.startsWith("<!")) {
      out.push(`${unit.repeat(depth)}${tok}`)
      continue
    }

    if (tok.startsWith("</")) {
      depth = Math.max(0, depth - 1)
      out.push(`${unit.repeat(depth)}${tok}`)
      continue
    }

    if (tok.startsWith("<")) {
      const tagMatch = tok.match(/^<([a-zA-Z_:][\w:.-]*)/)
      const tagName = tagMatch?.[1] ?? ""
      const isSelfClosing = tok.endsWith("/>")

      // Keep simple <tag>inline text</tag> on one line
      if (
        !isSelfClosing &&
        next &&
        !next.startsWith("<") &&
        nextNext === `</${tagName}>`
      ) {
        out.push(`${unit.repeat(depth)}${tok}${next.trim()}${nextNext}`)
        i += 2
        continue
      }

      out.push(`${unit.repeat(depth)}${tok}`)
      if (!isSelfClosing) depth++
    } else {
      out.push(`${unit.repeat(depth)}${tok}`)
    }
  }

  return out.join("\n")
}

export function formatGraphqlSource(
  gql: string,
  opts: { indentSize?: IndentChoice; minify?: boolean } = {}
): string {
  const trimmed = gql.trim()
  if (!trimmed) return ""

  if (opts.minify) {
    return trimmed
      .replace(/#.*$/gm, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{}():,])\s*/g, "$1")
      .trim()
  }

  const unit =
    opts.indentSize === "tab" ? "\t" : " ".repeat(opts.indentSize ?? 2)
  // Tokenize preserving strings, comments, parens, and punctuation
  const normalized = trimmed
    .replace(/,\s*/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}():])\s*/g, "$1")
    .replace(/:/g, ": ")

  const lines: string[] = []
  let buf = ""
  let depth = 0
  let parenDepth = 0
  let inString = false

  const flush = () => {
    const clean = buf.trim()
    if (clean) lines.push(`${unit.repeat(depth)}${clean}`)
    buf = ""
  }

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i]
    if (ch === '"' && normalized[i - 1] !== "\\") {
      inString = !inString
      buf += ch
      continue
    }
    if (inString) {
      buf += ch
      continue
    }
    if (ch === "(") {
      parenDepth++
      buf += "("
      continue
    }
    if (ch === ")") {
      parenDepth = Math.max(0, parenDepth - 1)
      buf += ")"
      continue
    }
    if (ch === "{") {
      const header = buf.trim()
      buf = ""
      lines.push(`${unit.repeat(depth)}${header ? `${header} ` : ""}{`)
      depth++
      continue
    }
    if (ch === "}") {
      flush()
      depth = Math.max(0, depth - 1)
      lines.push(`${unit.repeat(depth)}}`)
      continue
    }
    if (ch === " " && parenDepth === 0 && depth > 0) {
      const current = buf.trim()
      // Keep aliases (`alias: field`) and inline fragments (`... on Type`) on the same line
      if (
        current &&
        !current.endsWith(":") &&
        !current.endsWith("...") &&
        !/\bon$/.test(current) &&
        !/^(query|mutation|subscription|fragment|type|input|interface|union|enum|schema|extend)\b/.test(
          current
        )
      ) {
        flush()
        continue
      }
    }
    buf += ch
  }
  flush()

  return lines.join("\n")
}

interface ScssNode {
  declarations: Array<[string, string]>
  children: Map<string, ScssNode>
}

export function convertCssToScssOrSass(
  css: string,
  opts: { target: "scss" | "sass"; extractColors?: boolean }
): string {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, "").trim()
  if (!cleaned) return ""

  const colorMap = new Map<string, string>()
  const registerColor = (val: string): string => {
    if (!opts.extractColors) return val
    return val.replace(/#[0-9a-fA-F]{3,8}\b/g, (hex) => {
      const lower = hex.toLowerCase()
      if (!colorMap.has(lower)) {
        colorMap.set(lower, `$color-${colorMap.size + 1}`)
      }
      return colorMap.get(lower)!
    })
  }

  const root: ScssNode = { declarations: [], children: new Map() }

  const blockRe = /([^{}]+)\{([^{}]*)\}/g
  let m: RegExpExecArray | null

  while ((m = blockRe.exec(cleaned)) !== null) {
    const rawSelector = m[1].trim().replace(/\s+/g, " ")
    const body = m[2].trim()
    const decls: Array<[string, string]> = body
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => {
        const idx = d.indexOf(":")
        if (idx === -1) return null
        return [
          d.slice(0, idx).trim(),
          registerColor(d.slice(idx + 1).trim()),
        ] as [string, string]
      })
      .filter((x): x is [string, string] => x !== null)

    // Split comma-separated selector parts separately or walk single descendant chain
    const chain = rawSelector
      .replace(/(:+[\w-]+(?:\([^)]*\))?)/g, " &$1")
      .split(/\s+/)
      .filter(Boolean)

    let cursor = root
    for (const part of chain) {
      if (!cursor.children.has(part)) {
        cursor.children.set(part, { declarations: [], children: new Map() })
      }
      cursor = cursor.children.get(part)!
    }
    cursor.declarations.push(...decls)
  }

  const lines: string[] = []
  if (opts.extractColors && colorMap.size > 0) {
    for (const [hex, varName] of colorMap.entries()) {
      lines.push(`${varName}: ${hex}${opts.target === "scss" ? ";" : ""}`)
    }
    lines.push("")
  }

  const emitNode = (name: string, node: ScssNode, depth: number) => {
    const pad = "  ".repeat(depth)
    if (opts.target === "scss") {
      lines.push(`${pad}${name} {`)
      for (const [p, v] of node.declarations) {
        lines.push(`${pad}  ${p}: ${v};`)
      }
      for (const [childName, child] of node.children.entries()) {
        emitNode(childName, child, depth + 1)
      }
      lines.push(`${pad}}`)
    } else {
      lines.push(`${pad}${name}`)
      for (const [p, v] of node.declarations) {
        lines.push(`${pad}  ${p}: ${v}`)
      }
      for (const [childName, child] of node.children.entries()) {
        emitNode(childName, child, depth + 1)
      }
    }
  }

  for (const [name, child] of root.children.entries()) {
    emitNode(name, child, 0)
  }

  return lines.join("\n").trim()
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
  const lines = trimmed
    .replace(/>\s*</g, ">\n<")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  const out: string[] = []
  let depth = 0
  const rubyMid = /^<%[-=]?\s*(else|elsif|when|rescue|ensure)\b/
  const rubyEnd = /^<%[-=]?\s*end\b/
  const rubyOpen =
    /^<%[-=]?\s*(if|unless|case|while|for|begin)\b|\bdo(\s*\|[^|]*\|)?\s*%>$/
  const htmlVoid = /^<(br|hr|img|input|meta|link)\b/i

  for (const line of lines) {
    const isHtmlClose = /^<\/[a-zA-Z]/.test(line)
    if (rubyEnd.test(line) || rubyMid.test(line) || isHtmlClose) {
      depth = Math.max(0, depth - 1)
    }

    out.push(`${unit.repeat(depth)}${line}`)

    const singleLineHtml = /^<([a-zA-Z][a-zA-Z0-9-]*)[^>]*>.*<\/\1>$/.test(line)
    const isHtmlOpen =
      /^<[a-zA-Z]/.test(line) &&
      !line.endsWith("/>") &&
      !htmlVoid.test(line) &&
      !singleLineHtml

    if (rubyOpen.test(line) || rubyMid.test(line) || isHtmlOpen) {
      depth++
    }
  }

  return out.join("\n")
}

export function hamlToHtml(haml: string): string {
  const rawLines = haml
    .split(/\r?\n/)
    .filter(
      (l) =>
        l.trim().length > 0 &&
        !l.trim().startsWith("-#") &&
        !l.trim().startsWith("/")
    )

  if (rawLines.length === 0) return ""

  const parseLine = (trimmed: string) => {
    // e.g. %section#hero.card.dark(data-id="1") Hello world
    const m = trimmed.match(
      /^(%[a-zA-Z0-9]+)?((?:[#.][a-zA-Z0-9_-]+)*)(?:\(([^)]*)\))?(?:\s+(.*))?$/
    )
    if (!m) return { tag: "", attrs: "", text: trimmed }
    const tag = m[1] ? m[1].slice(1) : "div"
    const selectors = m[2] ?? ""
    const rawParenAttrs = (m[3] ?? "").trim()
    const text = (m[4] ?? "").trim()

    let idAttr = ""
    const classes: string[] = []
    for (const part of selectors.match(/[#.][a-zA-Z0-9_-]+/g) ?? []) {
      if (part.startsWith("#")) idAttr = part.slice(1)
      else classes.push(part.slice(1))
    }

    const attrParts: string[] = []
    if (idAttr) attrParts.push(`id="${idAttr}"`)
    if (classes.length > 0) attrParts.push(`class="${classes.join(" ")}"`)
    if (rawParenAttrs) attrParts.push(rawParenAttrs)

    return {
      tag,
      attrs: attrParts.length ? ` ${attrParts.join(" ")}` : "",
      text,
    }
  }

  const out: string[] = []
  const stack: Array<{ indent: number; tag: string }> = []

  for (const raw of rawLines) {
    const indent = raw.length - raw.trimStart().length
    const trimmed = raw.trim()

    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      const closed = stack.pop()!
      out.push(`${" ".repeat(closed.indent)}</${closed.tag}>`)
    }

    if (
      !trimmed.startsWith("%") &&
      !trimmed.startsWith(".") &&
      !trimmed.startsWith("#")
    ) {
      out.push(`${" ".repeat(indent)}${trimmed}`)
      continue
    }

    const { tag, attrs, text } = parseLine(trimmed)
    const pad = " ".repeat(indent)
    const voidTags = new Set(["br", "hr", "img", "input", "meta", "link"])
    if (voidTags.has(tag.toLowerCase())) {
      out.push(`${pad}<${tag}${attrs} />`)
    } else if (text) {
      out.push(`${pad}<${tag}${attrs}>${text}</${tag}>`)
    } else {
      out.push(`${pad}<${tag}${attrs}>`)
      stack.push({ indent, tag })
    }
  }

  while (stack.length > 0) {
    const closed = stack.pop()!
    out.push(`${" ".repeat(closed.indent)}</${closed.tag}>`)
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
