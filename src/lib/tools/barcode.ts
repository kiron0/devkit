export type BarcodeFormat =
  "code128" | "ean13" | "upca" | "ean8" | "code39" | "itf"

export interface BarcodeResult {
  format: BarcodeFormat
  modules: number[]
  text: string
  checkDigit?: string
}

export const CODE128_PATTERNS = [
  "212222",
  "222122",
  "222221",
  "121223",
  "121322",
  "131222",
  "122213",
  "122312",
  "132212",
  "221213",
  "221312",
  "231212",
  "112232",
  "122132",
  "122231",
  "113222",
  "123122",
  "123221",
  "223211",
  "221132",
  "221231",
  "213212",
  "223112",
  "312131",
  "311222",
  "321122",
  "321221",
  "312212",
  "322112",
  "322211",
  "212123",
  "212321",
  "232121",
  "111323",
  "131123",
  "131321",
  "112313",
  "132113",
  "132311",
  "211313",
  "231113",
  "231311",
  "112133",
  "112331",
  "132131",
  "113123",
  "113321",
  "133121",
  "313121",
  "211331",
  "231131",
  "213113",
  "213311",
  "213131",
  "311123",
  "311321",
  "331121",
  "312113",
  "312311",
  "332111",
  "314111",
  "221411",
  "431111",
  "111224",
  "111422",
  "121124",
  "121421",
  "141122",
  "141221",
  "112214",
  "112412",
  "122114",
  "122411",
  "142112",
  "142211",
  "241211",
  "221114",
  "413111",
  "241112",
  "134111",
  "111242",
  "121142",
  "121241",
  "114212",
  "124112",
  "124211",
  "411212",
  "421112",
  "421211",
  "212141",
  "214121",
  "412121",
  "111143",
  "111341",
  "131141",
  "114113",
  "114311",
  "411113",
  "411311",
  "113141",
  "114131",
  "311141",
  "411131",
  "211412",
  "211214",
  "211232",
  "2331112",
]

const START_A = 103
const START_B = 104
const START_C = 105
const CODE_A = 101
const CODE_B = 100
const CODE_C = 99
const STOP = 106

function widthsToModules(widths: string, startWithBar = true): number[] {
  const out: number[] = []
  let bar = startWithBar
  for (const w of widths) {
    for (let i = 0; i < Number(w); i++) out.push(bar ? 1 : 0)
    bar = !bar
  }
  return out
}

function digitRun(s: string, from: number): number {
  let i = from
  while (i < s.length && s[i] >= "0" && s[i] <= "9") i++
  return i - from
}

export function encodeCode128(text: string): BarcodeResult {
  if (!text) throw new Error("Enter text to encode")
  for (const ch of text) {
    const c = ch.charCodeAt(0)
    if (ch.length > 1 || c > 127) {
      throw new Error(
        `'${ch}' is outside ASCII; Code 128 encodes characters 0–127 only`
      )
    }
  }
  const values: number[] = []
  let set: "A" | "B" | "C"
  const leadingDigits = digitRun(text, 0)
  if (
    leadingDigits >= 4 ||
    (leadingDigits === text.length &&
      leadingDigits >= 2 &&
      leadingDigits % 2 === 0)
  ) {
    set = "C"
    values.push(START_C)
  } else if (text.charCodeAt(0) < 32) {
    set = "A"
    values.push(START_A)
  } else {
    set = "B"
    values.push(START_B)
  }
  let i = 0
  while (i < text.length) {
    if (set === "C") {
      if (digitRun(text, i) >= 2) {
        values.push(Number(text.slice(i, i + 2)))
        i += 2
        continue
      }
      const next = text.charCodeAt(i)
      set = next < 32 ? "A" : "B"
      values.push(set === "A" ? CODE_A : CODE_B)
      continue
    }
    const run = digitRun(text, i)
    const atEnd = i + run === text.length
    if ((run >= 4 && atEnd && run % 2 === 0) || run >= 6) {
      if (run % 2 === 1) {
        values.push(text.charCodeAt(i) - 32)
        i++
      }
      set = "C"
      values.push(CODE_C)
      continue
    }
    const code = text.charCodeAt(i)
    if (set === "B" && code < 32) {
      set = "A"
      values.push(CODE_A)
    } else if (set === "A" && code >= 96) {
      set = "B"
      values.push(CODE_B)
    }
    values.push(set === "A" ? (code < 32 ? code + 64 : code - 32) : code - 32)
    i++
  }
  const checksum =
    values.reduce((sum, v, idx) => sum + v * (idx === 0 ? 1 : idx), 0) % 103
  values.push(checksum, STOP)
  const modules = values.flatMap((v) => widthsToModules(CODE128_PATTERNS[v]))
  return { format: "code128", modules, text }
}

const EAN_L = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
]
const EAN_G = [
  "0100111",
  "0110011",
  "0011011",
  "0100001",
  "0011101",
  "0111001",
  "0000101",
  "0010001",
  "0001001",
  "0010111",
]
const EAN_R = EAN_L.map((p) =>
  [...p].map((b) => (b === "1" ? "0" : "1")).join("")
)
const EAN_PARITY = [
  "LLLLLL",
  "LLGLGG",
  "LLGGLG",
  "LLGGGL",
  "LGLLGG",
  "LGGLLG",
  "LGGGLL",
  "LGLGLG",
  "LGLGGL",
  "LGGLGL",
]

export function gtinCheck(payload: string): string {
  let sum = 0
  payload
    .split("")
    .reverse()
    .forEach((d, i) => (sum += Number(d) * (i % 2 === 0 ? 3 : 1)))
  return String((10 - (sum % 10)) % 10)
}

function bitsToModules(bits: string): number[] {
  return [...bits].map((b) => (b === "1" ? 1 : 0))
}

function normalizeGtin(
  raw: string,
  length: number,
  label: string
): { full: string; check: string } {
  const digits = raw.replace(/[\s-]/g, "")
  if (!/^\d+$/.test(digits)) throw new Error(`${label} accepts digits only`)
  if (digits.length === length - 1) {
    const check = gtinCheck(digits)
    return { full: digits + check, check }
  }
  if (digits.length === length) {
    const check = gtinCheck(digits.slice(0, -1))
    if (check !== digits.slice(-1)) {
      throw new Error(`Check digit should be ${check}, not ${digits.slice(-1)}`)
    }
    return { full: digits, check }
  }
  throw new Error(
    `${label} needs ${length - 1} digits (check digit added) or ${length} digits`
  )
}

export function encodeEan13(raw: string): BarcodeResult {
  const { full, check } = normalizeGtin(raw, 13, "EAN-13")
  const parity = EAN_PARITY[Number(full[0])]
  let bits = "101"
  for (let i = 1; i <= 6; i++) {
    const d = Number(full[i])
    bits += parity[i - 1] === "L" ? EAN_L[d] : EAN_G[d]
  }
  bits += "01010"
  for (let i = 7; i <= 12; i++) bits += EAN_R[Number(full[i])]
  bits += "101"
  return {
    format: "ean13",
    modules: bitsToModules(bits),
    text: full,
    checkDigit: check,
  }
}

export function encodeUpcA(raw: string): BarcodeResult {
  const digits = raw.replace(/[\s-]/g, "")
  const { full, check } = normalizeGtin(digits, 12, "UPC-A")
  const ean = encodeEan13(`0${full}`)
  return { format: "upca", modules: ean.modules, text: full, checkDigit: check }
}

export function encodeEan8(raw: string): BarcodeResult {
  const { full, check } = normalizeGtin(raw, 8, "EAN-8")
  let bits = "101"
  for (let i = 0; i < 4; i++) bits += EAN_L[Number(full[i])]
  bits += "01010"
  for (let i = 4; i < 8; i++) bits += EAN_R[Number(full[i])]
  bits += "101"
  return {
    format: "ean8",
    modules: bitsToModules(bits),
    text: full,
    checkDigit: check,
  }
}

export const CODE39_PATTERNS: Record<string, string> = {
  "0": "nnnwwnwnn",
  "1": "wnnwnnnnw",
  "2": "nnwwnnnnw",
  "3": "wnwwnnnnn",
  "4": "nnnwwnnnw",
  "5": "wnnwwnnnn",
  "6": "nnwwwnnnn",
  "7": "nnnwnnwnw",
  "8": "wnnwnnwnn",
  "9": "nnwwnnwnn",
  A: "wnnnnwnnw",
  B: "nnwnnwnnw",
  C: "wnwnnwnnn",
  D: "nnnnwwnnw",
  E: "wnnnwwnnn",
  F: "nnwnwwnnn",
  G: "nnnnnwwnw",
  H: "wnnnnwwnn",
  I: "nnwnnwwnn",
  J: "nnnnwwwnn",
  K: "wnnnnnnww",
  L: "nnwnnnnww",
  M: "wnwnnnnwn",
  N: "nnnnwnnww",
  O: "wnnnwnnwn",
  P: "nnwnwnnwn",
  Q: "nnnnnnwww",
  R: "wnnnnnwwn",
  S: "nnwnnnwwn",
  T: "nnnnwnwwn",
  U: "wwnnnnnnw",
  V: "nwwnnnnnw",
  W: "wwwnnnnnn",
  X: "nwnnwnnnw",
  Y: "wwnnwnnnn",
  Z: "nwwnwnnnn",
  "-": "nwnnnnwnw",
  ".": "wwnnnnwnn",
  " ": "nwwnnnwnn",
  "*": "nwnnwnwnn",
  $: "nwnwnwnnn",
  "/": "nwnwnnnwn",
  "+": "nwnnnwnwn",
  "%": "nnnwnwnwn",
}

const CODE39_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%"

function nwToModules(pattern: string, wide = 3, startWithBar = true): number[] {
  const out: number[] = []
  let bar = startWithBar
  for (const p of pattern) {
    const width = p === "w" ? wide : 1
    for (let i = 0; i < width; i++) out.push(bar ? 1 : 0)
    bar = !bar
  }
  return out
}

export function encodeCode39(raw: string, withCheck = false): BarcodeResult {
  const text = raw.toUpperCase()
  if (!text) throw new Error("Enter text to encode")
  for (const ch of text) {
    if (!(ch in CODE39_PATTERNS) || ch === "*") {
      throw new Error(
        `'${ch}' is not in the Code 39 set (0–9, A–Z, space, - . $ / + %)`
      )
    }
  }
  let payload = text
  let check: string | undefined
  if (withCheck) {
    const sum = [...text].reduce((s, ch) => s + CODE39_CHARS.indexOf(ch), 0)
    check = CODE39_CHARS[sum % 43]
    payload += check
  }
  const modules: number[] = []
  const chars = `*${payload}*`
  ;[...chars].forEach((ch, idx) => {
    modules.push(...nwToModules(CODE39_PATTERNS[ch]))
    if (idx < chars.length - 1) modules.push(0)
  })
  return { format: "code39", modules, text: payload, checkDigit: check }
}

const ITF_PATTERNS = [
  "nnwwn",
  "wnnnw",
  "nwnnw",
  "wwnnn",
  "nnwnw",
  "wnwnn",
  "nwwnn",
  "nnnww",
  "wnnwn",
  "nwnwn",
]

export function encodeItf(raw: string, withCheck = false): BarcodeResult {
  let digits = raw.replace(/[\s-]/g, "")
  if (!/^\d+$/.test(digits)) throw new Error("ITF accepts digits only")
  let check: string | undefined
  if (withCheck) {
    check = gtinCheck(digits)
    digits += check
  }
  if (digits.length % 2 === 1) digits = `0${digits}`
  const modules = nwToModules("nnnn")
  for (let i = 0; i < digits.length; i += 2) {
    const bars = ITF_PATTERNS[Number(digits[i])]
    const spaces = ITF_PATTERNS[Number(digits[i + 1])]
    let interleaved = ""
    for (let k = 0; k < 5; k++) interleaved += bars[k] + spaces[k]
    modules.push(...nwToModules(interleaved))
  }
  modules.push(...nwToModules("wnn"))
  return { format: "itf", modules, text: digits, checkDigit: check }
}

export function encodeBarcode(
  format: BarcodeFormat,
  text: string,
  withCheck = false
): BarcodeResult {
  switch (format) {
    case "code128":
      return encodeCode128(text)
    case "ean13":
      return encodeEan13(text)
    case "upca":
      return encodeUpcA(text)
    case "ean8":
      return encodeEan8(text)
    case "code39":
      return encodeCode39(text, withCheck)
    case "itf":
      return encodeItf(text, withCheck)
  }
}

export interface BarcodeSvgOptions {
  moduleWidth?: number
  height?: number
  quietZone?: number
  showText?: boolean
  foreground?: string
  background?: string
  fontSize?: number
}

function escapeXmlText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

export function barcodeToSvg(
  result: BarcodeResult,
  options: BarcodeSvgOptions = {}
): string {
  const mw = options.moduleWidth ?? 2
  const height = options.height ?? 80
  const quiet = (options.quietZone ?? 10) * mw
  const fg = options.foreground ?? "#000000"
  const bg = options.background ?? "#ffffff"
  const fontSize = options.fontSize ?? 14
  const textHeight = options.showText === false ? 0 : fontSize + 6
  const width = result.modules.length * mw + quiet * 2
  const rects: string[] = []
  let i = 0
  while (i < result.modules.length) {
    if (result.modules[i] === 1) {
      let j = i
      while (j < result.modules.length && result.modules[j] === 1) j++
      rects.push(
        `<rect x="${quiet + i * mw}" y="0" width="${(j - i) * mw}" height="${height}"/>`
      )
      i = j
    } else i++
  }
  const label =
    options.showText === false
      ? ""
      : `<text x="${width / 2}" y="${height + fontSize + 2}" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="${fontSize}" fill="${fg}">${escapeXmlText(result.text)}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height + textHeight}" viewBox="0 0 ${width} ${height + textHeight}"><rect width="100%" height="100%" fill="${bg}"/><g fill="${fg}">${rects.join("")}</g>${label}</svg>`
}
