import { describeCron, isValidField, presets } from "@/utils/cron"

describe("cron utils", () => {
  test("describeCron handles common special expressions", () => {
    expect(describeCron("*", "*", "*", "*", "*")).toBe("Every minute")
    expect(describeCron("*/5", "*", "*", "*", "*")).toBe("Every 5 minutes")
    expect(describeCron("*/15", "*", "*", "*", "*")).toBe("Every 15 minutes")
    expect(describeCron("15", "*", "*", "*", "*")).toBe(
      "Every hour at minute 15"
    )
    expect(describeCron("30", "14", "*", "*", "*")).toBe("Every day at 14:30")
    expect(describeCron("0", "0", "*", "*", "*")).toBe("Every day at 00:00")
    expect(describeCron("0", "9", "*", "*", "1-5")).toBe("Weekdays at 09:00")
    expect(describeCron("0", "0", "*", "*", "0")).toBe(
      "Every Sunday at midnight"
    )
    expect(describeCron("0", "0", "1", "*", "*")).toBe(
      "Every month on the 1st at midnight"
    )
  })

  test("describeCron handles lists, ranges, and step expressions", () => {
    const desc = describeCron("0,30", "9-17", "*", "6", "1,3,5")
    expect(desc).toContain("minutes 0, 30")
    expect(desc).toContain("hours 9 to 17")
    expect(desc).toContain("month 6")
    expect(desc).toContain("ons Monday, Wednesday, Friday")

    expect(describeCron("*/10", "*", "*", "*", "*")).toContain(
      "Every 10 minutes"
    )
  })

  test("isValidField validates cron field syntax", () => {
    expect(isValidField("*")).toBe(true)
    expect(isValidField("15")).toBe(true)
    expect(isValidField("1-5")).toBe(true)
    expect(isValidField("1,3,5")).toBe(true)
    expect(isValidField("*/5")).toBe(true)
    expect(isValidField("1-10/2")).toBe(true)

    expect(isValidField("")).toBe(false)
    expect(isValidField("abc")).toBe(false)
    expect(isValidField("1-")).toBe(false)
  })

  test("presets all contain valid 5-field cron parts", () => {
    expect(presets.length).toBeGreaterThanOrEqual(8)
    for (const p of presets) {
      expect(isValidField(p.m)).toBe(true)
      expect(isValidField(p.h)).toBe(true)
      expect(isValidField(p.dom)).toBe(true)
      expect(isValidField(p.mon)).toBe(true)
      expect(isValidField(p.dow)).toBe(true)
      expect(describeCron(p.m, p.h, p.dom, p.mon, p.dow)).toBeTruthy()
    }
  })
})
