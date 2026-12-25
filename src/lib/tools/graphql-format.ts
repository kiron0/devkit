type TokenKind = "comment" | "string" | "name" | "number" | "punct"

interface Token {
  kind: TokenKind
  text: string
  sameLine: boolean
}

const TOKEN_RE =
  /#[^\n]*|"""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\\n])*"?|\.\.\.|[A-Za-z_]\w*|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}()[\]:!=|&@$]/g

const DEFINITIONS = new Set([
  "directive",
  "enum",
  "extend",
  "fragment",
  "input",
  "interface",
  "mutation",
  "query",
  "scalar",
  "schema",
  "subscription",
  "type",
  "union",
])

function tokenize(source: string): Token[] {
  const tokens: Token[] = []
  let cursor = 0
  for (const m of source.matchAll(TOKEN_RE)) {
    const gap = source.slice(cursor, m.index)
    const text = m[0]
    const kind: TokenKind = text.startsWith("#")
      ? "comment"
      : text.startsWith('"')
        ? "string"
        : /^[A-Za-z_]/.test(text)
          ? "name"
          : /^-?\d/.test(text)
            ? "number"
            : "punct"
    tokens.push({
      kind,
      text: text.trimEnd(),
      sameLine: tokens.length > 0 && !gap.includes("\n"),
    })
    cursor = (m.index ?? 0) + text.length
  }
  return tokens
}

function endsValue(token: Token | undefined): boolean {
  if (!token) return false
  if (token.kind !== "punct") return token.kind !== "comment"
  return [")", "]", "}", "!"].includes(token.text)
}

function startsItem(token: Token): boolean {
  if (token.kind === "punct") return ["$", "...", "{", "["].includes(token.text)
  return token.kind !== "comment"
}

function joins(prev: Token, next: Token): boolean {
  if (["(", "[", "@", "$"].includes(prev.text)) return true
  if (prev.text === "..." && next.text !== "on" && next.text !== "@")
    return true
  return [":", "!", ")", "]", "("].includes(next.text)
}

export function minifyGraphql(source: string): string {
  let out = ""
  let prev: Token | null = null
  for (const token of tokenize(source)) {
    if (token.kind === "comment") continue
    if (
      prev &&
      ((/\w$/.test(prev.text) && /^[\w-]/.test(token.text)) ||
        (prev.kind === "string" && token.kind === "string"))
    ) {
      out += " "
    }
    out += token.text
    prev = token
  }
  return out
}

export function printGraphql(source: string, unit: string): string {
  const tokens = tokenize(source)
  const lines: string[] = []
  const nesting: Array<"block" | "paren" | "list" | "object"> = []
  let line = ""
  let prev: Token | undefined

  const blockDepth = () => nesting.filter((n) => n === "block").length
  const inline = () => {
    const top = nesting[nesting.length - 1]
    return top !== undefined && top !== "block"
  }
  const flush = () => {
    if (line.trim()) lines.push(unit.repeat(blockDepth()) + line.trim())
    line = ""
  }
  const separateDefinition = () => {
    if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("")
  }
  const append = (token: Token) => {
    if (line && prev && !joins(prev, token)) line += " "
    line += token.text
  }

  tokens.forEach((token, index) => {
    const { text } = token

    if (token.kind === "comment") {
      if (token.sameLine) {
        if (line) line += ` ${text}`
        else if (lines.length) lines[lines.length - 1] += ` ${text}`
        if (!inline()) flush()
        else line += `\n${unit.repeat(blockDepth() + 1)}`
        return
      }
      if (inline()) {
        line += ` ${text}\n${unit.repeat(blockDepth() + 1)}`
        return
      }
      flush()
      if (blockDepth() === 0 && prev?.text === "}") separateDefinition()
      lines.push(unit.repeat(blockDepth()) + text)
      return
    }

    if (inline()) {
      if (text === ")" || text === "]" || text === "}") {
        const closed = nesting.pop()
        line += closed === "object" && prev?.text !== "{" ? " }" : text
        prev = token
        return
      }
      if (startsItem(token) && endsValue(prev)) line += ","
      append(token)
      if (text === "(") nesting.push("paren")
      else if (text === "[") nesting.push("list")
      else if (text === "{") nesting.push("object")
      prev = token
      return
    }

    if (text === "{") {
      if (blockDepth() === 0 && prev?.text === "}" && !line)
        separateDefinition()
      lines.push(
        `${unit.repeat(blockDepth())}${line ? `${line.trim()} ` : ""}{`
      )
      line = ""
      nesting.push("block")
      prev = token
      return
    }
    if (text === "}") {
      flush()
      nesting.pop()
      lines.push(`${unit.repeat(blockDepth())}}`)
      prev = token
      return
    }

    if (blockDepth() > 0) {
      const continues = prev?.text === "on" && tokens[index - 2]?.text === "..."
      if (startsItem(token) && endsValue(prev) && !continues) flush()
    } else {
      const starts =
        (token.kind === "string" || DEFINITIONS.has(text)) &&
        (endsValue(prev) || !prev) &&
        !(prev?.kind === "name" && DEFINITIONS.has(prev.text)) &&
        !(text !== "extend" && prev?.text === "on")
      if (starts) {
        const documented = prev?.kind === "string" && !line
        flush()
        if (!documented && !lines[lines.length - 1]?.trim().startsWith("#")) {
          separateDefinition()
        }
      }
    }

    if (token.kind === "string" && prev?.text !== "=" && prev?.text !== ":") {
      flush()
      lines.push(unit.repeat(blockDepth()) + text)
      prev = token
      return
    }

    append(token)
    if (text === "(") nesting.push("paren")
    else if (text === "[") nesting.push("list")
    prev = token
  })
  flush()
  return lines.join("\n").replace(/[ \t]+$/gm, "")
}
