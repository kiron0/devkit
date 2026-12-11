import { fireEvent, render, screen } from "@testing-library/react"

import { KeyboardInfoViewer } from "@/components/tools/keyboard-info-viewer"

describe("KeyboardInfoViewer", () => {
  test("captures global keydown events, modifier badges, and highlights virtual key", () => {
    const { container } = render(<KeyboardInfoViewer />)

    fireEvent.keyDown(window, {
      key: "k",
      code: "KeyK",
      keyCode: 75,
      shiftKey: true,
    })

    expect(screen.getByTestId("kb-key")).toHaveTextContent("k")
    expect(screen.getByTestId("kb-code")).toHaveTextContent("KeyK")
    expect(screen.getByTestId("kb-keycode")).toHaveTextContent("75")
    expect(screen.getByText("Shift: ON")).toBeInTheDocument()

    const highlighted = container.querySelector('[data-keycode="KeyK"]')
    expect(highlighted?.className).toContain("bg-primary")
  })
})
