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
    expect(header).not.toHaveClass("bg-background/85")

    act(() => {
      Object.defineProperty(window, "scrollY", {
        value: 40,
        writable: true,
        configurable: true,
      })
      fireEvent.scroll(window)
    })

    expect(header).toHaveClass(
      "bg-background/85",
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

  test("renders modern duotone mobile menu trigger and opens icon-badged mobile drawer", () => {
    render(<Header />)

    const triggerButton = screen.getByRole("button", { name: "Open menu" })
    const triggerSvg = triggerButton.querySelector("svg")
    expect(triggerSvg).toBeInTheDocument()
    expect(triggerSvg?.querySelectorAll("circle")).toHaveLength(2)
    expect(triggerButton).not.toHaveClass("border")

    fireEvent.click(triggerButton)

    expect(screen.getByText("Search tools")).toBeInTheDocument()
    expect(
      screen.getAllByRole("link", { name: /All tools/i }).length
    ).toBeGreaterThanOrEqual(1)
  })

  test("renders duotone primitives on modernized Menu and MoreHorizontal icons", () => {
    const menuView = render(<Menu />)
    const moreView = render(<MoreHorizontal />)

    expect(menuView.container.querySelectorAll("circle")).toHaveLength(2)
    expect(moreView.container.querySelectorAll("circle")).toHaveLength(6)
  })

  test("scrolls to top when clicking navbar brand icon on the home page", () => {
    const scrollToSpy = vi
      .spyOn(window, "scrollTo")
      .mockImplementation(() => {})
    window.history.replaceState({}, "", "/")

    render(<Header />)

    const brandLinks = screen.getAllByRole("link", { name: /DevKit/i })
    fireEvent.click(brandLinks[0])

    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: "smooth" })
    scrollToSpy.mockRestore()
  })
})
