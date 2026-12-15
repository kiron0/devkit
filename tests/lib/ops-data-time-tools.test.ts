import {
  CLIP_PRESETS,
  formatCircle,
  formatInset,
  formatPolygon,
  insertMidpoint,
  parsePolygon,
  regularPolygon,
} from "@/lib/tools/clip-path"
import {
  analyzeEmailHeaders,
  buildDmarc,
  buildSpf,
  parseDmarc,
  parseSpf,
} from "@/lib/tools/email-tools"
import {
  buildLoan,
  monthlyHousingCost,
  monthlyPayment,
  scheduleToCsv,
  yearlySummary,
} from "@/lib/tools/loan"
import {
  buildGitignore,
  isIgnored,
  mimeForFilename,
  searchMime,
} from "@/lib/tools/reference-data"
import {
  generateSql,
  inferColumns,
  rowsFromCsv,
  rowsFromJson,
} from "@/lib/tools/sql-generator"
import {
  addBusinessDaysCustom,
  countBusinessDays,
  dateFacts,
  describeInstant,
  diffDates,
  offsetMinutes,
  overlapHours,
  parseLocalDate,
  shiftDate,
  toDateKey,
  zonedToInstant,
} from "@/lib/tools/time-tools"
import {
  analyzeSecurityHeaders,
  evaluateCsp,
  parseCsp,
  serializeCsp,
} from "@/lib/tools/web-security"

describe("security headers", () => {
  test("grades a hardened response highly", () => {
    const r = analyzeSecurityHeaders(`HTTP/2 200
strict-transport-security: max-age=63072000; includeSubDomains; preload
content-security-policy: default-src 'self'; script-src 'nonce-abc' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
permissions-policy: camera=(), geolocation=()
cross-origin-opener-policy: same-origin
set-cookie: __Host-sid=1; Path=/; Secure; HttpOnly; SameSite=Lax`)
    expect(r.status).toBe("HTTP/2 200")
    expect(
      r.findings.filter((f) => f.level === "fail" || f.level === "warn")
    ).toEqual([])
    expect(r.grade).toBe("A+")
  })

  test("flags a weak response", () => {
    const r = analyzeSecurityHeaders(`Server: nginx/1.18.0
X-Powered-By: PHP/8.1
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
Set-Cookie: session=abc; Path=/
Set-Cookie: track=1; SameSite=None
X-XSS-Protection: 1; mode=block`)
    const titles = r.findings.map((f) => `${f.level}:${f.title}`)
    expect(titles).toContain("fail:Strict-Transport-Security missing")
    expect(titles).toContain("fail:Content-Security-Policy missing")
    expect(titles).toContain("fail:CORS wildcard with credentials")
    expect(titles).toContain("fail:Cookie track: SameSite=None without Secure")
    expect(titles).toContain("warn:Server version disclosed")
    expect(titles).toContain("warn:x-powered-by disclosed")
    expect(r.grade).toBe("F")
  })
})

describe("csp", () => {
  test("parses, serializes, and flags duplicates", () => {
    const p = parseCsp(
      "default-src 'self'; img-src * data:; default-src 'none'"
    )
    expect(p.duplicates).toEqual(["default-src"])
    expect(p.directives.get("img-src")).toEqual(["*", "data:"])
    expect(
      serializeCsp([
        ["default-src", ["'self'"]],
        ["object-src", ["'none'"]],
      ])
    ).toBe("default-src 'self'; object-src 'none'")
  })

  test("evaluates risky policies", () => {
    const titles = evaluateCsp(
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; plugin-types application/pdf"
    ).map((f) => `${f.level}:${f.title}`)
    expect(titles).toContain("fail:'unsafe-inline' in script-src")
    expect(titles).toContain("warn:'unsafe-eval' in script-src")
    expect(titles).toContain("fail:Broad script sources: https:")
    expect(titles).toContain("warn:object-src is not 'none'")
    expect(titles).toContain("warn:Missing base-uri")
    expect(titles).toContain("warn:Deprecated plugin-types")
    expect(evaluateCsp("img-src 'self'")[0].title).toBe(
      "No script-src or default-src"
    )
  })
})

describe("spf and dmarc", () => {
  test("parses SPF and counts lookups", () => {
    const r = parseSpf(
      "v=spf1 ip4:192.0.2.0/24 ip6:2001:db8::/32 include:_spf.google.com mx a ~all"
    )
    expect(r.lookups).toBe(3)
    expect(r.issues).toEqual([])
    expect(r.terms.find((t) => t.name === "all")?.qualifier).toBe("~")
  })

  test("reports SPF problems", () => {
    const msgs = parseSpf(
      "v=spf1 ip4:300.1.1.1 ptr +all include:a.com"
    ).issues.map((i) => i.message)
    expect(msgs).toContain("Invalid IPv4 address or range '300.1.1.1'")
    expect(msgs).toContain("ptr is deprecated (RFC 7208) and slow; avoid it")
    expect(msgs).toContain("+all lets any server send mail for this domain")
    expect(msgs).toContain(
      "'include:a.com' comes after all and is never evaluated"
    )
    const many = parseSpf(
      `v=spf1 ${Array.from({ length: 11 }, (_, i) => `include:s${i}.example`).join(" ")} -all`
    )
    expect(many.issues[0].message).toMatch(/^11 DNS-lookup terms/)
    expect(parseSpf("spf1 -all").issues[0].message).toBe(
      "Record must start with v=spf1"
    )
  })

  test("builds SPF and DMARC records", () => {
    expect(
      buildSpf({
        mx: true,
        a: false,
        ip4: ["203.0.113.5"],
        ip6: [],
        includes: ["_spf.google.com"],
        all: "-",
      })
    ).toBe("v=spf1 mx ip4:203.0.113.5 include:_spf.google.com -all")
    expect(
      buildDmarc({
        p: "quarantine",
        sp: "",
        pct: 50,
        rua: ["dmarc@example.com"],
        ruf: [],
        adkim: "s",
        aspf: "r",
        fo: "1",
      })
    ).toBe(
      "v=DMARC1; p=quarantine; rua=mailto:dmarc@example.com; pct=50; adkim=s"
    )
  })

  test("parses DMARC and validates tags", () => {
    const ok = parseDmarc(
      "v=DMARC1; p=reject; rua=mailto:r@example.com; adkim=s"
    )
    expect(ok.issues).toEqual([])
    expect(ok.tags[1]).toEqual({
      tag: "p",
      value: "reject",
      meaning: "Policy for the domain",
    })
    const bad = parseDmarc(
      "v=DMARC1; p=block; pct=150; rua=r@example.com; zz=1"
    ).issues.map((i) => i.message)
    expect(bad).toContain("p=block is invalid; use none, quarantine, or reject")
    expect(bad).toContain("pct=150 must be 0–100")
    expect(bad).toContain(
      "rua entry 'r@example.com' must be mailto:address@domain"
    )
    expect(bad).toContain("Unknown tag zz=")
  })
})

describe("email headers", () => {
  const raw = `Received: from mx.example.net (mx.example.net [192.0.2.10])
\tby inbox.example.com with ESMTPS id abc; Mon, 14 Dec 2026 10:00:42 +0000
Received: from app.sender.io (app.sender.io [198.51.100.7])
\tby mx.example.net with ESMTP id def; Mon, 14 Dec 2026 10:00:10 +0000 (UTC)
Authentication-Results: inbox.example.com; spf=pass smtp.mailfrom=bounce.sender.io; dkim=pass header.d=shop.com; dmarc=fail (p=reject) header.from=shop.com
DKIM-Signature: v=1; a=rsa-sha256; d=shop.com; s=s1; h=from:to; b=xyz
From: "Shop" <news@shop.com>
Reply-To: help@other.net
Return-Path: <bounce@bounce.sender.io>
To: ana@example.com
Subject: Your order
Date: Mon, 14 Dec 2026 10:00:05 +0000

Body text`

  test("builds the hop timeline and auth results", () => {
    const a = analyzeEmailHeaders(raw)
    expect(a.hops.map((h) => h.by)).toEqual([
      "mx.example.net",
      "inbox.example.com",
    ])
    expect(a.hops[0].from).toBe("app.sender.io (app.sender.io [198.51.100.7])")
    expect(a.hops[1].delaySeconds).toBe(32)
    expect(a.totalSeconds).toBe(32)
    expect(a.auth.map((x) => `${x.method}=${x.result}`)).toEqual([
      "spf=pass",
      "dkim=pass",
      "dmarc=fail",
    ])
    expect(a.dkim).toEqual([
      { domain: "shop.com", selector: "s1", algorithm: "rsa-sha256" },
    ])
    expect(a.summary.find((s) => s.label === "Subject")?.value).toBe(
      "Your order"
    )
    expect(a.warnings).toContain("DMARC result is fail")
    expect(
      a.warnings.some((w) => w.startsWith("Reply-To goes to other.net"))
    ).toBe(true)
  })
})

describe("gitignore and mime", () => {
  test("merges templates without duplicates", () => {
    const out = buildGitignore(
      ["node", "nextjs", "macos", "node"],
      "secrets/\n.DS_Store"
    )
    expect(out.match(/^node_modules\/$/gm)).toHaveLength(1)
    expect(out).toContain("# Next.js\n/.next/")
    expect(out.match(/\.DS_Store/g)).toHaveLength(1)
    expect(out).toContain("# Project\nsecrets/")
  })

  test("tests paths with negation and anchors", () => {
    const rules =
      "node_modules/\n*.log\n!keep.log\n/build\n.env.*\n!.env.example\ndocs/**/*.tmp"
    expect(isIgnored(rules, "node_modules/react/index.js").ignored).toBe(true)
    expect(isIgnored(rules, "src/app.log")).toEqual({
      ignored: true,
      rule: "*.log",
    })
    expect(isIgnored(rules, "keep.log")).toEqual({
      ignored: false,
      rule: "!keep.log",
    })
    expect(isIgnored(rules, "build/out.js").ignored).toBe(true)
    expect(isIgnored(rules, "src/build/out.js").ignored).toBe(false)
    expect(isIgnored(rules, ".env.local").ignored).toBe(true)
    expect(isIgnored(rules, ".env.example").ignored).toBe(false)
    expect(isIgnored(rules, "docs/a/b/c.tmp").ignored).toBe(true)
    expect(isIgnored(rules, "src/index.ts").ignored).toBe(false)
  })

  test("looks up MIME types both ways", () => {
    expect(searchMime(".webp")[0].type).toBe("image/webp")
    expect(searchMime("application/json")[0].extensions).toContain("json")
    expect(
      searchMime("font").every(
        (m) =>
          m.type.includes("font") ||
          m.description.toLowerCase().includes("font")
      )
    ).toBe(true)
    expect(mimeForFilename("Report.FINAL.docx")?.description).toBe(
      "Word document"
    )
    expect(mimeForFilename("x.unknownext")).toBeNull()
  })
})

describe("sql generator", () => {
  const csv = `id,Full Name,age,score,active,joined,meta
1,Ana,34,9.5,true,2026-01-02,
2,"O'Brien, Pat",,7,false,2026-02-03T10:00:00Z,x
3,Lee,41,8.25,TRUE,2026-03-04,`

  test("infers columns", () => {
    const cols = inferColumns(rowsFromCsv(csv), true)
    expect(
      cols.map((c) => `${c.name}:${c.kind}:${c.nullable ? "null" : "notnull"}`)
    ).toEqual([
      "id:integer:notnull",
      "full_name:text:notnull",
      "age:integer:null",
      "score:decimal:notnull",
      "active:boolean:notnull",
      "joined:timestamp:notnull",
      "meta:text:null",
    ])
  })

  test("generates dialect-specific SQL", () => {
    const opts = {
      table: "people",
      batchSize: 2,
      createTable: true,
      ifNotExists: true,
      primaryKey: "id",
      snakeCase: true,
      dropTable: false,
    }
    const pg = generateSql(rowsFromCsv(csv), {
      ...opts,
      dialect: "postgres",
    }).sql
    expect(pg).toContain(
      'CREATE TABLE IF NOT EXISTS "people" (\n  "id" INT PRIMARY KEY,\n  "full_name" VARCHAR(16) NOT NULL,'
    )
    expect(pg).toContain('"joined" TIMESTAMPTZ NOT NULL')
    expect(pg).toContain(
      "(2, 'O''Brien, Pat', NULL, 7, FALSE, '2026-02-03T10:00:00Z', 'x')"
    )
    expect(pg.match(/INSERT INTO/g)).toHaveLength(2)
    const ms = generateSql(rowsFromCsv(csv), {
      ...opts,
      dialect: "sqlserver",
    }).sql
    expect(ms).toContain("IF OBJECT_ID(N'people', N'U') IS NULL")
    expect(ms).toContain("[active] BIT NOT NULL")
    expect(ms).toContain("N'Ana'")
    const my = generateSql(rowsFromJson('[{"a":"x\\\\y","b":{"k":1}}]'), {
      ...opts,
      primaryKey: null,
      dialect: "mysql",
    }).sql
    expect(my).toContain("`b` JSON NOT NULL")
    expect(my).toContain("('x\\\\y', '{\"k\":1}')")
    expect(() => rowsFromJson("[1,2]")).toThrow("array of objects")
  })
})

describe("time zones and dates", () => {
  test("offsets and DST resolution", () => {
    expect(
      offsetMinutes("Asia/Kolkata", new Date("2026-06-01T00:00:00Z"))
    ).toBe(330)
    expect(
      offsetMinutes("America/New_York", new Date("2026-01-15T12:00:00Z"))
    ).toBe(-300)
    expect(
      offsetMinutes("America/New_York", new Date("2026-07-15T12:00:00Z"))
    ).toBe(-240)
    const summer = zonedToInstant("America/New_York", {
      year: 2026,
      month: 7,
      day: 1,
      hour: 12,
      minute: 0,
    })
    expect(summer).toEqual({
      instant: new Date("2026-07-01T16:00:00Z"),
      status: "ok",
    })
    expect(
      zonedToInstant("America/New_York", {
        year: 2026,
        month: 3,
        day: 8,
        hour: 2,
        minute: 30,
      }).status
    ).toBe("gap")
    const fall = zonedToInstant("America/New_York", {
      year: 2026,
      month: 11,
      day: 1,
      hour: 1,
      minute: 30,
    })
    expect(fall).toEqual({
      instant: new Date("2026-11-01T05:30:00Z"),
      status: "ambiguous",
    })
    const tokyo = describeInstant(
      "Asia/Tokyo",
      new Date("2026-07-01T16:00:00Z"),
      { year: 2026, month: 7, day: 1, hour: 12, minute: 0, second: 0 }
    )
    expect(tokyo).toMatchObject({
      time: "01:00",
      date: "2026-07-02",
      offset: "UTC+09:00",
      dayShift: 1,
    })
    const overlap = overlapHours(
      ["Europe/London", "America/New_York"],
      new Date("2026-01-15T00:00:00Z")
    )
    expect(overlap.map((v, h) => (v ? h : -1)).filter((h) => h >= 0)).toEqual([
      14, 15, 16,
    ])
  })

  test("date math", () => {
    const opts = { weekend: [0, 6], holidays: ["2026-12-25"] }
    const a = parseLocalDate("2026-12-14")!
    const b = parseLocalDate("2027-01-04")!
    const d = diffDates(a, b, opts)
    expect(d).toMatchObject({
      years: 0,
      months: 0,
      days: 21,
      totalDays: 21,
      totalWeeks: 3,
      businessDays: 14,
      negative: false,
    })
    expect(diffDates(b, a, opts).negative).toBe(true)
    expect(countBusinessDays(a, b, opts)).toBe(14)
    expect(
      toDateKey(addBusinessDaysCustom(parseLocalDate("2026-12-24")!, 1, opts))
    ).toBe("2026-12-28")
    expect(
      toDateKey(addBusinessDaysCustom(parseLocalDate("2026-12-28")!, -1, opts))
    ).toBe("2026-12-24")
    expect(
      toDateKey(
        shiftDate(
          parseLocalDate("2026-01-31")!,
          { years: 0, months: 1, weeks: 0, days: 0, hours: 0, minutes: 0 },
          1
        )
      )
    ).toBe("2026-02-28")
    expect(dateFacts(parseLocalDate("2026-12-31")!)).toMatchObject({
      isoWeek: 53,
      isoWeekYear: 2026,
      dayOfYear: 365,
      quarter: 4,
      leapYear: false,
      weekday: "Thursday",
    })
    expect(dateFacts(parseLocalDate("2027-01-01")!).isoWeek).toBe(53)
    expect(parseLocalDate("2026-02-30")).toBeNull()
    expect(
      diffDates(
        parseLocalDate("1990-05-20")!,
        parseLocalDate("2026-12-15")!,
        opts
      )
    ).toMatchObject({ years: 36, months: 6, days: 25 })
  })
})

describe("loan", () => {
  test("payment and amortization totals", () => {
    expect(monthlyPayment(200000, 6, 360)).toBe(1199.1)
    expect(monthlyPayment(12000, 0, 12)).toBe(1000)
    const base = buildLoan(200000, 6, 360)
    expect(base.months).toBe(360)
    expect(base.totalInterest).toBe(231677.04)
    expect(base.schedule.at(-1)?.balance).toBe(0)
    expect(base.schedule[0]).toMatchObject({
      interest: 1000,
      principal: 199.1,
      balance: 199800.9,
    })
    const extra = buildLoan(200000, 6, 360, 200)
    expect(extra.months).toBe(252)
    expect(extra.totalInterest).toBe(151876.18)
    expect(extra.interestSaved).toBe(79800.86)
    expect(extra.monthsSaved).toBe(108)
    expect(yearlySummary(base.schedule)).toHaveLength(30)
    expect(scheduleToCsv(base.schedule.slice(0, 1))).toBe(
      "month,payment,principal,interest,extra,balance,total_interest\n1,1199.10,199.10,1000.00,0.00,199800.90,1000.00\n"
    )
    expect(() => buildLoan(0, 5, 12)).toThrow()
  })

  test("housing costs add PMI above 80% LTV", () => {
    const c = monthlyHousingCost(270000, 300000, 1618.79, {
      propertyTaxYearly: 3600,
      insuranceYearly: 1200,
      hoaMonthly: 50,
      pmiRatePct: 0.5,
    })
    expect(c).toMatchObject({
      tax: 300,
      insurance: 100,
      pmi: 112.5,
      total: 2181.29,
    })
    expect(
      monthlyHousingCost(200000, 300000, 1000, {
        propertyTaxYearly: 0,
        insuranceYearly: 0,
        hoaMonthly: 0,
        pmiRatePct: 0.5,
      }).pmi
    ).toBe(0)
  })
})

describe("clip-path", () => {
  test("formats, parses, and edits polygons", () => {
    const tri = CLIP_PRESETS.find((p) => p.id === "triangle")!.points
    expect(formatPolygon(tri)).toBe("polygon(50% 0%, 100% 100%, 0% 100%)")
    expect(
      parsePolygon("clip-path: polygon(50% 0%, 100% 100%, 0 100%);")
    ).toEqual([
      [50, 0],
      [100, 100],
      [0, 100],
    ])
    expect(parsePolygon("polygon(10px 0, 1% 1%, 2% 2%)")).toBeNull()
    expect(insertMidpoint(tri, 0)).toEqual([
      [50, 0],
      [75, 50],
      [100, 100],
      [0, 100],
    ])
    expect(regularPolygon(4, 0)).toEqual([
      [100, 50],
      [50, 100],
      [0, 50],
      [50, 0],
    ])
    expect(formatCircle(50, 50, 50)).toBe("circle(50% at 50% 50%)")
    expect(formatInset(10, 10, 10, 10, 8)).toBe(
      "inset(10% 10% 10% 10% round 8px)"
    )
  })
})
