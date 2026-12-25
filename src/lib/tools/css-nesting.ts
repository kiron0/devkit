interface CssDeclaration {
  type: "declaration"
  property: string
  value: string
}

interface CssBlock {
  type: "block"
  prelude: string
  children: CssNode[]
}

interface CssStatement {
  type: "statement"
  text: string
}

type CssNode = CssDeclaration | CssBlock | CssStatement

interface NestedRule {
  declarations: Array<[string, string]>
  children: Map<string, NestedRule>
}

const TOKEN_RE =
  /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|url\(\s*[^"'\s)][^)]*\)|[\s\S]/gi

const NESTABLE_AT_RULE =
  /^@(media|supports|container|layer|scope|starting-style)\b/i

function parseCss(css: string): CssNode[] {
  const tokens = css.match(TOKEN_RE) ?? []
  let i = 0

  const parseBlock = (): CssNode[] => {
    const nodes: CssNode[] = []
    let buffer = ""
    const flush = () => {
      const text = buffer.trim().replace(/\s+/g, " ")
      buffer = ""
      if (!text) return
      const colon = text.indexOf(":")
      if (text.startsWith("@") || colon === -1) {
        nodes.push({ type: "statement", text })
        return
      }
      nodes.push({
        type: "declaration",
        property: text.slice(0, colon).trim(),
        value: text.slice(colon + 1).trim(),
      })
    }
    while (i < tokens.length) {
      const token = tokens[i++]
      if (token.startsWith("/*") && token.length > 1) continue
      if (token === ";") {
        flush()
      } else if (token === "{") {
        const prelude = buffer.trim().replace(/\s+/g, " ")
        buffer = ""
        nodes.push({ type: "block", prelude, children: parseBlock() })
      } else if (token === "}") {
        flush()
        return nodes
      } else {
        buffer += token
      }
    }
    flush()
    return nodes
  }

  return parseBlock()
}

function hasTopLevelComma(selector: string): boolean {
  let depth = 0
  for (const ch of selector) {
    if (ch === "(" || ch === "[") depth++
    else if (ch === ")" || ch === "]") depth--
    else if (ch === "," && depth === 0) return true
  }
  return false
}

export function splitSelector(selector: string): string[] {
  if (hasTopLevelComma(selector)) return [selector.replace(/\s*,\s*/g, ", ")]
  const parts: string[] = []
  let current = ""
  let depth = 0
  const push = () => {
    if (current.trim()) parts.push(current.trim())
    current = ""
  }
  const normalized = selector.replace(/\s*([>~+])\s*(?![^([]*[)\]])/g, " $1 ")
  for (const ch of normalized.trim()) {
    if (ch === "(" || ch === "[") depth++
    if (ch === ")" || ch === "]") depth--
    if (depth === 0 && /\s/.test(ch)) {
      if (!/^[>~+]$/.test(current.trim())) push()
      else current += " "
      continue
    }
    if (depth === 0 && ch === ":" && current.trim()) {
      const isBareCombinator = /^[>~+]$/.test(current.trim())
      if (!isBareCombinator && !/:$/.test(current)) {
        push()
        current = "&"
      }
    }
    current += ch
  }
  push()
  return parts
}

export function convertCssToScssOrSass(
  css: string,
  opts: { target: "scss" | "sass"; extractColors?: boolean }
): string {
  const nodes = parseCss(css)
  if (nodes.length === 0) return ""

  const colors = new Map<string, string>()
  const withVariables = (value: string): string =>
    opts.extractColors
      ? value.replace(/#[0-9a-fA-F]{3,8}\b/g, (hex) => {
          const key = hex.toLowerCase()
          if (!colors.has(key)) colors.set(key, `$color-${colors.size + 1}`)
          return colors.get(key)!
        })
      : value

  const scss = opts.target === "scss"
  const end = scss ? ";" : ""

  const writeBlock = (prelude: string, body: string[], depth: number) => {
    const pad = "  ".repeat(depth)
    return scss
      ? [`${pad}${prelude} {`, ...body, `${pad}}`]
      : [`${pad}${prelude}`, ...body]
  }
  const writeDeclaration = (
    [property, value]: [string, string],
    depth: number
  ) => `${"  ".repeat(depth)}${property}: ${value}${end}`

  const writeRule = (name: string, rule: NestedRule, depth: number): string[] =>
    writeBlock(
      name,
      [
        ...rule.declarations.map((d) => writeDeclaration(d, depth + 1)),
        ...[...rule.children].flatMap(([childName, child]) =>
          writeRule(childName, child, depth + 1)
        ),
      ],
      depth
    )

  const writeRaw = (children: CssNode[], depth: number): string[] =>
    children.flatMap((node) => {
      if (node.type === "statement") {
        return [`${"  ".repeat(depth)}${node.text}${end}`]
      }
      if (node.type === "declaration") {
        return [
          writeDeclaration([node.property, withVariables(node.value)], depth),
        ]
      }
      return writeBlock(node.prelude, writeRaw(node.children, depth + 1), depth)
    })

  const writeNodes = (children: CssNode[], depth: number): string[] => {
    const out: string[] = []
    let root = new Map<string, NestedRule>()
    const flush = () => {
      for (const [name, rule] of root) out.push(...writeRule(name, rule, depth))
      root = new Map()
    }
    for (const node of children) {
      if (node.type !== "block") {
        flush()
        out.push(...writeRaw([node], depth))
        continue
      }
      if (node.prelude.startsWith("@")) {
        flush()
        const body = NESTABLE_AT_RULE.test(node.prelude)
          ? writeNodes(node.children, depth + 1)
          : writeRaw(node.children, depth + 1)
        out.push(...writeBlock(node.prelude, body, depth))
        continue
      }
      if (node.children.some((child) => child.type !== "declaration")) {
        flush()
        out.push(...writeRaw([node], depth))
        continue
      }
      let level = root
      let target: NestedRule | undefined
      for (const part of splitSelector(node.prelude)) {
        target = level.get(part)
        if (!target) {
          target = { declarations: [], children: new Map() }
          level.set(part, target)
        }
        level = target.children
      }
      for (const child of node.children) {
        if (child.type === "declaration") {
          target?.declarations.push([
            child.property,
            withVariables(child.value),
          ])
        }
      }
    }
    flush()
    return out
  }

  const body = writeNodes(nodes, 0)
  const variables = [...colors].map(([hex, name]) => `${name}: ${hex}${end}`)
  return [...variables, ...(variables.length ? [""] : []), ...body]
    .join("\n")
    .trim()
}
