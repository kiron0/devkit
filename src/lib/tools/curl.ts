export interface CurlRequest {
  method: string
  url: string
  headers: Array<[string, string]>
  body: string | null
  form: Array<{ name: string; value: string; isFile: boolean }>
  auth: { username: string; password: string } | null
  insecure: boolean
  followRedirects: boolean
  timeoutSeconds: number | null
  warnings: string[]
}

const ANSI_ESCAPES: Record<string, string> = {
  n: "\n",
  r: "\r",
  t: "\t",
  "0": "\0",
  a: "\x07",
  b: "\b",
  e: "\x1b",
  f: "\f",
  v: "\v",
}

function tokenize(input: string): string[] {
  const text = /\^"/.test(input)
    ? input.replace(/\^\r?\n/g, " ").replace(/\^(.)/g, "$1")
    : input
  const tokens: string[] = []
  let current = ""
  let started = false
  let i = 0
  const finish = () => {
    if (started) tokens.push(current)
    current = ""
    started = false
  }
  while (i < text.length) {
    const ch = text[i]
    if (ch === "\\" && /[\r\n]/.test(text[i + 1] ?? "")) {
      i += text[i + 1] === "\r" && text[i + 2] === "\n" ? 3 : 2
    } else if (/\s/.test(ch)) {
      finish()
      i++
    } else if (ch === "'" || (ch === "$" && text[i + 1] === "'")) {
      const ansi = ch === "$"
      started = true
      i += ansi ? 2 : 1
      while (i < text.length && text[i] !== "'") {
        if (ansi && text[i] === "\\") {
          const hex = text
            .slice(i)
            .match(/^\\(?:x([0-9a-f]{1,2})|u([0-9a-f]{1,4}))/i)
          if (hex) {
            current += String.fromCharCode(parseInt(hex[1] ?? hex[2], 16))
            i += hex[0].length
          } else {
            const escape = text[i + 1] ?? ""
            current += ANSI_ESCAPES[escape] ?? escape
            i += 2
          }
        } else {
          current += text[i++]
        }
      }
      if (i >= text.length) throw new Error("A single quote is never closed")
      i++
    } else if (ch === '"') {
      started = true
      i++
      while (i < text.length && text[i] !== '"') {
        if (text[i] === "\\" && /["\\$`\n]/.test(text[i + 1] ?? "")) {
          if (text[i + 1] !== "\n") current += text[i + 1]
          i += 2
        } else {
          current += text[i++]
        }
      }
      if (i >= text.length) throw new Error("A double quote is never closed")
      i++
    } else if (ch === "\\") {
      started = true
      current += text[i + 1] ?? ""
      i += 2
    } else if (/[|;&>]/.test(ch) && !started) {
      break
    } else {
      started = true
      current += ch
      i++
    }
  }
  finish()
  return tokens
}

const SHORT_WITH_VALUE = "XHdFubAeomxTDcwKCEhPrtUyYz"

const LONG_WITH_VALUE = new Set([
  "request",
  "header",
  "data",
  "data-raw",
  "data-ascii",
  "data-binary",
  "data-urlencode",
  "json",
  "form",
  "form-string",
  "user",
  "cookie",
  "user-agent",
  "referer",
  "url",
  "max-time",
  "connect-timeout",
  "output",
  "proxy",
  "cert",
  "key",
  "cacert",
  "resolve",
  "retry",
  "write-out",
  "cookie-jar",
  "range",
  "upload-file",
  "oauth2-bearer",
  "interface",
  "limit-rate",
])

const SHORT_TO_LONG: Record<string, string> = {
  X: "request",
  H: "header",
  d: "data",
  F: "form",
  u: "user",
  b: "cookie",
  A: "user-agent",
  e: "referer",
  m: "max-time",
  G: "get",
  I: "head",
  k: "insecure",
  L: "location",
  x: "proxy",
  T: "upload-file",
  r: "range",
}

const SILENT_FLAGS = new Set([
  "compressed",
  "silent",
  "show-error",
  "verbose",
  "include",
  "output",
  "fail",
  "globoff",
  "http1.1",
  "http2",
  "s",
  "S",
  "v",
  "i",
  "o",
  "f",
  "g",
  "write-out",
  "w",
  "progress-bar",
])

export function parseCurl(input: string): CurlRequest {
  const tokens = tokenize(input.trim().replace(/^\$\s+/, ""))
  if (!/^curl(\.exe)?$/i.test(tokens[0] ?? "")) {
    throw new Error("The command must start with curl")
  }

  const request: CurlRequest = {
    method: "",
    url: "",
    headers: [],
    body: null,
    form: [],
    auth: null,
    insecure: false,
    followRedirects: false,
    timeoutSeconds: null,
    warnings: [],
  }
  const data: string[] = []
  let sendAsQuery = false
  let isJson = false

  const apply = (option: string, value: string) => {
    switch (option) {
      case "request":
        request.method = value.toUpperCase()
        break
      case "url":
        request.url = value
        break
      case "header": {
        const colon = value.indexOf(":")
        if (colon > 0) {
          request.headers.push([
            value.slice(0, colon).trim(),
            value.slice(colon + 1).trim(),
          ])
        }
        break
      }
      case "data":
      case "data-ascii":
      case "data-binary":
      case "json":
        if (option === "json") isJson = true
        if (value.startsWith("@")) {
          request.warnings.push(
            `The body is read from ${value.slice(1)}; load that file in your code`
          )
        }
        data.push(value)
        break
      case "data-raw":
        data.push(value)
        break
      case "data-urlencode": {
        const equals = value.indexOf("=")
        data.push(
          equals === -1
            ? encodeURIComponent(value)
            : `${value.slice(0, equals)}${equals === 0 ? "" : "="}${encodeURIComponent(value.slice(equals + 1))}`
        )
        break
      }
      case "form":
      case "form-string": {
        const equals = value.indexOf("=")
        const content = value.slice(equals + 1)
        const isFile = option === "form" && /^[@<]/.test(content)
        request.form.push({
          name: value.slice(0, equals),
          value: isFile ? content.slice(1).split(";")[0] : content,
          isFile,
        })
        break
      }
      case "user": {
        const colon = value.indexOf(":")
        request.auth = {
          username: colon === -1 ? value : value.slice(0, colon),
          password: colon === -1 ? "" : value.slice(colon + 1),
        }
        break
      }
      case "oauth2-bearer":
        request.headers.push(["Authorization", `Bearer ${value}`])
        break
      case "cookie":
        request.headers.push(["Cookie", value])
        break
      case "user-agent":
        request.headers.push(["User-Agent", value])
        break
      case "referer":
        request.headers.push(["Referer", value])
        break
      case "range":
        request.headers.push(["Range", `bytes=${value}`])
        break
      case "max-time":
        request.timeoutSeconds = Number(value) || null
        break
      case "get":
        sendAsQuery = true
        break
      case "head":
        request.method = "HEAD"
        break
      case "insecure":
        request.insecure = true
        break
      case "location":
        request.followRedirects = true
        break
      default:
        if (!SILENT_FLAGS.has(option)) {
          request.warnings.push(`--${option} has no equivalent and was skipped`)
        }
    }
  }

  for (let i = 1; i < tokens.length; i++) {
    const token = tokens[i]
    if (token.startsWith("--") && token.length > 2) {
      const [name, inlineValue] = token.slice(2).split(/=([\s\S]*)/)
      const needsValue = LONG_WITH_VALUE.has(name)
      apply(
        name,
        needsValue ? (inlineValue ?? tokens[++i] ?? "") : (inlineValue ?? "")
      )
    } else if (/^-[A-Za-z#]/.test(token)) {
      for (let k = 1; k < token.length; k++) {
        const flag = token[k]
        const option = SHORT_TO_LONG[flag] ?? flag
        if (SHORT_WITH_VALUE.includes(flag)) {
          apply(option, token.slice(k + 1) || tokens[++i] || "")
          break
        }
        apply(option, "")
      }
    } else if (!request.url) {
      request.url = token
    } else {
      request.warnings.push(`Extra URL ${token} was skipped`)
    }
  }

  if (!request.url) throw new Error("The command has no URL")
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(request.url)) {
    request.url = `http://${request.url}`
  }
  const hasHeader = (name: string) =>
    request.headers.some(([key]) => key.toLowerCase() === name)

  if (data.length > 0) {
    const body = data.join(isJson ? "" : "&")
    if (sendAsQuery) {
      request.url += (request.url.includes("?") ? "&" : "?") + body
    } else {
      request.body = body
      if (isJson && !hasHeader("accept")) {
        request.headers.push(["Accept", "application/json"])
      }
      if (!hasHeader("content-type")) {
        request.headers.push([
          "Content-Type",
          isJson ? "application/json" : "application/x-www-form-urlencoded",
        ])
      }
    }
  }
  if (!request.method) {
    request.method =
      request.body !== null || request.form.length ? "POST" : "GET"
  }
  return request
}

export type CurlTarget = "fetch" | "axios" | "python" | "go" | "php" | "http"

export const CURL_TARGETS: Array<{
  id: CurlTarget
  label: string
  language: string
  extension: string
}> = [
  {
    id: "fetch",
    label: "JavaScript fetch",
    language: "javascript",
    extension: "js",
  },
  { id: "axios", label: "Axios", language: "javascript", extension: "js" },
  {
    id: "python",
    label: "Python requests",
    language: "python",
    extension: "py",
  },
  { id: "go", label: "Go net/http", language: "go", extension: "go" },
  { id: "php", label: "PHP cURL", language: "php", extension: "php" },
  { id: "http", label: "Raw HTTP", language: "http", extension: "http" },
]

function parseJsonBody(request: CurlRequest): unknown {
  const type = request.headers.find(
    ([name]) => name.toLowerCase() === "content-type"
  )?.[1]
  if (!request.body || !type?.includes("json")) return undefined
  try {
    return JSON.parse(request.body)
  } catch {
    return undefined
  }
}

function basicAuth({
  username,
  password,
}: {
  username: string
  password: string
}) {
  const bytes = new TextEncoder().encode(`${username}:${password}`)
  return `Basic ${btoa(String.fromCharCode(...bytes))}`
}

function indentAfterFirst(text: string, pad: string): string {
  return text.replace(/\n/g, `\n${pad}`)
}

function pythonLiteral(value: unknown, pad = ""): string {
  if (value === null || value === undefined) return "None"
  if (typeof value === "boolean") return value ? "True" : "False"
  if (typeof value !== "object") return JSON.stringify(value)
  const inner = `${pad}    `
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]"
    return `[\n${value.map((item) => `${inner}${pythonLiteral(item, inner)},`).join("\n")}\n${pad}]`
  }
  const entries = Object.entries(value)
  if (entries.length === 0) return "{}"
  return `{\n${entries.map(([key, item]) => `${inner}${JSON.stringify(key)}: ${pythonLiteral(item, inner)},`).join("\n")}\n${pad}}`
}

function toJavaScript(request: CurlRequest, useAxios: boolean): string {
  const headers = [...request.headers]
  if (request.auth && !useAxios) {
    headers.push(["Authorization", basicAuth(request.auth)])
  }
  const lines: string[] = []
  const options: string[] = []
  if (useAxios) lines.push('import axios from "axios"', "")
  if (request.form.length) {
    lines.push("const form = new FormData()")
    for (const field of request.form) {
      lines.push(
        field.isFile
          ? `form.append(${JSON.stringify(field.name)}, fileInput.files[0])`
          : `form.append(${JSON.stringify(field.name)}, ${JSON.stringify(field.value)})`
      )
    }
    lines.push("")
  }
  options.push(
    `method: ${JSON.stringify(useAxios ? request.method.toLowerCase() : request.method)}`
  )
  if (useAxios) options.push(`url: ${JSON.stringify(request.url)}`)
  if (headers.length) {
    options.push(
      `headers: ${indentAfterFirst(JSON.stringify(Object.fromEntries(headers), null, 2), "  ")}`
    )
  }
  if (useAxios && request.auth) {
    options.push(
      `auth: { username: ${JSON.stringify(request.auth.username)}, password: ${JSON.stringify(request.auth.password)} }`
    )
  }
  const json = parseJsonBody(request)
  const bodyKey = useAxios ? "data" : "body"
  if (request.form.length) {
    options.push(`${bodyKey}: form`)
  } else if (json !== undefined) {
    const literal = indentAfterFirst(JSON.stringify(json, null, 2), "  ")
    options.push(
      `${bodyKey}: ${useAxios ? literal : `JSON.stringify(${literal})`}`
    )
  } else if (request.body !== null) {
    options.push(`${bodyKey}: ${JSON.stringify(request.body)}`)
  }
  if (request.timeoutSeconds) {
    const milliseconds = request.timeoutSeconds * 1000
    options.push(
      useAxios
        ? `timeout: ${milliseconds}`
        : `signal: AbortSignal.timeout(${milliseconds})`
    )
  }
  const object = `{\n${options.map((option) => `  ${option},`).join("\n")}\n}`
  lines.push(
    useAxios
      ? `const { data } = await axios(${object})`
      : `const response = await fetch(${JSON.stringify(request.url)}, ${object})`,
    ...(useAxios
      ? ["console.log(data)"]
      : ["", "console.log(response.status, await response.text())"])
  )
  return lines.join("\n")
}

function toPython(request: CurlRequest): string {
  const args = [`    ${JSON.stringify(request.url)},`]
  if (request.headers.length) {
    args.push(
      `    headers=${pythonLiteral(Object.fromEntries(request.headers), "    ")},`
    )
  }
  const json = parseJsonBody(request)
  if (request.form.length) {
    const files = request.form.filter((field) => field.isFile)
    const fields = request.form.filter((field) => !field.isFile)
    if (fields.length) {
      args.push(
        `    data=${pythonLiteral(Object.fromEntries(fields.map((f) => [f.name, f.value])), "    ")},`
      )
    }
    if (files.length) {
      args.push(
        `    files={${files.map((f) => `${JSON.stringify(f.name)}: open(${JSON.stringify(f.value)}, "rb")`).join(", ")}},`
      )
    }
  } else if (json !== undefined) {
    args.push(`    json=${pythonLiteral(json, "    ")},`)
  } else if (request.body !== null) {
    args.push(`    data=${JSON.stringify(request.body)},`)
  }
  if (request.auth) {
    args.push(
      `    auth=(${JSON.stringify(request.auth.username)}, ${JSON.stringify(request.auth.password)}),`
    )
  }
  if (request.insecure) args.push("    verify=False,")
  if (request.timeoutSeconds)
    args.push(`    timeout=${request.timeoutSeconds},`)
  const known = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/.test(
    request.method
  )
  const call = known
    ? `requests.${request.method.toLowerCase()}(`
    : `requests.request(\n    ${JSON.stringify(request.method)},`
  return [
    "import requests",
    "",
    `response = ${call}`,
    ...args,
    ")",
    "",
    "print(response.status_code, response.text)",
  ].join("\n")
}

function toGo(request: CurlRequest): string {
  const imports = new Set(["fmt", "io", "net/http"])
  const lines: string[] = []
  let body = "nil"
  if (request.form.length) {
    imports.add("bytes")
    imports.add("mime/multipart")
    lines.push(
      "\tbody := &bytes.Buffer{}",
      "\tform := multipart.NewWriter(body)"
    )
    for (const field of request.form) {
      if (field.isFile) {
        imports.add("os")
        lines.push(
          "\t{",
          `\t\tfile, err := os.Open(${JSON.stringify(field.value)})`,
          "\t\tif err != nil {",
          "\t\t\tpanic(err)",
          "\t\t}",
          `\t\tpart, _ := form.CreateFormFile(${JSON.stringify(field.name)}, ${JSON.stringify(field.value.split("/").pop())})`,
          "\t\tio.Copy(part, file)",
          "\t\tfile.Close()",
          "\t}"
        )
      } else {
        lines.push(
          `\tform.WriteField(${JSON.stringify(field.name)}, ${JSON.stringify(field.value)})`
        )
      }
    }
    lines.push("\tform.Close()", "")
    body = "body"
  } else if (request.body !== null) {
    imports.add("strings")
    lines.push(
      `\tbody := strings.NewReader(${request.body.includes("`") ? JSON.stringify(request.body) : `\`${request.body}\``})`
    )
    body = "body"
  }
  lines.push(
    `\treq, err := http.NewRequest(${JSON.stringify(request.method)}, ${JSON.stringify(request.url)}, ${body})`,
    "\tif err != nil {",
    "\t\tpanic(err)",
    "\t}",
    ...request.headers.map(
      ([name, value]) =>
        `\treq.Header.Set(${JSON.stringify(name)}, ${JSON.stringify(value)})`
    )
  )
  if (request.form.length) {
    lines.push('\treq.Header.Set("Content-Type", form.FormDataContentType())')
  }
  if (request.auth) {
    lines.push(
      `\treq.SetBasicAuth(${JSON.stringify(request.auth.username)}, ${JSON.stringify(request.auth.password)})`
    )
  }
  const client: string[] = []
  if (request.timeoutSeconds) {
    imports.add("time")
    client.push(
      `Timeout: ${Math.round(request.timeoutSeconds * 1000)} * time.Millisecond`
    )
  }
  if (request.insecure) {
    imports.add("crypto/tls")
    client.push(
      "Transport: &http.Transport{TLSClientConfig: &tls.Config{InsecureSkipVerify: true}}"
    )
  }
  lines.push(
    "",
    client.length
      ? `\tclient := &http.Client{${client.join(", ")}}`
      : "\tclient := http.DefaultClient",
    "\tres, err := client.Do(req)",
    "\tif err != nil {",
    "\t\tpanic(err)",
    "\t}",
    "\tdefer res.Body.Close()",
    "",
    "\tdata, _ := io.ReadAll(res.Body)",
    "\tfmt.Println(res.StatusCode, string(data))"
  )
  return [
    "package main",
    "",
    "import (",
    ...[...imports].sort().map((name) => `\t"${name}"`),
    ")",
    "",
    "func main() {",
    ...lines,
    "}",
  ].join("\n")
}

function phpString(value: string): string {
  return `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`
}

function toPhp(request: CurlRequest): string {
  const options = [
    "CURLOPT_RETURNTRANSFER => true",
    `CURLOPT_CUSTOMREQUEST => ${phpString(request.method)}`,
  ]
  if (request.headers.length) {
    options.push(
      `CURLOPT_HTTPHEADER => [\n${request.headers.map(([name, value]) => `        ${phpString(`${name}: ${value}`)},`).join("\n")}\n    ]`
    )
  }
  if (request.form.length) {
    options.push(
      `CURLOPT_POSTFIELDS => [\n${request.form.map((f) => `        ${phpString(f.name)} => ${f.isFile ? `new CURLFile(${phpString(f.value)})` : phpString(f.value)},`).join("\n")}\n    ]`
    )
  } else if (request.body !== null) {
    options.push(`CURLOPT_POSTFIELDS => ${phpString(request.body)}`)
  }
  if (request.auth) {
    options.push(
      `CURLOPT_USERPWD => ${phpString(`${request.auth.username}:${request.auth.password}`)}`
    )
  }
  if (request.followRedirects) options.push("CURLOPT_FOLLOWLOCATION => true")
  if (request.insecure) options.push("CURLOPT_SSL_VERIFYPEER => false")
  if (request.timeoutSeconds) {
    options.push(
      `CURLOPT_TIMEOUT_MS => ${Math.round(request.timeoutSeconds * 1000)}`
    )
  }
  return [
    "<?php",
    "",
    `$ch = curl_init(${phpString(request.url)});`,
    "curl_setopt_array($ch, [",
    ...options.map((option) => `    ${option},`),
    "]);",
    "",
    "$response = curl_exec($ch);",
    "if ($response === false) {",
    "    throw new RuntimeException(curl_error($ch));",
    "}",
    "echo curl_getinfo($ch, CURLINFO_RESPONSE_CODE), PHP_EOL, $response;",
  ].join("\n")
}

function toRawHttp(request: CurlRequest): string {
  let host = ""
  let path = request.url
  try {
    const url = new URL(request.url)
    host = url.host
    path = url.pathname + url.search
  } catch {}
  const headers = [...request.headers]
  if (request.auth) headers.push(["Authorization", basicAuth(request.auth)])
  let body = request.body ?? ""
  if (request.form.length) {
    const boundary = "----DevKitBoundary"
    headers.push(["Content-Type", `multipart/form-data; boundary=${boundary}`])
    body = [
      ...request.form.flatMap((field) => [
        `--${boundary}`,
        `Content-Disposition: form-data; name="${field.name}"${field.isFile ? `; filename="${field.value}"` : ""}`,
        "",
        field.isFile ? `<contents of ${field.value}>` : field.value,
      ]),
      `--${boundary}--`,
    ].join("\n")
  }
  return [
    `${request.method} ${path} HTTP/1.1`,
    `Host: ${host}`,
    ...headers.map(([name, value]) => `${name}: ${value}`),
    ...(body ? ["", body] : []),
  ].join("\n")
}

export function generateFromCurl(
  request: CurlRequest,
  target: CurlTarget
): string {
  switch (target) {
    case "fetch":
      return toJavaScript(request, false)
    case "axios":
      return toJavaScript(request, true)
    case "python":
      return toPython(request)
    case "go":
      return toGo(request)
    case "php":
      return toPhp(request)
    case "http":
      return toRawHttp(request)
  }
}
