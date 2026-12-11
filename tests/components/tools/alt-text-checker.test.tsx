import { fireEvent, render, screen } from "@testing-library/react"

import { AltTextChecker } from "@/components/tools/alt-text-checker"

describe("AltTextChecker", () => {
  test("classifies good, decorative, missing, and generic image alt attributes", () => {
    render(<AltTextChecker />)

    expect(screen.getByText("Images: 4")).toBeInTheDocument()
    expect(screen.getByText("Score: 50%")).toBeInTheDocument()
    expect(screen.getByText("missing")).toBeInTheDocument()
    expect(screen.getByText("decorative")).toBeInTheDocument()
    expect(screen.getByText("generic")).toBeInTheDocument()
    expect(screen.getByText("good")).toBeInTheDocument()

    fireEvent.change(
      screen.getByPlaceholderText(/Paste HTML containing <img>/i),
      {
        target: { value: '<img src="/ok.png" alt="Clear chart photo" />' },
      }
    )
    expect(screen.getByText("Score: 100%")).toBeInTheDocument()
  })
})
