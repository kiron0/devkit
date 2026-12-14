export function tokenizeShell(input: string): string[][] {
  const commands: string[][] = []
  let tokens: string[] = []
  let current = ""
  let hasToken = false
  let i = 0
  const pushToken = () => {
    if (hasToken) tokens.push(current)
    current = ""
    hasToken = false
  }
  const pushCommand = () => {
    pushToken()
    if (tokens.length) commands.push(tokens)
    tokens = []
  }
  while (i < input.length) {
    const ch = input[i]
    if (
      ch === "\\" &&
      (input[i + 1] === "\n" ||
        (input[i + 1] === "\r" && input[i + 2] === "\n"))
    ) {
      i += input[i + 1] === "\r" ? 3 : 2
      continue
    }
    if (
      ch === "`" &&
      (input[i + 1] === "\n" ||
        (input[i + 1] === "\r" && input[i + 2] === "\n"))
    ) {
      i += input[i + 1] === "\r" ? 3 : 2
      continue
    }
    if (ch === "\\") {
      current += input[i + 1] ?? ""
      hasToken = true
      i += 2
      continue
    }
    if (ch === "'") {
      const end = input.indexOf("'", i + 1)
      if (end === -1) throw new Error("Unclosed single quote")
      current += input.slice(i + 1, end)
      hasToken = true
      i = end + 1
      continue
    }
    if (ch === '"') {
      i++
      while (i < input.length && input[i] !== '"') {
        if (input[i] === "\\" && /["\\$`]/.test(input[i + 1] ?? "")) {
          current += input[i + 1]
          i += 2
        } else {
          current += input[i]
          i++
        }
      }
      if (i >= input.length) throw new Error("Unclosed double quote")
      hasToken = true
      i++
      continue
    }
    if (ch === "#" && !hasToken) {
      while (i < input.length && input[i] !== "\n") i++
      continue
    }
    if (ch === "\n" || ch === ";") {
      pushCommand()
      i++
      continue
    }
    if (ch === "&" && input[i + 1] === "&") {
      pushCommand()
      i += 2
      continue
    }
    if (ch === " " || ch === "\t" || ch === "\r") {
      pushToken()
      i++
      continue
    }
    current += ch
    hasToken = true
    i++
  }
  pushCommand()
  return commands
}

type ComposeService = Record<string, unknown>

export interface ComposeConversion {
  services: Record<string, ComposeService>
  volumes: string[]
  networks: string[]
  warnings: string[]
  yaml: string
}

const VALUE_FLAGS = new Set([
  "--name",
  "-p",
  "--publish",
  "-v",
  "--volume",
  "--mount",
  "-e",
  "--env",
  "--env-file",
  "--network",
  "--net",
  "--network-alias",
  "--restart",
  "-w",
  "--workdir",
  "-u",
  "--user",
  "--entrypoint",
  "-h",
  "--hostname",
  "-l",
  "--label",
  "--add-host",
  "--dns",
  "--dns-search",
  "--cap-add",
  "--cap-drop",
  "-m",
  "--memory",
  "--memory-reservation",
  "--cpus",
  "--cpu-shares",
  "--shm-size",
  "--device",
  "--log-driver",
  "--log-opt",
  "--health-cmd",
  "--health-interval",
  "--health-timeout",
  "--health-retries",
  "--health-start-period",
  "--platform",
  "--pull",
  "--ipc",
  "--pid",
  "--tmpfs",
  "--ulimit",
  "--security-opt",
  "--sysctl",
  "--expose",
  "--link",
  "--stop-signal",
  "--stop-timeout",
  "--group-add",
  "--volumes-from",
  "--ip",
  "--ip6",
  "--mac-address",
  "--gpus",
  "--runtime",
  "--userns",
  "--cgroup-parent",
  "--label-file",
  "--memory-swap",
  "--oom-score-adj",
])

const BOOLEAN_FLAGS = new Set([
  "-d",
  "--detach",
  "-i",
  "--interactive",
  "-t",
  "--tty",
  "--rm",
  "--privileged",
  "--read-only",
  "--init",
  "-P",
  "--publish-all",
  "--no-healthcheck",
  "--oom-kill-disable",
])

const SHORT_BOOLEANS = new Set(["d", "i", "t", "P"])

function sanitizeServiceName(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return cleaned || "app"
}

function serviceNameFromImage(image: string): string {
  const withoutDigest = image.split("@")[0]
  const lastSegment = withoutDigest.split("/").pop() ?? withoutDigest
  return sanitizeServiceName(lastSegment.split(":")[0])
}

function isNamedVolume(source: string): boolean {
  return (
    !!source &&
    !/^[/.~$]/.test(source) &&
    !source.includes("/") &&
    !/^[A-Za-z]:\\/.test(source)
  )
}

function pushList(service: ComposeService, key: string, value: unknown) {
  const list = (service[key] as unknown[] | undefined) ?? []
  list.push(value)
  service[key] = list
}

function setMap(service: ComposeService, key: string, k: string, v: unknown) {
  const map = (service[key] as Record<string, unknown> | undefined) ?? {}
  map[k] = v
  service[key] = map
}

function parseKeyValue(raw: string): [string, string | null] {
  const idx = raw.indexOf("=")
  return idx === -1 ? [raw, null] : [raw.slice(0, idx), raw.slice(idx + 1)]
}

function parseMount(spec: string): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const part of spec.split(",")) {
    const [k, v] = parseKeyValue(part.trim())
    const key = k.toLowerCase()
    if (key === "type") out.type = v
    else if (key === "source" || key === "src") out.source = v
    else if (key === "target" || key === "destination" || key === "dst")
      out.target = v
    else if (key === "readonly" || key === "ro")
      out.read_only = v === null || v === "true" || v === "1"
    else if (key === "bind-propagation") out.bind = { propagation: v }
    else if (key === "tmpfs-size") out.tmpfs = { size: v }
    else if (key === "volume-nocopy") out.volume = { nocopy: true }
  }
  return out
}

function durationValue(raw: string): string {
  return /^\d+$/.test(raw) ? `${raw}s` : raw
}

function convertSingle(
  tokens: string[],
  warnings: string[],
  volumes: Set<string>,
  networks: Set<string>
): { name: string; service: ComposeService } | null {
  let i = 0
  if (tokens[i] === "sudo") i++
  if (tokens[i] === "docker" || tokens[i] === "podman") i++
  if (tokens[i] === "container") i++
  if (tokens[i] === "run" || tokens[i] === "create") {
    i++
  } else {
    warnings.push(
      `Skipped a line that is not a docker run command: ${tokens.slice(0, 3).join(" ")}`
    )
    return null
  }

  const service: ComposeService = {}
  const meta: { name: string | null } = { name: null }
  const health: Record<string, unknown> = {}
  const logging: Record<string, unknown> = {}

  const applyOption = (flag: string, value: string | null) => {
    switch (flag) {
      case "-d":
      case "--detach":
        return
      case "--rm":
        warnings.push(
          "--rm has no Compose equivalent; `docker compose down` removes containers"
        )
        return
      case "-i":
      case "--interactive":
        service.stdin_open = true
        return
      case "-t":
      case "--tty":
        service.tty = true
        return
      case "--privileged":
        service.privileged = true
        return
      case "--read-only":
        service.read_only = true
        return
      case "--init":
        service.init = true
        return
      case "-P":
      case "--publish-all":
        warnings.push(
          "-P (publish all) has no Compose equivalent; list ports explicitly"
        )
        return
      case "--no-healthcheck":
        health.disable = true
        return
      case "--oom-kill-disable":
        service.oom_kill_disable = true
        return
    }
    if (value === null) return
    switch (flag) {
      case "--name":
        meta.name = value
        service.container_name = value
        return
      case "-p":
      case "--publish":
        pushList(service, "ports", value)
        return
      case "-v":
      case "--volume": {
        pushList(service, "volumes", value)
        const source = value.split(":")[0]
        if (value.includes(":") && isNamedVolume(source)) volumes.add(source)
        return
      }
      case "--mount": {
        const mount = parseMount(value)
        pushList(service, "volumes", mount)
        if (mount.type === "volume" && typeof mount.source === "string") {
          volumes.add(mount.source)
        }
        return
      }
      case "-e":
      case "--env": {
        const [k, v] = parseKeyValue(value)
        setMap(service, "environment", k, v)
        return
      }
      case "--env-file":
        pushList(service, "env_file", value)
        return
      case "--network":
      case "--net":
        if (
          ["host", "none", "bridge"].includes(value) ||
          value.startsWith("container:")
        ) {
          service.network_mode = value
        } else {
          networks.add(value)
          const current =
            (service.networks as Record<string, unknown> | undefined) ?? {}
          current[value] = current[value] ?? null
          service.networks = current
        }
        return
      case "--network-alias": {
        const current =
          (service.networks as
            Record<string, Record<string, unknown> | null> | undefined) ?? {}
        const names = Object.keys(current)
        if (names.length === 0) {
          warnings.push("--network-alias needs --network; alias ignored")
          return
        }
        const last = names[names.length - 1]
        const cfg = current[last] ?? {}
        const aliases = (cfg.aliases as string[] | undefined) ?? []
        aliases.push(value)
        current[last] = { ...cfg, aliases }
        service.networks = current
        return
      }
      case "--ip":
      case "--ip6": {
        const current =
          (service.networks as
            Record<string, Record<string, unknown> | null> | undefined) ?? {}
        const names = Object.keys(current)
        if (names.length === 0) {
          warnings.push(`${flag} needs a user-defined --network; ignored`)
          return
        }
        const last = names[names.length - 1]
        current[last] = {
          ...(current[last] ?? {}),
          [flag === "--ip" ? "ipv4_address" : "ipv6_address"]: value,
        }
        service.networks = current
        return
      }
      case "--restart":
        service.restart = value
        return
      case "-w":
      case "--workdir":
        service.working_dir = value
        return
      case "-u":
      case "--user":
        service.user = value
        return
      case "--entrypoint":
        service.entrypoint = value
        return
      case "-h":
      case "--hostname":
        service.hostname = value
        return
      case "-l":
      case "--label": {
        const [k, v] = parseKeyValue(value)
        setMap(service, "labels", k, v ?? "")
        return
      }
      case "--label-file":
        warnings.push(
          "--label-file has no Compose equivalent; inline the labels"
        )
        return
      case "--add-host":
        pushList(service, "extra_hosts", value)
        return
      case "--dns":
        pushList(service, "dns", value)
        return
      case "--dns-search":
        pushList(service, "dns_search", value)
        return
      case "--cap-add":
        pushList(service, "cap_add", value)
        return
      case "--cap-drop":
        pushList(service, "cap_drop", value)
        return
      case "-m":
      case "--memory":
        service.mem_limit = value
        return
      case "--memory-reservation":
        service.mem_reservation = value
        return
      case "--memory-swap":
        service.memswap_limit = value
        return
      case "--cpus":
        service.cpus = Number(value)
        return
      case "--cpu-shares":
        service.cpu_shares = Number(value)
        return
      case "--shm-size":
        service.shm_size = value
        return
      case "--device":
        pushList(service, "devices", value)
        return
      case "--log-driver":
        logging.driver = value
        return
      case "--log-opt": {
        const [k, v] = parseKeyValue(value)
        const options =
          (logging.options as Record<string, string> | undefined) ?? {}
        options[k] = v ?? ""
        logging.options = options
        return
      }
      case "--health-cmd":
        health.test = ["CMD-SHELL", value]
        return
      case "--health-interval":
        health.interval = durationValue(value)
        return
      case "--health-timeout":
        health.timeout = durationValue(value)
        return
      case "--health-retries":
        health.retries = Number(value)
        return
      case "--health-start-period":
        health.start_period = durationValue(value)
        return
      case "--platform":
        service.platform = value
        return
      case "--pull":
        service.pull_policy = value
        return
      case "--ipc":
        service.ipc = value
        return
      case "--pid":
        service.pid = value
        return
      case "--tmpfs":
        pushList(service, "tmpfs", value)
        return
      case "--ulimit": {
        const [k, v] = parseKeyValue(value)
        if (v === null) return
        const [soft, hard] = v.split(":")
        setMap(
          service,
          "ulimits",
          k,
          hard === undefined
            ? Number(soft)
            : { soft: Number(soft), hard: Number(hard) }
        )
        return
      }
      case "--security-opt":
        pushList(service, "security_opt", value)
        return
      case "--sysctl": {
        const [k, v] = parseKeyValue(value)
        setMap(service, "sysctls", k, v ?? "")
        return
      }
      case "--expose":
        pushList(service, "expose", value)
        return
      case "--link":
        pushList(service, "links", value)
        return
      case "--stop-signal":
        service.stop_signal = value
        return
      case "--stop-timeout":
        service.stop_grace_period = durationValue(value)
        return
      case "--group-add":
        pushList(service, "group_add", value)
        return
      case "--volumes-from":
        pushList(service, "volumes_from", value)
        return
      case "--mac-address":
        service.mac_address = value
        return
      case "--runtime":
        service.runtime = value
        return
      case "--userns":
        service.userns_mode = value
        return
      case "--cgroup-parent":
        service.cgroup_parent = value
        return
      case "--oom-score-adj":
        service.oom_score_adj = Number(value)
        return
      case "--gpus":
        service.deploy = {
          resources: {
            reservations: {
              devices: [
                {
                  driver: "nvidia",
                  ...(value === "all"
                    ? { count: "all" }
                    : /^\d+$/.test(value)
                      ? { count: Number(value) }
                      : {
                          device_ids: value
                            .replace(/^"?device=/, "")
                            .replace(/"$/, "")
                            .split(","),
                        }),
                  capabilities: ["gpu"],
                },
              ],
            },
          },
        }
        return
    }
  }

  let image: string | null = null
  while (i < tokens.length) {
    const token = tokens[i]
    if (token === "--") {
      i++
      continue
    }
    if (!token.startsWith("-") || token === "-") {
      image = token
      i++
      break
    }
    if (token.startsWith("--")) {
      const eq = token.indexOf("=")
      const flag = eq === -1 ? token : token.slice(0, eq)
      if (eq !== -1) {
        if (!VALUE_FLAGS.has(flag) && !BOOLEAN_FLAGS.has(flag)) {
          warnings.push(`Unsupported option ${flag} was ignored`)
        } else {
          applyOption(flag, token.slice(eq + 1))
        }
        i++
        continue
      }
      if (VALUE_FLAGS.has(flag)) {
        applyOption(flag, tokens[i + 1] ?? null)
        i += 2
        continue
      }
      if (!BOOLEAN_FLAGS.has(flag)) {
        warnings.push(`Unsupported option ${flag} was ignored`)
      }
      applyOption(flag, null)
      i++
      continue
    }
    const short = token.slice(0, 2)
    if (VALUE_FLAGS.has(short)) {
      if (token.length > 2) {
        applyOption(short, token.slice(2).replace(/^=/, ""))
        i++
      } else {
        applyOption(short, tokens[i + 1] ?? null)
        i += 2
      }
      continue
    }
    const letters = token.slice(1).split("")
    if (letters.every((l) => SHORT_BOOLEANS.has(l))) {
      letters.forEach((l) => applyOption(`-${l}`, null))
      i++
      continue
    }
    const lastLetter = letters[letters.length - 1]
    const prefix = letters.slice(0, -1)
    if (
      prefix.every((l) => SHORT_BOOLEANS.has(l)) &&
      VALUE_FLAGS.has(`-${lastLetter}`)
    ) {
      prefix.forEach((l) => applyOption(`-${l}`, null))
      applyOption(`-${lastLetter}`, tokens[i + 1] ?? null)
      i += 2
      continue
    }
    warnings.push(`Unsupported option ${token} was ignored`)
    i++
  }

  if (!image) {
    warnings.push("A docker run command has no image")
    return null
  }

  const ordered: ComposeService = { image }
  const command = tokens.slice(i)
  if (Object.keys(health).length) service.healthcheck = health
  if (Object.keys(logging).length) service.logging = logging
  if (command.length) service.command = command
  const name = sanitizeServiceName(meta.name ?? serviceNameFromImage(image))
  return { name, service: { ...ordered, ...service } }
}

function needsQuotes(value: string): boolean {
  if (value === "") return true
  if (/^(true|false|yes|no|on|off|null|~|y|n)$/i.test(value)) return true
  if (/^[-+]?(\d[\d_]*)?(\.\d+)?([eE][-+]?\d+)?$/.test(value)) return true
  if (/^0[xo]/i.test(value)) return true
  if (/^[\s\-?:,[\]{}#&*!|>'"%@`]/.test(value)) return true
  if (/[:#]\s|\s[#:]|:$|\s$/.test(value)) return true
  if (/:/.test(value)) return true
  if (/[\n\t]/.test(value)) return true
  return false
}

function yamlScalar(value: unknown): string {
  if (value === null || value === undefined) return ""
  if (typeof value === "boolean" || typeof value === "number")
    return String(value)
  const s = String(value)
  return needsQuotes(s) ? JSON.stringify(s) : s
}

export function toComposeYaml(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent)
  const lines: string[] = []
  if (Array.isArray(value)) {
    for (const item of value) {
      if (item !== null && typeof item === "object") {
        const nested = toComposeYaml(item, indent + 1).split("\n")
        lines.push(`${pad}- ${nested[0].trimStart()}`)
        lines.push(...nested.slice(1))
      } else {
        lines.push(`${pad}- ${yamlScalar(item)}`)
      }
    }
    return lines.join("\n")
  }
  if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const key = needsQuotes(k) ? JSON.stringify(k) : k
      if (v !== null && typeof v === "object") {
        const empty = Array.isArray(v)
          ? v.length === 0
          : Object.keys(v).length === 0
        if (empty) {
          lines.push(`${pad}${key}: ${Array.isArray(v) ? "[]" : "{}"}`)
        } else {
          lines.push(`${pad}${key}:`)
          lines.push(toComposeYaml(v, indent + 1))
        }
      } else if (v === null) {
        lines.push(`${pad}${key}:`)
      } else {
        lines.push(`${pad}${key}: ${yamlScalar(v)}`)
      }
    }
    return lines.join("\n")
  }
  return `${pad}${yamlScalar(value)}`
}

export function dockerRunToCompose(input: string): ComposeConversion {
  const warnings: string[] = []
  const volumes = new Set<string>()
  const networks = new Set<string>()
  const services: Record<string, ComposeService> = {}
  for (const tokens of tokenizeShell(input)) {
    const result = convertSingle(tokens, warnings, volumes, networks)
    if (!result) continue
    let name = result.name
    let n = 2
    while (services[name]) name = `${result.name}-${n++}`
    services[name] = result.service
  }
  if (Object.keys(services).length === 0) {
    throw new Error("No docker run command found")
  }
  const doc: Record<string, unknown> = { services }
  if (volumes.size) {
    doc.volumes = Object.fromEntries([...volumes].map((v) => [v, {}]))
  }
  if (networks.size) {
    doc.networks = Object.fromEntries(
      [...networks].map((n) => [n, { external: true }])
    )
  }
  return {
    services,
    volumes: [...volumes],
    networks: [...networks],
    warnings,
    yaml: toComposeYaml(doc) + "\n",
  }
}
