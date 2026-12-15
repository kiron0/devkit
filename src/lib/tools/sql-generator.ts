import { parseDelimited } from "@/lib/tools/calc-tools"

export type SqlDialect = "postgres" | "mysql" | "sqlite" | "sqlserver"

export type ColumnKind =
  | "integer"
  | "bigint"
  | "decimal"
  | "boolean"
  | "date"
  | "timestamp"
  | "text"
  | "json"

export interface ColumnDef {
  source: string
  name: string
  kind: ColumnKind
  nullable: boolean
  maxLength: number
}

export interface SqlOptions {
  dialect: SqlDialect
  table: string
  batchSize: number
  createTable: boolean
  ifNotExists: boolean
  primaryKey: string | null
  snakeCase: boolean
  dropTable: boolean
}

export type Row = Record<string, unknown>

export function rowsFromCsv(text: string): Row[] {
  const grid = parseDelimited(text)
  if (grid.length < 1) return []
  const header = grid[0].map((h, i) => h.trim() || `column_${i + 1}`)
  return grid
    .slice(1)
    .map((cells) =>
      Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""]))
    )
}

export function rowsFromJson(text: string): Row[] {
  const parsed = JSON.parse(text) as unknown
  const arr = Array.isArray(parsed) ? parsed : [parsed]
  if (
    !arr.every((r) => r !== null && typeof r === "object" && !Array.isArray(r))
  ) {
    throw new Error("JSON must be an object or an array of objects")
  }
  return arr as Row[]
}

const INT_RE = /^-?\d+$/
const DEC_RE = /^-?(\d+\.\d*|\.\d+|\d+)([eE][-+]?\d+)?$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TS_RE =
  /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/
const BOOL_RE = /^(true|false)$/i

function isBlank(v: unknown): boolean {
  return v === null || v === undefined || v === ""
}

function kindOf(v: unknown): ColumnKind {
  if (typeof v === "boolean") return "boolean"
  if (typeof v === "number") {
    if (!Number.isInteger(v)) return "decimal"
    return Math.abs(v) > 2147483647 ? "bigint" : "integer"
  }
  if (typeof v === "object") return "json"
  const s = String(v).trim()
  if (BOOL_RE.test(s)) return "boolean"
  if (INT_RE.test(s)) {
    if (s.replace("-", "").length > 1 && s.replace("-", "").startsWith("0"))
      return "text"
    const n = Number(s)
    if (!Number.isSafeInteger(n)) return "text"
    return Math.abs(n) > 2147483647 ? "bigint" : "integer"
  }
  if (DEC_RE.test(s)) return "decimal"
  if (DATE_RE.test(s)) return "date"
  if (TS_RE.test(s)) return "timestamp"
  return "text"
}

const RANK: ColumnKind[] = ["boolean", "integer", "bigint", "decimal"]

function mergeKinds(a: ColumnKind | null, b: ColumnKind): ColumnKind {
  if (!a || a === b) return b
  if (
    RANK.includes(a) &&
    RANK.includes(b) &&
    a !== "boolean" &&
    b !== "boolean"
  ) {
    return RANK[Math.max(RANK.indexOf(a), RANK.indexOf(b))]
  }
  if (
    (a === "date" && b === "timestamp") ||
    (a === "timestamp" && b === "date")
  )
    return "timestamp"
  if (a === "json" || b === "json") return "json"
  return "text"
}

export function toSnake(name: string): string {
  const s = name
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase()
  if (!s) return "column"
  return /^\d/.test(s) ? `c_${s}` : s
}

export function inferColumns(rows: Row[], snakeCase: boolean): ColumnDef[] {
  const order: string[] = []
  for (const r of rows)
    for (const k of Object.keys(r)) if (!order.includes(k)) order.push(k)
  const used = new Set<string>()
  return order.map((source) => {
    let kind: ColumnKind | null = null
    let nullable = false
    let maxLength = 0
    for (const r of rows) {
      const v = r[source]
      if (isBlank(v)) {
        nullable = true
        continue
      }
      kind = mergeKinds(kind, kindOf(v))
      const len =
        typeof v === "object" ? JSON.stringify(v).length : String(v).length
      maxLength = Math.max(maxLength, len)
    }
    let name = snakeCase ? toSnake(source) : source
    const base = name
    let n = 2
    while (used.has(name)) name = `${base}_${n++}`
    used.add(name)
    return { source, name, kind: kind ?? "text", nullable, maxLength }
  })
}

export function quoteIdent(name: string, dialect: SqlDialect): string {
  if (dialect === "mysql") return `\`${name.replace(/`/g, "``")}\``
  if (dialect === "sqlserver") return `[${name.replace(/]/g, "]]")}]`
  return `"${name.replace(/"/g, '""')}"`
}

function varcharSize(max: number): number {
  const steps = [16, 32, 64, 128, 255, 512, 1024, 2048, 4000]
  return steps.find((s) => s >= max * 1.25) ?? 0
}

export function sqlType(col: ColumnDef, dialect: SqlDialect): string {
  const size = varcharSize(col.maxLength)
  switch (col.kind) {
    case "integer":
      return dialect === "sqlite" ? "INTEGER" : "INT"
    case "bigint":
      return dialect === "sqlite" ? "INTEGER" : "BIGINT"
    case "decimal":
      return {
        postgres: "DOUBLE PRECISION",
        mysql: "DOUBLE",
        sqlite: "REAL",
        sqlserver: "FLOAT",
      }[dialect]
    case "boolean":
      return {
        postgres: "BOOLEAN",
        mysql: "BOOLEAN",
        sqlite: "INTEGER",
        sqlserver: "BIT",
      }[dialect]
    case "date":
      return dialect === "sqlite" ? "TEXT" : "DATE"
    case "timestamp":
      return {
        postgres: "TIMESTAMPTZ",
        mysql: "DATETIME",
        sqlite: "TEXT",
        sqlserver: "DATETIMEOFFSET",
      }[dialect]
    case "json":
      return {
        postgres: "JSONB",
        mysql: "JSON",
        sqlite: "TEXT",
        sqlserver: "NVARCHAR(MAX)",
      }[dialect]
    default:
      if (dialect === "sqlite") return "TEXT"
      if (dialect === "postgres") return size ? `VARCHAR(${size})` : "TEXT"
      if (dialect === "mysql")
        return size && size <= 2048 ? `VARCHAR(${size})` : "TEXT"
      return size ? `NVARCHAR(${size})` : "NVARCHAR(MAX)"
  }
}

function literal(v: unknown, col: ColumnDef, dialect: SqlDialect): string {
  if (isBlank(v)) return "NULL"
  if (col.kind === "boolean") {
    const truthy = v === true || /^true$/i.test(String(v))
    if (dialect === "postgres" || dialect === "mysql")
      return truthy ? "TRUE" : "FALSE"
    return truthy ? "1" : "0"
  }
  if (
    col.kind === "integer" ||
    col.kind === "bigint" ||
    col.kind === "decimal"
  ) {
    return String(v).trim()
  }
  const s = typeof v === "object" ? JSON.stringify(v) : String(v)
  const escaped = s.replace(/'/g, "''")
  const body = dialect === "mysql" ? escaped.replace(/\\/g, "\\\\") : escaped
  return dialect === "sqlserver" ? `N'${body}'` : `'${body}'`
}

export interface SqlOutput {
  sql: string
  columns: ColumnDef[]
  rowCount: number
}

export function generateSql(rows: Row[], options: SqlOptions): SqlOutput {
  if (rows.length === 0) throw new Error("No rows found")
  const d = options.dialect
  const columns = inferColumns(rows, options.snakeCase)
  const table = quoteIdent(options.table.trim() || "data", d)
  const statements: string[] = []
  if (options.dropTable) {
    statements.push(`DROP TABLE IF EXISTS ${table};`)
  }
  if (options.createTable) {
    const lines = columns.map((c) => {
      const pk = options.primaryKey === c.source
      return `  ${quoteIdent(c.name, d)} ${sqlType(c, d)}${pk ? " PRIMARY KEY" : c.nullable ? "" : " NOT NULL"}`
    })
    const ine = options.ifNotExists && d !== "sqlserver" ? "IF NOT EXISTS " : ""
    const create = `CREATE TABLE ${ine}${table} (\n${lines.join(",\n")}\n);`
    statements.push(
      options.ifNotExists && d === "sqlserver"
        ? `IF OBJECT_ID(N'${options.table.trim().replace(/'/g, "''") || "data"}', N'U') IS NULL\n${create}`
        : create
    )
  }
  const colList = columns.map((c) => quoteIdent(c.name, d)).join(", ")
  const batch = Math.max(
    1,
    Math.min(d === "sqlserver" ? 1000 : 5000, options.batchSize)
  )
  for (let i = 0; i < rows.length; i += batch) {
    const values = rows
      .slice(i, i + batch)
      .map(
        (r) =>
          `  (${columns.map((c) => literal(r[c.source], c, d)).join(", ")})`
      )
    statements.push(
      `INSERT INTO ${table} (${colList}) VALUES\n${values.join(",\n")};`
    )
  }
  return { sql: statements.join("\n\n") + "\n", columns, rowCount: rows.length }
}
