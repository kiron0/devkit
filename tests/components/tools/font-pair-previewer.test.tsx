import { fireEvent, render, screen } from "@testing-library/react"

import { FontPairPreviewer } from "@/components/tools/font-pair-previewer"

describe("FontPairPreviewer", () => {
  test("switches curated heading/body font pairings and updates exported CSS variables", () => {
    const { container } = render(<FontPairPreviewer />)

    expect(screen.getByTestId("pair-heading").style.fontFamily).toContain(
      "Playfair Display"
    )
    expect(screen.getByTestId("pair-body").style.fontFamily).toContain("Inter")

    fireEvent.click(screen.getByRole("button", { name: "Technical Docs" }))
    expect(screen.getByTestId("pair-heading").style.fontFamily).toContain(
      "Onest"
    )
    expect(screen.getByTestId("pair-body").style.fontFamily).toContain(
      "JetBrains Mono"
    )
    expect(container.querySelector("pre")?.textContent).toContain(
      "--font-body:"
    )
  })
})
