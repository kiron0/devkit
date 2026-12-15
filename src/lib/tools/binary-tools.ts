export type IntWidth = 8 | 16 | 32 | 64

export function parseIntegerInput(raw: string): bigint {
  const clean = raw.trim().replace(/[_\s,]/g, "")
  if (!clean) throw new Error("Enter a number")
  const negative = clean.startsWith("-")
  const body = clean.replace(/^[-+]/, "")
  let value: bigint
  if (/^0x[0-9a-f]+$/i.test(body)) value = BigInt(body)
  else if (/^0b[01]+$/i.test(body)) value = BigInt(body)
  else if (/^0o[0-7]+$/i.test(body)) value = BigInt(body)
  else if (/^\d+$/.test(body)) value = BigInt(body)
  else
    throw new Error(
      `'${raw.trim()}' is not an integer (use decimal, 0x, 0b, or 0o)`
    )
  return negative ? -value : value
}

export interface IntegerView {
  width: IntWidth
  unsigned: bigint
  signed: bigint
  hex: string
  octal: string
  binary: string
  bytesBigEndian: string[]
  bytesLittleEndian: string[]
  popcount: number
  leadingZeros: number
  trailingZeros: number
  wrapped: boolean
}

export function inspectInteger(value: bigint, width: IntWidth): IntegerView {
  const unsigned = BigInt.asUintN(width, value)
  const signed = BigInt.asIntN(width, value)
  const binary = unsigned.toString(2).padStart(width, "0")
  const hex = unsigned
    .toString(16)
    .toUpperCase()
    .padStart(width / 4, "0")
  const bytes = hex.match(/.{2}/g) ?? []
  const firstOne = binary.indexOf("1")
  const lastOne = binary.lastIndexOf("1")
  const min = -(BigInt(1) << BigInt(width - 1))
  const max = (BigInt(1) << BigInt(width)) - BigInt(1)
  return {
    width,
    unsigned,
    signed,
    hex,
    octal: unsigned.toString(8),
    binary,
    bytesBigEndian: bytes,
    bytesLittleEndian: [...bytes].reverse(),
    popcount: [...binary].filter((b) => b === "1").length,
    leadingZeros: firstOne === -1 ? width : firstOne,
    trailingZeros: lastOne === -1 ? width : width - 1 - lastOne,
    wrapped: value < min || value > max,
  }
}

export type BitOp =
  | "and"
  | "or"
  | "xor"
  | "nand"
  | "nor"
  | "xnor"
  | "shl"
  | "shr"
  | "sar"
  | "rotl"
  | "rotr"

export const BIT_OPS: Array<{ id: BitOp; label: string }> = [
  { id: "and", label: "A & B" },
  { id: "or", label: "A | B" },
  { id: "xor", label: "A ^ B" },
  { id: "nand", label: "~(A & B)" },
  { id: "nor", label: "~(A | B)" },
  { id: "xnor", label: "~(A ^ B)" },
  { id: "shl", label: "A << B" },
  { id: "shr", label: "A >>> B" },
  { id: "sar", label: "A >> B" },
  { id: "rotl", label: "rotl(A, B)" },
  { id: "rotr", label: "rotr(A, B)" },
]

export function applyBitOp(
  op: BitOp,
  a: bigint,
  b: bigint,
  width: IntWidth
): bigint {
  const w = BigInt(width)
  const ua = BigInt.asUintN(width, a)
  const ub = BigInt.asUintN(width, b)
  const shift = Number(((b % w) + w) % w)
  const sh = BigInt(shift)
  const fullShift = b < BigInt(0) ? BigInt(0) : b
  const mask = (BigInt(1) << w) - BigInt(1)
  switch (op) {
    case "and":
      return ua & ub
    case "or":
      return ua | ub
    case "xor":
      return ua ^ ub
    case "nand":
      return ~(ua & ub) & mask
    case "nor":
      return ~(ua | ub) & mask
    case "xnor":
      return ~(ua ^ ub) & mask
    case "shl":
      return fullShift >= w ? BigInt(0) : (ua << fullShift) & mask
    case "shr":
      return fullShift >= w ? BigInt(0) : ua >> fullShift
    case "sar":
      return BigInt.asUintN(
        width,
        BigInt.asIntN(width, a) >> (fullShift >= w ? w - BigInt(1) : fullShift)
      )
    case "rotl":
      return ((ua << sh) | (ua >> ((w - sh) % w))) & mask
    case "rotr":
      return ((ua >> sh) | (ua << ((w - sh) % w))) & mask
  }
}

export type FloatPrecision = 32 | 64

export interface FloatView {
  precision: FloatPrecision
  stored: number
  sign: number
  exponentBits: string
  mantissaBits: string
  exponentRaw: number
  exponentUnbiased: number
  kind: "normal" | "subnormal" | "zero" | "infinity" | "nan"
  hex: string
  exactDecimal: string
  roundingError: number
}

function exactDecimalOf(bits: bigint, precision: FloatPrecision): string {
  const mantBits = precision === 32 ? 23 : 52
  const expBits = precision === 32 ? 8 : 11
  const bias = precision === 32 ? 127 : 1023
  const sign = bits >> BigInt(mantBits + expBits) ? "-" : ""
  const expRaw = Number(
    (bits >> BigInt(mantBits)) & ((BigInt(1) << BigInt(expBits)) - BigInt(1))
  )
  const frac = bits & ((BigInt(1) << BigInt(mantBits)) - BigInt(1))
  if (expRaw === (1 << expBits) - 1) return frac ? "NaN" : `${sign}Infinity`
  const mant = expRaw === 0 ? frac : frac | (BigInt(1) << BigInt(mantBits))
  const exp = (expRaw === 0 ? 1 : expRaw) - bias - mantBits
  if (mant === BigInt(0)) return `${sign}0`
  if (exp >= 0) return `${sign}${(mant << BigInt(exp)).toString()}`
  const scaled = mant * BigInt(5) ** BigInt(-exp)
  const digits = scaled.toString().padStart(-exp + 1, "0")
  const intPart = digits.slice(0, digits.length + exp)
  const fracPart = digits.slice(digits.length + exp).replace(/0+$/, "")
  return `${sign}${intPart}${fracPart ? `.${fracPart}` : ""}`
}

export function floatBits(value: number, precision: FloatPrecision): bigint {
  const buf = new DataView(new ArrayBuffer(8))
  if (precision === 32) {
    buf.setFloat32(0, value)
    return BigInt(buf.getUint32(0))
  }
  buf.setFloat64(0, value)
  return buf.getBigUint64(0)
}

export function inspectFloat(
  value: number,
  precision: FloatPrecision
): FloatView {
  const bits = floatBits(value, precision)
  const total = precision
  const expBits = precision === 32 ? 8 : 11
  const bias = precision === 32 ? 127 : 1023
  const binary = bits.toString(2).padStart(total, "0")
  const exponentBits = binary.slice(1, 1 + expBits)
  const mantissaBits = binary.slice(1 + expBits)
  const exponentRaw = parseInt(exponentBits, 2)
  const mantZero = !mantissaBits.includes("1")
  const kind: FloatView["kind"] =
    exponentRaw === (1 << expBits) - 1
      ? mantZero
        ? "infinity"
        : "nan"
      : exponentRaw === 0
        ? mantZero
          ? "zero"
          : "subnormal"
        : "normal"
  const stored = precision === 32 ? Math.fround(value) : value
  return {
    precision,
    stored,
    sign: Number(binary[0]),
    exponentBits,
    mantissaBits,
    exponentRaw,
    exponentUnbiased: exponentRaw === 0 ? 1 - bias : exponentRaw - bias,
    kind,
    hex: bits
      .toString(16)
      .toUpperCase()
      .padStart(total / 4, "0"),
    exactDecimal: exactDecimalOf(bits, precision),
    roundingError: Number.isFinite(value) ? stored - value : 0,
  }
}

export function floatFromHex(hex: string, precision: FloatPrecision): number {
  const clean = hex.replace(/^0x/i, "").replace(/[\s_]/g, "")
  const digits = precision / 4
  if (!new RegExp(`^[0-9a-fA-F]{1,${digits}}$`).test(clean)) {
    throw new Error(`Enter up to ${digits} hex digits`)
  }
  const buf = new DataView(new ArrayBuffer(8))
  if (precision === 32) {
    buf.setUint32(0, parseInt(clean, 16) >>> 0)
    return buf.getFloat32(0)
  }
  buf.setBigUint64(0, BigInt(`0x${clean}`))
  return buf.getFloat64(0)
}

export interface CrcSpec {
  id: string
  name: string
  width: 8 | 16 | 32
  poly: number
  init: number
  reflected: boolean
  xorOut: number
}

export const CRC_SPECS: CrcSpec[] = [
  {
    id: "crc32",
    name: "CRC-32 (zip, PNG, Ethernet)",
    width: 32,
    poly: 0x04c11db7,
    init: 0xffffffff,
    reflected: true,
    xorOut: 0xffffffff,
  },
  {
    id: "crc32c",
    name: "CRC-32C (Castagnoli, iSCSI)",
    width: 32,
    poly: 0x1edc6f41,
    init: 0xffffffff,
    reflected: true,
    xorOut: 0xffffffff,
  },
  {
    id: "crc32-bzip2",
    name: "CRC-32/BZIP2",
    width: 32,
    poly: 0x04c11db7,
    init: 0xffffffff,
    reflected: false,
    xorOut: 0xffffffff,
  },
  {
    id: "crc32-mpeg2",
    name: "CRC-32/MPEG-2",
    width: 32,
    poly: 0x04c11db7,
    init: 0xffffffff,
    reflected: false,
    xorOut: 0,
  },
  {
    id: "crc16-ccitt-false",
    name: "CRC-16/CCITT-FALSE",
    width: 16,
    poly: 0x1021,
    init: 0xffff,
    reflected: false,
    xorOut: 0,
  },
  {
    id: "crc16-xmodem",
    name: "CRC-16/XMODEM",
    width: 16,
    poly: 0x1021,
    init: 0,
    reflected: false,
    xorOut: 0,
  },
  {
    id: "crc16-kermit",
    name: "CRC-16/KERMIT",
    width: 16,
    poly: 0x1021,
    init: 0,
    reflected: true,
    xorOut: 0,
  },
  {
    id: "crc16-arc",
    name: "CRC-16/ARC (IBM)",
    width: 16,
    poly: 0x8005,
    init: 0,
    reflected: true,
    xorOut: 0,
  },
  {
    id: "crc16-modbus",
    name: "CRC-16/MODBUS",
    width: 16,
    poly: 0x8005,
    init: 0xffff,
    reflected: true,
    xorOut: 0,
  },
  {
    id: "crc8-smbus",
    name: "CRC-8/SMBUS",
    width: 8,
    poly: 0x07,
    init: 0,
    reflected: false,
    xorOut: 0,
  },
  {
    id: "crc8-maxim",
    name: "CRC-8/MAXIM (1-Wire)",
    width: 8,
    poly: 0x31,
    init: 0,
    reflected: true,
    xorOut: 0,
  },
]

function reflectBits(value: number, width: number): number {
  let out = 0
  for (let i = 0; i < width; i++) {
    if (value & (1 << i)) out |= 1 << (width - 1 - i)
  }
  return out >>> 0
}

const tableCache = new Map<string, Uint32Array>()

function crcTable(spec: CrcSpec): Uint32Array {
  const cached = tableCache.get(spec.id)
  if (cached) return cached
  const table = new Uint32Array(256)
  const w = spec.width
  const mask = w === 32 ? 0xffffffff : (1 << w) - 1
  if (spec.reflected) {
    const rpoly = reflectBits(spec.poly, w)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ rpoly : c >>> 1
      table[n] = c >>> 0
    }
  } else {
    const top = 2 ** (w - 1)
    for (let n = 0; n < 256; n++) {
      let c = w >= 8 ? (n * 2 ** (w - 8)) >>> 0 : n
      for (let k = 0; k < 8; k++) {
        c = c >= top ? ((c * 2) ^ spec.poly) >>> 0 : (c * 2) >>> 0
        c = (w === 32 ? c >>> 0 : c & mask) >>> 0
      }
      table[n] = c
    }
  }
  tableCache.set(spec.id, table)
  return table
}

export function computeCrc(spec: CrcSpec, data: Uint8Array): number {
  const table = crcTable(spec)
  const w = spec.width
  const mask = w === 32 ? 0xffffffff : (1 << w) - 1
  let crc = spec.init >>> 0
  if (spec.reflected) {
    for (const byte of data)
      crc = (table[(crc ^ byte) & 0xff] ^ (crc >>> 8)) >>> 0
  } else {
    for (const byte of data) {
      const idx = ((crc >>> (w - 8)) ^ byte) & 0xff
      crc = ((w === 8 ? 0 : (crc * 256) >>> 0) ^ table[idx]) >>> 0
      crc = (w === 32 ? crc : crc & mask) >>> 0
    }
  }
  const out = (crc ^ spec.xorOut) >>> 0
  return w === 32 ? out : out & mask
}

export function adler32(data: Uint8Array): number {
  let a = 1
  let b = 0
  for (const byte of data) {
    a = (a + byte) % 65521
    b = (b + a) % 65521
  }
  return ((b << 16) | a) >>> 0
}

export function fletcher16(data: Uint8Array): number {
  let s1 = 0
  let s2 = 0
  for (const byte of data) {
    s1 = (s1 + byte) % 255
    s2 = (s2 + s1) % 255
  }
  return (s2 << 8) | s1
}

export function fletcher32(data: Uint8Array): number {
  let s1 = 0
  let s2 = 0
  for (let i = 0; i < data.length; i += 2) {
    const word = data[i] | ((data[i + 1] ?? 0) << 8)
    s1 = (s1 + word) % 65535
    s2 = (s2 + s1) % 65535
  }
  return ((s2 << 16) | s1) >>> 0
}

export function formatChecksum(value: number, width: number): string {
  return value
    .toString(16)
    .toUpperCase()
    .padStart(width / 4, "0")
}

export interface ChecksumRow {
  id: string
  name: string
  hex: string
  decimal: string
}

export function computeAllChecksums(data: Uint8Array): ChecksumRow[] {
  const rows: ChecksumRow[] = CRC_SPECS.map((spec) => {
    const v = computeCrc(spec, data)
    return {
      id: spec.id,
      name: spec.name,
      hex: formatChecksum(v, spec.width),
      decimal: String(v),
    }
  })
  const a = adler32(data)
  const f16 = fletcher16(data)
  const f32 = fletcher32(data)
  rows.push(
    {
      id: "adler32",
      name: "Adler-32 (zlib)",
      hex: formatChecksum(a, 32),
      decimal: String(a),
    },
    {
      id: "fletcher16",
      name: "Fletcher-16",
      hex: formatChecksum(f16, 16),
      decimal: String(f16),
    },
    {
      id: "fletcher32",
      name: "Fletcher-32",
      hex: formatChecksum(f32, 32),
      decimal: String(f32),
    }
  )
  return rows
}

export interface CheckDigitResult {
  scheme: string
  valid: boolean
  expected: string
  detail: string
}

function digitsOnly(raw: string): string {
  return raw.replace(/[\s-]/g, "")
}

export function luhnCheckDigit(payload: string): number {
  let sum = 0
  const digits = payload.split("").reverse().map(Number)
  digits.forEach((d, i) => {
    let v = i % 2 === 0 ? d * 2 : d
    if (v > 9) v -= 9
    sum += v
  })
  return (10 - (sum % 10)) % 10
}

export function gtinCheckDigit(payload: string): number {
  let sum = 0
  payload
    .split("")
    .reverse()
    .forEach((d, i) => {
      sum += Number(d) * (i % 2 === 0 ? 3 : 1)
    })
  return (10 - (sum % 10)) % 10
}

export function isbn10CheckDigit(payload: string): string {
  let sum = 0
  for (let i = 0; i < 9; i++) sum += Number(payload[i]) * (10 - i)
  const v = (11 - (sum % 11)) % 11
  return v === 10 ? "X" : String(v)
}

export function validateCheckDigits(raw: string): CheckDigitResult[] {
  const s = digitsOnly(raw).toUpperCase()
  const out: CheckDigitResult[] = []
  if (/^\d{2,}$/.test(s)) {
    const expected = String(luhnCheckDigit(s.slice(0, -1)))
    out.push({
      scheme: "Luhn (mod 10)",
      valid: expected === s.slice(-1),
      expected,
      detail: "Credit cards, IMEI, many account numbers",
    })
  }
  if (/^\d+$/.test(s) && [8, 12, 13, 14, 17, 18].includes(s.length)) {
    const expected = String(gtinCheckDigit(s.slice(0, -1)))
    const name = {
      8: "EAN-8",
      12: "UPC-A",
      13: "EAN-13 / ISBN-13",
      14: "GTIN-14",
      17: "GTIN-17",
      18: "SSCC",
    }[s.length]
    out.push({
      scheme: `${name} (mod 10, 3-1 weights)`,
      valid: expected === s.slice(-1),
      expected,
      detail: "Retail and logistics barcodes",
    })
  }
  if (/^\d{9}[\dX]$/.test(s)) {
    const expected = isbn10CheckDigit(s)
    out.push({
      scheme: "ISBN-10 (mod 11)",
      valid: expected === s[9],
      expected,
      detail: "Books before 2007",
    })
  }
  return out
}
