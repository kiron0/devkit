import { createHash } from "node:crypto"

import {
  convertCssToScssOrSass,
  formatErbTemplate,
  formatGraphqlSource,
  formatXmlSource,
  hamlToHtml,
} from "@/lib/tools/code-formatters"
import {
  minifyCssCode,
  minifyHtmlCode,
  minifyJsCode,
} from "@/lib/tools/code-optimizers"
import { formatConvertedNumber } from "@/lib/tools/converters"
import { simplifyAspectRatio } from "@/lib/tools/css-calculators"
import { csvToRecords, recordsToCsv } from "@/lib/tools/csv"
import {
  convertHtmlToMarkdown,
  convertMarkdownToHtml,
  parseYaml,
  serializeYaml,
} from "@/lib/tools/data-converters"
import { parseUserAgent } from "@/lib/tools/debug-tools"
import {
  generateSlug,
  jsonToQueryString,
  queryStringToJson,
} from "@/lib/tools/dev-tools"
import {
  decodeUniversalId,
  htmlToJsx,
  jsxToHtml,
  satisfiesSemverRange,
} from "@/lib/tools/dev-tools-part2"
import { parsePageRanges } from "@/lib/tools/finance-math"
import { hashFile, hashText } from "@/lib/tools/hashing"
import { generateTypeScript } from "@/lib/tools/json-to-ts"
import {
  findDuplicateJsonKeys,
  jsonToXml,
  parseJsonLossless,
  parseXmlToJson,
} from "@/lib/tools/json-xml"
import {
  analyzePasswordStrength,
  checkBip39Phrase,
  generateBip39Phrase,
} from "@/lib/tools/security-tools"
import { formatSql } from "@/lib/tools/sql-format"
import { extractSentences, extractWords } from "@/lib/tools/text-metrics"
import { convertAllCases } from "@/lib/tools/text-transforms"
import {
  generateUuidV1,
  generateUuidV4,
  generateUuidV6,
  generateUuidV7,
} from "@/lib/tools/uuid"
import {
  validateCreditCardNumber,
  validateEmailAddress,
  validateHtmlDocument,
} from "@/lib/tools/validators"

describe("YAML", () => {
  test("keeps block scalars, anchors, flow collections and nested lists", () => {
    expect(
      parseYaml(
        "base: &b\n  x: 1\ncopy:\n  <<: *b\n  y: [1, 2]\ntext: |\n  one\n  two\nlist:\n  - - 1\n    - 2"
      )
    ).toEqual({
      base: { x: 1 },
      copy: { x: 1, y: [1, 2] },
      text: "one\ntwo\n",
      list: [[1, 2]],
    })
  })

  test("reports the line of a syntax error and returns every document", () => {
    expect(() => parseYaml("a: 1\n   b: 2")).toThrow(/line 2/)
    expect(parseYaml("a: 1\n---\nb: 2")).toEqual([{ a: 1 }, { b: 2 }])
  })

  test("round-trips strings that look like other types", () => {
    const value = {
      a: "yes",
      b: "1",
      c: "1e3",
      d: "- x",
      e: "2020-01-01",
      f: "a\n\n b\n",
    }
    expect(parseYaml(serializeYaml(value))).toEqual(value)
  })
})

describe("minifiers", () => {
  test("JavaScript without semicolons still means the same thing", () => {
    const source =
      "const a = 1\nconst b = a + +a\nconst c = b - -a\nconst t = `x ${`y // z`}  w`\nreturn [a, b, c, t]"
    const run = (code: string) => new Function(code)()
    expect(run(minifyJsCode(source).output)).toEqual(run(source))
  })

  test("a bare return keeps its newline", () => {
    const code = minifyJsCode(
      "function f() {\n  return\n  1\n}\nreturn f()"
    ).output
    expect(new Function(code)()).toBeUndefined()
  })

  test("CSS keeps calc operators, percentages and descendant pseudo-classes", () => {
    expect(minifyCssCode("a { width: calc(100% + 0px); }").output).toBe(
      "a{width:calc(100% + 0px)}"
    )
    expect(minifyCssCode("a { color: hsl(0, 0%, 50%) }").output).toBe(
      "a{color:hsl(0,0%,50%)}"
    )
    expect(minifyCssCode(".a :hover { x: y }").output).toBe(".a :hover{x:y}")
  })

  test("HTML keeps the space between inline elements", () => {
    expect(minifyHtmlCode("<div>\n <b>a</b>  <i>b</i>\n</div>").output).toBe(
      "<div><b>a</b> <i>b</i></div>"
    )
  })
})

describe("formatters", () => {
  test("GraphQL comments do not swallow the next definition", () => {
    const out = formatGraphqlSource(
      "query Q($a:Int=1,$b:[ID!]!){u(id:$a,f:{x:1}){name @include(if:$b) id}}\n# note\ntype A implements B&C{x:String!}"
    )
    expect(out).toContain("query Q($a: Int = 1, $b: [ID!]!) {")
    expect(out).toContain("    name @include(if: $b)\n    id")
    expect(out).toContain("# note\ntype A implements B & C {")
  })

  test("XML attributes may contain > and mixed content stays inline", () => {
    expect(formatXmlSource("<a x='1>2'><b>t</b><c>m <i>x</i> n</c></a>")).toBe(
      "<a x='1>2'>\n  <b>t</b>\n  <c>m <i>x</i> n</c>\n</a>"
    )
  })

  test("CSS to SCSS keeps media queries and selector lists", () => {
    const out = convertCssToScssOrSass(
      ".a{color:red}.a > .b{x:y}h1, h2{m:n}@media (max-width: 9px){.a{color:blue}}",
      { target: "scss" }
    )
    expect(out).toContain("  > .b {")
    expect(out).toContain("h1, h2 {")
    expect(out).toContain("@media (max-width: 9px) {\n  .a {\n    color: blue;")
  })

  test("ERB else branches and HAML hash attributes", () => {
    expect(
      formatErbTemplate("<div><% if a %>x<% else %>y<% end %></div>")
    ).toBe(
      "<div>\n  <% if a %>\n    x\n  <% else %>\n    y\n  <% end %>\n</div>"
    )
    expect(hamlToHtml("%a.x{:href => '/y', data: {id: 1}} Go")).toBe(
      '<a class="x" href="/y" data-id="1">Go</a>'
    )
  })

  test("SQL string literals are left alone", () => {
    const out = formatSql(
      "select a from t where b = 'select from where' and c between 1 and 2"
    )
    expect(out).toBe(
      "SELECT a\nFROM t\nWHERE b = 'select from where'\n  AND c BETWEEN 1 AND 2"
    )
    expect(formatSql("create table t (id int primary key, n text)")).toBe(
      "CREATE TABLE t (\n  id int PRIMARY KEY,\n  n text\n)"
    )
  })
})

describe("converters", () => {
  test("CSV handles quotes, embedded newlines and other delimiters", () => {
    const csv = 'name,note\n"Lee, Ana","said ""hi""\nthen left"'
    const records = csvToRecords(csv)
    expect(records).toEqual([
      { name: "Lee, Ana", note: 'said "hi"\nthen left' },
    ])
    expect(recordsToCsv(records)).toBe(csv)
    expect(csvToRecords("a;b\n1;2", { coerceTypes: true })).toEqual([
      { a: 1, b: 2 },
    ])
    expect(csvToRecords("zip\n00501", { coerceTypes: true })).toEqual([
      { zip: "00501" },
    ])
  })

  test("Markdown and HTML convert both ways", () => {
    const html = convertMarkdownToHtml("1. a\n2. b\n\n| x |\n|---|\n| 1 |")
    expect(html).toContain("<ol>")
    expect(html).toContain("<table>")
    expect(
      convertHtmlToMarkdown(
        "<ol><li>a<ul><li>b</li></ul></li></ol><pre><code class='language-js'>x &lt; 1</code></pre>"
      )
    ).toBe("1. a\n   - b\n\n```js\nx < 1\n```")
  })

  test("HTML to JSX produces valid attributes", () => {
    const jsx = htmlToJsx(
      "<label for=a style='font-size:12px;color:red'>{x}<input type=text disabled></label>"
    )
    expect(jsx).toBe(
      '<label htmlFor="a" style={{ fontSize: "12px", color: "red" }}>{"{"}x{"}"}<input type="text" disabled /></label>'
    )
    expect(jsxToHtml("<p style={{ fontSize: 12, zIndex: 2 }}>{'a'}</p>")).toBe(
      '<p style="font-size: 12px; z-index: 2">a</p>'
    )
  })

  test("JSON and XML round-trip attributes, lists and escapes", () => {
    const xml = jsonToXml(
      { a: { "@attributes": { id: "1" }, b: ["x & y", "z"] } },
      { compact: true }
    )
    expect(xml).toBe(
      '<?xml version="1.0" encoding="UTF-8"?><a id="1"><b>x &amp; y</b><b>z</b></a>'
    )
    expect(parseXmlToJson(xml)).toEqual({
      a: { "@attributes": { id: "1" }, b: ["x & y", "z"] },
    })
  })

  test("large JSON numbers and duplicate keys are not lost silently", () => {
    const text = '{"id":12345678901234567890,"v":1.0}'
    expect(JSON.stringify(parseJsonLossless(text))).toBe(text)
    expect(findDuplicateJsonKeys('{"a":1,"b":{"a":2},"a":3}')).toEqual(["a"])
  })

  test("TypeScript output quotes keys and merges array items", () => {
    const code = generateTypeScript([{ "a-b": 1 }, { "a-b": 2, c: null }])
    expect(code).toContain('"a-b": number;')
    expect(code).toContain("c?: null;")
  })

  test("nested query strings convert both ways", () => {
    expect(JSON.parse(queryStringToJson("a[b]=1&a[c][]=2").json)).toEqual({
      a: { b: "1", c: ["2"] },
    })
    expect(
      decodeURIComponent(jsonToQueryString('{"a":{"b":1}}').queryString)
    ).toBe("a[b]=1")
  })

  test("small numbers and decimal ratios keep their precision", () => {
    expect(formatConvertedNumber(0.00001234)).toBe("0.00001234")
    expect(simplifyAspectRatio(1.5, 1)).toMatchObject({ w: 3, h: 2 })
  })
})

describe("semver ranges follow npm", () => {
  test.each([
    ["1.2.9", "~1.2", true],
    ["1.9.9", "~1", true],
    ["1.4.9", "1.2 - 1.4", true],
    ["1.5.0", "1.2 - 1.4", false],
    ["2.0.0", ">1", true],
    ["1.5.0", ">1", false],
    ["1.5.0", "<=1", true],
    ["1.2.3", ">= 1.2.3", true],
    ["1.2.3", "", true],
    ["0.3.0", "^0.2.3", false],
    ["1.2.3-beta", "^1.2.0", false],
    ["1.2.3-beta.2", ">=1.2.3-beta.1", true],
    ["2.0.0-rc.1", "<2.0.0", false],
  ])("%s in %s is %s", (version, range, expected) => {
    expect(satisfiesSemverRange(version, range)).toBe(expected)
  })
})

describe("hashes and identifiers", () => {
  const nodeNames: Record<string, string> = {
    md5: "md5",
    sha1: "sha1",
    sha224: "sha224",
    sha256: "sha256",
    sha384: "sha384",
    sha512: "sha512",
    "sha3-256": "sha3-256",
    "sha3-512": "sha3-512",
    ripemd160: "ripemd160",
    blake2b: "blake2b512",
  }

  test("text digests match node:crypto", () => {
    const text = "héllo wörld 😀"
    const digests = hashText(text, Object.keys(nodeNames))
    for (const [id, name] of Object.entries(nodeNames)) {
      expect(digests[id]).toBe(createHash(name).update(text).digest("hex"))
    }
    expect(hashText("", ["md5"]).md5).toBe("d41d8cd98f00b204e9800998ecf8427e")
  })

  test("file digests use raw bytes, not decoded text", async () => {
    const bytes = new Uint8Array([0xff, 0x00, 0xfe, 0x80])
    const file = {
      size: bytes.length,
      slice: (start: number, end: number) => ({
        arrayBuffer: async () => bytes.slice(start, end).buffer,
      }),
    } as unknown as Blob
    expect(await hashFile(file, ["sha256"])).toEqual({
      sha256: createHash("sha256").update(bytes).digest("hex"),
    })
  })

  test("UUIDs carry the right version, variant and time", () => {
    const shape = (v: number) =>
      new RegExp(
        `^[0-9a-f]{8}-[0-9a-f]{4}-${v}[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`
      )
    expect(generateUuidV4()).toMatch(shape(4))
    for (const [version, make] of [
      [1, generateUuidV1],
      [6, generateUuidV6],
      [7, generateUuidV7],
    ] as const) {
      const id = make()
      expect(id).toMatch(shape(version))
      const decoded = decodeUniversalId(id).timestampMs ?? 0
      expect(Math.abs(decoded - Date.now())).toBeLessThan(5000)
    }
    const ids = Array.from({ length: 5000 }, generateUuidV7)
    expect([...ids].sort()).toEqual(ids)
    expect(new Set(ids).size).toBe(ids.length)
  })

  test("BIP39 phrases have a valid checksum and bad ones are named", () => {
    for (const count of [12, 15, 18, 21, 24] as const) {
      const phrase = generateBip39Phrase(count)
      expect(phrase.split(" ")).toHaveLength(count)
      expect(checkBip39Phrase(phrase).valid).toBe(true)
    }
    const words = Array(11).fill("abandon")
    expect(checkBip39Phrase([...words, "about"].join(" ")).valid).toBe(true)
    expect(checkBip39Phrase([...words, "abandon"].join(" ")).valid).toBe(false)
    expect(checkBip39Phrase([...words, "zzz"].join(" ")).unknownWords).toEqual([
      "zzz",
    ])
  })
})

describe("text and validators", () => {
  test("non-Latin letters survive slugs and case conversion", () => {
    expect(generateSlug("Straße Привет Øl")).toBe("strasse-privet-ol")
    expect(convertAllCases("École Été").snakeCase).toBe("école_été")
    expect(convertAllCases("hello, world! it's ok").titleCase).toBe(
      "Hello, World! It's Ok"
    )
  })

  test("abbreviations do not end sentences and dashes are not words", () => {
    expect(extractSentences("Dr. Smith left. He paid $3.50!")).toHaveLength(2)
    expect(extractWords("one — two")).toEqual(["one", "two"])
  })

  test("optional end tags are valid HTML", () => {
    expect(validateHtmlDocument("<ul><li>a<li>b</ul><p>x").valid).toBe(true)
    expect(validateHtmlDocument("<div><span>a</div>").valid).toBe(false)
  })

  test("email, card and password edge cases", () => {
    expect(validateEmailAddress(".a@b.com").valid).toBe(false)
    expect(validateEmailAddress("a@b.c").valid).toBe(false)
    expect(validateCreditCardNumber("378282246310005").formatted).toBe(
      "3782 822463 10005"
    )
    expect(analyzePasswordStrength("P@ssw0rd").criteria.noCommonPattern).toBe(
      false
    )
  })

  test("HTTP clients, iOS browsers and page ranges", () => {
    expect(parseUserAgent("curl/8.4.0")).toMatchObject({
      browserName: "curl",
      browserVersion: "8.4.0",
      deviceType: "HTTP Client",
    })
    expect(
      parseUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1"
      ).engine
    ).toBe("WebKit")
    expect(parsePageRanges("1,8-", 10)).toEqual([1, 8, 9, 10])
  })
})
