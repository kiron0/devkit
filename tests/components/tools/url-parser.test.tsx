import { fireEvent, render, screen } from "@testing-library/react"

import { UrlParser } from "@/components/tools/url-parser"

describe("UrlParser", () => {
  test("breaks down URL parts, highlights tracking params, and strips UTM/fbclid cleanly", () => {
    render(<UrlParser />)

    expect(screen.getByText("docs.example.com")).toBeInTheDocument()
    expect(screen.getByText("/api/v2/search")).toBeInTheDocument()
    expect(screen.getAllByText("tracking")).toHaveLength(2)

    fireEvent.click(
      screen.getByRole("button", { name: /Strip Tracking Params/i })
    )

    const input = screen.getByLabelText("Target URL") as HTMLInputElement
    expect(input.value).not.toContain("utm_source")
    expect(input.value).not.toContain("fbclid")
    expect(input.value).toContain("q=devkit")
    expect(input.value).toContain("#results")
  })
})
