import {
  buildMarkdownTable,
  computePercent,
  cubicBezierEasing,
  evaluateExpression,
  evaluateSheet,
  formatCubicBezier,
  formatResult,
  fromRoman,
  parseCubicBezier,
  parseDelimited,
  toLinearEasing,
  toRoman,
} from "@/lib/tools/calc-tools"
import {
  buildRobotsTxt,
  buildSitemap,
  buildWifiPayload,
  checkRobotsAccess,
  entriesToDotenv,
  envExample,
  envToObject,
  objectToDotenv,
  parseDotenv,
  parseRobotsTxt,
  validateWifiConfig,
} from "@/lib/tools/web-generators"

describe("robots.txt", () => {
  test("builds groups and sitemaps", () => {
    expect(
      buildRobotsTxt({
        groups: [
          {
            userAgents: ["*"],
            allow: ["/admin/public"],
            disallow: ["/admin"],
            crawlDelay: 5,
          },
          { userAgents: ["GPTBot", "CCBot"], allow: [], disallow: ["/"] },
          { userAgents: ["Googlebot"], allow: [], disallow: [] },
        ],
        sitemaps: ["https://example.com/sitemap.xml"],
      })
    ).toBe(
      "User-agent: *\nAllow: /admin/public\nDisallow: /admin\nCrawl-delay: 5\n\nUser-agent: GPTBot\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: Googlebot\nDisallow:\n\nSitemap: https://example.com/sitemap.xml\n"
    )
  })

  test("tests access with longest match, allow ties, wildcards, and agent groups", () => {
    const robots = parseRobotsTxt(`
User-agent: *
Disallow: /private
Allow: /private/ok
Disallow: /*.pdf$
Disallow: /tmp

User-agent: Googlebot
User-agent: Googlebot-Image
Disallow: /no-google
Allow: /tmp
Disallow: /tmp

Sitemap: https://example.com/s.xml
`)
    expect(robots.sitemaps).toEqual(["https://example.com/s.xml"])
    const check = (ua: string, p: string) =>
      checkRobotsAccess(robots, ua, p).allowed
    expect(check("Bingbot", "/private/x")).toBe(false)
    expect(check("Bingbot", "/private/ok/1")).toBe(true)
    expect(check("Bingbot", "/files/a.pdf")).toBe(false)
    expect(check("Bingbot", "/files/a.pdf?x=1")).toBe(true)
    expect(check("Mozilla/5.0 (compatible; Googlebot/2.1)", "/private/x")).toBe(
      true
    )
    expect(check("Googlebot", "/no-google/a")).toBe(false)
    expect(check("Googlebot", "/tmp/a")).toBe(true)
    expect(check("Bingbot", "https://example.com/tmp?q")).toBe(false)
    expect(check("Bingbot", "/robots.txt")).toBe(true)
    expect(checkRobotsAccess(robots, "Googlebot-Image", "/").matchedAgent).toBe(
      "googlebot-image"
    )
  })
})

describe("sitemap", () => {
  test("builds escaped XML with options", () => {
    const r = buildSitemap(
      "/\n/blog/a?x=1&y=2\nhttps://example.com/blog/a?x=1&y=2\n/docs/guide/intro 2026-01-02",
      {
        baseUrl: "https://example.com",
        lastmod: "2026-12-15",
        changefreq: "weekly",
        priorityByDepth: true,
      }
    )
    expect(r.duplicates).toBe(1)
    expect(r.invalid).toEqual([])
    expect(r.entries.map((e) => e.priority)).toEqual([1, 0.6, 0.4])
    expect(r.entries[2].lastmod).toBe("2026-01-02")
    expect(r.files[0].name).toBe("sitemap.xml")
    expect(r.files[0].xml).toContain(
      "<loc>https://example.com/blog/a?x=1&amp;y=2</loc>"
    )
    expect(r.files[0].xml).toContain("<changefreq>weekly</changefreq>")
    expect(r.index).toBeNull()
  })

  test("splits large sets and builds an index", () => {
    const urls = Array.from(
      { length: 5 },
      (_, i) => `https://e.com/p${i}`
    ).join("\n")
    const r = buildSitemap(urls + "\nftp://e.com/x", { maxPerFile: 2 })
    expect(r.files.map((f) => f.name)).toEqual([
      "sitemap-1.xml",
      "sitemap-2.xml",
      "sitemap-3.xml",
    ])
    expect(r.index).toContain("<loc>https://e.com/sitemap-3.xml</loc>")
    expect(r.invalid).toEqual(["ftp://e.com/x"])
  })
})

describe("wifi", () => {
  test("escapes special characters", () => {
    expect(
      buildWifiPayload({
        ssid: 'Cafe;"5G"',
        password: "p:a,s\\s",
        security: "WPA",
        hidden: true,
      })
    ).toBe('WIFI:T:WPA;S:Cafe\\;\\"5G\\";P:p\\:a\\,s\\\\s;H:true;;')
    expect(
      buildWifiPayload({
        ssid: "Guest",
        password: "x",
        security: "nopass",
        hidden: false,
      })
    ).toBe("WIFI:T:nopass;S:Guest;;")
  })

  test("validates key lengths", () => {
    expect(
      validateWifiConfig({
        ssid: "",
        password: "short",
        security: "WPA",
        hidden: false,
      })
    ).toHaveLength(2)
    expect(
      validateWifiConfig({
        ssid: "a",
        password: "12345",
        security: "WEP",
        hidden: false,
      })
    ).toEqual([])
    expect(
      validateWifiConfig({
        ssid: "a",
        password: "1234567",
        security: "WEP",
        hidden: false,
      })
    ).toHaveLength(1)
  })
})

describe("dotenv", () => {
  test("parses quoting, comments, export, multiline, and issues", () => {
    const { entries, issues } = parseDotenv(`# comment
export API_URL=https://api.example.com # trailing
NAME="Ana \\"A\\" Lee"
SINGLE='raw \\n'
MULTI="line1
line2"
EMPTY=
1BAD=x
API_URL=https://override
`)
    expect(envToObject(entries)).toEqual({
      NAME: 'Ana "A" Lee',
      SINGLE: "raw \\n",
      MULTI: "line1\nline2",
      EMPTY: "",
      "1BAD": "x",
      API_URL: "https://override",
    })
    expect(issues.map((i) => i.line)).toEqual([7, 8, 9])
    expect(envExample(entries)).toBe(
      "NAME=\nSINGLE=\nMULTI=\nEMPTY=\n1BAD=\nAPI_URL=\n"
    )
    expect(entriesToDotenv(entries.slice(0, 1))).toBe(
      'NAME="Ana \\"A\\" Lee"\n'
    )
  })

  test("flattens JSON objects", () => {
    expect(
      objectToDotenv({
        db: { host: "x", port: 5432 },
        "api-key": "a b",
        list: [1],
      })
    ).toBe('DB__HOST=x\nDB__PORT=5432\nAPI_KEY="a b"\nLIST="[1]"\n')
    expect(() => objectToDotenv([1])).toThrow()
  })
})

describe("cubic bezier", () => {
  test("solves curves and formats CSS", () => {
    const linear = cubicBezierEasing([0, 0, 1, 1])
    expect(linear(0.3)).toBeCloseTo(0.3, 5)
    const ease = cubicBezierEasing([0.25, 0.1, 0.25, 1])
    expect(ease(0.5)).toBeCloseTo(0.8024, 3)
    expect(formatCubicBezier([0.123456, 0, 0.5, 1])).toBe(
      "cubic-bezier(0.123, 0, 0.5, 1)"
    )
    expect(parseCubicBezier("cubic-bezier(.17,.67,.83,.67)")).toEqual([
      0.17, 0.67, 0.83, 0.67,
    ])
    expect(parseCubicBezier("ease-in")).toEqual([0.42, 0, 1, 1])
    expect(parseCubicBezier("cubic-bezier(1.5,0,0,1)")).toBeNull()
    expect(toLinearEasing([0, 0, 1, 1], 4)).toBe(
      "linear(0, 0.25 25%, 0.5 50%, 0.75 75%, 1)"
    )
  })
})

describe("math", () => {
  test.each([
    ["2 + 3 * 4", 14],
    ["(2 + 3) * 4", 20],
    ["2^3^2", 512],
    ["-2^2", -4],
    ["2^-1", 0.5],
    ["10 mod 3", 1],
    ["-7 mod 3", 2],
    ["5!", 120],
    ["50%", 0.5],
    ["2pi", Math.PI * 2],
    ["sqrt(16) + abs(-2)", 6],
    ["log(1000)", 3],
    ["log(8, 2)", 3],
    ["max(1, 5, 3)", 5],
    ["0x1F + 0b11", 34],
    ["1_000 * 2", 2000],
    ["ncr(5, 2)", 10],
    ["3 × 4 ÷ 2 − 1", 5],
  ])("%s = %d", (expr, expected) => {
    expect(evaluateExpression(expr)).toBeCloseTo(expected, 10)
  })

  test("degree mode and errors", () => {
    expect(evaluateExpression("sin(30)", {}, "deg")).toBeCloseTo(0.5, 10)
    expect(() => evaluateExpression("2 +")).toThrow(
      "Unexpected end of expression"
    )
    expect(() => evaluateExpression("foo(1)")).toThrow("Unknown function 'foo'")
    expect(() => evaluateExpression("alert('x')")).toThrow()
    expect(() => evaluateExpression("(1")).toThrow("Missing ')'")
  })

  test("sheet supports variables and ans", () => {
    const lines = evaluateSheet(
      "price = 80\ntax = 8%\nprice * (1 + tax)\nans / 2\nbad +"
    )
    expect(lines.map((l) => l.result)).toEqual([80, 0.08, 86.4, 43.2, null])
    expect(lines[4].error).toBeTruthy()
  })

  test("formats results and percentages", () => {
    expect(formatResult(0.1 + 0.2)).toBe("0.3")
    expect(formatResult(1234567.5)).toBe("1,234,567.5")
    expect(computePercent("percent-of", 15, 200)).toBe(30)
    expect(computePercent("what-percent", 30, 200)).toBe(15)
    expect(computePercent("change", 50, 75)).toBe(50)
    expect(computePercent("increase", 80, 25)).toBe(100)
    expect(computePercent("decrease", 80, 25)).toBe(60)
    expect(computePercent("difference", 90, 110)).toBe(20)
    expect(computePercent("reverse", 30, 15)).toBe(200)
  })
})

describe("markdown table", () => {
  test("parses CSV, TSV, and markdown", () => {
    expect(parseDelimited('a,b\n"x, y","say ""hi"""')).toEqual([
      ["a", "b"],
      ["x, y", 'say "hi"'],
    ])
    expect(parseDelimited("a\tb\n1\t2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ])
    expect(parseDelimited("| a | b |\n|---|:-:|\n| 1 \\| 2 | 3 |")).toEqual([
      ["a", "b"],
      ["1 | 2", "3"],
    ])
  })

  test("builds aligned tables", () => {
    expect(
      buildMarkdownTable(
        [
          ["Name", "Qty", "Note"],
          ["Apple", "10", "a|b"],
        ],
        ["left", "right", "center"]
      )
    ).toBe(
      "| Name  | Qty | Note |\n| :---- | --: | :--: |\n| Apple |  10 | a\\|b |"
    )
    expect(buildMarkdownTable([["a", "b"], ["1"]], [], false)).toBe(
      "| a | b |\n| --- | --- |\n| 1 |  |"
    )
  })
})

describe("roman numerals", () => {
  test("converts both ways", () => {
    expect(toRoman(1994)).toBe("MCMXCIV")
    expect(toRoman(3999)).toBe("MMMCMXCIX")
    expect(toRoman(4000)).toBe("I̅V̅")
    expect(fromRoman("mcmxciv").value).toBe(1994)
    expect(fromRoman("MCMXCIV").parts.map((p) => p.symbol)).toEqual([
      "M",
      "CM",
      "XC",
      "IV",
    ])
    expect(fromRoman(toRoman(123456)).value).toBe(123456)
    expect(() => fromRoman("IIII")).toThrow(
      "Not a valid standard Roman numeral"
    )
    expect(() => fromRoman("ABC")).toThrow("'A' is not a Roman numeral symbol")
    expect(() => toRoman(0)).toThrow()
  })
})
