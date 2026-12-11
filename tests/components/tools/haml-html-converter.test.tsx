import { fireEvent, render, screen } from "@testing-library/react"

import { HamlHtmlConverter } from "@/components/tools/haml-html-converter"

describe("HamlHtmlConverter", () => {
  test("converts HAML to HTML and swaps bidirectionally back to HAML", () => {
    const { container } = render(<HamlHtmlConverter />)

    const htmlOut = container.querySelector("pre")?.textContent ?? ""
    expect(htmlOut).toContain('<section id="hero" class="card featured">')
    expect(htmlOut).toContain('<h1 class="title">DevKit HAML</h1>')
    expect(htmlOut).toContain('<p data-env="prod">Clean markup converter</p>')
    expect(htmlOut).toContain("</section>")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    expect(screen.getByText("HTML Input")).toBeInTheDocument()

    const hamlOut = container.querySelector("pre")?.textContent ?? ""
    expect(hamlOut).toContain("%section#hero.card.featured")
    expect(hamlOut).toContain("%h1.title DevKit HAML")
  })
})
