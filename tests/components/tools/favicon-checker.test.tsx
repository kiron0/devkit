import { fireEvent, render, screen } from "@testing-library/react"

import { FaviconChecker } from "@/components/tools/favicon-checker"

describe("FaviconChecker", () => {
  test("audits <head> icon tags, scores completeness, and suggests missing link snippets", () => {
    const { container } = render(<FaviconChecker />)

    expect(screen.getByText("Score: 60%")).toBeInTheDocument()
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      '<link rel="icon" href="/icon.svg"'
    )

    fireEvent.change(
      screen.getByPlaceholderText(/Paste your <head> HTML tags/i),
      {
        target: {
          value:
            '<link rel="icon" href="/favicon.ico"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/a.png"><link rel="manifest" href="/m.json"><meta name="theme-color" content="#000">',
        },
      }
    )
    expect(screen.getByText("Score: 100%")).toBeInTheDocument()
  })
})
