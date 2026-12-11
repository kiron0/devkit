import { fireEvent, render, screen } from "@testing-library/react"

import { ImageExtractor } from "@/components/tools/image-extractor"

describe("ImageExtractor", () => {
  test("extracts HTML, CSS url(), and Markdown image URLs and resolves relative paths against Base URL", () => {
    render(<ImageExtractor />)

    expect(screen.getByTestId("ie-count")).toHaveTextContent("4 found")
    expect(screen.getByTestId("img-item-0")).toHaveTextContent(
      "https://example.com/assets/logo.svg"
    )
    expect(screen.getByTestId("img-item-1")).toHaveTextContent(
      "https://cdn.example.com/hero.webp"
    )

    fireEvent.change(screen.getByLabelText("Base URL"), {
      target: { value: "https://static.devkit.dev" },
    })
    expect(screen.getByTestId("img-item-0")).toHaveTextContent(
      "https://static.devkit.dev/assets/logo.svg"
    )
  })
})
