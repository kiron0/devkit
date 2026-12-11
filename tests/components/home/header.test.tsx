import { act, fireEvent, render } from "@testing-library/react"

vi.mock("@/components/common", async () => {
  const actual = await vi.importActual<typeof import("@/components/common")>(
    "@/components/common"
  )
  return {
    ...actual,
    useCommandMenu: () => ({ open: false, setOpen: vi.fn(), toggle: vi.fn() }),
  }
})

import { Header } from "@/components/home/header"

describe("Home Header", () => {
  afterEach(() => {
    Object.defineProperty(window, "scrollY", {
      value: 0,
      writable: true,
      configurable: true,
    })
  })

  test("renders transparent navbar at top-0 and applies backdrop surface on scroll", () => {
    Object.defineProperty(window, "scrollY", {
      value: 0,
      writable: true,
      configurable: true,
    })

    const { container } = render(<Header />)
    const header = container.querySelector("header")
    expect(header).toHaveClass("bg-transparent", "border-transparent")
    expect(header).not.toHaveClass("bg-background/85")

    act(() => {
      Object.defineProperty(window, "scrollY", {
        value: 40,
        writable: true,
        configurable: true,
      })
      fireEvent.scroll(window)
    })

    expect(header).toHaveClass("bg-background/85", "border-border", "backdrop-blur-md")
    expect(header).not.toHaveClass("bg-transparent")

    act(() => {
      Object.defineProperty(window, "scrollY", {
        value: 0,
        writable: true,
        configurable: true,
      })
      fireEvent.scroll(window)
    })

    expect(header).toHaveClass("bg-transparent", "border-transparent")
  })
})
