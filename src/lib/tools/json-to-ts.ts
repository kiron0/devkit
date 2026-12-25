import {
  inferJsonType,
  toPascalCase,
  type InferredType,
} from "@/lib/tools/schema-infer"

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

export function generateTypeScript(value: unknown, rootName = "Root"): string {
  const blocks: string[] = []
  const used = new Set<string>()

  const claimName = (wanted: string): string => {
    let name = wanted
    for (let i = 2; used.has(name); i++) name = `${wanted}${i}`
    used.add(name)
    return name
  }

  const expression = (type: InferredType, name: string): string => {
    switch (type.kind) {
      case "integer":
      case "number":
        return "number"
      case "array": {
        const inner = expression(type.items, `${name}Item`)
        return /[|&]/.test(inner) ? `(${inner})[]` : `${inner}[]`
      }
      case "union":
        return [
          ...new Set(type.options.map((option) => expression(option, name))),
        ].join(" | ")
      case "object": {
        if (type.fields.length === 0) return "Record<string, unknown>"
        const interfaceName = claimName(name)
        const slot = blocks.push("") - 1
        const fields = type.fields.map((field) => {
          const key = IDENTIFIER.test(field.key)
            ? field.key
            : JSON.stringify(field.key)
          const child = `${interfaceName}${toPascalCase(field.key)}`
          return `  ${key}${field.optional ? "?" : ""}: ${expression(field.type, child)};`
        })
        blocks[slot] =
          `export interface ${interfaceName} {\n${fields.join("\n")}\n}`
        return interfaceName
      }
      default:
        return type.kind
    }
  }

  const type = inferJsonType(value, rootName)
  const root = expression(type, rootName)
  if (type.kind !== "object" || type.fields.length === 0) {
    const alias = used.has(rootName) ? `${rootName}List` : rootName
    blocks.unshift(`export type ${alias} = ${root};`)
  }
  return blocks.join("\n\n")
}
