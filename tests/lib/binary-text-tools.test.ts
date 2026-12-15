import {
  barcodeToSvg,
  CODE39_PATTERNS,
  CODE128_PATTERNS,
  encodeCode39,
  encodeCode128,
  encodeEan8,
  encodeEan13,
  encodeItf,
  encodeUpcA,
} from "@/lib/tools/barcode"
import {
  adler32,
  applyBitOp,
  computeAllChecksums,
  computeCrc,
  CRC_SPECS,
  fletcher16,
  fletcher32,
  floatFromHex,
  inspectFloat,
  inspectInteger,
  parseIntegerInput,
  validateCheckDigits,
} from "@/lib/tools/binary-tools"
import {
  convertDomain,
  escapeText,
  inspectCharacters,
  punycodeDecode,
  punycodeEncode,
  stripInvisible,
  summarizeText,
  toSkeleton,
} from "@/lib/tools/unicode-tools"

const bytes = (s: string) => new TextEncoder().encode(s)

describe("integers", () => {
  test("parses bases and inspects widths", () => {
    expect(parseIntegerInput("0xFF")).toBe(BigInt(255))
    expect(parseIntegerInput("-0b101")).toBe(-BigInt(5))
    expect(parseIntegerInput("1_000")).toBe(BigInt(1000))
    expect(() => parseIntegerInput("12abc")).toThrow("is not an integer")
    const v = inspectInteger(-BigInt(1), 8)
    expect(v).toMatchObject({
      unsigned: BigInt(255),
      signed: -BigInt(1),
      hex: "FF",
      popcount: 8,
    })
    const w = inspectInteger(BigInt(0x12345678), 32)
    expect(w.bytesBigEndian).toEqual(["12", "34", "56", "78"])
    expect(w.bytesLittleEndian).toEqual(["78", "56", "34", "12"])
    expect(w.leadingZeros).toBe(3)
    expect(inspectInteger(BigInt(300), 8)).toMatchObject({
      unsigned: BigInt(44),
      wrapped: true,
    })
  })

  test("bit operations wrap to width", () => {
    expect(applyBitOp("and", BigInt(0b1100), BigInt(0b1010), 8)).toBe(
      BigInt(0b1000)
    )
    expect(applyBitOp("nand", BigInt(0xff), BigInt(0x0f), 8)).toBe(BigInt(0xf0))
    expect(applyBitOp("shl", BigInt(0x81), BigInt(1), 8)).toBe(BigInt(0x02))
    expect(applyBitOp("shr", BigInt(0x80), BigInt(7), 8)).toBe(BigInt(1))
    expect(applyBitOp("sar", -BigInt(128), BigInt(7), 8)).toBe(BigInt(0xff))
    expect(applyBitOp("rotl", BigInt(0x81), BigInt(1), 8)).toBe(BigInt(0x03))
    expect(applyBitOp("rotr", BigInt(0x01), BigInt(1), 8)).toBe(BigInt(0x80))
    expect(applyBitOp("shl", BigInt(1), BigInt(64), 32)).toBe(BigInt(0))
  })
})

describe("floats", () => {
  test("decodes 0.1 in both precisions", () => {
    const d = inspectFloat(0.1, 64)
    expect(d.hex).toBe("3FB999999999999A")
    expect(d.exponentUnbiased).toBe(-4)
    expect(d.exactDecimal).toBe(
      "0.1000000000000000055511151231257827021181583404541015625"
    )
    const f = inspectFloat(0.1, 32)
    expect(f.hex).toBe("3DCCCCCD")
    expect(f.exactDecimal).toBe("0.100000001490116119384765625")
    expect(f.roundingError).toBeCloseTo(1.49e-9, 10)
  })

  test("classifies special values", () => {
    expect(inspectFloat(0, 64).kind).toBe("zero")
    expect(inspectFloat(-0, 64).sign).toBe(1)
    expect(inspectFloat(Infinity, 32).kind).toBe("infinity")
    expect(inspectFloat(NaN, 64).kind).toBe("nan")
    expect(inspectFloat(5e-324, 64).kind).toBe("subnormal")
    expect(inspectFloat(1024, 64).exactDecimal).toBe("1024")
    expect(floatFromHex("3FF0000000000000", 64)).toBe(1)
    expect(floatFromHex("0xC0490FDB", 32)).toBeCloseTo(-3.14159274, 6)
  })
})

describe("checksums", () => {
  const check = bytes("123456789")
  test.each([
    ["crc32", "CBF43926"],
    ["crc32c", "E3069283"],
    ["crc32-bzip2", "FC891918"],
    ["crc32-mpeg2", "0376E6E7"],
    ["crc16-ccitt-false", "29B1"],
    ["crc16-xmodem", "31C3"],
    ["crc16-kermit", "2189"],
    ["crc16-arc", "BB3D"],
    ["crc16-modbus", "4B37"],
    ["crc8-smbus", "F4"],
    ["crc8-maxim", "A1"],
  ])("%s matches the catalogue check value %s", (id, expected) => {
    const spec = CRC_SPECS.find((s) => s.id === id)!
    expect(
      computeCrc(spec, check)
        .toString(16)
        .toUpperCase()
        .padStart(spec.width / 4, "0")
    ).toBe(expected)
  })

  test("adler and fletcher match references", () => {
    expect(adler32(bytes("Wikipedia")).toString(16)).toBe("11e60398")
    const fox = bytes("The quick brown fox jumps over the lazy dog")
    expect(adler32(fox).toString(16).toUpperCase()).toBe("5BDC0FDA")
    expect(computeAllChecksums(fox).find((r) => r.id === "crc32")?.hex).toBe(
      "414FA339"
    )
    expect(fletcher16(bytes("abcde"))).toBe(0xc8f0)
    expect(fletcher16(bytes("abcdef"))).toBe(0x2057)
    expect(fletcher32(bytes("abcde"))).toBe(0xf04fc729)
    expect(fletcher32(bytes("abcdef"))).toBe(0x56502d2a)
  })

  test("validates check digits", () => {
    const card = validateCheckDigits("4539 1488 0343 6467")
    expect(card[0]).toMatchObject({ scheme: "Luhn (mod 10)", valid: true })
    const isbn13 = validateCheckDigits("978-0-306-40615-7")
    expect(isbn13.find((r) => r.scheme.startsWith("EAN-13"))?.valid).toBe(true)
    const isbn10 = validateCheckDigits("0-306-40615-2")
    expect(isbn10.find((r) => r.scheme.startsWith("ISBN-10"))?.valid).toBe(true)
    expect(
      validateCheckDigits("080442957X").find((r) =>
        r.scheme.startsWith("ISBN-10")
      )?.valid
    ).toBe(true)
    expect(
      validateCheckDigits("4006381333932").find((r) =>
        r.scheme.startsWith("EAN-13")
      )
    ).toMatchObject({ valid: false, expected: "1" })
  })
})

describe("barcodes", () => {
  test("code 128 table is well formed", () => {
    expect(CODE128_PATTERNS).toHaveLength(107)
    expect(new Set(CODE128_PATTERNS).size).toBe(107)
    CODE128_PATTERNS.forEach((p, i) => {
      const sum = [...p].reduce((s, c) => s + Number(c), 0)
      expect(sum).toBe(i === 106 ? 13 : 11)
    })
  })

  test("code 128 encodes with subset switching and checksum", () => {
    const wiki = encodeCode128("Wikipedia")
    expect(wiki.modules.length).toBe(11 * (1 + 9 + 1) + 13)
    expect(wiki.modules.slice(0, 11).join("")).toBe("11010010000")
    expect(wiki.modules.slice(-13).join("")).toBe("1100011101011")
    const checksumModules = wiki.modules.slice(-24, -13).join("")
    expect(checksumModules).toBe(
      [...CODE128_PATTERNS[88]]
        .flatMap((w, i) => Array(Number(w)).fill(i % 2 === 0 ? 1 : 0))
        .join("")
    )
    const digits = encodeCode128("123456")
    expect(digits.modules.slice(0, 11).join("")).toBe("11010011100")
    expect(digits.modules.length).toBe(11 * (1 + 3 + 1) + 13)
    expect(encodeCode128("AB1234567890").modules.length).toBe(
      11 * (1 + 2 + 1 + 5 + 1) + 13
    )
    expect(() => encodeCode128("é")).toThrow("outside ASCII")
  })

  test("EAN and UPC compute and verify check digits", () => {
    const ean = encodeEan13("400638133393")
    expect(ean.text).toBe("4006381333931")
    expect(ean.modules).toHaveLength(95)
    expect(ean.modules.slice(0, 3).join("")).toBe("101")
    expect(ean.modules.slice(45, 50).join("")).toBe("01010")
    expect(() => encodeEan13("4006381333932")).toThrow(
      "Check digit should be 1"
    )
    expect(encodeUpcA("03600029145").text).toBe("036000291452")
    expect(encodeUpcA("03600029145").modules).toHaveLength(95)
    expect(encodeEan8("9638507").text).toBe("96385074")
    expect(encodeEan8("9638507").modules).toHaveLength(67)
  })

  test("code 39 table has three wide elements per character", () => {
    for (const p of Object.values(CODE39_PATTERNS)) {
      expect(p).toHaveLength(9)
      expect([...p].filter((c) => c === "w")).toHaveLength(3)
    }
    expect(new Set(Object.values(CODE39_PATTERNS)).size).toBe(
      Object.keys(CODE39_PATTERNS).length
    )
    const r = encodeCode39("code-39", true)
    expect(r.text).toBe("CODE-39P")
    expect(() => encodeCode39("a@b")).toThrow("not in the Code 39 set")
  })

  test("ITF pads to even length and renders SVG", () => {
    const itf = encodeItf("12345")
    expect(itf.text).toBe("012345")
    expect(encodeItf("1234567", true).checkDigit).toBe("0")
    const svg = barcodeToSvg(encodeCode128("A&B"), { moduleWidth: 1 })
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/)
    expect(svg).toContain(">A&amp;B</text>")
  })
})

describe("unicode", () => {
  test("inspects characters", () => {
    const chars = inspectCharacters("aé😀​")
    expect(chars.map((c) => c.hex)).toEqual([
      "U+0061",
      "U+00E9",
      "U+1F600",
      "U+200B",
    ])
    expect(chars[2]).toMatchObject({
      utf8: "F0 9F 98 80",
      utf16: "D83D DE00",
      category: "So",
    })
    expect(chars[3]).toMatchObject({
      invisible: true,
      name: "ZERO WIDTH SPACE",
      category: "Cf",
    })
    expect(chars[0].script).toBe("Latin")
  })

  test("summarizes, detects spoofing, and strips invisibles", () => {
    const s = summarizeText("pаypal‮")
    expect(s.mixedScripts).toBe(true)
    expect(s.scripts).toEqual(["Latin", "Cyrillic"])
    expect(s.confusables).toBe(1)
    expect(s.bidi).toBe(1)
    expect(toSkeleton("pаypal")).toBe("paypal")
    expect(stripInvisible("a​b‮c")).toBe("abc")
    const cafe = summarizeText("café")
    expect(cafe.forms.NFC).toEqual({ equal: false, length: 4 })
    expect(cafe.graphemes).toBe(4)
    expect(summarizeText("👍🏽").graphemes).toBe(1)
  })

  test("escapes text", () => {
    expect(escapeText("é😀", "js")).toBe("\\u00E9\\u{1F600}")
    expect(escapeText("😀", "json")).toBe("\\uD83D\\uDE00")
    expect(escapeText("a é", "html")).toBe("a &#xE9;")
    expect(escapeText("😀", "python")).toBe("\\U0001F600")
  })

  test("punycode matches RFC 3492 and Python's codec", () => {
    expect(punycodeEncode("münchen")).toBe("mnchen-3ya")
    expect(punycodeEncode("bücher")).toBe("bcher-kva")
    expect(punycodeEncode("пример")).toBe("e1afmkfd")
    expect(punycodeEncode("испытание")).toBe("80akhbyknj4f")
    expect(punycodeEncode("例え")).toBe("r8jz45g")
    expect(punycodeEncode("bahnhof-ß")).toBe("bahnhof--xya")
    for (const s of ["münchen", "例え", "bahnhof-ß", "пример"]) {
      expect(punycodeDecode(punycodeEncode(s))).toBe(s)
    }
    expect(() => punycodeDecode("a-!")).toThrow()
  })

  test("converts domains and emails", () => {
    expect(convertDomain("Bücher.example").ascii).toBe("xn--bcher-kva.example")
    expect(convertDomain("xn--e1afmkfd.xn--80akhbyknj4f").unicode).toBe(
      "пример.испытание"
    )
    expect(convertDomain("ana@münchen.de").ascii).toBe("ana@xn--mnchen-3ya.de")
    expect(convertDomain("pаypal.com").warnings[0]).toMatch(
      /mixes Latin and Cyrillic/
    )
  })
})
