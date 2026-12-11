import { fireEvent, render, screen } from "@testing-library/react"

import { ErbFormatter } from "@/components/tools/erb-formatter"

describe("ErbFormatter", () => {
  test("indents Embedded Ruby control flow blocks alongside HTML and supports minification", () => {
    const { container } = render(<ErbFormatter />)

    const initial = container.querySelector("pre")?.textContent ?? ""
    expect(initial).toContain('<div class="users">')
    expect(initial).toContain("<% if @users.any? %>")
    expect(initial).toContain("<%= user.name %>")
    expect(initial).toContain("<% end %>")
    expect(initial).toContain("\n")

    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain("\n")
    expect(minified).toContain("<%= user.name %>")

    fireEvent.click(screen.getByLabelText("Minify"))
    const textarea = screen.getByPlaceholderText("Paste .html.erb template...")
    fireEvent.change(textarea, {
      target: {
        value:
          "<section><% items.each do |i| %><p><%= i %></p><% end %></section>",
      },
    })
    const formatted = container.querySelector("pre")?.textContent ?? ""
    expect(formatted).toContain("<section>")
    expect(formatted).toContain("<% items.each do |i| %>")
    expect(formatted).toContain("<%= i %>")
  })
})
