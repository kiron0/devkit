export interface UnitDef {
  id: string
  label: string
  symbol: string
  /** Factor to convert 1 unit -> base SI unit */
  factor: number
}

export interface UnitCategoryDef {
  id: string
  label: string
  baseUnit: string
  units: UnitDef[]
}

export const GENERAL_UNIT_CATEGORIES: UnitCategoryDef[] = [
  {
    id: "length",
    label: "Length",
    baseUnit: "m",
    units: [
      { id: "mm", label: "Millimeter", symbol: "mm", factor: 0.001 },
      { id: "cm", label: "Centimeter", symbol: "cm", factor: 0.01 },
      { id: "m", label: "Meter", symbol: "m", factor: 1 },
      { id: "km", label: "Kilometer", symbol: "km", factor: 1000 },
      { id: "in", label: "Inch", symbol: "in", factor: 0.0254 },
      { id: "ft", label: "Foot", symbol: "ft", factor: 0.3048 },
      { id: "yd", label: "Yard", symbol: "yd", factor: 0.9144 },
      { id: "mi", label: "Mile", symbol: "mi", factor: 1609.344 },
      { id: "nmi", label: "Nautical Mile", symbol: "nmi", factor: 1852 },
    ],
  },
  {
    id: "area",
    label: "Area",
    baseUnit: "m²",
    units: [
      { id: "sqmm", label: "Square Millimeter", symbol: "mm²", factor: 1e-6 },
      { id: "sqcm", label: "Square Centimeter", symbol: "cm²", factor: 1e-4 },
      { id: "sqm", label: "Square Meter", symbol: "m²", factor: 1 },
      { id: "ha", label: "Hectare", symbol: "ha", factor: 10000 },
      { id: "sqkm", label: "Square Kilometer", symbol: "km²", factor: 1e6 },
      { id: "sqft", label: "Square Foot", symbol: "ft²", factor: 0.09290304 },
      { id: "acre", label: "Acre", symbol: "ac", factor: 4046.8564224 },
      {
        id: "sqmi",
        label: "Square Mile",
        symbol: "mi²",
        factor: 2589988.110336,
      },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    baseUnit: "L",
    units: [
      { id: "ml", label: "Milliliter", symbol: "mL", factor: 0.001 },
      { id: "l", label: "Liter", symbol: "L", factor: 1 },
      { id: "m3", label: "Cubic Meter", symbol: "m³", factor: 1000 },
      {
        id: "tsp",
        label: "US Teaspoon",
        symbol: "tsp",
        factor: 0.00492892159375,
      },
      {
        id: "tbsp",
        label: "US Tablespoon",
        symbol: "tbsp",
        factor: 0.01478676478125,
      },
      {
        id: "floz",
        label: "US Fluid Ounce",
        symbol: "fl oz",
        factor: 0.0295735295625,
      },
      { id: "cup", label: "US Cup", symbol: "cup", factor: 0.2365882365 },
      { id: "pt", label: "US Pint", symbol: "pt", factor: 0.473176473 },
      { id: "gal", label: "US Gallon", symbol: "gal", factor: 3.785411784 },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    baseUnit: "m/s",
    units: [
      { id: "mps", label: "Meters per second", symbol: "m/s", factor: 1 },
      {
        id: "kmh",
        label: "Kilometers per hour",
        symbol: "km/h",
        factor: 1 / 3.6,
      },
      { id: "mph", label: "Miles per hour", symbol: "mph", factor: 0.44704 },
      { id: "kn", label: "Knot", symbol: "kn", factor: 0.5144444444 },
      { id: "fts", label: "Feet per second", symbol: "ft/s", factor: 0.3048 },
    ],
  },
  {
    id: "digital",
    label: "Digital Storage",
    baseUnit: "B",
    units: [
      { id: "b", label: "Bit", symbol: "bit", factor: 0.125 },
      { id: "B", label: "Byte", symbol: "B", factor: 1 },
      { id: "KB", label: "Kilobyte (1000)", symbol: "KB", factor: 1000 },
      { id: "KiB", label: "Kibibyte (1024)", symbol: "KiB", factor: 1024 },
      { id: "MB", label: "Megabyte (10⁶)", symbol: "MB", factor: 1e6 },
      { id: "MiB", label: "Mebibyte (1024²)", symbol: "MiB", factor: 1048576 },
      { id: "GB", label: "Gigabyte (10⁹)", symbol: "GB", factor: 1e9 },
      {
        id: "GiB",
        label: "Gibibyte (1024³)",
        symbol: "GiB",
        factor: 1073741824,
      },
      { id: "TB", label: "Terabyte (10¹²)", symbol: "TB", factor: 1e12 },
    ],
  },
  {
    id: "pressure",
    label: "Pressure",
    baseUnit: "Pa",
    units: [
      { id: "pa", label: "Pascal", symbol: "Pa", factor: 1 },
      { id: "kpa", label: "Kilopascal", symbol: "kPa", factor: 1000 },
      { id: "bar", label: "Bar", symbol: "bar", factor: 100000 },
      {
        id: "psi",
        label: "Pound per sq inch",
        symbol: "psi",
        factor: 6894.757293168,
      },
      {
        id: "atm",
        label: "Standard Atmosphere",
        symbol: "atm",
        factor: 101325,
      },
    ],
  },
  {
    id: "energy",
    label: "Energy",
    baseUnit: "J",
    units: [
      { id: "j", label: "Joule", symbol: "J", factor: 1 },
      { id: "kj", label: "Kilojoule", symbol: "kJ", factor: 1000 },
      { id: "cal", label: "Calorie", symbol: "cal", factor: 4.184 },
      { id: "kcal", label: "Kilocalorie", symbol: "kcal", factor: 4184 },
      { id: "wh", label: "Watt-hour", symbol: "Wh", factor: 3600 },
      { id: "kwh", label: "Kilowatt-hour", symbol: "kWh", factor: 3600000 },
    ],
  },
]

export const ANGLE_UNITS: UnitDef[] = [
  { id: "deg", label: "Degree", symbol: "°", factor: 1 },
  { id: "rad", label: "Radian", symbol: "rad", factor: 180 / Math.PI },
  { id: "grad", label: "Gradian", symbol: "grad", factor: 0.9 },
  { id: "turn", label: "Turn", symbol: "turn", factor: 360 },
  { id: "arcmin", label: "Arcminute", symbol: "′", factor: 1 / 60 },
  { id: "arcsec", label: "Arcsecond", symbol: "″", factor: 1 / 3600 },
]

export const WEIGHT_UNITS: UnitDef[] = [
  { id: "mg", label: "Milligram", symbol: "mg", factor: 1e-6 },
  { id: "g", label: "Gram", symbol: "g", factor: 0.001 },
  { id: "kg", label: "Kilogram", symbol: "kg", factor: 1 },
  { id: "t", label: "Metric Ton", symbol: "t", factor: 1000 },
  { id: "oz", label: "Ounce", symbol: "oz", factor: 0.028349523125 },
  { id: "lb", label: "Pound", symbol: "lb", factor: 0.45359237 },
  { id: "st", label: "Stone", symbol: "st", factor: 6.35029318 },
  { id: "ct", label: "Carat", symbol: "ct", factor: 0.0002 },
]

export const TIME_UNITS: UnitDef[] = [
  { id: "ns", label: "Nanosecond", symbol: "ns", factor: 1e-9 },
  { id: "us", label: "Microsecond", symbol: "µs", factor: 1e-6 },
  { id: "ms", label: "Millisecond", symbol: "ms", factor: 0.001 },
  { id: "s", label: "Second", symbol: "s", factor: 1 },
  { id: "min", label: "Minute", symbol: "min", factor: 60 },
  { id: "h", label: "Hour", symbol: "h", factor: 3600 },
  { id: "d", label: "Day", symbol: "d", factor: 86400 },
  { id: "wk", label: "Week", symbol: "wk", factor: 604800 },
  { id: "mo", label: "Month (avg 30.44d)", symbol: "mo", factor: 2629800 },
  { id: "yr", label: "Year (365.25d)", symbol: "yr", factor: 31557600 },
]

export type TempUnitId = "C" | "F" | "K" | "R"

export interface TempUnitDef {
  id: TempUnitId
  label: string
  symbol: string
}

export const TEMPERATURE_UNITS: TempUnitDef[] = [
  { id: "C", label: "Celsius", symbol: "°C" },
  { id: "F", label: "Fahrenheit", symbol: "°F" },
  { id: "K", label: "Kelvin", symbol: "K" },
  { id: "R", label: "Rankine", symbol: "°R" },
]

export function convertByUnits(
  value: number,
  fromId: string,
  toId: string,
  units: UnitDef[]
): number {
  const from = units.find((u) => u.id === fromId)
  const to = units.find((u) => u.id === toId)
  if (!from || !to || !Number.isFinite(value)) return 0
  return (value * from.factor) / to.factor
}

export function convertTemperature(
  value: number,
  from: TempUnitId,
  to: TempUnitId
): number {
  if (!Number.isFinite(value)) return 0
  let celsius: number
  switch (from) {
    case "C":
      celsius = value
      break
    case "F":
      celsius = ((value - 32) * 5) / 9
      break
    case "K":
      celsius = value - 273.15
      break
    case "R":
      celsius = ((value - 491.67) * 5) / 9
      break
  }

  switch (to) {
    case "C":
      return celsius
    case "F":
      return (celsius * 9) / 5 + 32
    case "K":
      return celsius + 273.15
    case "R":
      return ((celsius + 273.15) * 9) / 5
  }
}

export function formatConvertedNumber(num: number): string {
  if (!Number.isFinite(num)) return "0"
  if (Object.is(num, -0) || Math.abs(num) < 1e-12) return "0"
  const abs = Math.abs(num)
  if (abs >= 1e9 || abs < 1e-5) {
    return Number(num.toPrecision(6)).toString()
  }
  return Number(num.toFixed(6)).toString()
}
