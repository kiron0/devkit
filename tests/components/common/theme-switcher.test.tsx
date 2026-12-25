import { act, fireEvent, render, screen } from "@testing-library/react"

import { ThemeSwitcher } from "@/components/common/theme-switcher"

const theme = vi.hoisted(() => ({ resolved: "dark", set: vi.fn() }))

vi.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: theme.resolved,
    systemTheme: "dark",
    setTheme: theme.set,
  }),
}))

describe("ThemeSwitcher", () => {
  const root = document.documentElement

  afterEach(() => {
    theme.set.mockReset()
    Reflect.deleteProperty(document, "startViewTransition")
  })

  test("grows the new theme from the button and cleans up", async () => {
    let finish = () => {}
    const start = vi.fn((change: () => void) => {
      change()
      return { finished: new Promise<void>((resolve) => (finish = resolve)) }
    })
    Object.assign(document, { startViewTransition: start })
    render(<ThemeSwitcher />)
    const button = screen.getByRole("button", { name: "Use light theme" })
    fireEvent.click(button)
    fireEvent.click(button)
    expect(start).toHaveBeenCalledTimes(1)
    expect(theme.set).toHaveBeenCalledWith("light")
    expect(root).toHaveClass("theme-switching")
    expect(root.style.getPropertyValue("--theme-radius")).toMatch(/px$/)
    await act(async () => finish())
    expect(root).not.toHaveClass("theme-switching")
    expect(root.style.getPropertyValue("--theme-radius")).toBe("")
  })

  test("follows the system again when both match", () => {
    theme.resolved = "light"
    render(<ThemeSwitcher />)
    fireEvent.click(screen.getByRole("button", { name: "Use dark theme" }))
    expect(theme.set).toHaveBeenCalledWith("system")
  })
})
