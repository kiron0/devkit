import { fireEvent, render, screen } from "@testing-library/react"

import { HtmlMinifier } from "@/components/tools/html-minifier"

describe("HtmlMinifier", () => {
  test("minifies HTML tags and comments while preserving <pre> whitespace", () => {
    const { container } = render(<HtmlMinifier />)

    const out = container.querySelector("pre")?.textContent ?? ""
    expect(out).not.toContain("<!-- Header Banner -->")
    expect(out).toContain("<section class=\"hero\"><h1>DevKit</h1>")
    expect(out).toContain("<pre>  keep   spacing  </pre>")

    fireEvent.click(screen.getByLabelText("Remove Comments"))
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "<!-- Header Banner -->"
    )
  })
})
