export type PathPart = string | number

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/

export function formatJsonPath(parts: PathPart[]): string {
  return (
    "$" +
    parts
      .map((p) =>
        typeof p === "number"
          ? `[${p}]`
          : IDENT.test(p)
            ? `.${p}`
            : `[${JSON.stringify(p).replace(/^"|"$/g, "'").replace(/\\"/g, '"')}]`
      )
      .join("")
  )
}

export function formatJsonPointer(parts: PathPart[]): string {
  if (parts.length === 0) return ""
  return (
    "/" +
    parts
      .map((p) => String(p).replace(/~/g, "~0").replace(/\//g, "~1"))
      .join("/")
  )
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v)
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== typeof b) return false
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false
    return a.every((v, i) => deepEqual(v, b[i]))
  }
  if (isPlainObject(a)) {
    if (!isPlainObject(b)) return false
    const ka = Object.keys(a)
    const kb = Object.keys(b)
    if (ka.length !== kb.length) return false
    return ka.every(
      (k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k])
    )
  }
  return Number.isNaN(a) && Number.isNaN(b)
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`
  if (isPlainObject(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`)
      .join(",")}}`
  }
  return JSON.stringify(value) ?? "null"
}

export type DiffKind = "added" | "removed" | "changed" | "type"

export interface DiffEntry {
  kind: DiffKind
  path: PathPart[]
  before?: unknown
  after?: unknown
}

export interface DiffOptions {
  ignoreArrayOrder?: boolean
}

function typeLabel(v: unknown): string {
  if (v === null) return "null"
  if (Array.isArray(v)) return "array"
  return typeof v
}

export function diffJson(
  a: unknown,
  b: unknown,
  options: DiffOptions = {}
): DiffEntry[] {
  const out: DiffEntry[] = []
  const walk = (x: unknown, y: unknown, path: PathPart[]) => {
    if (Array.isArray(x) && Array.isArray(y)) {
      if (options.ignoreArrayOrder) {
        const remaining = y.map((v, i) => ({
          key: canonical(v),
          index: i,
          used: false,
        }))
        const removed: number[] = []
        x.forEach((v, i) => {
          const key = canonical(v)
          const match = remaining.find((r) => !r.used && r.key === key)
          if (match) match.used = true
          else removed.push(i)
        })
        for (const i of removed.reverse()) {
          out.push({ kind: "removed", path: [...path, i], before: x[i] })
        }
        for (const r of remaining) {
          if (!r.used)
            out.push({
              kind: "added",
              path: [...path, r.index],
              after: y[r.index],
            })
        }
        return
      }
      const shared = Math.min(x.length, y.length)
      for (let i = 0; i < shared; i++) walk(x[i], y[i], [...path, i])
      for (let i = x.length - 1; i >= y.length; i--) {
        out.push({ kind: "removed", path: [...path, i], before: x[i] })
      }
      for (let i = x.length; i < y.length; i++) {
        out.push({ kind: "added", path: [...path, i], after: y[i] })
      }
      return
    }
    if (isPlainObject(x) && isPlainObject(y)) {
      for (const k of Object.keys(x)) {
        if (!Object.prototype.hasOwnProperty.call(y, k)) {
          out.push({ kind: "removed", path: [...path, k], before: x[k] })
        } else {
          walk(x[k], y[k], [...path, k])
        }
      }
      for (const k of Object.keys(y)) {
        if (!Object.prototype.hasOwnProperty.call(x, k)) {
          out.push({ kind: "added", path: [...path, k], after: y[k] })
        }
      }
      return
    }
    if (deepEqual(x, y)) return
    out.push({
      kind: typeLabel(x) === typeLabel(y) ? "changed" : "type",
      path,
      before: x,
      after: y,
    })
  }
  walk(a, b, [])
  return out
}

export interface JsonPatchOp {
  op: "add" | "remove" | "replace"
  path: string
  value?: unknown
}

export function diffToJsonPatch(entries: DiffEntry[]): JsonPatchOp[] {
  return entries.map((e) => {
    const path = formatJsonPointer(e.path)
    if (e.kind === "removed") return { op: "remove", path }
    if (e.kind === "added") return { op: "add", path, value: e.after }
    return { op: "replace", path, value: e.after }
  })
}

type Selector =
  | { type: "name"; name: string }
  | { type: "wildcard" }
  | { type: "index"; index: number }
  | {
      type: "slice"
      start: number | null
      end: number | null
      step: number | null
    }
  | { type: "filter"; expr: FilterExpr }

interface Segment {
  descendant: boolean
  selectors: Selector[]
}

type FilterExpr =
  | { type: "or"; left: FilterExpr; right: FilterExpr }
  | { type: "and"; left: FilterExpr; right: FilterExpr }
  | { type: "not"; expr: FilterExpr }
  | { type: "compare"; op: string; left: Operand; right: Operand }
  | { type: "regex"; left: Operand; regex: RegExp }
  | { type: "test"; operand: Operand }

type Operand =
  | { type: "literal"; value: unknown }
  | { type: "path"; relative: boolean; segments: Segment[] }
  | { type: "call"; name: string; args: Operand[] }

const FUNCTIONS = new Set(["length", "count", "match", "search", "value"])

class PathParser {
  pos = 0
  constructor(readonly src: string) {}

  fail(message: string): never {
    throw new Error(`${message} at position ${this.pos + 1}`)
  }

  peek(offset = 0) {
    return this.src[this.pos + offset] ?? ""
  }

  ws() {
    while (/\s/.test(this.peek())) this.pos++
  }

  parseQuery(): Segment[] {
    this.ws()
    if (this.peek() !== "$") this.fail("JSONPath must start with '$'")
    this.pos++
    const segments = this.parseSegments()
    this.ws()
    if (this.pos < this.src.length) this.fail(`Unexpected '${this.peek()}'`)
    return segments
  }

  parseSegments(): Segment[] {
    const segments: Segment[] = []
    for (;;) {
      const save = this.pos
      this.ws()
      if (this.peek() === "." && this.peek(1) === ".") {
        this.pos += 2
        if (this.peek() === "[") {
          segments.push({ descendant: true, selectors: this.parseBracket() })
        } else if (this.peek() === "*") {
          this.pos++
          segments.push({ descendant: true, selectors: [{ type: "wildcard" }] })
        } else {
          segments.push({
            descendant: true,
            selectors: [{ type: "name", name: this.parseMemberName() }],
          })
        }
      } else if (this.peek() === ".") {
        this.pos++
        if (this.peek() === "*") {
          this.pos++
          segments.push({
            descendant: false,
            selectors: [{ type: "wildcard" }],
          })
        } else {
          segments.push({
            descendant: false,
            selectors: [{ type: "name", name: this.parseMemberName() }],
          })
        }
      } else if (this.peek() === "[") {
        segments.push({ descendant: false, selectors: this.parseBracket() })
      } else {
        this.pos = save
        return segments
      }
    }
  }

  parseMemberName(): string {
    const m = /^[A-Za-z_$\u0080-￿][A-Za-z0-9_$\-\u0080-￿]*/.exec(
      this.src.slice(this.pos)
    )
    if (!m) this.fail("Expected a member name")
    this.pos += m[0].length
    return m[0]
  }

  parseString(): string {
    const quote = this.peek()
    this.pos++
    let out = ""
    while (this.peek() !== quote) {
      if (!this.peek()) this.fail("Unterminated string")
      if (this.peek() === "\\") {
        const next = this.peek(1)
        const map: Record<string, string> = {
          n: "\n",
          t: "\t",
          r: "\r",
          b: "\b",
          f: "\f",
          "/": "/",
          "\\": "\\",
          "'": "'",
          '"': '"',
        }
        if (next === "u") {
          out += String.fromCharCode(
            parseInt(this.src.slice(this.pos + 2, this.pos + 6), 16)
          )
          this.pos += 6
          continue
        }
        if (!(next in map)) this.fail(`Invalid escape \\${next}`)
        out += map[next]
        this.pos += 2
        continue
      }
      out += this.peek()
      this.pos++
    }
    this.pos++
    return out
  }

  parseInt(): number | null {
    const m = /^-?\d+/.exec(this.src.slice(this.pos))
    if (!m) return null
    this.pos += m[0].length
    return Number(m[0])
  }

  parseBracket(): Selector[] {
    this.pos++
    const selectors: Selector[] = []
    for (;;) {
      this.ws()
      const ch = this.peek()
      if (ch === "'" || ch === '"') {
        selectors.push({ type: "name", name: this.parseString() })
      } else if (ch === "*") {
        this.pos++
        selectors.push({ type: "wildcard" })
      } else if (ch === "?") {
        this.pos++
        this.ws()
        let wrapped = false
        if (this.peek() === "(") {
          const save = this.pos
          this.pos++
          const expr = this.parseOr()
          this.ws()
          if (this.peek() === ")") {
            this.pos++
            this.ws()
            if (this.peek() === "]" || this.peek() === ",") {
              selectors.push({ type: "filter", expr })
              wrapped = true
            }
          }
          if (!wrapped) this.pos = save
        }
        if (!wrapped) selectors.push({ type: "filter", expr: this.parseOr() })
      } else {
        const start = this.parseInt()
        this.ws()
        if (this.peek() === ":") {
          this.pos++
          this.ws()
          const end = this.parseInt()
          this.ws()
          let step: number | null = null
          if (this.peek() === ":") {
            this.pos++
            this.ws()
            step = this.parseInt()
          }
          selectors.push({ type: "slice", start, end, step })
        } else if (start !== null) {
          selectors.push({ type: "index", index: start })
        } else {
          this.fail("Invalid selector")
        }
      }
      this.ws()
      if (this.peek() === ",") {
        this.pos++
        continue
      }
      if (this.peek() === "]") {
        this.pos++
        return selectors
      }
      this.fail("Expected ',' or ']'")
    }
  }

  parseOr(): FilterExpr {
    let left = this.parseAnd()
    for (;;) {
      this.ws()
      if (this.peek() === "|" && this.peek(1) === "|") {
        this.pos += 2
        left = { type: "or", left, right: this.parseAnd() }
      } else return left
    }
  }

  parseAnd(): FilterExpr {
    let left = this.parseUnary()
    for (;;) {
      this.ws()
      if (this.peek() === "&" && this.peek(1) === "&") {
        this.pos += 2
        left = { type: "and", left, right: this.parseUnary() }
      } else return left
    }
  }

  parseUnary(): FilterExpr {
    this.ws()
    if (this.peek() === "!" && this.peek(1) !== "=") {
      this.pos++
      return { type: "not", expr: this.parseUnary() }
    }
    if (this.peek() === "(") {
      this.pos++
      const expr = this.parseOr()
      this.ws()
      if (this.peek() !== ")") this.fail("Expected ')'")
      this.pos++
      return expr
    }
    const left = this.parseOperand()
    this.ws()
    const op = /^(==|!=|<=|>=|<|>|=~)/.exec(this.src.slice(this.pos))?.[0]
    if (!op) return { type: "test", operand: left }
    this.pos += op.length
    this.ws()
    if (op === "=~") {
      if (this.peek() !== "/") this.fail("Expected /regex/ after =~")
      const m = /^\/((?:\\.|[^/\\])+)\/([gimsuy]*)/.exec(
        this.src.slice(this.pos)
      )
      if (!m) this.fail("Invalid regex literal")
      this.pos += m[0].length
      return {
        type: "regex",
        left,
        regex: new RegExp(m[1], m[2].replace("g", "")),
      }
    }
    return { type: "compare", op, left, right: this.parseOperand() }
  }

  parseOperand(): Operand {
    this.ws()
    const ch = this.peek()
    if (ch === "@" || ch === "$") {
      this.pos++
      return {
        type: "path",
        relative: ch === "@",
        segments: this.parseSegments(),
      }
    }
    if (ch === "'" || ch === '"')
      return { type: "literal", value: this.parseString() }
    const num = /^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?/.exec(
      this.src.slice(this.pos)
    )
    if (num) {
      this.pos += num[0].length
      return { type: "literal", value: Number(num[0]) }
    }
    for (const [word, value] of [
      ["true", true],
      ["false", false],
      ["null", null],
    ] as const) {
      if (this.src.startsWith(word, this.pos)) {
        this.pos += word.length
        return { type: "literal", value }
      }
    }
    const fn = /^([a-z_][a-z0-9_]*)\s*\(/.exec(this.src.slice(this.pos))
    if (fn) {
      if (!FUNCTIONS.has(fn[1])) this.fail(`Unknown function ${fn[1]}()`)
      this.pos += fn[0].length
      const args: Operand[] = []
      this.ws()
      if (this.peek() !== ")") {
        for (;;) {
          args.push(this.parseOperand())
          this.ws()
          if (this.peek() === ",") {
            this.pos++
            continue
          }
          break
        }
      }
      if (this.peek() !== ")")
        this.fail("Expected ')' after function arguments")
      this.pos++
      return { type: "call", name: fn[1], args }
    }
    return this.fail("Expected a value, @path, $path, or function")
  }
}

export interface QueryNode {
  path: PathPart[]
  value: unknown
}

function children(node: QueryNode): QueryNode[] {
  if (Array.isArray(node.value)) {
    return node.value.map((v, i) => ({ path: [...node.path, i], value: v }))
  }
  if (isPlainObject(node.value)) {
    return Object.entries(node.value).map(([k, v]) => ({
      path: [...node.path, k],
      value: v,
    }))
  }
  return []
}

function descendants(node: QueryNode): QueryNode[] {
  const out: QueryNode[] = [node]
  for (const c of children(node)) out.push(...descendants(c))
  return out
}

function sliceIndices(
  length: number,
  sel: Extract<Selector, { type: "slice" }>
): number[] {
  const step = sel.step ?? 1
  if (step === 0) return []
  const norm = (i: number) => (i >= 0 ? i : length + i)
  const out: number[] = []
  if (step > 0) {
    const lower = Math.min(Math.max(norm(sel.start ?? 0), 0), length)
    const upper = Math.min(Math.max(norm(sel.end ?? length), 0), length)
    for (let i = lower; i < upper; i += step) out.push(i)
  } else {
    const upper = Math.min(
      Math.max(norm(sel.start ?? length - 1), -1),
      length - 1
    )
    const lower = Math.min(
      Math.max(sel.end === null ? -1 : norm(sel.end), -1),
      length - 1
    )
    for (let i = upper; i > lower; i += step) out.push(i)
  }
  return out
}

type Evaluated = { nodes: QueryNode[] } | { value: unknown }

function asValue(e: Evaluated): unknown {
  if ("value" in e) return e.value
  return e.nodes.length === 1 ? e.nodes[0].value : undefined
}

function evalOperand(
  op: Operand,
  current: QueryNode,
  root: QueryNode
): Evaluated {
  if (op.type === "literal") return { value: op.value }
  if (op.type === "path") {
    return {
      nodes: runSegments([op.relative ? current : root], op.segments, root),
    }
  }
  const args = op.args.map((a) => evalOperand(a, current, root))
  switch (op.name) {
    case "length": {
      const v = asValue(args[0] ?? { value: undefined })
      if (typeof v === "string") return { value: [...v].length }
      if (Array.isArray(v)) return { value: v.length }
      if (isPlainObject(v)) return { value: Object.keys(v).length }
      return { value: undefined }
    }
    case "count": {
      const a = args[0]
      return { value: a && "nodes" in a ? a.nodes.length : 0 }
    }
    case "value":
      return { value: asValue(args[0] ?? { value: undefined }) }
    case "match":
    case "search": {
      const s = asValue(args[0] ?? { value: undefined })
      const pattern = asValue(args[1] ?? { value: undefined })
      if (typeof s !== "string" || typeof pattern !== "string")
        return { value: false }
      try {
        const re = new RegExp(
          op.name === "match" ? `^(?:${pattern})$` : pattern,
          "u"
        )
        return { value: re.test(s) }
      } catch {
        return { value: false }
      }
    }
  }
  return { value: undefined }
}

function compareValues(op: string, a: unknown, b: unknown): boolean {
  switch (op) {
    case "==":
      return a === undefined && b === undefined ? true : deepEqual(a, b)
    case "!=":
      return !(a === undefined && b === undefined ? true : deepEqual(a, b))
  }
  if (typeof a === "number" && typeof b === "number") {
    if (op === "<") return a < b
    if (op === "<=") return a <= b
    if (op === ">") return a > b
    if (op === ">=") return a >= b
  }
  if (typeof a === "string" && typeof b === "string") {
    if (op === "<") return a < b
    if (op === "<=") return a <= b
    if (op === ">") return a > b
    if (op === ">=") return a >= b
  }
  if (op === "<=" || op === ">=") return deepEqual(a, b)
  return false
}

function evalFilter(
  expr: FilterExpr,
  current: QueryNode,
  root: QueryNode
): boolean {
  switch (expr.type) {
    case "or":
      return (
        evalFilter(expr.left, current, root) ||
        evalFilter(expr.right, current, root)
      )
    case "and":
      return (
        evalFilter(expr.left, current, root) &&
        evalFilter(expr.right, current, root)
      )
    case "not":
      return !evalFilter(expr.expr, current, root)
    case "compare":
      return compareValues(
        expr.op,
        asValue(evalOperand(expr.left, current, root)),
        asValue(evalOperand(expr.right, current, root))
      )
    case "regex": {
      const v = asValue(evalOperand(expr.left, current, root))
      return typeof v === "string" && expr.regex.test(v)
    }
    case "test": {
      const r = evalOperand(expr.operand, current, root)
      if ("nodes" in r) return r.nodes.length > 0
      return (
        r.value === true ||
        (r.value !== false && r.value !== undefined && r.value !== null)
      )
    }
  }
}

function applySelector(
  node: QueryNode,
  sel: Selector,
  root: QueryNode
): QueryNode[] {
  const v = node.value
  switch (sel.type) {
    case "name":
      return isPlainObject(v) &&
        Object.prototype.hasOwnProperty.call(v, sel.name)
        ? [{ path: [...node.path, sel.name], value: v[sel.name] }]
        : []
    case "wildcard":
      return children(node)
    case "index": {
      if (!Array.isArray(v)) return []
      const i = sel.index < 0 ? v.length + sel.index : sel.index
      return i >= 0 && i < v.length
        ? [{ path: [...node.path, i], value: v[i] }]
        : []
    }
    case "slice":
      if (!Array.isArray(v)) return []
      return sliceIndices(v.length, sel).map((i) => ({
        path: [...node.path, i],
        value: v[i],
      }))
    case "filter":
      return children(node).filter((c) => evalFilter(sel.expr, c, root))
  }
}

function runSegments(
  start: QueryNode[],
  segments: Segment[],
  root: QueryNode
): QueryNode[] {
  let nodes = start
  for (const seg of segments) {
    const next: QueryNode[] = []
    for (const node of nodes) {
      const targets = seg.descendant ? descendants(node) : [node]
      for (const t of targets) {
        for (const sel of seg.selectors)
          next.push(...applySelector(t, sel, root))
      }
    }
    nodes = next
  }
  return nodes
}

export function queryJsonPath(data: unknown, path: string): QueryNode[] {
  const segments = new PathParser(path).parseQuery()
  const root: QueryNode = { path: [], value: data }
  return runSegments([root], segments, root)
}
