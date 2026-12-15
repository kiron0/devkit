export interface GitignoreTemplate {
  id: string
  label: string
  group: "Language" | "Framework" | "Tooling" | "OS" | "Editor"
  lines: string[]
}

export const GITIGNORE_TEMPLATES: GitignoreTemplate[] = [
  {
    id: "node",
    label: "Node.js",
    group: "Language",
    lines: [
      "node_modules/",
      "npm-debug.log*",
      "yarn-debug.log*",
      "yarn-error.log*",
      "pnpm-debug.log*",
      ".pnpm-store/",
      ".npm/",
      ".yarn/*",
      "!.yarn/releases",
      "!.yarn/plugins",
      "dist/",
      "build/",
      "coverage/",
      ".nyc_output/",
      "*.tsbuildinfo",
      ".eslintcache",
      ".cache/",
    ],
  },
  {
    id: "python",
    label: "Python",
    group: "Language",
    lines: [
      "__pycache__/",
      "*.py[cod]",
      "*.egg-info/",
      ".eggs/",
      "build/",
      "dist/",
      "wheels/",
      ".venv/",
      "venv/",
      "env/",
      ".pytest_cache/",
      ".mypy_cache/",
      ".ruff_cache/",
      ".tox/",
      ".coverage",
      "htmlcov/",
      ".ipynb_checkpoints/",
      "*.pyo",
    ],
  },
  {
    id: "go",
    label: "Go",
    group: "Language",
    lines: [
      "*.exe",
      "*.exe~",
      "*.dll",
      "*.so",
      "*.dylib",
      "*.test",
      "*.out",
      "go.work.sum",
      "/bin/",
      "/vendor/",
    ],
  },
  {
    id: "rust",
    label: "Rust",
    group: "Language",
    lines: ["/target/", "**/*.rs.bk", "*.pdb"],
  },
  {
    id: "java",
    label: "Java",
    group: "Language",
    lines: [
      "*.class",
      "*.jar",
      "*.war",
      "*.ear",
      "*.nar",
      "hs_err_pid*",
      "replay_pid*",
      "*.log",
    ],
  },
  {
    id: "gradle",
    label: "Gradle / Kotlin",
    group: "Tooling",
    lines: [
      ".gradle/",
      "build/",
      "!gradle/wrapper/gradle-wrapper.jar",
      ".kotlin/",
      "local.properties",
    ],
  },
  {
    id: "maven",
    label: "Maven",
    group: "Tooling",
    lines: [
      "target/",
      "pom.xml.tag",
      "pom.xml.releaseBackup",
      "pom.xml.versionsBackup",
      "release.properties",
      ".mvn/wrapper/maven-wrapper.jar",
    ],
  },
  {
    id: "dotnet",
    label: ".NET / C#",
    group: "Language",
    lines: [
      "bin/",
      "obj/",
      "*.user",
      "*.suo",
      "*.userprefs",
      ".vs/",
      "*.nupkg",
      "TestResults/",
      "*.rsuser",
      "project.lock.json",
    ],
  },
  {
    id: "cpp",
    label: "C / C++",
    group: "Language",
    lines: [
      "*.o",
      "*.obj",
      "*.a",
      "*.lib",
      "*.so",
      "*.dylib",
      "*.dll",
      "*.exe",
      "*.out",
      "build/",
      "cmake-build-*/",
      "CMakeCache.txt",
      "CMakeFiles/",
      "compile_commands.json",
    ],
  },
  {
    id: "ruby",
    label: "Ruby",
    group: "Language",
    lines: [
      "*.gem",
      ".bundle/",
      "vendor/bundle/",
      "log/*",
      "tmp/*",
      "coverage/",
      ".byebug_history",
      "/.config",
    ],
  },
  {
    id: "php",
    label: "PHP / Composer",
    group: "Language",
    lines: [
      "/vendor/",
      "composer.phar",
      ".phpunit.result.cache",
      ".php-cs-fixer.cache",
    ],
  },
  {
    id: "swift",
    label: "Swift / Xcode",
    group: "Language",
    lines: [
      "DerivedData/",
      "*.xcuserstate",
      "xcuserdata/",
      "*.xcscmblueprint",
      ".build/",
      ".swiftpm/",
      "Pods/",
      "Carthage/Build/",
      "*.ipa",
      "*.dSYM.zip",
      "*.dSYM",
    ],
  },
  {
    id: "dart",
    label: "Dart / Flutter",
    group: "Language",
    lines: [
      ".dart_tool/",
      ".packages",
      ".pub-cache/",
      ".pub/",
      "build/",
      ".flutter-plugins",
      ".flutter-plugins-dependencies",
      "*.iml",
    ],
  },
  {
    id: "android",
    label: "Android",
    group: "Framework",
    lines: [
      "*.apk",
      "*.aab",
      "*.ap_",
      ".gradle/",
      "build/",
      "local.properties",
      "captures/",
      ".externalNativeBuild/",
      ".cxx/",
      "*.keystore",
      "!debug.keystore",
    ],
  },
  {
    id: "nextjs",
    label: "Next.js",
    group: "Framework",
    lines: ["/.next/", "/out/", "next-env.d.ts", ".vercel"],
  },
  {
    id: "nuxt",
    label: "Nuxt",
    group: "Framework",
    lines: [".nuxt/", ".output/", ".data/", ".nitro/"],
  },
  {
    id: "astro",
    label: "Astro",
    group: "Framework",
    lines: ["dist/", ".astro/"],
  },
  {
    id: "svelte",
    label: "SvelteKit",
    group: "Framework",
    lines: [".svelte-kit/", "/build/", "/package"],
  },
  {
    id: "django",
    label: "Django",
    group: "Framework",
    lines: [
      "*.log",
      "local_settings.py",
      "db.sqlite3",
      "db.sqlite3-journal",
      "media/",
      "staticfiles/",
    ],
  },
  {
    id: "rails",
    label: "Rails",
    group: "Framework",
    lines: [
      "/log/*",
      "/tmp/*",
      "/storage/*",
      "/public/assets",
      "/public/packs",
      "/config/master.key",
      "/node_modules",
    ],
  },
  {
    id: "laravel",
    label: "Laravel",
    group: "Framework",
    lines: [
      "/vendor/",
      "/node_modules/",
      "/public/hot",
      "/public/storage",
      "/storage/*.key",
      "Homestead.json",
      "Homestead.yaml",
    ],
  },
  {
    id: "terraform",
    label: "Terraform",
    group: "Tooling",
    lines: [
      ".terraform/",
      "*.tfstate",
      "*.tfstate.*",
      "crash.log",
      "crash.*.log",
      "*.tfvars",
      "*.tfvars.json",
      "override.tf",
      "override.tf.json",
      ".terraformrc",
      "terraform.rc",
    ],
  },
  {
    id: "env",
    label: "Environment files",
    group: "Tooling",
    lines: [".env", ".env.*", "!.env.example", "*.pem", "*.key"],
  },
  {
    id: "logs",
    label: "Logs & temp",
    group: "Tooling",
    lines: ["*.log", "logs/", "tmp/", "temp/", "*.tmp", "*.swp", "*.bak"],
  },
  {
    id: "macos",
    label: "macOS",
    group: "OS",
    lines: [
      ".DS_Store",
      ".AppleDouble",
      ".LSOverride",
      "._*",
      ".Spotlight-V100",
      ".Trashes",
      ".fseventsd",
    ],
  },
  {
    id: "windows",
    label: "Windows",
    group: "OS",
    lines: [
      "Thumbs.db",
      "Thumbs.db:encryptable",
      "ehthumbs.db",
      "Desktop.ini",
      "$RECYCLE.BIN/",
      "*.lnk",
    ],
  },
  {
    id: "linux",
    label: "Linux",
    group: "OS",
    lines: ["*~", ".fuse_hidden*", ".directory", ".Trash-*", ".nfs*"],
  },
  {
    id: "vscode",
    label: "VS Code",
    group: "Editor",
    lines: [
      ".vscode/*",
      "!.vscode/settings.json",
      "!.vscode/tasks.json",
      "!.vscode/launch.json",
      "!.vscode/extensions.json",
      "*.code-workspace",
      ".history/",
    ],
  },
  {
    id: "jetbrains",
    label: "JetBrains IDEs",
    group: "Editor",
    lines: [".idea/", "*.iml", "*.ipr", "*.iws", "out/"],
  },
  {
    id: "vim",
    label: "Vim",
    group: "Editor",
    lines: [
      "[._]*.s[a-v][a-z]",
      "[._]*.sw[a-p]",
      "Session.vim",
      "tags",
      "[._]*.un~",
    ],
  },
  {
    id: "emacs",
    label: "Emacs",
    group: "Editor",
    lines: ["*~", "\\#*\\#", ".\\#*", "auto-save-list", "*.elc", ".projectile"],
  },
]

export function buildGitignore(ids: string[], custom = ""): string {
  const seen = new Set<string>()
  const blocks: string[] = []
  for (const id of ids) {
    const t = GITIGNORE_TEMPLATES.find((x) => x.id === id)
    if (!t) continue
    const lines = t.lines.filter((l) => {
      if (seen.has(l)) return false
      seen.add(l)
      return true
    })
    if (lines.length) blocks.push(`# ${t.label}\n${lines.join("\n")}`)
  }
  const extra = custom
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l && !seen.has(l))
  if (extra.length) blocks.push(`# Project\n${extra.join("\n")}`)
  return blocks.length ? `${blocks.join("\n\n")}\n` : ""
}

export function gitignorePatternToRegex(pattern: string): RegExp {
  let p = pattern.trim()
  const anchored = p.startsWith("/") || p.slice(0, -1).includes("/")
  p = p.replace(/^\//, "")
  const dirOnly = p.endsWith("/")
  p = p.replace(/\/$/, "")
  let re = ""
  for (let i = 0; i < p.length; i++) {
    const c = p[i]
    if (c === "*" && p[i + 1] === "*") {
      if (p[i + 2] === "/") {
        re += "(?:.*/)?"
        i += 2
      } else {
        re += ".*"
        i++
      }
    } else if (c === "*") re += "[^/]*"
    else if (c === "?") re += "[^/]"
    else if (c === "[") {
      const end = p.indexOf("]", i)
      if (end === -1) re += "\\["
      else {
        re += p.slice(i, end + 1)
        i = end
      }
    } else if (c === "\\" && i + 1 < p.length) {
      re += `\\${p[++i]}`
    } else re += c.replace(/[.+^${}()|]/g, "\\$&")
  }
  const prefix = anchored ? "^" : "^(?:.*/)?"
  const suffix = dirOnly ? "/.*$" : "(?:/.*)?$"
  return new RegExp(prefix + re + suffix)
}

export function isIgnored(
  content: string,
  path: string
): { ignored: boolean; rule: string | null } {
  let ignored = false
  let rule: string | null = null
  const clean = path.replace(/^\.\//, "").replace(/^\//, "")
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trimEnd()
    if (!line || line.startsWith("#")) continue
    const negate = line.startsWith("!")
    const pattern = negate ? line.slice(1) : line
    if (gitignorePatternToRegex(pattern).test(clean)) {
      ignored = !negate
      rule = line
    }
  }
  return { ignored, rule }
}

export interface MimeEntry {
  type: string
  extensions: string[]
  description: string
  category:
    | "Text"
    | "Code"
    | "Image"
    | "Audio"
    | "Video"
    | "Font"
    | "Document"
    | "Archive"
    | "Data"
    | "Application"
  compressible: boolean
}

const M = (
  type: string,
  extensions: string[],
  description: string,
  category: MimeEntry["category"],
  compressible = false
): MimeEntry => ({ type, extensions, description, category, compressible })

export const MIME_TYPES: MimeEntry[] = [
  M(
    "text/plain",
    ["txt", "text", "log", "conf", "ini"],
    "Plain text",
    "Text",
    true
  ),
  M("text/html", ["html", "htm"], "HTML document", "Code", true),
  M("text/css", ["css"], "Cascading Style Sheets", "Code", true),
  M("text/javascript", ["js", "mjs", "cjs"], "JavaScript", "Code", true),
  M("text/csv", ["csv"], "Comma-separated values", "Data", true),
  M("text/tab-separated-values", ["tsv"], "Tab-separated values", "Data", true),
  M("text/markdown", ["md", "markdown"], "Markdown", "Text", true),
  M("text/calendar", ["ics", "ifb"], "iCalendar", "Data", true),
  M("text/vcard", ["vcf", "vcard"], "vCard contact", "Data", true),
  M("text/xml", ["xml"], "XML (text)", "Data", true),
  M("text/yaml", ["yaml", "yml"], "YAML", "Data", true),
  M("text/x-python", ["py"], "Python source", "Code", true),
  M("text/x-c", ["c", "h"], "C source", "Code", true),
  M("text/x-java-source", ["java"], "Java source", "Code", true),
  M("text/vtt", ["vtt"], "WebVTT subtitles", "Text", true),
  M("application/json", ["json", "map"], "JSON", "Data", true),
  M("application/ld+json", ["jsonld"], "JSON-LD", "Data", true),
  M(
    "application/manifest+json",
    ["webmanifest"],
    "Web app manifest",
    "Data",
    true
  ),
  M("application/geo+json", ["geojson"], "GeoJSON", "Data", true),
  M("application/xml", ["xml", "xsl", "xsd"], "XML", "Data", true),
  M("application/xhtml+xml", ["xhtml", "xht"], "XHTML", "Code", true),
  M("application/rss+xml", ["rss"], "RSS feed", "Data", true),
  M("application/atom+xml", ["atom"], "Atom feed", "Data", true),
  M("application/toml", ["toml"], "TOML", "Data", true),
  M("application/sql", ["sql"], "SQL", "Code", true),
  M("application/graphql", ["graphql", "gql"], "GraphQL", "Code", true),
  M("application/wasm", ["wasm"], "WebAssembly", "Application", false),
  M("application/pdf", ["pdf"], "PDF document", "Document"),
  M("application/rtf", ["rtf"], "Rich Text Format", "Document", true),
  M("application/msword", ["doc"], "Word 97-2003", "Document"),
  M(
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ["docx"],
    "Word document",
    "Document"
  ),
  M("application/vnd.ms-excel", ["xls"], "Excel 97-2003", "Document"),
  M(
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ["xlsx"],
    "Excel workbook",
    "Document"
  ),
  M("application/vnd.ms-powerpoint", ["ppt"], "PowerPoint 97-2003", "Document"),
  M(
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ["pptx"],
    "PowerPoint presentation",
    "Document"
  ),
  M(
    "application/vnd.oasis.opendocument.text",
    ["odt"],
    "OpenDocument text",
    "Document"
  ),
  M(
    "application/vnd.oasis.opendocument.spreadsheet",
    ["ods"],
    "OpenDocument spreadsheet",
    "Document"
  ),
  M(
    "application/vnd.oasis.opendocument.presentation",
    ["odp"],
    "OpenDocument presentation",
    "Document"
  ),
  M("application/epub+zip", ["epub"], "EPUB e-book", "Document"),
  M("application/zip", ["zip"], "ZIP archive", "Archive"),
  M("application/gzip", ["gz", "tgz"], "Gzip archive", "Archive"),
  M("application/x-tar", ["tar"], "Tar archive", "Archive"),
  M("application/x-bzip2", ["bz2"], "Bzip2 archive", "Archive"),
  M("application/x-xz", ["xz"], "XZ archive", "Archive"),
  M("application/zstd", ["zst"], "Zstandard archive", "Archive"),
  M("application/x-7z-compressed", ["7z"], "7-Zip archive", "Archive"),
  M("application/vnd.rar", ["rar"], "RAR archive", "Archive"),
  M("application/java-archive", ["jar"], "Java archive", "Archive"),
  M(
    "application/vnd.android.package-archive",
    ["apk"],
    "Android package",
    "Application"
  ),
  M(
    "application/x-apple-diskimage",
    ["dmg"],
    "macOS disk image",
    "Application"
  ),
  M(
    "application/x-msdownload",
    ["exe", "dll", "msi"],
    "Windows executable",
    "Application"
  ),
  M("application/x-sh", ["sh"], "Shell script", "Code", true),
  M("application/x-httpd-php", ["php"], "PHP script", "Code", true),
  M(
    "application/octet-stream",
    ["bin", "dat"],
    "Arbitrary binary data",
    "Application"
  ),
  M(
    "application/x-www-form-urlencoded",
    [],
    "URL-encoded form body",
    "Data",
    true
  ),
  M("multipart/form-data", [], "Multipart form upload", "Data"),
  M(
    "application/x-ndjson",
    ["ndjson", "jsonl"],
    "Newline-delimited JSON",
    "Data",
    true
  ),
  M("application/vnd.apple.mpegurl", ["m3u8"], "HLS playlist", "Video", true),
  M("application/dash+xml", ["mpd"], "MPEG-DASH manifest", "Video", true),
  M(
    "application/x-x509-ca-cert",
    ["crt", "der", "cer"],
    "X.509 certificate",
    "Data"
  ),
  M(
    "application/pkcs10",
    ["p10", "csr"],
    "Certificate signing request",
    "Data"
  ),
  M("application/x-pkcs12", ["p12", "pfx"], "PKCS #12 keystore", "Data"),
  M("application/pgp-signature", ["sig", "asc"], "PGP signature", "Data"),
  M("image/png", ["png"], "PNG image", "Image"),
  M("image/jpeg", ["jpg", "jpeg", "jpe", "jfif"], "JPEG image", "Image"),
  M("image/gif", ["gif"], "GIF image", "Image"),
  M("image/webp", ["webp"], "WebP image", "Image"),
  M("image/avif", ["avif"], "AVIF image", "Image"),
  M("image/heic", ["heic"], "HEIC image", "Image"),
  M("image/heif", ["heif"], "HEIF image", "Image"),
  M("image/jxl", ["jxl"], "JPEG XL image", "Image"),
  M("image/svg+xml", ["svg", "svgz"], "SVG vector image", "Image", true),
  M("image/x-icon", ["ico", "cur"], "Icon", "Image"),
  M("image/bmp", ["bmp"], "Bitmap image", "Image", true),
  M("image/tiff", ["tif", "tiff"], "TIFF image", "Image"),
  M("image/apng", ["apng"], "Animated PNG", "Image"),
  M("audio/mpeg", ["mp3"], "MP3 audio", "Audio"),
  M("audio/aac", ["aac"], "AAC audio", "Audio"),
  M("audio/mp4", ["m4a"], "MPEG-4 audio", "Audio"),
  M("audio/ogg", ["oga", "ogg", "opus"], "Ogg audio", "Audio"),
  M("audio/wav", ["wav"], "Waveform audio", "Audio"),
  M("audio/webm", ["weba"], "WebM audio", "Audio"),
  M("audio/flac", ["flac"], "FLAC audio", "Audio"),
  M("audio/midi", ["mid", "midi"], "MIDI", "Audio"),
  M("video/mp4", ["mp4", "m4v"], "MPEG-4 video", "Video"),
  M("video/webm", ["webm"], "WebM video", "Video"),
  M("video/ogg", ["ogv"], "Ogg video", "Video"),
  M("video/quicktime", ["mov", "qt"], "QuickTime video", "Video"),
  M("video/x-msvideo", ["avi"], "AVI video", "Video"),
  M("video/x-matroska", ["mkv"], "Matroska video", "Video"),
  M("video/mp2t", ["ts"], "MPEG transport stream", "Video"),
  M("video/3gpp", ["3gp"], "3GPP video", "Video"),
  M("font/woff", ["woff"], "WOFF font", "Font"),
  M("font/woff2", ["woff2"], "WOFF2 font", "Font"),
  M("font/ttf", ["ttf"], "TrueType font", "Font", true),
  M("font/otf", ["otf"], "OpenType font", "Font", true),
  M(
    "application/vnd.ms-fontobject",
    ["eot"],
    "Embedded OpenType",
    "Font",
    true
  ),
  M("model/gltf+json", ["gltf"], "glTF 3D model", "Data", true),
  M("model/gltf-binary", ["glb"], "glTF binary 3D model", "Data"),
  M("text/event-stream", [], "Server-sent events stream", "Data"),
]

export function searchMime(query: string): MimeEntry[] {
  const q = query
    .trim()
    .toLowerCase()
    .replace(/^\*?\./, "")
  if (!q) return MIME_TYPES
  const exact = MIME_TYPES.filter(
    (m) => m.extensions.includes(q) || m.type === q
  )
  const rest = MIME_TYPES.filter(
    (m) =>
      !exact.includes(m) &&
      (m.type.includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.extensions.some((e) => e.startsWith(q)))
  )
  return [...exact, ...rest]
}

export function mimeForFilename(filename: string): MimeEntry | null {
  const ext = filename.toLowerCase().split(".").pop() ?? ""
  return MIME_TYPES.find((m) => m.extensions.includes(ext)) ?? null
}
