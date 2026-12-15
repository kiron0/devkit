import { fireEvent, render, screen } from "@testing-library/react"

import { BarcodeGenerator } from "@/components/tools/barcode-generator"
import { BitwiseFloatInspector } from "@/components/tools/bitwise-float-inspector"
import { ChecksumCalculator } from "@/components/tools/checksum-calculator"
import { ClipPathGenerator } from "@/components/tools/clip-path-generator"
import { CspBuilder } from "@/components/tools/csp-builder"
import { DateCalculator } from "@/components/tools/date-calculator"
import { EmailHeaderAnalyzer } from "@/components/tools/email-header-analyzer"
import { GitignoreGenerator } from "@/components/tools/gitignore-generator"
import { LoanCalculator } from "@/components/tools/loan-calculator"
import { MimeTypeLookup } from "@/components/tools/mime-type-lookup"
import { PunycodeConverter } from "@/components/tools/punycode-converter"
import { SecurityHeadersAnalyzer } from "@/components/tools/security-headers-analyzer"
import { SpfDmarcBuilder } from "@/components/tools/spf-dmarc-builder"
import { SqlInsertGenerator } from "@/components/tools/sql-insert-generator"
import { TimezoneConverter } from "@/components/tools/timezone-converter"
import { UnicodeInspector } from "@/components/tools/unicode-inspector"

const codeText = () =>
  Array.from(document.querySelectorAll("pre, code"))
    .map((n) => n.textContent ?? "")
    .join("\n")

describe("client utility tools, batch 2", () => {
  test("bitwise inspector shows two's complement", () => {
    render(<BitwiseFloatInspector />)
    expect(codeText()).toContain("0xFFFFFFD6")
    expect(codeText()).toContain("4294967254")
  })

  test("checksum calculator shows the CRC-32 check value", () => {
    render(<ChecksumCalculator />)
    expect(codeText()).toContain("CBF43926")
  })

  test("barcode generator renders an SVG", () => {
    render(<BarcodeGenerator />)
    expect(
      screen.getByRole("img", { name: /Code 128 barcode/ }).querySelector("svg")
    ).not.toBeNull()
  })

  test("unicode inspector flags invisible characters", () => {
    render(<UnicodeInspector />)
    expect(screen.getByText(/invisible character/)).toBeInTheDocument()
    expect(screen.getByText("ZERO WIDTH SPACE")).toBeInTheDocument()
  })

  test("punycode converter encodes domains", () => {
    render(<PunycodeConverter />)
    expect(screen.getByText("xn--bcher-kva.example")).toBeInTheDocument()
  })

  test("security headers analyzer grades the sample", () => {
    render(<SecurityHeadersAnalyzer />)
    expect(screen.getByLabelText(/^Grade /)).toBeInTheDocument()
    expect(screen.getByText("x-powered-by disclosed")).toBeInTheDocument()
  })

  test("CSP builder serializes the policy", () => {
    render(<CspBuilder />)
    expect(codeText()).toContain("Content-Security-Policy: default-src 'self';")
  })

  test("SPF builder includes the selected provider", () => {
    render(<SpfDmarcBuilder />)
    expect(codeText()).toContain(
      "v=spf1 mx ip4:203.0.113.10 include:_spf.google.com ~all"
    )
  })

  test("email header analyzer lists hops", () => {
    render(<EmailHeaderAnalyzer />)
    expect(screen.getByText(/3 hops/)).toBeInTheDocument()
  })

  test("gitignore generator merges templates", () => {
    render(<GitignoreGenerator />)
    expect(codeText()).toContain("node_modules/")
    expect(codeText()).toContain(".DS_Store")
  })

  test("SQL generator emits CREATE TABLE", () => {
    render(<SqlInsertGenerator />)
    expect(codeText()).toContain('CREATE TABLE IF NOT EXISTS "customers"')
  })

  test("MIME lookup filters by extension", () => {
    render(<MimeTypeLookup />)
    fireEvent.change(screen.getByLabelText("Extension or MIME type"), {
      target: { value: ".avif" },
    })
    expect(screen.getByText("1 type")).toBeInTheDocument()
  })

  test("time zone converter renders rows", () => {
    render(<TimezoneConverter />)
    expect(screen.getAllByText("Tokyo").length).toBeGreaterThan(0)
  })

  test("date calculator computes a difference", () => {
    render(<DateCalculator />)
    expect(screen.getByText("Total days")).toBeInTheDocument()
  })

  test("loan calculator shows the mortgage payment", () => {
    render(<LoanCalculator />)
    expect(screen.getByText("2,022.62")).toBeInTheDocument()
  })

  test("clip-path generator outputs CSS", () => {
    render(<ClipPathGenerator />)
    expect(codeText()).toContain(
      "clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);"
    )
  })
})
