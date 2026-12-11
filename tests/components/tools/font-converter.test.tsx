import { fireEvent, render, screen } from "@testing-library/react"

import {
  buildMinimalSampleTtf,
  convertSfntToWoff,
  convertWoffToSfnt,
  parseFontBinary,
} from "@/lib/tools/font-tools"
import { FontConverter } from "@/components/tools/font-converter"

describe("FontConverter", () => {
  test("wraps TTF SFNT tables into WOFF ('wOFF') and unwraps cleanly back to TTF", () => {
    const sample = buildMinimalSampleTtf("RoundTrip Sans")
    const woff = convertSfntToWoff(sample)
    expect(String.fromCharCode(...woff.slice(0, 4))).toBe("wOFF")

    const unwrapped = convertWoffToSfnt(woff)
    const parsed = parseFontBinary(unwrapped)
    expect(parsed.valid).toBe(true)
    expect(parsed.format).toBe("TTF")
    expect(parsed.names.family).toBe("RoundTrip Sans")

    render(<FontConverter />)
    expect(screen.getByTestId("fc-src-badge")).toHaveTextContent("TTF")
    expect(screen.getByTestId("fc-out-badge")).toHaveTextContent("WOFF")

    fireEvent.click(screen.getByRole("button", { name: /Convert Font/i }))
    expect(screen.getByTestId("fc-out-badge")).toHaveTextContent("WOFF")
  })
})
