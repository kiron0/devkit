import { colorUtils } from "@/utils/colors"

describe("colorUtils", () => {
  test("hexToRgb parses valid 6-digit hex with or without # and rejects invalid input", () => {
    expect(colorUtils.hexToRgb("#e86f1c")).toEqual({ r: 232, g: 111, b: 28 })
    expect(colorUtils.hexToRgb("FFFFFF")).toEqual({ r: 255, g: 255, b: 255 })
    expect(colorUtils.hexToRgb("#000000")).toEqual({ r: 0, g: 0, b: 0 })
    expect(colorUtils.hexToRgb("#fff")).toBeNull()
    expect(colorUtils.hexToRgb("zzzzzz")).toBeNull()
  })

  test("rgbToHex clamps channel values and formats lowercase hex", () => {
    expect(colorUtils.rgbToHex(232, 111, 28)).toBe("#e86f1c")
    expect(colorUtils.rgbToHex(-10, 300, 12.6)).toBe("#00ff0d")
  })

  test("rgbToHsl and hslToRgb round-trip primary and neutral colors", () => {
    expect(colorUtils.rgbToHsl(255, 0, 0)).toEqual({ h: 0, s: 100, l: 50 })
    expect(colorUtils.rgbToHsl(0, 255, 0)).toEqual({ h: 120, s: 100, l: 50 })
    expect(colorUtils.rgbToHsl(128, 128, 128)).toEqual({ h: 0, s: 0, l: 50 })

    expect(colorUtils.hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 })
    expect(colorUtils.hslToRgb(240, 100, 50)).toEqual({ r: 0, g: 0, b: 255 })
    expect(colorUtils.hslToRgb(0, 0, 100)).toEqual({ r: 255, g: 255, b: 255 })
  })

  test("rgbToHsv computes hue, saturation, value accurately", () => {
    expect(colorUtils.rgbToHsv(0, 0, 0)).toEqual({ h: 0, s: 0, v: 0 })
    expect(colorUtils.rgbToHsv(255, 255, 0)).toEqual({ h: 60, s: 100, v: 100 })
  })

  test("rgbToOklch and oklchToRgb return bounded coordinates", () => {
    const oklch = colorUtils.rgbToOklch(232, 111, 28)
    expect(oklch.l).toBeGreaterThan(0)
    expect(oklch.l).toBeLessThanOrEqual(1)
    expect(oklch.c).toBeGreaterThan(0)
    expect(oklch.h).toBeGreaterThanOrEqual(0)
    expect(oklch.h).toBeLessThan(360)

    const back = colorUtils.oklchToRgb(0.7, 0.15, 45)
    expect(back.r).toBeGreaterThanOrEqual(0)
    expect(back.r).toBeLessThanOrEqual(255)
    expect(back.g).toBeGreaterThanOrEqual(0)
    expect(back.g).toBeLessThanOrEqual(255)
    expect(back.b).toBeGreaterThanOrEqual(0)
    expect(back.b).toBeLessThanOrEqual(255)
  })
})
