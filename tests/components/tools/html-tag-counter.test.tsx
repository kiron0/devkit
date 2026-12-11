import { fireEvent, render, screen } from "@testing-library/react"

import { HtmlTagCounter } from "@/components/tools/html-tag-counter"

describe("HtmlTagCounter", () => {
  test("counts total/unique/semantic tags, max DOM depth, and filters tag frequency list", () => {
    render(<HtmlTagCounter />)

    expect(screen.getByTestId("tag-total")).toHaveTextContent("9")
    expect(screen.getByTestId("tag-unique")).toHaveTextContent("8")
    expect(screen.getByTestId("tag-semantic")).toHaveTextContent("5")
    expect(screen.getByTestId("tag-depth")).toHaveTextContent("4")

    fireEvent.change(screen.getByPlaceholderText("Filter tag name..."), {
      target: { value: "nav" },
    })
    expect(screen.getByText("<nav>")).toBeInTheDocument()
    expect(screen.queryByText("<article>")).not.toBeInTheDocument()
  })
})
