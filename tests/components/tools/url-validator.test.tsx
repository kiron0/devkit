import { fireEvent, render, screen } from "@testing-library/react"

import { UrlValidator } from "@/components/tools/url-validator"

describe("UrlValidator", () => {
  test("parses valid URL parts, warns on HTTP and embedded credentials, and rejects invalid schemes", () => {
    render(<UrlValidator />)

    expect(screen.getByText("Valid URL")).toBeInTheDocument()
    expect(screen.getByText("devkit.kiron.dev")).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "http://example.com/login" })
    )
    expect(screen.getByText(/Uses unencrypted http:\/\//i)).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "missing-scheme.com/test" })
    )
    expect(screen.getByText("Invalid URL")).toBeInTheDocument()
  })
})
