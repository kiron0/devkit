interface RawJson {
  rawJSON: string
}

interface JsonWithSource {
  parse(
    text: string,
    reviver: (
      key: string,
      value: unknown,
      context?: { source?: string }
    ) => unknown
  ): unknown
  rawJSON?: (text: string) => RawJson
  isRawJSON?: (value: unknown) => boolean
}

const json = JSON as unknown as JsonWithSource

export function isRawJson(value: unknown): value is RawJson {
  return json.isRawJSON?.(value) ?? false
}

export function parseJsonLossless(text: string): unknown {
  if (!json.rawJSON) return JSON.parse(text)
  return json.parse(text, (_, value, context) =>
    typeof value === "number" &&
    context?.source !== undefined &&
    String(value) !== context.source
      ? json.rawJSON!(context.source)
      : value
  )
}

export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJsonKeys)
  if (value === null || typeof value !== "object" || isRawJson(value)) {
    return value
  }
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, item]) => [key, sortJsonKeys(item)])
  )
}

export function findDuplicateJsonKeys(text: string): string[] {
  const duplicates = new Set<string>()
  const scopes: Array<Set<string> | null> = []
  const tokens = text.matchAll(/"(?:\\.|[^"\\])*"(\s*:)?|[{}[\]]/g)
  for (const [token, colon] of tokens) {
    if (token === "{") scopes.push(new Set())
    else if (token === "[") scopes.push(null)
    else if (token === "}" || token === "]") scopes.pop()
    else if (colon) {
      const scope = scopes[scopes.length - 1]
      const key = JSON.parse(token.slice(0, -colon.length)) as string
      if (scope?.has(key)) duplicates.add(key)
      scope?.add(key)
    }
  }
  return [...duplicates]
}

export function xmlElementToJson(element: Element): unknown {
  const attributes = Array.from(element.attributes)
  const children = Array.from(element.children)
  const text = Array.from(element.childNodes)
    .filter((node) => node.nodeType === 3 || node.nodeType === 4)
    .map((node) => node.nodeValue ?? "")
    .join("")
    .trim()

  if (attributes.length === 0 && children.length === 0) return text
  const out: Record<string, unknown> = {}
  if (attributes.length > 0) {
    out["@attributes"] = Object.fromEntries(
      attributes.map((attribute) => [attribute.nodeName, attribute.value])
    )
  }
  for (const child of children) {
    const value = xmlElementToJson(child)
    const existing = out[child.nodeName]
    if (existing === undefined) out[child.nodeName] = value
    else if (Array.isArray(existing)) existing.push(value)
    else out[child.nodeName] = [existing, value]
  }
  if (text) out["#text"] = text
  return out
}

export function parseXmlToJson(xml: string): Record<string, unknown> {
  const doc = new DOMParser().parseFromString(xml.trim(), "text/xml")
  const problem = doc.getElementsByTagName("parsererror")[0]
  if (problem) {
    const detail = (problem.textContent ?? "")
      .replace(/^This page contains the following errors:/, "")
      .split("\n")[0]
      .trim()
    throw new Error(detail || "XML parsing failed")
  }
  const root = doc.documentElement
  return { [root.nodeName]: xmlElementToJson(root) }
}

function escapeXmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function xmlName(key: string): string {
  const name = key.replace(/[^\p{L}\p{N}_.:-]/gu, "_")
  return /^[\p{L}_]/u.test(name) ? name : `_${name}`
}

export function jsonToXml(
  value: unknown,
  options: { indent?: number; compact?: boolean } = {}
): string {
  const unit = options.compact ? "" : " ".repeat(options.indent ?? 2)
  const lineBreak = options.compact ? "" : "\n"

  const element = (key: string, item: unknown, depth: number): string[] => {
    const pad = unit.repeat(depth)
    const name = xmlName(key)
    if (Array.isArray(item)) {
      return item.length
        ? item.flatMap((entry) => element(key, entry, depth))
        : [`${pad}<${name}/>`]
    }
    if (item === null || item === undefined || item === "") {
      return [`${pad}<${name}/>`]
    }
    if (typeof item !== "object") {
      return [`${pad}<${name}>${escapeXmlText(String(item))}</${name}>`]
    }
    if (isRawJson(item)) {
      return [`${pad}<${name}>${item.rawJSON}</${name}>`]
    }
    const record = item as Record<string, unknown>
    const attributes = Object.entries(
      (record["@attributes"] as Record<string, unknown>) ?? {}
    )
      .map(
        ([attribute, content]) =>
          ` ${xmlName(attribute)}="${escapeXmlText(String(content ?? "")).replace(/"/g, "&quot;")}"`
      )
      .join("")
    const text = record["#text"]
    const children = Object.entries(record).filter(
      ([childKey]) => childKey !== "@attributes" && childKey !== "#text"
    )
    if (children.length === 0) {
      const body =
        text === undefined || text === null ? "" : escapeXmlText(String(text))
      return body
        ? [`${pad}<${name}${attributes}>${body}</${name}>`]
        : [`${pad}<${name}${attributes}/>`]
    }
    return [
      `${pad}<${name}${attributes}>`,
      ...(text ? [`${pad}${unit}${escapeXmlText(String(text))}`] : []),
      ...children.flatMap(([childKey, child]) =>
        element(childKey, child, depth + 1)
      ),
      `${pad}</${name}>`,
    ]
  }

  const isObject =
    typeof value === "object" && value !== null && !Array.isArray(value)
  const keys = isObject ? Object.keys(value) : []
  const hasSingleRoot =
    keys.length === 1 &&
    !keys[0].startsWith("@") &&
    !Array.isArray((value as Record<string, unknown>)[keys[0]])
  const body = hasSingleRoot
    ? element(keys[0], (value as Record<string, unknown>)[keys[0]], 0)
    : element("root", Array.isArray(value) ? { item: value } : value, 0)
  return ['<?xml version="1.0" encoding="UTF-8"?>', ...body].join(lineBreak)
}
