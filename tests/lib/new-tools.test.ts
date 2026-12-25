import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { SourceMap } from "node:module"
import { tmpdir } from "node:os"
import path from "node:path"

import { generateFromCurl, parseCurl } from "@/lib/tools/curl"
import { parseHar, sanitizeHar } from "@/lib/tools/har"
import {
  buildIcs,
  foldLine,
  googleCalendarUrl,
  type CalendarEvent,
} from "@/lib/tools/ics"
import { repairJson } from "@/lib/tools/json-repair"
import { validateAgainstSchema } from "@/lib/tools/json-schema"
import { buildSamplePdfBytes } from "@/lib/tools/pdf-ai-tools"
import {
  extractPdfRange,
  imagesToPdf,
  mergePdfFiles,
  placeImage,
} from "@/lib/tools/pdf-engine"
import {
  flattenRedirects,
  parseRedirects,
  renderRedirects,
} from "@/lib/tools/redirects"
import {
  originalPosition,
  parseSourceMap,
  parseStackTrace,
} from "@/lib/tools/source-map"
import {
  aggregateNetworks,
  allocateSubnets,
  findOverlaps,
  formatNetwork,
  parseNetwork,
  parseSubnetRequests,
  splitNetwork,
  summarizeNetwork,
} from "@/lib/tools/subnet"
import {
  parseTable,
  renderTable,
  transposeRows,
} from "@/lib/tools/table-convert"
import { createZip, extractZipEntry, readZipEntries } from "@/lib/tools/zip"

describe("cURL converter", () => {
  test("reads a browser-copied command with ANSI quoting and combined flags", () => {
    const request = parseCurl(
      `curl 'https://api.example.com/v1?q=1' -sSL \\\n  -H 'content-type: application/json' \\\n  --data-raw $'{"a":"it\\'s \\u00e9\\n"}' --compressed -u user:p:w -m 5`
    )
    expect(request).toMatchObject({
      method: "POST",
      url: "https://api.example.com/v1?q=1",
      body: '{"a":"it\'s é\n"}',
      auth: { username: "user", password: "p:w" },
      followRedirects: true,
      timeoutSeconds: 5,
      warnings: [],
    })
  })

  test("supports -G, --json, forms and Windows escapes", () => {
    expect(
      parseCurl("curl -G example.com -d a=1 --data-urlencode 'b=x y'")
    ).toMatchObject({
      method: "GET",
      url: "http://example.com?a=1&b=x%20y",
      body: null,
    })
    expect(parseCurl(`curl --json '{"a":1}' https://x.dev`).headers).toEqual([
      ["Accept", "application/json"],
      ["Content-Type", "application/json"],
    ])
    expect(parseCurl("curl -F file=@a.png -F n=1 https://x.dev").form).toEqual([
      { name: "file", value: "a.png", isFile: true },
      { name: "n", value: "1", isFile: false },
    ])
    expect(
      parseCurl('curl ^"https://x.dev/?a=1^&b=2^" ^\r\n  -H ^"accept: a^"').url
    ).toBe("https://x.dev/?a=1&b=2")
    expect(() => parseCurl("wget x")).toThrow(/curl/)
    expect(() => parseCurl("curl 'https://x")).toThrow(/never closed/)
  })

  test("generated code keeps the JSON body and compiles", () => {
    const request = parseCurl(
      `curl -X PUT https://x.dev/a -H 'Content-Type: application/json' -d '{"ok":true,"n":null,"s":"q\\"x"}' -k`
    )
    const python = generateFromCurl(request, "python")
    expect(python).toContain('"ok": True')
    expect(python).toContain('"n": None')
    expect(python).toContain("verify=False")
    const fetchCode = generateFromCurl(request, "fetch")
    expect(
      () => new Function(`return async () => {${fetchCode}}`)
    ).not.toThrow()
    expect(generateFromCurl(request, "go")).toContain(
      'http.NewRequest("PUT", "https://x.dev/a", body)'
    )
    expect(generateFromCurl(request, "http")).toMatch(
      /^PUT \/a HTTP\/1\.1\nHost: x\.dev/
    )
    expect(generateFromCurl(request, "php")).toContain(
      "CURLOPT_CUSTOMREQUEST => 'PUT'"
    )
  })
})

describe("subnet calculator", () => {
  test("summarizes IPv4 and IPv6 networks", () => {
    expect(summarizeNetwork(parseNetwork("192.168.10.77/26"))).toMatchObject({
      cidr: "192.168.10.64/26",
      broadcast: "192.168.10.127",
      netmask: "255.255.255.192",
      wildcard: "0.0.0.63",
      firstHost: "192.168.10.65",
      lastHost: "192.168.10.126",
      usableHosts: BigInt(62),
      scope: "Private (RFC 1918)",
    })
    expect(summarizeNetwork(parseNetwork("10.0.0.4/31")).usableHosts).toBe(
      BigInt(2)
    )
    expect(summarizeNetwork(parseNetwork("2001:db8::ff/64"))).toMatchObject({
      cidr: "2001:db8::/64",
      last: "2001:db8::ffff:ffff:ffff:ffff",
      scope: "Documentation (RFC 3849)",
    })
    expect(formatNetwork(parseNetwork("10.1.2.3 255.255.0.0"))).toBe(
      "10.1.0.0/16"
    )
    expect(summarizeNetwork(parseNetwork("::ffff:1.2.3.4")).scope).toBe(
      "IPv4-mapped"
    )
  })

  test("rejects bad input", () => {
    for (const bad of [
      "256.1.1.1/8",
      "10.0.0.0/33",
      "010.0.0.1",
      "1::2::3",
      "10.0.0.0 255.0.255.0",
    ]) {
      expect(() => parseNetwork(bad)).toThrow()
    }
  })

  test("splits, allocates by host count, aggregates and finds overlaps", () => {
    const base = parseNetwork("10.0.0.0/24")
    expect(splitNetwork(base, 26).subnets.map(formatNetwork)).toEqual([
      "10.0.0.0/26",
      "10.0.0.64/26",
      "10.0.0.128/26",
      "10.0.0.192/26",
    ])
    const plan = allocateSubnets(
      base,
      parseSubnetRequests("web 100\ndb, 20\nlink 2")
    )
    expect(
      plan.allocations.map((a) => [a.name, formatNetwork(a.subnet)])
    ).toEqual([
      ["web", "10.0.0.0/25"],
      ["db", "10.0.0.128/27"],
      ["link", "10.0.0.160/31"],
    ])
    expect(() => allocateSubnets(base, [{ name: "big", hosts: 300 }])).toThrow(
      /does not fit/
    )
    const list = [
      "10.0.0.0/25",
      "10.0.0.128/25",
      "10.0.1.0/24",
      "10.0.1.5",
    ].map(parseNetwork)
    expect(aggregateNetworks(list).map(formatNetwork)).toEqual(["10.0.0.0/23"])
    expect(findOverlaps(list)).toHaveLength(1)
  })
})

describe("JSON repair", () => {
  test.each([
    ["{'a': 1, b: 'x',}", { a: 1, b: "x" }],
    ['{"a": 1 "b": 2}', { a: 1, b: 2 }],
    ["[1, 2, // c\n 3 /* d */]", [1, 2, 3]],
    ["{'ok': True, 'n': None, 'x': NaN}", { ok: true, n: null, x: null }],
    ['{"a": [1, 2, {"b": "tru', { a: [1, 2, { b: "tru" }] }],
    ['```json\n{"a": 1}\n```', { a: 1 }],
    ['Here you go: {"a": 1} Hope that helps', { a: 1 }],
    ['{"a": "say "hi" now"}', { a: 'say "hi" now' }],
    ['{"a": 1}\n{"a": 2}', [{ a: 1 }, { a: 2 }]],
    ["{\u201ca\u201d: \u201cb\u201d}", { a: "b" }],
    [
      '{"a": .5, "b": +1, "c": 0xff, "d": 1_000}',
      { a: 0.5, b: 1, c: 255, d: 1000 },
    ],
    ['{"a": ObjectId("x"), "b": "p" + "q"}', { a: "x", b: "pq" }],
    ['{"a": "line\nbreak"}', { a: "line\nbreak" }],
    ["{a: hello world, b: [1,,2]}", { a: "hello world", b: [1, 2] }],
    ['{"a": {"b": 1]', { a: { b: 1 } }],
  ])("repairs %s", (input, expected) => {
    const { output, fixes } = repairJson(input)
    expect(JSON.parse(output)).toEqual(expected)
    expect(fixes.length).toBeGreaterThan(0)
  })

  test("leaves valid JSON alone, including large numbers and key order", () => {
    const text =
      '{"id": 12345678901234567890, "2": "a", "1": 1.50, "e": "\\u00e9 \\" \\\\"}'
    const { output, fixes } = repairJson(text, 0)
    expect(fixes).toEqual([])
    expect(output).toBe(
      '{"id":12345678901234567890,"2":"a","1":1.50,"e":"é \\" \\\\"}'
    )
  })

  test("always returns parseable JSON for truncated input", () => {
    const text = JSON.stringify({
      a: [1, { b: "x,y", c: null }],
      d: { e: [true, "z"] },
    })
    for (let i = 1; i <= text.length; i++) {
      expect(() =>
        JSON.parse(repairJson(text.slice(0, i)).output)
      ).not.toThrow()
    }
  })
})

describe("JSON Schema validator", () => {
  test("reports the line and a readable message", async () => {
    const schema = JSON.stringify({
      type: "object",
      required: ["email"],
      additionalProperties: false,
      properties: {
        email: { type: "string", format: "email" },
        tags: { type: "array", items: { type: "string" } },
      },
    })
    const result = await validateAgainstSchema(
      schema,
      '{\n  "email": "nope",\n  "tags": [\n    "a",\n    2\n  ],\n  "x": 1\n}'
    )
    expect(result.valid).toBe(false)
    expect(result.draft).toBe("Draft 2020-12")
    expect(result.problems.map((p) => [p.pointer, p.line])).toEqual(
      expect.arrayContaining([
        ["/", 1],
        ["/email", 2],
        ["/tags/1", 5],
      ])
    )
    expect(result.problems.find((p) => p.pointer === "/")?.message).toContain(
      '"x"'
    )
  })

  test("honours the declared draft and explains broken schemas", async () => {
    const draft7 =
      '{"$schema":"http://json-schema.org/draft-07/schema#","items":[{"type":"number"}]}'
    expect(await validateAgainstSchema(draft7, "[1]")).toMatchObject({
      valid: true,
      draft: "Draft 7",
    })
    await expect(validateAgainstSchema('{"type":"nope"}', "1")).rejects.toThrow(
      /schema has a problem/
    )
    await expect(validateAgainstSchema("{}", "{bad")).rejects.toThrow(
      /data is not valid JSON/
    )
  })
})

describe("HAR viewer", () => {
  const har = JSON.stringify({
    log: {
      entries: [
        {
          startedDateTime: "2026-01-01T00:00:01.000Z",
          time: 300,
          request: {
            method: "GET",
            url: "https://x.dev/app.js?token=abc&v=1",
            headers: [{ name: "Cookie", value: "sid=1" }],
            cookies: [{ name: "sid", value: "1" }],
          },
          response: {
            status: 200,
            headers: [{ name: "Content-Type", value: "text/javascript" }],
            content: {
              size: 9000,
              mimeType: "text/javascript",
              text: "secret",
            },
            _transferSize: 9000,
          },
          timings: {
            blocked: -1,
            connect: 100,
            ssl: 60,
            wait: 150,
            receive: 10,
          },
        },
        {
          startedDateTime: "2026-01-01T00:00:00.000Z",
          time: 1500,
          request: { method: "GET", url: "https://x.dev/", headers: [] },
          response: {
            status: 500,
            headers: [],
            content: { mimeType: "text/html" },
          },
          timings: { wait: 1400 },
        },
      ],
    },
  })

  test("orders requests, splits TLS from connect and lists problems", () => {
    const report = parseHar(har)
    expect(report.entries.map((e) => [e.path, e.start])).toEqual([
      ["/", 0],
      ["/app.js?token=abc&v=1", 1000],
    ])
    expect(report.totalTime).toBe(1500)
    expect(report.entries[1].phases[0]).toEqual({
      name: "connect",
      duration: 40,
    })
    const titles = report.findings.map((f) => f.title).join("\n")
    expect(titles).toContain("server error")
    expect(titles).toContain("over 1 s")
    expect(titles).toContain("without compression")
  })

  test("sanitizing removes secrets but keeps structure", () => {
    const { output, redacted } = sanitizeHar(har)
    expect(redacted).toBeGreaterThanOrEqual(4)
    expect(output).not.toContain("sid=1")
    expect(output).not.toContain("abc")
    expect(output).not.toContain('"secret"')
    expect(output).toContain("v=1")
    expect(parseHar(output).entries).toHaveLength(2)
    expect(() => parseHar("{}")).toThrow(/not a HAR/)
  })
})

describe("source map decoder", () => {
  const file = path.resolve("node_modules/js-yaml/dist/js-yaml.mjs.map")
  const text = readFileSync(file, "utf8")

  test("agrees with Node's SourceMap on a real library", () => {
    const map = parseSourceMap(text)
    const oracle = new SourceMap(JSON.parse(text))
    let compared = 0
    for (let line = 1; line < map.lines.length; line += 7) {
      for (const column of [1, 5, 17, 33]) {
        const entry = oracle.findEntry(line - 1, column - 1) as {
          generatedLine?: number
          originalLine?: number
          originalColumn?: number
          originalSource?: string
        }
        if (entry.generatedLine !== line - 1) continue
        const found = originalPosition(map, line, column)
        if (!found) continue
        expect([found.source, found.line - 1, found.column - 1]).toEqual([
          entry.originalSource,
          entry.originalLine,
          entry.originalColumn,
        ])
        compared++
      }
    }
    expect(compared).toBeGreaterThan(500)
  })

  test("parses Chrome, Firefox and Safari frames", () => {
    expect(
      parseStackTrace(
        "TypeError: x\n    at async e.t (https://x.dev/a.js:1:234)\n    at https://x.dev/a.js:2:5\nn@https://x.dev/b.js:3:9\nglobal code@https://x.dev/c.js:4:1"
      ).map((f) => [f.functionName, f.file, f.line, f.column])
    ).toEqual([
      ["e.t", "https://x.dev/a.js", 1, 234],
      [null, "https://x.dev/a.js", 2, 5],
      ["n", "https://x.dev/b.js", 3, 9],
      ["global code", "https://x.dev/c.js", 4, 1],
    ])
    expect(() => parseSourceMap('{"a":1}')).toThrow(/not a source map/)
  })
})

describe("table converter", () => {
  test("reads HTML with spans, Markdown, CSV and JSON into the same grid", () => {
    const html = parseTable(
      "<table><tr><th>a<th>b</tr><tr><td rowspan=2>1<td>x<br>y</tr><tr><td>z</tr></table>"
    )
    expect(html).toMatchObject({
      format: "html",
      rows: [
        ["a", "b"],
        ["1", "x\ny"],
        ["", "z"],
      ],
    })
    expect(parseTable("| a | b |\n|---|:-:|\n| 1 | x \\| y |").rows).toEqual([
      ["a", "b"],
      ["1", "x | y"],
    ])
    expect(parseTable("a\tb\n1\t2").format).toBe("tsv")
    expect(parseTable('{"data":[{"a":1},{"b":{"c":2}}]}').rows).toEqual([
      ["a", "b"],
      ["1", ""],
      ["", '{"c":2}'],
    ])
  })

  test("renders every format and survives a round trip", () => {
    const rows = [
      ["name", "n"],
      ["A & B | <c>", "1"],
      ['say "hi", ok', "2"],
    ]
    for (const format of ["csv", "tsv", "markdown", "html"] as const) {
      expect(parseTable(renderTable(rows, format)).rows).toEqual(rows)
    }
    expect(
      JSON.parse(renderTable(rows, "json", { coerceTypes: true }))[0]
    ).toEqual({
      name: "A & B | <c>",
      n: 1,
    })
    expect(renderTable(rows, "latex")).toContain("A \\& B | <c> & 1 \\\\")
    expect(
      transposeRows([
        ["a", "b"],
        ["1", "2"],
      ])
    ).toEqual([
      ["a", "1"],
      ["b", "2"],
    ])
  })
})

describe("redirect generator", () => {
  test("finds loops, chains, duplicates and bad lines", () => {
    const plan = parseRedirects(
      "/a /b\n/b -> /c 302\n/x /y\n/y /x\n/a /z\n/only\n/q /r 200\nhttps://old.dev/p?id=1 https://new.dev/p"
    )
    expect(plan.rules.map((r) => r.from)).toEqual([
      "/a",
      "/b",
      "/x",
      "/y",
      "/p?id=1",
    ])
    expect(plan.errors.join("\n")).toMatch(/loop[\s\S]*|Line 6/)
    expect(plan.errors.some((e) => e.includes("redirect loop"))).toBe(true)
    expect(plan.warnings.some((w) => w.includes("2 hops"))).toBe(true)
    expect(plan.warnings.some((w) => w.includes("already redirects"))).toBe(
      true
    )
    expect(flattenRedirects(plan.rules)[0].to).toBe("/c")
  })

  test("renders each platform", () => {
    const { rules } = parseRedirects(
      "/old.html /new\n/blog/* https://b.dev/ 302\n/p?id=1 /q"
    )
    expect(renderRedirects(rules, "nginx")).toContain(
      "location = /old.html { return 301 /new; }"
    )
    expect(renderRedirects(rules, "apache")).toContain(
      "RewriteRule ^old\\.html/?$ /new [R=301,L,NE]"
    )
    expect(renderRedirects(rules, "netlify")).toContain("/p id=1  /q  301!")
    const vercel = JSON.parse(renderRedirects(rules, "vercel")).redirects
    expect(vercel[1]).toEqual({
      source: "/blog/:path*",
      destination: "https://b.dev/",
      statusCode: 302,
    })
    expect(vercel[2].has).toEqual([{ type: "query", key: "id", value: "1" }])
    expect(renderRedirects(rules, "cloudflare", "https://a.dev/")).toContain(
      "https://a.dev/old.html,https://a.dev/new,301"
    )
  })
})

describe("calendar events", () => {
  const event: CalendarEvent = {
    title: "Launch, review; plan",
    date: "2026-07-01",
    startTime: "09:30",
    endDate: "2026-07-01",
    endTime: "10:30",
    allDay: false,
    timeZone: "America/New_York",
    location: "Room 1",
    description: "Line 1\nLine 2",
    url: "https://x.dev",
    repeat: "weekly",
    interval: 2,
    count: 5,
    reminderMinutes: 15,
  }

  test("writes time zones, repeats, alarms and escapes", () => {
    const ics = buildIcs([event], {
      now: new Date("2026-01-01T00:00:00Z"),
      uid: () => "id-1",
    })
    expect(ics).toContain("DTSTART;TZID=America/New_York:20260701T093000\r\n")
    expect(ics).toContain("RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=5")
    expect(ics).toContain("SUMMARY:Launch\\, review\\; plan")
    expect(ics).toContain("DESCRIPTION:Line 1\\nLine 2")
    expect(ics).toContain("TRIGGER:-PT15M")
    expect(ics).toContain(
      "BEGIN:DAYLIGHT\r\nDTSTART:20260308T020000\r\nRRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU\r\nTZOFFSETFROM:-0500\r\nTZOFFSETTO:-0400"
    )
    expect(ics).toContain("BYMONTH=11;BYDAY=1SU")
    expect(
      ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)
    ).toBe(true)
    expect(foldLine("é".repeat(100)).replace(/\r\n /g, "")).toBe(
      "é".repeat(100)
    )
  })

  test("all-day events end on the next day and links use UTC", () => {
    const ics = buildIcs([{ ...event, allDay: true, repeat: "none" }])
    expect(ics).toContain("DTSTART;VALUE=DATE:20260701")
    expect(ics).toContain("DTEND;VALUE=DATE:20260702")
    expect(new URL(googleCalendarUrl(event)).searchParams.get("dates")).toBe(
      "20260701T133000Z/20260701T143000Z"
    )
    expect(() => buildIcs([{ ...event, endTime: "09:00" }])).toThrow(
      /end after/
    )
  })
})

describe("ZIP and PDF helpers", () => {
  const encode = (text: string) =>
    Uint8Array.from(new TextEncoder().encode(text))

  test("archives round-trip and open with the system unzip", async () => {
    const zip = await createZip([
      { name: "a.txt", bytes: encode("hello ".repeat(500)) },
      { name: "dir/é.bin", bytes: new Uint8Array([0, 255, 1]) },
      { name: "empty", bytes: new Uint8Array() },
    ])
    const entries = readZipEntries(zip)
    expect(entries.map((e) => [e.name, e.size])).toEqual([
      ["a.txt", 3000],
      ["dir/é.bin", 3],
      ["empty", 0],
    ])
    expect(entries[0].compressedSize).toBeLessThan(100)
    expect(Array.from(await extractZipEntry(zip, entries[1]))).toEqual([
      0, 255, 1,
    ])

    const file = path.join(
      mkdtempSync(path.join(tmpdir(), "devkit-zip-")),
      "t.zip"
    )
    writeFileSync(file, zip)
    expect(execFileSync("unzip", ["-t", file]).toString()).toContain(
      "No errors detected"
    )
  })

  test("damaged archives are reported", async () => {
    const zip = await createZip([{ name: "a", bytes: encode("abc") }])
    const broken = zip.slice()
    broken[31] ^= 0xff
    await expect(
      extractZipEntry(broken, readZipEntries(broken)[0])
    ).rejects.toThrow(/corrupt/)
    expect(() =>
      readZipEntries(encode("not a zip file at all, sorry"))
    ).toThrow(/not a ZIP/)
  })

  test("merging and splitting copy pages instead of redrawing them", async () => {
    const files = ["One", "Two", "Three"].map((text) => ({
      name: `${text}.pdf`,
      bytes: buildSamplePdfBytes([text]),
    }))
    const merged = await mergePdfFiles(files)
    const { PDFDocument } = await import("pdf-lib")
    expect((await PDFDocument.load(merged)).getPageCount()).toBe(3)
    expect(new TextDecoder("latin1").decode(merged)).not.toContain("/Image")
    const picked = await extractPdfRange(merged, [3, 1])
    expect((await PDFDocument.load(picked)).getPageCount()).toBe(2)
    await expect(
      mergePdfFiles([{ name: "x.pdf", bytes: encode("nope") }])
    ).rejects.toThrow("x.pdf is not a readable PDF")
  })

  test("images become one page each", async () => {
    const png = Uint8Array.from(
      atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
      ),
      (ch) => ch.charCodeAt(0)
    )
    const pdf = await imagesToPdf(
      [
        { name: "a.png", bytes: png, type: "image/png" },
        { name: "b.png", bytes: png, type: "image/png" },
      ],
      { pageSize: "a4", margin: 18 }
    )
    const { PDFDocument } = await import("pdf-lib")
    expect((await PDFDocument.load(pdf)).getPageCount()).toBe(2)
  })

  test("images are centred, turned to landscape and kept in proportion", () => {
    const placed = placeImage(
      { width: 2000, height: 1000 },
      { pageSize: "a4", margin: 36 }
    )
    expect(placed.page[0]).toBeGreaterThan(placed.page[1])
    expect(placed.width / placed.height).toBeCloseTo(2)
    expect(placed.x).toBeCloseTo(36)
    expect(
      placeImage({ width: 400, height: 200 }, { pageSize: "fit", margin: 0 })
        .page
    ).toEqual([300, 150])
  })
})
