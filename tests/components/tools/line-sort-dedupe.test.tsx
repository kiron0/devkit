import { fireEvent, render, screen } from "@testing-library/react"

import { LineSortDedupe } from "@/components/tools/line-sort-dedupe"

describe("LineSortDedupe", () => {
  test("sorts naturally, deduplicates case-insensitively, removes blanks, and applies prefix/suffix", () => {
    render(<LineSortDedupe />)

    const output = screen.getByPlaceholderText(
      "Sorted lines will appear here..."
    ) as HTMLTextAreaElement

    // Default sample with natural numeric sort + case-insensitive dedupe + drop blank
    expect(output.value).toBe("Apple\nitem-1\nitem-2\nitem-10")
    expect(screen.getByText("Duplicates Removed: 2")).toBeInTheDocument()

    // Case-sensitive toggle retains both Apple & apple
    fireEvent.click(screen.getByLabelText("Case Sensitive"))
    expect(screen.getByText("Duplicates Removed: 1")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Line Prefix"), {
      target: { value: "- " },
    })
    expect(output.value.startsWith("- ")).toBe(true)
  })
})
