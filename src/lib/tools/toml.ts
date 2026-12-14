type TomlTable = Record<string, unknown>

export class TomlError extends Error {
  line: number
  column: number
  constructor(message: string, line: number, column: number) {
    super(`${message} (line ${line}, column ${column})`)
    this.line = line
    this.column = column
  }
}

const BARE_KEY = /[A-Za-z0-9_-]/

function isPlainObject(v: unknown): v is TomlTable {
  return typeof v === "object" && v !== null && !Array.isArray(v)
}

class TomlParser {
  private pos = 0
  private readonly src: string
  private readonly root: TomlTable = {}
  private current: TomlTable
  private readonly headerTables = new WeakSet<object>()
  private readonly dottedTables = new WeakSet<object>()
  private readonly inlineFrozen = new WeakSet<object>()
  private readonly tableArrays = new WeakSet<object>()

  constructor(src: string) {
    this.src = src.replace(/^﻿/, "")
    this.current = this.root
  }

  private fail(message: string): never {
    const before = this.src.slice(0, this.pos)
    const line = before.split("\n").length
    const column = this.pos - before.lastIndexOf("\n")
    throw new TomlError(message, line, column)
  }

  private peek(offset = 0): string {
    return this.src[this.pos + offset] ?? ""
  }

  private startsWith(s: string): boolean {
    return this.src.startsWith(s, this.pos)
  }

  private skipWs() {
    while (this.peek() === " " || this.peek() === "\t") this.pos++
  }

  private skipComment() {
    if (this.peek() === "#") {
      while (this.pos < this.src.length && this.peek() !== "\n") this.pos++
    }
  }

  private skipWsNewlinesComments() {
    for (;;) {
      this.skipWs()
      this.skipComment()
      if (this.peek() === "\n") {
        this.pos++
      } else if (this.peek() === "\r" && this.peek(1) === "\n") {
        this.pos += 2
      } else {
        return
      }
    }
  }

  private expectLineEnd() {
    this.skipWs()
    this.skipComment()
    if (this.pos >= this.src.length) return
    if (this.peek() === "\n") {
      this.pos++
      return
    }
    if (this.peek() === "\r" && this.peek(1) === "\n") {
      this.pos += 2
      return
    }
    this.fail(`Unexpected '${this.peek()}' after value`)
  }

  parse(): TomlTable {
    for (;;) {
      this.skipWsNewlinesComments()
      if (this.pos >= this.src.length) break
      if (this.peek() === "[") {
        if (this.peek(1) === "[") this.parseArrayTableHeader()
        else this.parseTableHeader()
      } else {
        this.parseKeyValue(this.current)
      }
      this.expectLineEnd()
    }
    return this.root
  }

  private parseKey(): string[] {
    const parts: string[] = []
    for (;;) {
      this.skipWs()
      const ch = this.peek()
      if (ch === '"') {
        parts.push(this.parseBasicString())
      } else if (ch === "'") {
        parts.push(this.parseLiteralString())
      } else if (BARE_KEY.test(ch)) {
        const start = this.pos
        while (BARE_KEY.test(this.peek())) this.pos++
        parts.push(this.src.slice(start, this.pos))
      } else {
        this.fail(ch ? `Invalid key character '${ch}'` : "Expected a key")
      }
      this.skipWs()
      if (this.peek() === ".") {
        this.pos++
        continue
      }
      return parts
    }
  }

  private descend(
    table: TomlTable,
    key: string,
    forHeader: boolean
  ): TomlTable {
    const existing = table[key]
    if (existing === undefined) {
      const created: TomlTable = {}
      table[key] = created
      if (!forHeader) this.dottedTables.add(created)
      return created
    }
    if (Array.isArray(existing)) {
      if (!this.tableArrays.has(existing)) {
        this.fail(`Key '${key}' is a static array, not a table`)
      }
      return existing[existing.length - 1] as TomlTable
    }
    if (!isPlainObject(existing)) this.fail(`Key '${key}' is not a table`)
    if (this.inlineFrozen.has(existing)) {
      this.fail(`Inline table '${key}' cannot be extended`)
    }
    if (!forHeader && this.headerTables.has(existing)) {
      this.fail(
        `Table '${key}' was defined by a header and cannot be extended with dotted keys`
      )
    }
    return existing
  }

  private parseTableHeader() {
    this.pos++
    const path = this.parseKey()
    if (this.peek() !== "]") this.fail("Expected ']' to close table header")
    this.pos++
    let table = this.root
    for (const key of path.slice(0, -1)) table = this.descend(table, key, true)
    const last = path[path.length - 1]
    const existing = table[last]
    if (existing === undefined) {
      const created: TomlTable = {}
      table[last] = created
      this.headerTables.add(created)
      this.current = created
      return
    }
    if (!isPlainObject(existing) || this.inlineFrozen.has(existing)) {
      this.fail(`Cannot redefine '${path.join(".")}' as a table`)
    }
    if (this.headerTables.has(existing) || this.dottedTables.has(existing)) {
      this.fail(`Table '${path.join(".")}' is defined more than once`)
    }
    this.headerTables.add(existing)
    this.current = existing
  }

  private parseArrayTableHeader() {
    this.pos += 2
    const path = this.parseKey()
    if (!this.startsWith("]]"))
      this.fail("Expected ']]' to close array-of-tables header")
    this.pos += 2
    let table = this.root
    for (const key of path.slice(0, -1)) table = this.descend(table, key, true)
    const last = path[path.length - 1]
    const existing = table[last]
    const created: TomlTable = {}
    if (existing === undefined) {
      const arr = [created]
      this.tableArrays.add(arr)
      table[last] = arr
    } else if (Array.isArray(existing) && this.tableArrays.has(existing)) {
      existing.push(created)
    } else {
      this.fail(
        `Cannot append to '${path.join(".")}': it is not an array of tables`
      )
    }
    this.headerTables.add(created)
    this.current = created
  }

  private parseKeyValue(target: TomlTable) {
    const path = this.parseKey()
    if (this.peek() !== "=") this.fail("Expected '=' after key")
    this.pos++
    this.skipWs()
    const value = this.parseValue()
    let table = target
    for (const key of path.slice(0, -1)) table = this.descend(table, key, false)
    const last = path[path.length - 1]
    if (Object.prototype.hasOwnProperty.call(table, last)) {
      this.fail(`Duplicate key '${path.join(".")}'`)
    }
    table[last] = value
  }

  private parseValue(): unknown {
    const ch = this.peek()
    if (ch === '"') {
      return this.startsWith('"""')
        ? this.parseMultilineBasic()
        : this.parseBasicString()
    }
    if (ch === "'") {
      return this.startsWith("'''")
        ? this.parseMultilineLiteral()
        : this.parseLiteralString()
    }
    if (ch === "[") return this.parseArray()
    if (ch === "{") return this.parseInlineTable()
    if (this.startsWith("true") && !BARE_KEY.test(this.peek(4))) {
      this.pos += 4
      return true
    }
    if (this.startsWith("false") && !BARE_KEY.test(this.peek(5))) {
      this.pos += 5
      return false
    }
    return this.parseScalar()
  }

  private parseEscape(): string {
    this.pos++
    const ch = this.peek()
    this.pos++
    switch (ch) {
      case "b":
        return "\b"
      case "t":
        return "\t"
      case "n":
        return "\n"
      case "f":
        return "\f"
      case "r":
        return "\r"
      case "e":
        return "\x1b"
      case '"':
        return '"'
      case "\\":
        return "\\"
      case "u":
      case "U": {
        const len = ch === "u" ? 4 : 8
        const hex = this.src.slice(this.pos, this.pos + len)
        if (!new RegExp(`^[0-9A-Fa-f]{${len}}$`).test(hex)) {
          this.fail(`Invalid \\${ch} escape`)
        }
        this.pos += len
        const code = parseInt(hex, 16)
        if (code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
          this.fail("Escape is not a valid Unicode scalar value")
        }
        return String.fromCodePoint(code)
      }
      default:
        this.pos -= 2
        return this.fail(`Invalid escape '\\${ch}'`)
    }
  }

  private parseBasicString(): string {
    this.pos++
    let out = ""
    for (;;) {
      const ch = this.peek()
      if (!ch || ch === "\n") this.fail("Unterminated string")
      if (ch === '"') {
        this.pos++
        return out
      }
      if (ch === "\\") {
        out += this.parseEscape()
      } else {
        out += ch
        this.pos++
      }
    }
  }

  private parseLiteralString(): string {
    this.pos++
    const start = this.pos
    while (this.peek() !== "'") {
      if (!this.peek() || this.peek() === "\n")
        this.fail("Unterminated literal string")
      this.pos++
    }
    const out = this.src.slice(start, this.pos)
    this.pos++
    return out
  }

  private skipInitialNewline() {
    if (this.peek() === "\n") this.pos++
    else if (this.peek() === "\r" && this.peek(1) === "\n") this.pos += 2
  }

  private closeMultiline(quote: string): string | null {
    if (!this.startsWith(quote.repeat(3))) return null
    let count = 3
    while (this.peek(count) === quote && count < 5) count++
    this.pos += count
    return quote.repeat(count - 3)
  }

  private parseMultilineBasic(): string {
    this.pos += 3
    this.skipInitialNewline()
    let out = ""
    for (;;) {
      if (this.pos >= this.src.length)
        this.fail("Unterminated multi-line string")
      const closing = this.closeMultiline('"')
      if (closing !== null) return out + closing
      const ch = this.peek()
      if (ch === "\\") {
        const rest = /^\\[ \t]*\r?\n/.exec(this.src.slice(this.pos))
        if (rest) {
          this.pos += rest[0].length
          while (/[ \t\r\n]/.test(this.peek())) this.pos++
          continue
        }
        out += this.parseEscape()
      } else {
        out += ch === "\r" && this.peek(1) === "\n" ? "" : ch
        this.pos++
      }
    }
  }

  private parseMultilineLiteral(): string {
    this.pos += 3
    this.skipInitialNewline()
    let out = ""
    for (;;) {
      if (this.pos >= this.src.length)
        this.fail("Unterminated multi-line literal string")
      const closing = this.closeMultiline("'")
      if (closing !== null) return out + closing
      const ch = this.peek()
      out += ch === "\r" && this.peek(1) === "\n" ? "" : ch
      this.pos++
    }
  }

  private parseArray(): unknown[] {
    this.pos++
    const out: unknown[] = []
    for (;;) {
      this.skipWsNewlinesComments()
      if (this.peek() === "]") {
        this.pos++
        return out
      }
      out.push(this.parseValue())
      this.skipWsNewlinesComments()
      if (this.peek() === ",") {
        this.pos++
        continue
      }
      if (this.peek() === "]") {
        this.pos++
        return out
      }
      this.fail("Expected ',' or ']' in array")
    }
  }

  private parseInlineTable(): TomlTable {
    this.pos++
    const table: TomlTable = {}
    this.skipWs()
    if (this.peek() === "}") {
      this.pos++
      this.inlineFrozen.add(table)
      return table
    }
    for (;;) {
      this.skipWs()
      this.parseKeyValue(table)
      this.skipWs()
      if (this.peek() === ",") {
        this.pos++
        continue
      }
      if (this.peek() === "}") {
        this.pos++
        this.inlineFrozen.add(table)
        return table
      }
      this.fail("Expected ',' or '}' in inline table")
    }
  }

  private parseScalar(): unknown {
    const start = this.pos
    while (this.pos < this.src.length && !/[ \t\r\n,\]}#]/.test(this.peek())) {
      this.pos++
    }
    let token = this.src.slice(start, this.pos)
    if (
      /^\d{4}-\d{2}-\d{2}$/.test(token) &&
      this.peek() === " " &&
      /\d{2}:/.test(this.src.slice(this.pos + 1, this.pos + 4))
    ) {
      this.pos++
      const timeStart = this.pos
      while (
        this.pos < this.src.length &&
        !/[ \t\r\n,\]}#]/.test(this.peek())
      ) {
        this.pos++
      }
      token = `${token}T${this.src.slice(timeStart, this.pos)}`
    }
    if (!token) this.fail("Expected a value")

    if (/^[+-]?(inf|nan)$/.test(token)) {
      if (token.endsWith("nan")) return NaN
      return token.startsWith("-") ? -Infinity : Infinity
    }
    if (/^[+-]?(0|[1-9](_?\d)*)$/.test(token)) {
      return Number(token.replace(/_/g, ""))
    }
    if (/^0x[0-9A-Fa-f](_?[0-9A-Fa-f])*$/.test(token)) {
      return parseInt(token.slice(2).replace(/_/g, ""), 16)
    }
    if (/^0o[0-7](_?[0-7])*$/.test(token)) {
      return parseInt(token.slice(2).replace(/_/g, ""), 8)
    }
    if (/^0b[01](_?[01])*$/.test(token)) {
      return parseInt(token.slice(2).replace(/_/g, ""), 2)
    }
    if (
      /^[+-]?(0|[1-9](_?\d)*)(\.\d(_?\d)*)?([eE][+-]?\d(_?\d)*)?$/.test(token)
    ) {
      return Number(token.replace(/_/g, ""))
    }
    if (
      /^\d{4}-\d{2}-\d{2}([Tt]\d{2}:\d{2}(:\d{2}(\.\d+)?)?([Zz]|[+-]\d{2}:\d{2})?)?$/.test(
        token
      ) ||
      /^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(token)
    ) {
      return token.replace("t", "T").replace("z", "Z")
    }
    this.pos = start
    return this.fail(`Invalid value '${token}'`)
  }
}

export function parseToml(input: string): TomlTable {
  return new TomlParser(input).parse()
}

function formatKey(key: string): string {
  return /^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key)
}

function formatString(value: string): string {
  let out = '"'
  for (const ch of value) {
    const code = ch.codePointAt(0)!
    if (ch === '"') out += '\\"'
    else if (ch === "\\") out += "\\\\"
    else if (ch === "\n") out += "\\n"
    else if (ch === "\t") out += "\\t"
    else if (ch === "\r") out += "\\r"
    else if (code < 0x20 || code === 0x7f) {
      out += `\\u${code.toString(16).padStart(4, "0")}`
    } else out += ch
  }
  return `${out}"`
}

function formatNumber(n: number): string {
  if (Number.isNaN(n)) return "nan"
  if (n === Infinity) return "inf"
  if (n === -Infinity) return "-inf"
  if (Number.isInteger(n) && Math.abs(n) < 1e21) return String(n)
  const s = String(n)
  return /[.eE]/.test(s) ? s : `${s}.0`
}

export interface TomlStringifyResult {
  output: string
  warnings: string[]
}

export function stringifyToml(value: unknown): TomlStringifyResult {
  if (!isPlainObject(value)) {
    throw new Error("TOML documents must have a table (object) at the root")
  }
  const warnings: string[] = []
  const lines: string[] = []

  const inlineValue = (v: unknown, path: string): string | null => {
    if (v === null || v === undefined) {
      warnings.push(`Dropped null at '${path}' (TOML has no null)`)
      return null
    }
    if (typeof v === "string") return formatString(v)
    if (typeof v === "number") return formatNumber(v)
    if (typeof v === "boolean") return String(v)
    if (Array.isArray(v)) {
      const items = v
        .map((item, i) => inlineValue(item, `${path}[${i}]`))
        .filter((x): x is string => x !== null)
      return `[${items.join(", ")}]`
    }
    if (isPlainObject(v)) {
      const parts = Object.entries(v)
        .map(([k, item]) => {
          const rendered = inlineValue(item, `${path}.${k}`)
          return rendered === null ? null : `${formatKey(k)} = ${rendered}`
        })
        .filter((x): x is string => x !== null)
      return parts.length ? `{ ${parts.join(", ")} }` : "{}"
    }
    warnings.push(`Dropped unsupported value at '${path}'`)
    return null
  }

  const isTableArray = (v: unknown): v is TomlTable[] =>
    Array.isArray(v) && v.length > 0 && v.every(isPlainObject)

  const emitTable = (table: TomlTable, path: string[]) => {
    const tables: Array<[string, TomlTable]> = []
    const arrays: Array<[string, TomlTable[]]> = []
    for (const [k, v] of Object.entries(table)) {
      if (isPlainObject(v)) {
        tables.push([k, v])
      } else if (isTableArray(v)) {
        arrays.push([k, v])
      } else {
        const rendered = inlineValue(v, [...path, k].join("."))
        if (rendered !== null) lines.push(`${formatKey(k)} = ${rendered}`)
      }
    }
    for (const [k, sub] of tables) {
      const subPath = [...path, k]
      const hasDirect = Object.values(sub).some(
        (v) => !isPlainObject(v) && !isTableArray(v)
      )
      const isEmpty = Object.keys(sub).length === 0
      if (hasDirect || isEmpty) {
        if (lines.length) lines.push("")
        lines.push(`[${subPath.map(formatKey).join(".")}]`)
      }
      emitTable(sub, subPath)
    }
    for (const [k, items] of arrays) {
      const subPath = [...path, k]
      for (const item of items) {
        if (lines.length) lines.push("")
        lines.push(`[[${subPath.map(formatKey).join(".")}]]`)
        emitTable(item, subPath)
      }
    }
  }

  emitTable(value, [])
  return { output: lines.join("\n") + (lines.length ? "\n" : ""), warnings }
}
