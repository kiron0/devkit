import { fireEvent, render, screen } from "@testing-library/react"

import { generateSlug } from "@/lib/tools/dev-tools"
import { SlugGenerator } from "@/components/tools/slug-generator"

describe("SlugGenerator", () => {
  test("transliterates accents, converts '&', strips stop words, and handles multi-line titles", () => {
    render(<SlugGenerator />)

    const output = screen.getByLabelText(
      "Generated Slugs"
    ) as HTMLTextAreaElement
    expect(output.value).toContain(
      "cafe-and-bakery-whats-new-in-the-city-of-lights"
    )
    expect(output.value).toContain("building-a-fast-rest-api-in-2026")

    fireEvent.click(screen.getByLabelText(/Remove Stop Words/i))
    expect(output.value).toContain("cafe-bakery-whats-new-city-lights")

    expect(
      generateSlug("Custom Separator Check", {
        separator: "_",
        lowercase: false,
        maxLength: 16,
      })
    ).toBe("Custom_Separator")
  })
})
