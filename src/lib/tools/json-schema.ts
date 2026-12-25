import type { ErrorObject } from "ajv"

export interface SchemaProblem {
  pointer: string
  line: number | null
  message: string
  schemaPath: string
}

export interface SchemaResult {
  valid: boolean
  draft: string
  problems: SchemaProblem[]
}

export function locateJsonPointers(text: string): Map<string, number> {
  const lines = new Map<string, number>()
  let i = 0
  let line = 1
  const skip = () => {
    while (i < text.length && /\s/.test(text[i])) {
      if (text[i] === "\n") line++
      i++
    }
  }
  const readString = (): string => {
    const start = i
    i++
    while (i < text.length && text[i] !== '"') i += text[i] === "\\" ? 2 : 1
    i++
    return JSON.parse(text.slice(start, i)) as string
  }
  const readValue = (pointer: string) => {
    skip()
    if (!lines.has(pointer)) lines.set(pointer, line)
    const open = text[i]
    if (open === '"') {
      readString()
    } else if (open === "{" || open === "[") {
      const close = open === "{" ? "}" : "]"
      let index = 0
      i++
      for (;;) {
        skip()
        if (text[i] === close) {
          i++
          return
        }
        let key = String(index++)
        if (open === "{") {
          key = readString().replace(/~/g, "~0").replace(/\//g, "~1")
          lines.set(`${pointer}/${key}`, line)
          skip()
          i++
        }
        readValue(`${pointer}/${key}`)
        skip()
        if (text[i] === ",") i++
      }
    } else {
      while (i < text.length && !/[\s,}\]]/.test(text[i])) i++
    }
  }
  readValue("")
  return lines
}

function explain(error: ErrorObject): string {
  const params = error.params as Record<string, unknown>
  switch (error.keyword) {
    case "additionalProperties":
      return `has an unknown property "${String(params.additionalProperty)}"`
    case "unevaluatedProperties":
      return `has an unknown property "${String(params.unevaluatedProperty)}"`
    case "required":
      return `is missing the required property "${String(params.missingProperty)}"`
    case "enum":
      return `must be one of ${(params.allowedValues as unknown[]).map((value) => JSON.stringify(value)).join(", ")}`
    case "const":
      return `must be ${JSON.stringify(params.allowedValue)}`
    default:
      return error.message ?? "is not valid"
  }
}

function parse(text: string, label: string): unknown {
  try {
    return JSON.parse(text)
  } catch (err) {
    throw new Error(
      `${label} is not valid JSON: ${err instanceof Error ? err.message : ""}`
    )
  }
}

export async function validateAgainstSchema(
  schemaText: string,
  dataText: string
): Promise<SchemaResult> {
  const schema = parse(schemaText, "The schema")
  const data = parse(dataText, "The data")
  if (
    typeof schema !== "boolean" &&
    (typeof schema !== "object" || schema === null || Array.isArray(schema))
  ) {
    throw new Error("A JSON Schema must be an object or a boolean")
  }

  const dialect =
    typeof schema === "object"
      ? String((schema as { $schema?: string }).$schema ?? "")
      : ""
  const { default: addFormats } = await import("ajv-formats")
  const options = { allErrors: true, strict: false, validateFormats: true }

  const setup = async () => {
    if (dialect.includes("2019-09")) {
      const { default: Ajv2019 } = await import("ajv/dist/2019")
      return { ajv: new Ajv2019(options), draft: "Draft 2019-09" }
    }
    if (/draft-0[467]/.test(dialect)) {
      const { default: Ajv } = await import("ajv")
      const ajv = new Ajv(options)
      if (dialect.includes("draft-06")) {
        const meta = await import("ajv/dist/refs/json-schema-draft-06.json")
        ajv.addMetaSchema(meta.default)
      }
      if (dialect.includes("draft-04")) {
        throw new Error("Draft 4 is not supported; use Draft 6 or later")
      }
      return {
        ajv,
        draft: dialect.includes("draft-06") ? "Draft 6" : "Draft 7",
      }
    }
    const { default: Ajv2020 } = await import("ajv/dist/2020")
    return { ajv: new Ajv2020(options), draft: "Draft 2020-12" }
  }

  const { ajv, draft } = await setup()
  addFormats(ajv)
  let validate
  try {
    validate = ajv.compile(schema as object)
  } catch (err) {
    throw new Error(
      `The schema has a problem: ${err instanceof Error ? err.message : "unknown error"}`
    )
  }
  const valid = validate(data) as boolean
  const lines = locateJsonPointers(dataText)
  const problems = (validate.errors ?? []).map((error) => ({
    pointer: error.instancePath || "/",
    line: lines.get(error.instancePath) ?? null,
    message: explain(error),
    schemaPath: error.schemaPath,
  }))
  return { valid, draft, problems }
}
