import { fireEvent, render, screen } from "@testing-library/react"

import { IpInfo } from "@/components/tools/ip-info"

describe("IpInfo", () => {
  test("analyzes IPv4 CIDR ranges, RFC 1918 scope, PTR records, and IPv6 expansion", () => {
    render(<IpInfo />)

    expect(screen.getByText(/IPv4 · Private \(RFC 1918/)).toBeInTheDocument()
    expect(screen.getByText("192.168.1.0")).toBeInTheDocument()
    expect(screen.getByText("192.168.1.255")).toBeInTheDocument()
    expect(screen.getByText("254")).toBeInTheDocument()
    expect(screen.getByText("42.1.168.192.in-addr.arpa")).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "2001:4860:4860::8888" })
    )
    expect(
      screen.getByText(
        /IPv6 \/64 expanded notation: 2001:4860:4860:0000:0000:0000:0000:8888/
      )
    ).toBeInTheDocument()
  })
})
