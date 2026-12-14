import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { CubicBezierEditor } from "@/components/tools/cubic-bezier-editor"
import { DockerRunToCompose } from "@/components/tools/docker-run-to-compose"
import { EnvConverter } from "@/components/tools/env-converter"
import { IbanValidator } from "@/components/tools/iban-validator"
import { JsonDiffPath } from "@/components/tools/json-diff-path"
import { JsonToSchemaCode } from "@/components/tools/json-to-schema-code"
import { KeyPairGenerator } from "@/components/tools/key-pair-generator"
import { MarkdownTableGenerator } from "@/components/tools/markdown-table-generator"
import { MathPercentageCalculator } from "@/components/tools/math-percentage-calculator"
import { RobotsTxtGenerator } from "@/components/tools/robots-txt-generator"
import { RomanNumeralConverter } from "@/components/tools/roman-numeral-converter"
import { SitemapGenerator } from "@/components/tools/sitemap-generator"
import { TomlConverter } from "@/components/tools/toml-converter"
import { TotpGenerator } from "@/components/tools/totp-generator"
import { WifiQrGenerator } from "@/components/tools/wifi-qr-generator"
import { X509CertificateDecoder } from "@/components/tools/x509-certificate-decoder"

vi.mock("qr-code-styling", () => ({
  default: class {
    append() {}
    update() {}
    download() {
      return Promise.resolve()
    }
  },
}))

const codeText = () =>
  Array.from(document.querySelectorAll("pre, code"))
    .map((n) => n.textContent ?? "")
    .join("\n")

describe("client utility tools", () => {
  test("TOTP generator shows a six-digit code and a URI", async () => {
    render(<TotpGenerator />)
    await waitFor(() =>
      expect(screen.getByTestId("otp-current").textContent).toMatch(/^\d{6}$/)
    )
    expect(screen.getByText(/^otpauth:\/\/totp\/DevKit:/)).toBeInTheDocument()
  })

  test("X.509 decoder renders the sample certificate", () => {
    render(<X509CertificateDecoder />)
    expect(screen.getByText("1. example.test")).toBeInTheDocument()
    expect(screen.getAllByText("DNS: www.example.test").length).toBeGreaterThan(
      0
    )
  })

  test("key generator produces PEM output", async () => {
    render(<KeyPairGenerator />)
    fireEvent.click(screen.getByRole("button", { name: /Generate/ }))
    await waitFor(() =>
      expect(codeText()).toContain("-----BEGIN PUBLIC KEY-----")
    )
  })

  test("IBAN validator marks the sample valid and flags a bad one", () => {
    render(<IbanValidator />)
    expect(screen.getAllByText("Valid").length).toBeGreaterThan(0)
    fireEvent.change(screen.getByLabelText("IBAN"), {
      target: { value: "GB00 WEST 1234 5698 7654 32" },
    })
    expect(
      screen.getByText("Check digits should be 82, got 00")
    ).toBeInTheDocument()
  })

  test("JSON schema converter emits Zod", () => {
    render(<JsonToSchemaCode />)
    expect(codeText()).toContain("export const UserSchema = z.object({")
  })

  test("TOML converter emits JSON", () => {
    render(<TomlConverter />)
    expect(codeText()).toContain('"name": "devkit"')
  })

  test("docker converter emits services", () => {
    render(<DockerRunToCompose />)
    expect(codeText()).toContain("container_name: postgres")
  })

  test("JSON diff lists changes", () => {
    render(<JsonDiffPath />)
    expect(screen.getByText("$.version")).toBeInTheDocument()
  })

  test("robots generator builds a file", () => {
    render(<RobotsTxtGenerator />)
    expect(codeText()).toContain("Disallow: /admin")
  })

  test("sitemap generator builds XML", () => {
    render(<SitemapGenerator />)
    expect(codeText()).toContain("<loc>https://example.com/pricing</loc>")
  })

  test("WiFi generator warns about a short password", () => {
    render(<WifiQrGenerator />)
    expect(
      screen.getByText(/WPA passphrase must be 8–63 characters/)
    ).toBeInTheDocument()
  })

  test(".env converter emits JSON and lists issues", () => {
    render(<EnvConverter />)
    expect(codeText()).toContain('"PORT": "8080"')
    expect(screen.getByText(/Duplicate key 'PORT'/)).toBeInTheDocument()
  })

  test("bezier editor renders the current value", () => {
    render(<CubicBezierEditor />)
    expect(screen.getByLabelText("cubic-bezier value")).toHaveValue(
      "cubic-bezier(0.65, 0, 0.35, 1)"
    )
  })

  test("math sheet evaluates lines", () => {
    render(<MathPercentageCalculator />)
    expect(screen.getByLabelText("Results").textContent).toContain("1,104.15")
    expect(screen.getByTestId("pct-percent-of").textContent).toBe("36")
  })

  test("markdown table generator emits a table", () => {
    render(<MarkdownTableGenerator />)
    expect(codeText()).toContain("| Tool")
  })

  test("roman converter converts both ways", () => {
    render(<RomanNumeralConverter />)
    expect(screen.getByTestId("roman-output").textContent).toBe("MMXXVI")
    expect(screen.getByText("1,994")).toBeInTheDocument()
  })
})
