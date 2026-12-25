import { act, fireEvent, render, screen } from "@testing-library/react"

import { Header } from "@/components/home/header"
import { Menu, MoreHorizontal } from "@/components/icons"

vi.mock("@/components/common", async () => {
  const actual = await vi.importActual<typeof import("@/components/common")>(
    "@/components/common"
  )
  return {
    ...actual,
    useCommandMenu: () => ({ open: false, setOpen: vi.fn(), toggle: vi.fn() }),
  }
})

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
    expect(header).not.toHaveClass("bg-background/97")

    act(() => {
      Object.defineProperty(window, "scrollY", {
        value: 40,
        writable: true,
        configurable: true,
      })
      fireEvent.scroll(window)
    })

    expect(header).toHaveClass(
      "bg-background/97",
      "border-border",
      "backdrop-blur-md"
    )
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

  test("the mobile menu opens, closes with Escape and unlocks scrolling", () => {
    render(<Header />)
    const root = document.documentElement
    const toggle = screen.getByRole("button", { name: "Open menu" })
    const menu = document.getElementById(toggle.getAttribute("aria-controls")!)!
    expect(menu).toHaveAttribute("inert")

    for (let i = 0; i < 11; i++) fireEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(toggle).toHaveAccessibleName("Close menu")
    expect(menu).not.toHaveAttribute("inert")
    expect(screen.getByText("Search tools")).toBeInTheDocument()
    expect(root.style.overflow).toBe("hidden")

    fireEvent.keyDown(window, { key: "Escape" })
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    expect(toggle).toHaveFocus()
    expect(root.style.overflow).toBe("")
  })

  test("section links are real links", () => {
    render(<Header />)
    const about = screen.getAllByRole("link", { name: "About" })
    expect(about[0]).toHaveAttribute("href", "/#about")
  })

  test("renders duotone primitives on modernized Menu and MoreHorizontal icons", () => {
    const menuView = render(<Menu />)
    const moreView = render(<MoreHorizontal />)

    expect(menuView.container.querySelectorAll("circle")).toHaveLength(2)
    expect(moreView.container.querySelectorAll("circle")).toHaveLength(6)
  })
})
