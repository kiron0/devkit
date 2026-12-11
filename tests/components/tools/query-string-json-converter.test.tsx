import { fireEvent, render, screen } from "@testing-library/react"

import { QueryStringJsonConverter } from "@/components/tools/query-string-json-converter"

describe("QueryStringJsonConverter", () => {
  test("parses full URL query parameters with repeated keys and type coercion, and swaps back", () => {
    render(<QueryStringJsonConverter />)

    const output = screen.getByLabelText(
      "Converter Output"
    ) as HTMLTextAreaElement
    const parsed = JSON.parse(output.value)
    expect(parsed).toEqual({
      q: "mechanical keyboard",
      page: 2,
      inStock: true,
      tag: ["wireless", "rgb"],
    })

    fireEvent.click(screen.getByLabelText(/Coerce Numbers & Booleans/i))
    const rawParsed = JSON.parse(output.value)
    expect(rawParsed.page).toBe("2")
    expect(rawParsed.inStock).toBe("true")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    expect(output.value).toContain("q=mechanical+keyboard")
    expect(output.value).toContain("page=2")
  })
})
