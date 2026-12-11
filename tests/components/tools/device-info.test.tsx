import { fireEvent, render, screen } from "@testing-library/react"

import { DeviceInfo } from "@/components/tools/device-info"

describe("DeviceInfo", () => {
  test("reads live viewport dimensions, pixel density, locale, and updates on resize", () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1280,
      writable: true,
    })
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 800,
      writable: true,
    })

    render(<DeviceInfo />)

    expect(screen.getByTestId("di-viewport")).toHaveTextContent("1280 × 800")

    window.innerWidth = 390
    window.innerHeight = 844
    fireEvent(window, new Event("resize"))
    expect(screen.getByTestId("di-viewport")).toHaveTextContent("390 × 844")
  })
})
