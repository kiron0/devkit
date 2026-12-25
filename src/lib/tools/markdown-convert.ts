import { marked } from "marked"

import { decodeHtmlEntities } from "@/lib/tools/string-encoders"

export function convertMarkdownToHtml(md: string): string {
  if (!md.trim()) return ""
  return marked.parse(md, { gfm: true, async: false }).trimEnd()
}

export function convertHtmlToPlainText(html: string): string {
  const withoutHidden = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|head|template)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
  const preserved: string[] = []
  const masked = withoutHidden.replace(
    /<pre\b[^>]*>([\s\S]*?)<\/pre>/gi,
    (_, body: string) => {
      const text = body.replace(/<[^>]+>/g, "").replace(/\n$/, "")
      return `\n\uE000${preserved.push(text) - 1}\uE001\n`
    }
  )
  const listStack: Array<{ ordered: boolean; index: number }> = []
  const text = masked
    .replace(/\s+/g, " ")
    .replace(/ ?<(\/?)([a-z][a-z0-9]*)\b([^>]*)> ?/gi, (raw, close, name) => {
      const tag = String(name).toLowerCase()
      const lead = raw.startsWith(" ") ? " " : ""
      const trail = raw.endsWith(" ") ? " " : ""
      if (tag === "br") return "\n"
      if (tag === "ul" || tag === "ol") {
        if (close) listStack.pop()
        else listStack.push({ ordered: tag === "ol", index: 0 })
        return "\n"
      }
      if (tag === "li") {
        if (close) return "\n"
        const list = listStack[listStack.length - 1]
        const indent = "  ".repeat(Math.max(0, listStack.length - 1))
        if (list?.ordered) {
          list.index++
          return `\n${indent}${list.index}. `
        }
        return `\n${indent}• `
      }
      if (tag === "td" || tag === "th") return close ? "\t" : ""
      if (tag === "p" || /^h[1-6]$/.test(tag) || tag === "blockquote") {
        return "\n\n"
      }
      if (/^(div|section|article|tr|table|header|footer|main|hr)$/.test(tag)) {
        return "\n"
      }
      return lead || trail
    })
  return decodeHtmlEntities(text)
    .replace(/\uE000(\d+)\uE001/g, (_, i) =>
      decodeHtmlEntities(preserved[Number(i)])
    )
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/(^|\n) (?=\S)/g, "$1")
    .trim()
}

const BLOCK_TAGS = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "details",
  "div",
  "dl",
  "fieldset",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "ul",
])

const SKIPPED_TAGS = new Set([
  "script",
  "style",
  "head",
  "template",
  "noscript",
])

function escapeMarkdownText(text: string): string {
  return text.replace(/([\\`*_[\]])/g, "\\$1")
}

function wrapInline(content: string, marker: string): string {
  const trimmed = content.trim()
  if (!trimmed) return content
  const lead = content.match(/^\s*/)?.[0] ?? ""
  const trail = content.match(/\s*$/)?.[0] ?? ""
  return `${lead}${marker}${trimmed}${marker}${trail}`
}

function codeSpan(text: string): string {
  const longest = Math.max(
    0,
    ...(text.match(/`+/g) ?? []).map((run) => run.length)
  )
  const fence = "`".repeat(longest + 1)
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : ""
  return `${fence}${pad}${text}${pad}${fence}`
}

function inlineMarkdown(node: Node): string {
  if (node.nodeType === 3) {
    return escapeMarkdownText((node.textContent ?? "").replace(/\s+/g, " "))
  }
  if (node.nodeType !== 1) return ""
  const el = node as Element
  const tag = el.tagName.toLowerCase()
  if (SKIPPED_TAGS.has(tag)) return ""
  const inner = () => Array.from(el.childNodes).map(inlineMarkdown).join("")
  switch (tag) {
    case "strong":
    case "b":
      return wrapInline(inner(), "**")
    case "em":
    case "i":
      return wrapInline(inner(), "*")
    case "del":
    case "s":
    case "strike":
      return wrapInline(inner(), "~~")
    case "code":
    case "kbd":
    case "samp":
      return codeSpan(el.textContent ?? "")
    case "br":
      return "  \n"
    case "img": {
      const src = el.getAttribute("src") ?? ""
      const title = el.getAttribute("title")
      return `![${el.getAttribute("alt") ?? ""}](${src}${title ? ` "${title}"` : ""})`
    }
    case "a": {
      const href = el.getAttribute("href")
      const label = inner()
      return href ? `[${label.trim()}](${href})` : label
    }
    case "input":
      return el.getAttribute("type") === "checkbox"
        ? el.hasAttribute("checked")
          ? "[x] "
          : "[ ] "
        : ""
    default:
      return inner()
  }
}

function tableMarkdown(table: Element): string {
  const rows = Array.from(table.querySelectorAll("tr")).map((tr) =>
    Array.from(tr.children)
      .filter((cell) => /^t[dh]$/i.test(cell.tagName))
      .map((cell) =>
        inlineMarkdown(cell)
          .trim()
          .replace(/\s*\n\s*/g, "<br>")
          .replace(/\|/g, "\\|")
      )
  )
  const filled = rows.filter((row) => row.length > 0)
  if (filled.length === 0) return ""
  const width = Math.max(...filled.map((row) => row.length))
  const line = (row: string[]) =>
    `| ${Array.from({ length: width }, (_, i) => row[i] ?? "").join(" | ")} |`
  return [
    line(filled[0]),
    `| ${Array(width).fill("---").join(" | ")} |`,
    ...filled.slice(1).map(line),
  ].join("\n")
}

function listMarkdown(list: Element, depth: number): string {
  const ordered = list.tagName.toLowerCase() === "ol"
  let index = Number(list.getAttribute("start") ?? 1) || 1
  return Array.from(list.children)
    .filter((child) => child.tagName.toLowerCase() === "li")
    .map((li) => {
      const marker = ordered ? `${index++}. ` : "- "
      const body = blockMarkdown(li, depth + 1, "\n")
      const pad = " ".repeat(marker.length)
      return (
        marker +
        body
          .split("\n")
          .map((line, i) => (i === 0 || !line ? line : pad + line))
          .join("\n")
      )
    })
    .join("\n")
}

function blockMarkdown(parent: Element, depth = 0, separator = "\n\n"): string {
  const blocks: string[] = []
  let inlineRun = ""
  const flush = () => {
    const text = inlineRun
      .split("\n")
      .map((line) => line.replace(/^ +/, ""))
      .join("\n")
      .trim()
    if (text) blocks.push(text)
    inlineRun = ""
  }

  for (const node of Array.from(parent.childNodes)) {
    const tag =
      node.nodeType === 1 ? (node as Element).tagName.toLowerCase() : ""
    if (SKIPPED_TAGS.has(tag)) continue
    if (!BLOCK_TAGS.has(tag)) {
      inlineRun += inlineMarkdown(node)
      continue
    }
    flush()
    const el = node as Element
    if (/^h[1-6]$/.test(tag)) {
      const text = inlineMarkdown(el)
        .trim()
        .replace(/\s*\n\s*/g, " ")
      if (text) blocks.push(`${"#".repeat(Number(tag[1]))} ${text}`)
    } else if (tag === "hr") {
      blocks.push("---")
    } else if (tag === "pre") {
      const code = el.querySelector("code")
      const language =
        (code?.getAttribute("class") ?? el.getAttribute("class") ?? "").match(
          /(?:language|lang)-([\w+#-]+)/
        )?.[1] ?? ""
      const text = (el.textContent ?? "").replace(/^\n|\n$/g, "")
      const fence = text.includes("```") ? "````" : "```"
      blocks.push(`${fence}${language}\n${text}\n${fence}`)
    } else if (tag === "ul" || tag === "ol") {
      blocks.push(listMarkdown(el, depth))
    } else if (tag === "blockquote") {
      blocks.push(
        blockMarkdown(el, depth)
          .split("\n")
          .map((line) => (line ? `> ${line}` : ">"))
          .join("\n")
      )
    } else if (tag === "table") {
      blocks.push(tableMarkdown(el))
    } else {
      const text = blockMarkdown(el, depth)
      if (text) blocks.push(text)
    }
  }
  flush()
  return blocks.filter(Boolean).join(separator)
}

export function convertHtmlToMarkdown(html: string): string {
  if (!html.trim()) return ""
  if (typeof DOMParser === "undefined") return convertHtmlToPlainText(html)
  const doc = new DOMParser().parseFromString(html, "text/html")
  return blockMarkdown(doc.body)
}
