import { fireEvent, render, screen } from "@testing-library/react"

import { CodePreviewMaker } from "@/components/tools/code-preview-maker"

describe("CodePreviewMaker", () => {
  test("frames code snippet with filename title, updates code preview, and exports SVG", () => {
    const { container } = render(<CodePreviewMaker />)

    fireEvent.change(screen.getByLabelText("Filename"), {
      target: { value: "hero.ts" },
    })
    fireEvent.change(
      screen.getByPlaceholderText(/Paste code to render inside preview card/i),
      { target: { value: "const answer = 42;" } }
    )

    expect(screen.getByTestId("code-frame-preview")).toHaveTextContent(
      "hero.ts"
    )
    expect(container.querySelector("pre")?.textContent ?? "").toContain(
      "const answer = 42;"
    )

    const createUrlSpy = vi.spyOn(URL, "createObjectURL")
    fireEvent.click(screen.getByRole("button", { name: /Export SVG/i }))
    expect(createUrlSpy).toHaveBeenCalledTimes(1)
  })
})
