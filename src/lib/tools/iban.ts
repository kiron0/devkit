export interface IbanCountry {
  code: string
  name: string
  length: number
  sepa: boolean
}

const COUNTRY_ROWS: Array<[string, string, number, boolean]> = [
  ["AD", "Andorra", 24, true],
  ["AE", "United Arab Emirates", 23, false],
  ["AL", "Albania", 28, false],
  ["AT", "Austria", 20, true],
  ["AZ", "Azerbaijan", 28, false],
  ["BA", "Bosnia and Herzegovina", 20, false],
  ["BE", "Belgium", 16, true],
  ["BG", "Bulgaria", 22, true],
  ["BH", "Bahrain", 22, false],
  ["BI", "Burundi", 27, false],
  ["BR", "Brazil", 29, false],
  ["BY", "Belarus", 28, false],
  ["CH", "Switzerland", 21, true],
  ["CR", "Costa Rica", 22, false],
  ["CY", "Cyprus", 28, true],
  ["CZ", "Czechia", 24, true],
  ["DE", "Germany", 22, true],
  ["DJ", "Djibouti", 27, false],
  ["DK", "Denmark", 18, true],
  ["DO", "Dominican Republic", 28, false],
  ["EE", "Estonia", 20, true],
  ["EG", "Egypt", 29, false],
  ["ES", "Spain", 24, true],
  ["FI", "Finland", 18, true],
  ["FK", "Falkland Islands", 18, false],
  ["FO", "Faroe Islands", 18, false],
  ["FR", "France", 27, true],
  ["GB", "United Kingdom", 22, true],
  ["GE", "Georgia", 22, false],
  ["GI", "Gibraltar", 23, true],
  ["GL", "Greenland", 18, false],
  ["GR", "Greece", 27, true],
  ["GT", "Guatemala", 28, false],
  ["HN", "Honduras", 28, false],
  ["HR", "Croatia", 21, true],
  ["HU", "Hungary", 28, true],
  ["IE", "Ireland", 22, true],
  ["IL", "Israel", 23, false],
  ["IQ", "Iraq", 23, false],
  ["IS", "Iceland", 26, true],
  ["IT", "Italy", 27, true],
  ["JO", "Jordan", 30, false],
  ["KW", "Kuwait", 30, false],
  ["KZ", "Kazakhstan", 20, false],
  ["LB", "Lebanon", 28, false],
  ["LC", "Saint Lucia", 32, false],
  ["LI", "Liechtenstein", 21, true],
  ["LT", "Lithuania", 20, true],
  ["LU", "Luxembourg", 20, true],
  ["LV", "Latvia", 21, true],
  ["LY", "Libya", 25, false],
  ["MC", "Monaco", 27, true],
  ["MD", "Moldova", 24, false],
  ["ME", "Montenegro", 22, false],
  ["MK", "North Macedonia", 19, false],
  ["MN", "Mongolia", 20, false],
  ["MR", "Mauritania", 27, false],
  ["MT", "Malta", 31, true],
  ["MU", "Mauritius", 30, false],
  ["NI", "Nicaragua", 28, false],
  ["NL", "Netherlands", 18, true],
  ["NO", "Norway", 15, true],
  ["OM", "Oman", 23, false],
  ["PK", "Pakistan", 24, false],
  ["PL", "Poland", 28, true],
  ["PS", "Palestine", 29, false],
  ["PT", "Portugal", 25, true],
  ["QA", "Qatar", 29, false],
  ["RO", "Romania", 24, true],
  ["RS", "Serbia", 22, false],
  ["RU", "Russia", 33, false],
  ["SA", "Saudi Arabia", 24, false],
  ["SC", "Seychelles", 31, false],
  ["SD", "Sudan", 18, false],
  ["SE", "Sweden", 24, true],
  ["SI", "Slovenia", 19, true],
  ["SK", "Slovakia", 24, true],
  ["SM", "San Marino", 27, true],
  ["SO", "Somalia", 23, false],
  ["ST", "Sao Tome and Principe", 25, false],
  ["SV", "El Salvador", 28, false],
  ["TL", "Timor-Leste", 23, false],
  ["TN", "Tunisia", 24, false],
  ["TR", "Turkey", 26, false],
  ["UA", "Ukraine", 29, false],
  ["VA", "Vatican City", 22, true],
  ["VG", "British Virgin Islands", 24, false],
  ["XK", "Kosovo", 20, false],
  ["YE", "Yemen", 30, false],
]

export const IBAN_COUNTRIES: Record<string, IbanCountry> = Object.fromEntries(
  COUNTRY_ROWS.map(([code, name, length, sepa]) => [
    code,
    { code, name, length, sepa },
  ])
)

export function normalizeIban(input: string): string {
  return input
    .replace(/^IBAN[:\s]*/i, "")
    .replace(/[\s.-]/g, "")
    .toUpperCase()
}

export function formatIban(iban: string): string {
  return (
    normalizeIban(iban)
      .match(/.{1,4}/g)
      ?.join(" ") ?? ""
  )
}

export function ibanMod97(rearranged: string): number {
  let remainder = 0
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0)
    const digits = code >= 65 && code <= 90 ? String(code - 55) : ch
    for (const d of digits) {
      remainder = (remainder * 10 + Number(d)) % 97
    }
  }
  return remainder
}

export interface IbanCheck {
  label: string
  pass: boolean
  detail: string
}

export interface IbanValidation {
  valid: boolean
  electronic: string
  formatted: string
  countryCode: string
  country: IbanCountry | null
  checkDigits: string
  bban: string
  expectedCheckDigits: string | null
  checks: IbanCheck[]
}

export function computeCheckDigits(countryCode: string, bban: string): string {
  const remainder = ibanMod97(`${bban}${countryCode}00`)
  return String(98 - remainder).padStart(2, "0")
}

export function validateIban(input: string): IbanValidation {
  const electronic = normalizeIban(input)
  const countryCode = electronic.slice(0, 2)
  const checkDigits = electronic.slice(2, 4)
  const bban = electronic.slice(4)
  const country = IBAN_COUNTRIES[countryCode] ?? null
  const checks: IbanCheck[] = []

  const charsetOk = /^[A-Z0-9]*$/.test(electronic)
  checks.push({
    label: "Characters",
    pass: charsetOk && electronic.length > 0,
    detail: charsetOk
      ? "Only A–Z and 0–9"
      : "Contains characters other than A–Z and 0–9",
  })

  const structureOk = /^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(electronic)
  checks.push({
    label: "Structure",
    pass: structureOk,
    detail: structureOk
      ? "Country code, 2 check digits, then BBAN"
      : "Expected 2 letters, 2 digits, then the account part",
  })

  checks.push({
    label: "Country",
    pass: !!country,
    detail: country
      ? `${country.name} (${country.code})`
      : `'${countryCode}' is not an IBAN country`,
  })

  const lengthOk = !!country && electronic.length === country.length
  checks.push({
    label: "Length",
    pass: lengthOk,
    detail: country
      ? `${electronic.length} of ${country.length} characters`
      : `${electronic.length} characters`,
  })

  let expectedCheckDigits: string | null = null
  let checksumOk = false
  if (structureOk && charsetOk) {
    expectedCheckDigits = computeCheckDigits(countryCode, bban)
    checksumOk = ibanMod97(`${bban}${countryCode}${checkDigits}`) === 1
  }
  checks.push({
    label: "Checksum (mod 97)",
    pass: checksumOk,
    detail: checksumOk
      ? "Remainder is 1"
      : expectedCheckDigits
        ? `Check digits should be ${expectedCheckDigits}, got ${checkDigits}`
        : "Cannot compute checksum",
  })

  return {
    valid: checks.every((c) => c.pass),
    electronic,
    formatted: formatIban(electronic),
    countryCode,
    country,
    checkDigits,
    bban,
    expectedCheckDigits,
    checks,
  }
}

export function buildIban(countryCode: string, bban: string): string {
  const cc = countryCode.toUpperCase()
  const clean = normalizeIban(bban)
  if (!/^[A-Z]{2}$/.test(cc)) throw new Error("Country code must be 2 letters")
  if (!/^[A-Z0-9]+$/.test(clean)) throw new Error("BBAN must be alphanumeric")
  return `${cc}${computeCheckDigits(cc, clean)}${clean}`
}
