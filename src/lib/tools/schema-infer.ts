export type StringFormat = "date-time" | "date" | "email" | "uri" | "uuid"

export type InferredType =
  | { kind: "null" }
  | { kind: "boolean" }
  | { kind: "integer" }
  | { kind: "number" }
  | { kind: "string"; format?: StringFormat }
  | { kind: "array"; items: InferredType }
  | { kind: "object"; fields: InferredField[]; name: string }
  | { kind: "union"; options: InferredType[] }
  | { kind: "unknown" }

export interface InferredField {
  key: string
  type: InferredType
  optional: boolean
}

function detectFormat(value: string): StringFormat | undefined {
  if (
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(
      value
    )
  )
    return "date-time"
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return "date"
  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    )
  )
    return "uuid"
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "email"
  if (/^https?:\/\/\S+$/.test(value)) return "uri"
  return undefined
}

function typeKey(t: InferredType): string {
  return t.kind === "number" || t.kind === "integer" ? "number" : t.kind
}

function flatten(t: InferredType): InferredType[] {
  return t.kind === "union" ? t.options : [t]
}

function mergeTypes(a: InferredType, b: InferredType): InferredType {
  const all = [...flatten(a), ...flatten(b)]
  const buckets = new Map<string, InferredType>()
  for (const t of all) {
    if (t.kind === "unknown") continue
    const key = typeKey(t)
    const prev = buckets.get(key)
    buckets.set(key, prev ? mergeSame(prev, t) : t)
  }
  const options = [...buckets.values()]
  if (options.length === 0) return { kind: "unknown" }
  if (options.length === 1) return options[0]
  return { kind: "union", options }
}

function mergeSame(a: InferredType, b: InferredType): InferredType {
  if (
    (a.kind === "number" || a.kind === "integer") &&
    (b.kind === "number" || b.kind === "integer")
  ) {
    return a.kind === "integer" && b.kind === "integer"
      ? { kind: "integer" }
      : { kind: "number" }
  }
  if (a.kind === "string" && b.kind === "string") {
    return a.format && a.format === b.format
      ? { kind: "string", format: a.format }
      : { kind: "string" }
  }
  if (a.kind === "array" && b.kind === "array") {
    return { kind: "array", items: mergeTypes(a.items, b.items) }
  }
  if (a.kind === "object" && b.kind === "object") {
    const keys = new Map<string, InferredField>()
    for (const f of a.fields) keys.set(f.key, { ...f })
    for (const f of b.fields) {
      const prev = keys.get(f.key)
      if (prev) {
        keys.set(f.key, {
          key: f.key,
          type: mergeTypes(prev.type, f.type),
          optional: prev.optional || f.optional,
        })
      } else {
        keys.set(f.key, { ...f, optional: true })
      }
    }
    for (const f of a.fields) {
      if (!b.fields.some((bf) => bf.key === f.key)) {
        keys.set(f.key, { ...keys.get(f.key)!, optional: true })
      }
    }
    return { kind: "object", fields: [...keys.values()], name: a.name }
  }
  return a
}

function singularize(word: string): string {
  if (/ies$/i.test(word)) return word.replace(/ies$/i, "y")
  if (/(ses|xes|zes|ches|shes)$/i.test(word)) return word.replace(/es$/i, "")
  if (/[^s]s$/i.test(word)) return word.slice(0, -1)
  return word
}

export function toPascalCase(input: string): string {
  const parts = input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
  const joined = parts
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join("")
  if (!joined) return "Field"
  return /^\d/.test(joined) ? `N${joined}` : joined
}

export function toSnakeCase(input: string): string {
  const out = input
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase()
  if (!out) return "field"
  return /^\d/.test(out) ? `n_${out}` : out
}

function inferValue(value: unknown, nameHint: string): InferredType {
  if (value === null) return { kind: "null" }
  if (typeof value === "boolean") return { kind: "boolean" }
  if (typeof value === "number") {
    return Number.isInteger(value) ? { kind: "integer" } : { kind: "number" }
  }
  if (typeof value === "string") {
    const format = detectFormat(value)
    return format ? { kind: "string", format } : { kind: "string" }
  }
  if (Array.isArray(value)) {
    let items: InferredType = { kind: "unknown" }
    const itemName = singularize(nameHint)
    for (const v of value) items = mergeTypes(items, inferValue(v, itemName))
    return { kind: "array", items }
  }
  if (typeof value === "object") {
    const fields = Object.entries(value as Record<string, unknown>).map(
      ([key, v]) => ({
        key,
        type: inferValue(v, toPascalCase(key)),
        optional: false,
      })
    )
    return { kind: "object", fields, name: toPascalCase(nameHint) }
  }
  return { kind: "unknown" }
}

export function inferJsonType(value: unknown, rootName = "Root"): InferredType {
  const root = inferValue(value, rootName)
  if (root.kind === "array") {
    const items = root.items
    if (items.kind === "object") items.name = `${toPascalCase(rootName)}Item`
  }
  return root
}

function collectObjects(
  t: InferredType,
  out: Array<Extract<InferredType, { kind: "object" }>>,
  used: Set<string>
) {
  if (t.kind === "object") {
    for (const f of t.fields) collectObjects(f.type, out, used)
    let name = t.name
    let n = 2
    while (used.has(name)) name = `${t.name}${n++}`
    t.name = name
    used.add(name)
    out.push(t)
  } else if (t.kind === "array") {
    collectObjects(t.items, out, used)
  } else if (t.kind === "union") {
    t.options.forEach((o) => collectObjects(o, out, used))
  }
}

function applyRootName(root: InferredType, rootName: string) {
  const name = toPascalCase(rootName)
  if (root.kind === "object") root.name = name
  if (root.kind === "array" && root.items.kind === "object") {
    root.items.name = `${name}Item`
  }
}

function orderedObjects(root: InferredType, rootName: string) {
  applyRootName(root, rootName)
  const out: Array<Extract<InferredType, { kind: "object" }>> = []
  collectObjects(root, out, new Set())
  return out
}

function nonNull(t: InferredType): { inner: InferredType; nullable: boolean } {
  if (t.kind === "null") return { inner: { kind: "unknown" }, nullable: true }
  if (t.kind !== "union") return { inner: t, nullable: false }
  const rest = t.options.filter((o) => o.kind !== "null")
  const nullable = rest.length !== t.options.length
  if (rest.length === 1) return { inner: rest[0], nullable }
  return { inner: { kind: "union", options: rest }, nullable }
}

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/

function zodExpr(t: InferredType): string {
  const { inner, nullable } = nonNull(t)
  let expr: string
  switch (inner.kind) {
    case "boolean":
      expr = "z.boolean()"
      break
    case "integer":
      expr = "z.number().int()"
      break
    case "number":
      expr = "z.number()"
      break
    case "string":
      expr =
        inner.format === "date-time"
          ? "z.string().datetime({ offset: true })"
          : inner.format === "date"
            ? "z.string().date()"
            : inner.format === "email"
              ? "z.string().email()"
              : inner.format === "uri"
                ? "z.string().url()"
                : inner.format === "uuid"
                  ? "z.string().uuid()"
                  : "z.string()"
      break
    case "array":
      expr = `z.array(${zodExpr(inner.items)})`
      break
    case "object":
      expr = `${inner.name}Schema`
      break
    case "union":
      expr = `z.union([${inner.options.map(zodExpr).join(", ")}])`
      break
    default:
      expr = "z.unknown()"
  }
  return nullable ? `${expr}.nullable()` : expr
}

export function generateZod(root: InferredType, rootName = "Root"): string {
  const objects = orderedObjects(root, rootName)
  const blocks = objects.map((o) => {
    const lines = o.fields.map((f) => {
      const key = IDENT.test(f.key) ? f.key : JSON.stringify(f.key)
      return `  ${key}: ${zodExpr(f.type)}${f.optional ? ".optional()" : ""},`
    })
    return `export const ${o.name}Schema = z.object({\n${lines.join("\n")}\n})\n\nexport type ${o.name} = z.infer<typeof ${o.name}Schema>`
  })
  const header = 'import { z } from "zod"'
  if (root.kind !== "object") {
    const name = toPascalCase(rootName)
    blocks.push(
      `export const ${name}Schema = ${zodExpr(root)}\n\nexport type ${name} = z.infer<typeof ${name}Schema>`
    )
  }
  return [header, ...blocks].join("\n\n") + "\n"
}

const GO_INITIALISMS = new Set([
  "Id",
  "Url",
  "Uri",
  "Api",
  "Http",
  "Https",
  "Json",
  "Xml",
  "Uuid",
  "Ip",
  "Sql",
  "Html",
  "Css",
  "Tls",
  "Ttl",
  "Cpu",
  "Os",
])

function goFieldName(key: string): string {
  const parts = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((p) => {
      const cap = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()
      return GO_INITIALISMS.has(cap) ? cap.toUpperCase() : cap
    })
  const joined = parts.join("")
  if (!joined) return "Field"
  return /^\d/.test(joined) ? `N${joined}` : joined
}

function goType(t: InferredType): string {
  const { inner, nullable } = nonNull(t)
  let base: string
  switch (inner.kind) {
    case "boolean":
      base = "bool"
      break
    case "integer":
      base = "int64"
      break
    case "number":
      base = "float64"
      break
    case "string":
      base = inner.format === "date-time" ? "time.Time" : "string"
      break
    case "array":
      return `[]${goType(inner.items)}`
    case "object":
      base = inner.name
      break
    default:
      return "any"
  }
  return nullable ? `*${base}` : base
}

export function generateGo(
  root: InferredType,
  rootName = "Root",
  packageName = "main"
): string {
  const objects = orderedObjects(root, rootName).reverse()
  const structs = objects.map((o) => {
    const used = new Set<string>()
    const rows = o.fields.map((f) => {
      let name = goFieldName(f.key)
      let n = 2
      const base = name
      while (used.has(name)) name = `${base}${n++}`
      used.add(name)
      const tag = `\`json:"${f.key}${f.optional ? ",omitempty" : ""}"\``
      return [name, goType(f.type), tag]
    })
    const w0 = Math.max(0, ...rows.map((r) => r[0].length))
    const w1 = Math.max(0, ...rows.map((r) => r[1].length))
    const body = rows
      .map((r) => `\t${r[0].padEnd(w0)} ${r[1].padEnd(w1)} ${r[2]}`)
      .join("\n")
    return `type ${o.name} struct {\n${body}\n}`
  })
  if (root.kind !== "object") {
    structs.unshift(`type ${toPascalCase(rootName)} ${goType(root)}`)
  }
  const code = structs.join("\n\n")
  const imports = code.includes("time.Time") ? '\n\nimport "time"' : ""
  return `package ${packageName}${imports}\n\n${code}\n`
}

const PY_KEYWORDS = new Set([
  "False",
  "None",
  "True",
  "and",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "finally",
  "for",
  "from",
  "global",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "nonlocal",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "try",
  "while",
  "with",
  "yield",
])

function pyType(t: InferredType, imports: Set<string>): string {
  const { inner, nullable } = nonNull(t)
  let base: string
  switch (inner.kind) {
    case "boolean":
      base = "bool"
      break
    case "integer":
      base = "int"
      break
    case "number":
      base = "float"
      break
    case "string":
      if (inner.format === "date-time") {
        imports.add("from datetime import datetime")
        base = "datetime"
      } else if (inner.format === "date") {
        imports.add("from datetime import date")
        base = "date"
      } else {
        base = "str"
      }
      break
    case "array":
      base = `list[${pyType(inner.items, imports)}]`
      break
    case "object":
      base = inner.name
      break
    case "union":
      base = inner.options.map((o) => pyType(o, imports)).join(" | ")
      break
    default:
      imports.add("from typing import Any")
      base = "Any"
  }
  return nullable ? `${base} | None` : base
}

export type PythonStyle = "pydantic" | "dataclass"

export function generatePython(
  root: InferredType,
  style: PythonStyle = "pydantic",
  rootName = "Root"
): string {
  const objects = orderedObjects(root, rootName)
  const imports = new Set<string>()
  if (style === "pydantic") {
    imports.add("from pydantic import BaseModel")
  } else {
    imports.add("from dataclasses import dataclass")
  }
  const classes = objects.map((o) => {
    const used = new Set<string>()
    const required: string[] = []
    const optional: string[] = []
    for (const f of o.fields) {
      let name = toSnakeCase(f.key)
      if (PY_KEYWORDS.has(name)) name = `${name}_`
      const base = name
      let n = 2
      while (used.has(name)) name = `${base}_${n++}`
      used.add(name)
      let type = pyType(f.type, imports)
      const needsAlias = style === "pydantic" && name !== f.key
      if (needsAlias) imports.add("from pydantic import Field")
      if (f.optional) {
        if (!type.endsWith("| None")) type = `${type} | None`
        const value = needsAlias
          ? `Field(default=None, alias=${JSON.stringify(f.key)})`
          : "None"
        optional.push(`    ${name}: ${type} = ${value}`)
      } else {
        const value = needsAlias
          ? ` = Field(alias=${JSON.stringify(f.key)})`
          : ""
        required.push(`    ${name}: ${type}${value}`)
      }
    }
    const body = [...required, ...optional]
    const header =
      style === "pydantic"
        ? `class ${o.name}(BaseModel):`
        : `@dataclass\nclass ${o.name}:`
    return `${header}\n${body.length ? body.join("\n") : "    pass"}`
  })
  if (root.kind !== "object") {
    classes.push(`${toPascalCase(rootName)} = ${pyType(root, imports)}`)
  }
  const importLines = [...imports].sort((a, b) => {
    const fa = a.startsWith("from __future__") ? 0 : 1
    const fb = b.startsWith("from __future__") ? 0 : 1
    return fa - fb || a.localeCompare(b)
  })
  const merged = new Map<string, string[]>()
  for (const line of importLines) {
    const m = /^from (\S+) import (.+)$/.exec(line)
    if (!m) continue
    merged.set(m[1], [...(merged.get(m[1]) ?? []), m[2]])
  }
  const importBlock = [...merged.entries()]
    .map(
      ([mod, names]) =>
        `from ${mod} import ${[...new Set(names)].sort().join(", ")}`
    )
    .join("\n")
  return `${importBlock}\n\n\n${classes.join("\n\n\n")}\n`
}

type JsonSchema = Record<string, unknown>

function jsonSchemaFor(
  t: InferredType,
  defs: Record<string, JsonSchema>
): JsonSchema {
  switch (t.kind) {
    case "null":
      return { type: "null" }
    case "boolean":
      return { type: "boolean" }
    case "integer":
      return { type: "integer" }
    case "number":
      return { type: "number" }
    case "string":
      return t.format
        ? { type: "string", format: t.format }
        : { type: "string" }
    case "array":
      return t.items.kind === "unknown"
        ? { type: "array" }
        : { type: "array", items: jsonSchemaFor(t.items, defs) }
    case "object": {
      const properties: Record<string, JsonSchema> = {}
      for (const f of t.fields) properties[f.key] = jsonSchemaFor(f.type, defs)
      const required = t.fields.filter((f) => !f.optional).map((f) => f.key)
      const schema: JsonSchema = { type: "object", properties }
      if (required.length) schema.required = required
      schema.additionalProperties = false
      return schema
    }
    case "union":
      return { anyOf: t.options.map((o) => jsonSchemaFor(o, defs)) }
    default:
      return {}
  }
}

export function generateJsonSchema(root: InferredType, title = "Root"): string {
  const schema = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    title,
    ...jsonSchemaFor(root, {}),
  }
  return JSON.stringify(schema, null, 2) + "\n"
}
