import { fireEvent, render, screen } from "@testing-library/react"

import { TextDelimiter } from "@/components/tools/text-delimiter"

describe("TextDelimiter", () => {
  test("joins newline lists with quotes and handles CSV-aware comma splitting", () => {
    render(<TextDelimiter />)

    const output = screen.getByPlaceholderText(
      "Joined output will appear here..."
    ) as HTMLTextAreaElement

    expect(output.value).toBe("'alice', 'bob', 'charlie', 'dana'")
    expect(screen.getByText("Items: 4")).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole("combobox")[0])
    fireEvent.click(screen.getByRole("option", { name: "Comma (,)" }))
    fireEvent.click(screen.getByRole("button", { name: /Sample CSV/i }))

    expect(screen.getByText("Items: 3")).toBeInTheDocument()
    expect(output.value).toBe("'alpha, one', 'beta', 'gamma'")
  })
})
