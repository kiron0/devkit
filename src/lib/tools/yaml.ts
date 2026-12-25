import { CORE_SCHEMA, dump, loadAll, mergeTag, YAMLException } from "js-yaml"

const SCHEMA = CORE_SCHEMA.withTags(mergeTag)

function describeYamlError(err: unknown): Error {
  if (err instanceof YAMLException) {
    const line = err.mark ? ` at line ${err.mark.line + 1}` : ""
    return new Error(`Invalid YAML${line}: ${err.reason || err.message}`)
  }
  return err instanceof Error ? err : new Error("Invalid YAML")
}

export function parseYaml(yaml: string): unknown {
  if (!yaml.trim()) return {}
  try {
    const documents = loadAll(yaml, { schema: SCHEMA }) as unknown[]
    if (documents.length === 0) return {}
    return documents.length === 1 ? documents[0] : documents
  } catch (err) {
    throw describeYamlError(err)
  }
}

export function serializeYaml(value: unknown): string {
  return dump(value, {
    lineWidth: -1,
    noRefs: true,
    skipInvalid: true,
  }).trimEnd()
}
