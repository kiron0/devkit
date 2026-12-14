export type BezierPoints = [number, number, number, number]

export const EASING_PRESETS: Array<{ name: string; value: BezierPoints }> = [
  { name: "ease", value: [0.25, 0.1, 0.25, 1] },
  { name: "ease-in", value: [0.42, 0, 1, 1] },
  { name: "ease-out", value: [0, 0, 0.58, 1] },
  { name: "ease-in-out", value: [0.42, 0, 0.58, 1] },
  { name: "linear", value: [0, 0, 1, 1] },
  { name: "easeInSine", value: [0.12, 0, 0.39, 0] },
  { name: "easeOutSine", value: [0.61, 1, 0.88, 1] },
  { name: "easeInOutSine", value: [0.37, 0, 0.63, 1] },
  { name: "easeInQuad", value: [0.11, 0, 0.5, 0] },
  { name: "easeOutQuad", value: [0.5, 1, 0.89, 1] },
  { name: "easeInOutQuad", value: [0.45, 0, 0.55, 1] },
  { name: "easeInCubic", value: [0.32, 0, 0.67, 0] },
  { name: "easeOutCubic", value: [0.33, 1, 0.68, 1] },
  { name: "easeInOutCubic", value: [0.65, 0, 0.35, 1] },
  { name: "easeInQuart", value: [0.5, 0, 0.75, 0] },
  { name: "easeOutQuart", value: [0.25, 1, 0.5, 1] },
  { name: "easeInOutQuart", value: [0.76, 0, 0.24, 1] },
  { name: "easeInQuint", value: [0.64, 0, 0.78, 0] },
  { name: "easeOutQuint", value: [0.22, 1, 0.36, 1] },
  { name: "easeInOutQuint", value: [0.83, 0, 0.17, 1] },
  { name: "easeInExpo", value: [0.7, 0, 0.84, 0] },
  { name: "easeOutExpo", value: [0.16, 1, 0.3, 1] },
  { name: "easeInOutExpo", value: [0.87, 0, 0.13, 1] },
  { name: "easeInCirc", value: [0.55, 0, 1, 0.45] },
  { name: "easeOutCirc", value: [0, 0.55, 0.45, 1] },
  { name: "easeInOutCirc", value: [0.85, 0, 0.15, 1] },
  { name: "easeInBack", value: [0.36, 0, 0.66, -0.56] },
  { name: "easeOutBack", value: [0.34, 1.56, 0.64, 1] },
  { name: "easeInOutBack", value: [0.68, -0.6, 0.32, 1.6] },
]

export function cubicBezierEasing([x1, y1, x2, y2]: BezierPoints) {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t
  const sampleDx = (t: number) => (3 * ax * t + 2 * bx) * t + cx
  const solveT = (x: number) => {
    let t = x
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x
      if (Math.abs(err) < 1e-7) return t
      const d = sampleDx(t)
      if (Math.abs(d) < 1e-6) break
      t -= err / d
    }
    let lo = 0
    let hi = 1
    t = x
    while (lo < hi) {
      const v = sampleX(t)
      if (Math.abs(v - x) < 1e-7) return t
      if (x > v) lo = t
      else hi = t
      t = (lo + hi) / 2
      if (hi - lo < 1e-9) break
    }
    return t
  }
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    return sampleY(solveT(x))
  }
}

function trimNumber(n: number, digits = 3): string {
  const fixed = Number(n.toFixed(digits))
  return Object.is(fixed, -0) ? "0" : String(fixed)
}

export function formatCubicBezier(points: BezierPoints): string {
  return `cubic-bezier(${points.map((p) => trimNumber(p)).join(", ")})`
}

export function parseCubicBezier(input: string): BezierPoints | null {
  const preset = EASING_PRESETS.find((p) => p.name === input.trim())
  if (preset) return preset.value
  const m =
    /cubic-bezier\(([^)]*)\)/i.exec(input) ?? /^\s*([-\d.,\s]+)\s*$/.exec(input)
  if (!m) return null
  const nums = m[1]
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
  if (nums.length !== 4 || nums.some((n) => !Number.isFinite(n))) return null
  if (nums[0] < 0 || nums[0] > 1 || nums[2] < 0 || nums[2] > 1) return null
  return nums as BezierPoints
}

export function toLinearEasing(points: BezierPoints, steps = 20): string {
  const fn = cubicBezierEasing(points)
  const n = Math.max(2, Math.min(100, Math.round(steps)))
  const stops: string[] = []
  for (let i = 0; i <= n; i++) {
    const x = i / n
    const y = trimNumber(fn(x), 4)
    stops.push(i === 0 || i === n ? y : `${y} ${trimNumber(x * 100, 2)}%`)
  }
  return `linear(${stops.join(", ")})`
}

type Token =
  | { type: "num"; value: number }
  | { type: "id"; value: string }
  | { type: "op"; value: string }

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
  phi: (1 + Math.sqrt(5)) / 2,
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0)
    throw new Error("Factorial needs a non-negative integer")
  if (n > 170) return Infinity
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a))
  b = Math.abs(Math.round(b))
  while (b) [a, b] = [b, a % b]
  return a
}

export type AngleMode = "rad" | "deg"

function functionTable(
  mode: AngleMode
): Record<string, (...args: number[]) => number> {
  const toRad = (x: number) => (mode === "deg" ? (x * Math.PI) / 180 : x)
  const fromRad = (x: number) => (mode === "deg" ? (x * 180) / Math.PI : x)
  return {
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    abs: Math.abs,
    round: (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d,
    floor: Math.floor,
    ceil: Math.ceil,
    trunc: Math.trunc,
    sign: Math.sign,
    exp: Math.exp,
    ln: Math.log,
    log: (x, base) =>
      base === undefined ? Math.log10(x) : Math.log(x) / Math.log(base),
    log2: Math.log2,
    log10: Math.log10,
    sin: (x) => Math.sin(toRad(x)),
    cos: (x) => Math.cos(toRad(x)),
    tan: (x) => Math.tan(toRad(x)),
    asin: (x) => fromRad(Math.asin(x)),
    acos: (x) => fromRad(Math.acos(x)),
    atan: (x) => fromRad(Math.atan(x)),
    atan2: (y, x) => fromRad(Math.atan2(y, x)),
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    min: (...a) => Math.min(...a),
    max: (...a) => Math.max(...a),
    hypot: (...a) => Math.hypot(...a),
    pow: Math.pow,
    gcd: (...a) => a.reduce((x, y) => gcd(x, y)),
    lcm: (...a) =>
      a.reduce((x, y) => Math.abs(Math.round(x) * Math.round(y)) / gcd(x, y)),
    fact: factorial,
    ncr: (n, k) => factorial(n) / (factorial(k) * factorial(n - k)),
    npr: (n, k) => factorial(n) / factorial(n - k),
    avg: (...a) => a.reduce((s, x) => s + x, 0) / a.length,
    sum: (...a) => a.reduce((s, x) => s + x, 0),
  }
}

export const MATH_FUNCTION_NAMES = Object.keys(functionTable("rad"))

function tokenize(src: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  while (i < src.length) {
    const ch = src[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }
    const hex = /^0x[0-9a-fA-F]+|^0b[01]+/.exec(src.slice(i))
    if (hex) {
      tokens.push({ type: "num", value: Number(hex[0]) })
      i += hex[0].length
      continue
    }
    const num = /^(\d[\d_]*\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(src.slice(i))
    if (num) {
      tokens.push({ type: "num", value: Number(num[0].replace(/_/g, "")) })
      i += num[0].length
      continue
    }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))
    if (id) {
      tokens.push({ type: "id", value: id[0] })
      i += id[0].length
      continue
    }
    if (src.startsWith("**", i)) {
      tokens.push({ type: "op", value: "^" })
      i += 2
      continue
    }
    if ("+-*/^%!(),=×÷−".includes(ch)) {
      const value = ch === "×" ? "*" : ch === "÷" ? "/" : ch === "−" ? "-" : ch
      tokens.push({ type: "op", value })
      i++
      continue
    }
    throw new Error(`Unexpected character '${ch}'`)
  }
  return tokens
}

class ExpressionParser {
  private i = 0
  constructor(
    private readonly tokens: Token[],
    private readonly vars: Record<string, number>,
    private readonly fns: Record<string, (...args: number[]) => number>
  ) {}

  private peek(): Token | undefined {
    return this.tokens[this.i]
  }

  private isOp(value: string): boolean {
    const t = this.peek()
    return !!t && t.type === "op" && t.value === value
  }

  parse(): number {
    const v = this.additive()
    if (this.i < this.tokens.length) {
      const t = this.tokens[this.i]
      throw new Error(`Unexpected '${t.value}'`)
    }
    return v
  }

  private additive(): number {
    let left = this.multiplicative()
    for (;;) {
      if (this.isOp("+")) {
        this.i++
        left += this.multiplicative()
      } else if (this.isOp("-")) {
        this.i++
        left -= this.multiplicative()
      } else return left
    }
  }

  private multiplicative(): number {
    let left = this.unary()
    for (;;) {
      const t = this.peek()
      if (this.isOp("*")) {
        this.i++
        left *= this.unary()
      } else if (this.isOp("/")) {
        this.i++
        left /= this.unary()
      } else if (t?.type === "id" && t.value === "mod") {
        this.i++
        const r = this.unary()
        left = ((left % r) + r) % r
      } else if (
        t &&
        (t.type === "num" ||
          t.type === "id" ||
          (t.type === "op" && t.value === "("))
      ) {
        left *= this.unary()
      } else return left
    }
  }

  private unary(): number {
    if (this.isOp("-")) {
      this.i++
      return -this.unary()
    }
    if (this.isOp("+")) {
      this.i++
      return this.unary()
    }
    return this.power()
  }

  private power(): number {
    const base = this.postfix()
    if (this.isOp("^")) {
      this.i++
      return base ** this.unary()
    }
    return base
  }

  private postfix(): number {
    let v = this.primary()
    for (;;) {
      if (this.isOp("!")) {
        this.i++
        v = factorial(v)
      } else if (this.isOp("%")) {
        this.i++
        v = v / 100
      } else return v
    }
  }

  private primary(): number {
    const t = this.peek()
    if (!t) throw new Error("Unexpected end of expression")
    if (t.type === "num") {
      this.i++
      return t.value
    }
    if (t.type === "op" && t.value === "(") {
      this.i++
      const v = this.additive()
      if (!this.isOp(")")) throw new Error("Missing ')'")
      this.i++
      return v
    }
    if (t.type === "id") {
      this.i++
      const name = t.value
      if (this.isOp("(")) {
        const fn = this.fns[name.toLowerCase()]
        if (!fn) throw new Error(`Unknown function '${name}'`)
        this.i++
        const args: number[] = []
        if (!this.isOp(")")) {
          for (;;) {
            args.push(this.additive())
            if (this.isOp(",")) {
              this.i++
              continue
            }
            break
          }
        }
        if (!this.isOp(")")) throw new Error(`Missing ')' after ${name}(`)
        this.i++
        return fn(...args)
      }
      if (name in this.vars) return this.vars[name]
      const lower = name.toLowerCase()
      if (lower in CONSTANTS) return CONSTANTS[lower]
      throw new Error(`Unknown variable '${name}'`)
    }
    throw new Error(`Unexpected '${t.value}'`)
  }
}

export function evaluateExpression(
  expr: string,
  vars: Record<string, number> = {},
  mode: AngleMode = "rad"
): number {
  const tokens = tokenize(expr)
  if (tokens.length === 0) throw new Error("Empty expression")
  return new ExpressionParser(tokens, vars, functionTable(mode)).parse()
}

export interface SheetLine {
  input: string
  result: number | null
  error: string | null
  variable: string | null
}

export function evaluateSheet(
  text: string,
  mode: AngleMode = "rad"
): SheetLine[] {
  const vars: Record<string, number> = {}
  const out: SheetLine[] = []
  for (const raw of text.split(/\r?\n/)) {
    const input = raw.replace(/\/\/.*$|#.*$/, "").trim()
    if (!input) {
      out.push({ input: raw, result: null, error: null, variable: null })
      continue
    }
    const assign = /^([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)\s*(.+)$/.exec(input)
    try {
      const expr = assign ? assign[2] : input
      const result = evaluateExpression(expr, vars, mode)
      if (assign) vars[assign[1]] = result
      vars.ans = result
      out.push({
        input: raw,
        result,
        error: null,
        variable: assign ? assign[1] : null,
      })
    } catch (err) {
      out.push({
        input: raw,
        result: null,
        error: err instanceof Error ? err.message : "Invalid expression",
        variable: null,
      })
    }
  }
  return out
}

export function formatResult(n: number): string {
  if (Number.isNaN(n)) return "NaN"
  if (!Number.isFinite(n)) return n > 0 ? "∞" : "−∞"
  const rounded = Number(n.toPrecision(12))
  if (
    Math.abs(rounded) >= 1e15 ||
    (rounded !== 0 && Math.abs(rounded) < 1e-9)
  ) {
    return rounded.toExponential(8).replace(/\.?0+e/, "e")
  }
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 10 })
}

export type PercentMode =
  | "percent-of"
  | "what-percent"
  | "change"
  | "increase"
  | "decrease"
  | "difference"
  | "reverse"

export function computePercent(
  mode: PercentMode,
  a: number,
  b: number
): number {
  switch (mode) {
    case "percent-of":
      return (a / 100) * b
    case "what-percent":
      return (a / b) * 100
    case "change":
      return ((b - a) / Math.abs(a)) * 100
    case "increase":
      return a * (1 + b / 100)
    case "decrease":
      return a * (1 - b / 100)
    case "difference":
      return (Math.abs(a - b) / ((a + b) / 2)) * 100
    case "reverse":
      return a / (b / 100)
  }
}

export type ColumnAlign = "none" | "left" | "center" | "right"

export function parseDelimited(text: string): string[][] {
  const trimmed = text.replace(/\s+$/, "")
  if (!trimmed) return []
  const lines = trimmed.split(/\r?\n/)
  if (lines.every((l) => /^\s*\|/.test(l))) {
    return lines
      .filter((l) => !/^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(l))
      .map((l) => {
        const body = l.trim().replace(/^\|/, "").replace(/\|$/, "")
        const cells: string[] = []
        let cur = ""
        for (let i = 0; i < body.length; i++) {
          if (body[i] === "\\" && body[i + 1] === "|") {
            cur += "|"
            i++
          } else if (body[i] === "|") {
            cells.push(cur.trim())
            cur = ""
          } else cur += body[i]
        }
        cells.push(cur.trim())
        return cells
      })
  }
  const sample = lines.slice(0, 5).join("\n")
  const delimiter = sample.includes("\t")
    ? "\t"
    : (sample.match(/;/g)?.length ?? 0) > (sample.match(/,/g)?.length ?? 0)
      ? ";"
      : ","
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]
    if (quoted) {
      if (ch === '"' && trimmed[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') quoted = false
      else cell += ch
      continue
    }
    if (ch === '"' && cell === "") quoted = true
    else if (ch === delimiter) {
      row.push(cell)
      cell = ""
    } else if (ch === "\n" || (ch === "\r" && trimmed[i + 1] === "\n")) {
      if (ch === "\r") i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
    } else cell += ch
  }
  row.push(cell)
  rows.push(row)
  return rows.map((r) => r.map((c) => c.trim()))
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>")
}

function displayWidth(s: string): number {
  let w = 0
  for (const ch of s) {
    const code = ch.codePointAt(0)!
    w +=
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0xa4cf) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xff00 && code <= 0xff60) ||
      (code >= 0x1f300 && code <= 0x1faff)
        ? 2
        : 1
  }
  return w
}

function pad(s: string, width: number, align: ColumnAlign): string {
  const gap = width - displayWidth(s)
  if (gap <= 0) return s
  if (align === "right") return " ".repeat(gap) + s
  if (align === "center") {
    const left = Math.floor(gap / 2)
    return " ".repeat(left) + s + " ".repeat(gap - left)
  }
  return s + " ".repeat(gap)
}

export function buildMarkdownTable(
  rows: string[][],
  aligns: ColumnAlign[] = [],
  pretty = true
): string {
  if (rows.length === 0) return ""
  const cols = Math.max(...rows.map((r) => r.length))
  const grid = rows.map((r) =>
    Array.from({ length: cols }, (_, i) => escapeCell(r[i] ?? ""))
  )
  const widths = Array.from({ length: cols }, (_, c) =>
    pretty ? Math.max(3, ...grid.map((r) => displayWidth(r[c]))) : 3
  )
  const sep = widths.map((w, c) => {
    const a = aligns[c] ?? "none"
    const dashes = "-".repeat(
      Math.max(1, w - (a === "center" ? 2 : a === "none" ? 0 : 1))
    )
    if (a === "left") return `:${dashes}`
    if (a === "right") return `${dashes}:`
    if (a === "center") return `:${dashes}:`
    return dashes
  })
  const line = (cells: string[]) =>
    `| ${cells.map((c, i) => (pretty ? pad(c, widths[i], aligns[i] ?? "none") : c)).join(" | ")} |`
  return [
    line(grid[0]),
    `| ${sep.join(" | ")} |`,
    ...grid.slice(1).map(line),
  ].join("\n")
}

const ROMAN_TABLE: Array<[number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
]

const OVERLINE = "̅"

function basicRoman(n: number): string {
  let out = ""
  for (const [value, sym] of ROMAN_TABLE) {
    while (n >= value) {
      out += sym
      n -= value
    }
  }
  return out
}

export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999999) {
    throw new Error("Enter a whole number from 1 to 3,999,999")
  }
  if (n < 4000) return basicRoman(n)
  const thousands = Math.floor(n / 1000)
  const rest = n % 1000
  const over = [...basicRoman(thousands)].map((c) => c + OVERLINE).join("")
  return over + basicRoman(rest)
}

const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
}

export interface RomanParse {
  value: number
  parts: Array<{ symbol: string; value: number }>
}

export function fromRoman(input: string): RomanParse {
  const s = input.trim().toUpperCase().replace(/\s/g, "")
  if (!s) throw new Error("Enter a Roman numeral")
  const symbols: Array<{ ch: string; mult: number }> = []
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (!(ch in ROMAN_VALUES))
      throw new Error(`'${ch}' is not a Roman numeral symbol`)
    if (s[i + 1] === OVERLINE) {
      symbols.push({ ch, mult: 1000 })
      i++
    } else symbols.push({ ch, mult: 1 })
  }
  const overPart = symbols
    .filter((x) => x.mult === 1000)
    .map((x) => x.ch)
    .join("")
  const plainPart = symbols
    .filter((x) => x.mult === 1)
    .map((x) => x.ch)
    .join("")
  const firstPlain = symbols.findIndex((x) => x.mult === 1)
  if (
    firstPlain !== -1 &&
    symbols.slice(firstPlain).some((x) => x.mult === 1000)
  ) {
    throw new Error("Overlined symbols must come first")
  }
  const canonical = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/
  if (!canonical.test(plainPart) || (overPart && !canonical.test(overPart))) {
    throw new Error("Not a valid standard Roman numeral")
  }
  const parts: Array<{ symbol: string; value: number }> = []
  const decompose = (str: string, mult: number) => {
    let i = 0
    for (const [value, sym] of ROMAN_TABLE) {
      while (str.startsWith(sym, i)) {
        parts.push({
          symbol:
            mult === 1000 ? [...sym].map((c) => c + OVERLINE).join("") : sym,
          value: value * mult,
        })
        i += sym.length
      }
    }
  }
  decompose(overPart, 1000)
  decompose(plainPart, 1)
  const value = parts.reduce((s, p) => s + p.value, 0)
  if (value === 0) throw new Error("Not a valid standard Roman numeral")
  if (overPart && plainPart.startsWith("M")) {
    throw new Error(
      "Use overlined numerals instead of M for thousands above 3999"
    )
  }
  return { value, parts }
}

export function dateToRoman(date: Date): string {
  return [date.getDate(), date.getMonth() + 1, date.getFullYear()]
    .map((n) => toRoman(n))
    .join(" · ")
}
