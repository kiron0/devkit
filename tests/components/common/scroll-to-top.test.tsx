import { act, fireEvent, render, screen } from "@testing-library/react"

import { ScrollToTop } from "@/components/common/scroll-to-top"

describe("ScrollToTop", () => {
  afterEach(() => {
    Object.defineProperty(window, "scrollY", {
      value: 0,
      writable: true,
      configurable: true,
    })
    vi.restoreAllMocks()
  })

  test("stays hidden near top and scrolls smoothly to top after scrolling past threshold", () => {
    const scrollToSpy = vi
      .spyOn(window, "scrollTo")
      .mockImplementation(() => {})

    Object.defineProperty(window, "scrollY", {
      value: 0,
      writable: true,
      configurable: true,
    })

    const { container } = render(<ScrollToTop />)

    const button = container.querySelector('button[aria-label="Scroll to top"]')
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute("aria-hidden", "true")
    expect(button).toHaveClass("opacity-0", "pointer-events-none")

    act(() => {
      Object.defineProperty(window, "scrollY", {
        value: 420,
        writable: true,
        configurable: true,
      })
      fireEvent.scroll(window)
    })

    const visibleButton = screen.getByRole("button", { name: "Scroll to top" })
    expect(visibleButton).toHaveAttribute("aria-hidden", "false")
    expect(visibleButton).toHaveClass("opacity-100", "pointer-events-auto")

    fireEvent.click(visibleButton)
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: "smooth" })
  })
})
