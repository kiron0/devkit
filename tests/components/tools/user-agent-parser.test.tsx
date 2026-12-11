import { fireEvent, render, screen } from "@testing-library/react"

import { UserAgentParser } from "@/components/tools/user-agent-parser"

describe("UserAgentParser", () => {
  test("parses desktop Chrome, mobile Safari, Firefox Linux, and crawler User-Agent strings", () => {
    render(<UserAgentParser />)

    expect(screen.getByTestId("ua-browser")).toHaveTextContent("Google Chrome")
    expect(screen.getByTestId("ua-engine")).toHaveTextContent("Blink")
    expect(screen.getByTestId("ua-device")).toHaveTextContent("Desktop")

    fireEvent.click(screen.getByRole("button", { name: "Safari iPhone" }))
    expect(screen.getByTestId("ua-browser")).toHaveTextContent("Apple Safari")
    expect(screen.getByTestId("ua-os")).toHaveTextContent("iOS 18.1")
    expect(screen.getByTestId("ua-device")).toHaveTextContent("Mobile")

    fireEvent.click(screen.getByRole("button", { name: "Googlebot" }))
    expect(screen.getByTestId("ua-device")).toHaveTextContent("Bot / Crawler")
    expect(screen.getByText("Automated Crawler / Bot")).toBeInTheDocument()
  })
})
