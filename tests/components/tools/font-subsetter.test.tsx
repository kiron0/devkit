import { fireEvent, render, screen } from "@testing-library/react"

import { FontSubsetter } from "@/components/tools/font-subsetter"

describe("FontSubsetter", () => {
  test("deduplicates codepoints and collapses contiguous ranges into CSS unicode-range", () => {
    const { container } = render(<FontSubsetter />)

    expect(screen.getByTestId("fsub-count")).toHaveTextContent(
      "12 unique glyphs"
    )
    const rangeInput = screen.getByLabelText(
      "Collapsed CSS unicode-range"
    ) as HTMLInputElement
    // 0123 -> U+0030-0033, ABCD -> U+0041-0044, abcd -> U+0061-0064
    expect(rangeInput.value).toBe("U+0030-0033, U+0041-0044, U+0061-0064")

    fireEvent.change(screen.getByLabelText("Characters to Retain"), {
      target: { value: "AAABBB" },
    })
    expect(screen.getByTestId("fsub-count")).toHaveTextContent(
      "2 unique glyphs"
    )
    expect(container.querySelector("pre")?.textContent).toContain("U+0041-0042")
  })
})
