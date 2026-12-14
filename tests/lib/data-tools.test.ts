import { dockerRunToCompose, tokenizeShell } from "@/lib/tools/docker-compose"
import {
  diffJson,
  diffToJsonPatch,
  formatJsonPath,
  queryJsonPath,
} from "@/lib/tools/json-query"
import {
  generateGo,
  generateJsonSchema,
  generatePython,
  generateZod,
  inferJsonType,
} from "@/lib/tools/schema-infer"
import { parseToml, stringifyToml } from "@/lib/tools/toml"

describe("schema inference", () => {
  const sample = {
    id: 1,
    email: "a@b.co",
    createdAt: "2026-01-02T03:04:05Z",
    tags: ["x"],
    "first-name": "Ana",
    address: { city: "Oslo", zip: null },
    orders: [
      { id: 1, total: 9.5 },
      { id: 2, total: 10, coupon: "SAVE" },
    ],
  }

  test("zod schema marks optional, nullable, formats, and nesting", () => {
    const out = generateZod(inferJsonType(sample), "User")
    expect(out).toContain('import { z } from "zod"')
    expect(out).toContain("export const AddressSchema = z.object({")
    expect(out).toContain("  zip: z.unknown().nullable(),")
    expect(out).toContain("export const OrderSchema = z.object({")
    expect(out).toContain("  total: z.number(),")
    expect(out).toContain("  coupon: z.string().optional(),")
    expect(out).toContain("  email: z.string().email(),")
    expect(out).toContain("  createdAt: z.string().datetime({ offset: true }),")
    expect(out).toContain('  "first-name": z.string(),')
    expect(out).toContain("  orders: z.array(OrderSchema),")
    expect(out.indexOf("AddressSchema =")).toBeLessThan(
      out.indexOf("UserSchema =")
    )
  })

  test("go structs use initialisms, tags, and time import", () => {
    const out = generateGo(inferJsonType(sample), "User")
    expect(out).toMatch(/^package main\n\nimport "time"/)
    expect(out).toMatch(/\tID +int64 +`json:"id"`/)
    expect(out).toMatch(/\tCoupon +string +`json:"coupon,omitempty"`/)
    expect(out).toMatch(/\tCreatedAt +time\.Time/)
    expect(out).toMatch(/\tFirstName +string +`json:"first-name"`/)
  })

  test("python pydantic uses aliases and defaults", () => {
    const out = generatePython(inferJsonType(sample), "pydantic", "User")
    expect(out).toContain("from pydantic import BaseModel, Field")
    expect(out).toContain("from datetime import datetime")
    expect(out).toContain('    first_name: str = Field(alias="first-name")')
    expect(out).toContain("    coupon: str | None = None")
    expect(out).toContain("class User(BaseModel):")
    const dc = generatePython(inferJsonType(sample), "dataclass", "User")
    expect(dc).toContain("@dataclass\nclass Order:")
  })

  test("json schema lists required keys", () => {
    const schema = JSON.parse(generateJsonSchema(inferJsonType(sample), "User"))
    expect(schema.required).toContain("email")
    expect(schema.properties.orders.items.required).toEqual(["id", "total"])
    expect(schema.properties.email.format).toBe("email")
  })

  test("root arrays produce item types", () => {
    const out = generateZod(inferJsonType([{ a: 1 }], "Rows"), "Rows")
    expect(out).toContain("export const RowsItemSchema")
    expect(out).toContain("export const RowsSchema = z.array(RowsItemSchema)")
  })
})

describe("toml", () => {
  test("parses the TOML spec example", () => {
    const doc = parseToml(`# This is a TOML document
title = "TOML Example"

[owner]
name = "Tom Preston-Werner"
dob = 1979-05-27T07:32:00-08:00

[database]
enabled = true
ports = [ 8000, 8001, 8002 ]
data = [ ["delta", "phi"], [3.14] ]
temp_targets = { cpu = 79.5, case = 72.0 }

[servers]

[servers.alpha]
ip = "10.0.0.1"
role = "frontend"

[[products]]
name = "Hammer"
sku = 738594937

[[products]]
name = "Nail"
color = "gray"
`)
    expect(doc).toEqual({
      title: "TOML Example",
      owner: { name: "Tom Preston-Werner", dob: "1979-05-27T07:32:00-08:00" },
      database: {
        enabled: true,
        ports: [8000, 8001, 8002],
        data: [["delta", "phi"], [3.14]],
        temp_targets: { cpu: 79.5, case: 72 },
      },
      servers: { alpha: { ip: "10.0.0.1", role: "frontend" } },
      products: [
        { name: "Hammer", sku: 738594937 },
        { name: "Nail", color: "gray" },
      ],
    })
  })

  test("handles strings, numbers, dotted keys, and dates", () => {
    const doc = parseToml(`
a.b."c d" = 1_000
hex = 0xDEAD_BEEF
oct = 0o755
bin = 0b1101
flt = -6.626e-34
basic = "tab\\tquote\\" \\u00e9"
literal = 'C:\\path'
multi = """
Roses \\
  are red"""
lit = '''
raw \\n'''
ld = 1979-05-27
lt = 07:32:00
spaced = 1979-05-27 07:32:00Z
`)
    expect(doc).toEqual({
      a: { b: { "c d": 1000 } },
      hex: 0xdeadbeef,
      oct: 0o755,
      bin: 13,
      flt: -6.626e-34,
      basic: 'tab\tquote" é',
      literal: "C:\\path",
      multi: "Roses are red",
      lit: "raw \\n",
      ld: "1979-05-27",
      lt: "07:32:00",
      spaced: "1979-05-27T07:32:00Z",
    })
  })

  test("rejects invalid documents with locations", () => {
    expect(() => parseToml("a = 1\na = 2")).toThrow("Duplicate key 'a' (line 2")
    expect(() => parseToml("[t]\n[t]")).toThrow("defined more than once")
    expect(() => parseToml("x = [1, 2")).toThrow()
    expect(() => parseToml('s = "open')).toThrow("Unterminated string")
    expect(() => parseToml("v = nope")).toThrow("Invalid value 'nope'")
    expect(() => parseToml("t = {a = 1}\n[t]")).toThrow()
  })

  test("stringifies and round-trips", () => {
    const value = {
      title: "x",
      n: 1.5,
      list: [1, 2],
      nested: { deep: { k: "v" } },
      items: [{ a: 1 }, { a: 2, sub: { b: true } }],
      "odd key": null,
    }
    const { output, warnings } = stringifyToml(value)
    expect(warnings).toEqual(["Dropped null at 'odd key' (TOML has no null)"])
    expect(output).toContain('[nested.deep]\nk = "v"')
    expect(output).toContain("[[items]]\na = 2\n\n[items.sub]\nb = true")
    const back = parseToml(output)
    const expected = { ...value } as Record<string, unknown>
    delete expected["odd key"]
    expect(back).toEqual(expected)
    expect(() => stringifyToml([1])).toThrow()
  })
})

describe("docker run to compose", () => {
  test("tokenizes quotes and continuations", () => {
    expect(
      tokenizeShell(`docker run -e "A=b c" \\\n  -e 'D=$E' img && echo hi`)
    ).toEqual([
      ["docker", "run", "-e", "A=b c", "-e", "D=$E", "img"],
      ["echo", "hi"],
    ])
  })

  test("converts a typical command", () => {
    const r = dockerRunToCompose(
      `docker run -d --name web -p 8080:80 -p 443:443 -v data:/var/lib/data -v ./conf:/etc/nginx:ro \\
  -e NODE_ENV=production -e TOKEN --restart unless-stopped --network backend --network-alias api \\
  --health-cmd "curl -f http://localhost" --health-interval 30 -it --rm nginx:1.27 nginx -g "daemon off;"`
    )
    expect(r.services.web).toMatchObject({
      image: "nginx:1.27",
      container_name: "web",
      ports: ["8080:80", "443:443"],
      volumes: ["data:/var/lib/data", "./conf:/etc/nginx:ro"],
      environment: { NODE_ENV: "production", TOKEN: null },
      restart: "unless-stopped",
      networks: { backend: { aliases: ["api"] } },
      healthcheck: {
        test: ["CMD-SHELL", "curl -f http://localhost"],
        interval: "30s",
      },
      stdin_open: true,
      tty: true,
      command: ["nginx", "-g", "daemon off;"],
    })
    expect(r.volumes).toEqual(["data"])
    expect(r.networks).toEqual(["backend"])
    expect(r.warnings.some((w) => w.includes("--rm"))).toBe(true)
    expect(r.yaml).toContain('    ports:\n      - "8080:80"')
    expect(r.yaml).toContain("volumes:\n  data: {}")
    expect(r.yaml).toContain("networks:\n  backend:\n    external: true")
    expect(r.yaml).toContain("      TOKEN:\n")
  })

  test("handles multiple commands, host networking, and unknown flags", () => {
    const r = dockerRunToCompose(
      "docker run --network=host --frobnicate redis\ndocker run -m 512m --cpus=1.5 ghcr.io/acme/api:2"
    )
    expect(Object.keys(r.services)).toEqual(["redis", "api"])
    expect(r.services.redis.network_mode).toBe("host")
    expect(r.services.api).toMatchObject({ mem_limit: "512m", cpus: 1.5 })
    expect(r.warnings).toContain("Unsupported option --frobnicate was ignored")
    expect(() => dockerRunToCompose("ls -la")).toThrow(
      "No docker run command found"
    )
  })
})

describe("json diff and jsonpath", () => {
  const a = { name: "x", tags: ["a", "b", "c"], meta: { v: 1, old: true } }
  const b = { name: "y", tags: ["a", "c"], meta: { v: "1", fresh: 2 } }

  test("diff reports added, removed, changed, and type changes", () => {
    const d = diffJson(a, b)
    expect(d.map((e) => `${e.kind} ${formatJsonPath(e.path)}`)).toEqual([
      "changed $.name",
      "changed $.tags[1]",
      "removed $.tags[2]",
      "type $.meta.v",
      "removed $.meta.old",
      "added $.meta.fresh",
    ])
    expect(diffToJsonPatch(d)[2]).toEqual({ op: "remove", path: "/tags/2" })
    expect(
      diffJson(a, b, { ignoreArrayOrder: true }).filter(
        (e) => e.path[0] === "tags"
      )
    ).toEqual([{ kind: "removed", path: ["tags", 1], before: "b" }])
    expect(diffJson({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toEqual([])
  })

  test("formats paths with special keys", () => {
    expect(formatJsonPath(["a b", 0, "ok"])).toBe("$['a b'][0].ok")
  })

  const store = {
    store: {
      book: [
        {
          category: "reference",
          author: "Nigel Rees",
          title: "Sayings",
          price: 8.95,
        },
        {
          category: "fiction",
          author: "Evelyn Waugh",
          title: "Sword",
          price: 12.99,
        },
        {
          category: "fiction",
          author: "Herman Melville",
          title: "Moby Dick",
          isbn: "0-553",
          price: 8.99,
        },
        {
          category: "fiction",
          author: "J. R. R. Tolkien",
          title: "LOTR",
          isbn: "0-395",
          price: 22.99,
        },
      ],
      bicycle: { color: "red", price: 399 },
    },
  }

  test.each([
    ["$.store.book[*].author", 4],
    ["$..author", 4],
    ["$.store.*", 2],
    ["$..price", 5],
    ["$..book[2]", 1],
    ["$..book[-1]", 1],
    ["$..book[0,1]", 2],
    ["$..book[:2]", 2],
    ["$..book[::-1]", 4],
    ["$..book[?(@.isbn)]", 2],
    ["$..book[?@.price < 10]", 2],
    ["$..book[?(@.price < 10 && @.category == 'fiction')]", 1],
    ["$..book[?(!@.isbn)]", 2],
    ["$..book[?(@.author =~ /tolkien/i)]", 1],
    ["$..book[?match(@.title, 'S.*')]", 2],
    ["$..book[?length(@.title) > 5]", 2],
    ["$..*", 27],
    ["$.store['bicycle'].color", 1],
  ])("%s returns %i nodes", (query, count) => {
    expect(queryJsonPath(store, query)).toHaveLength(count)
  })

  test("returns paths and reports syntax errors", () => {
    const [hit] = queryJsonPath(store, "$..book[?(@.price > 20)].title")
    expect(hit).toEqual({ path: ["store", "book", 3, "title"], value: "LOTR" })
    expect(() => queryJsonPath(store, "store")).toThrow("must start with '$'")
    expect(() => queryJsonPath(store, "$.a[")).toThrow()
    expect(() => queryJsonPath(store, "$[?nope(@)]")).toThrow(
      "Unknown function nope()"
    )
  })
})
