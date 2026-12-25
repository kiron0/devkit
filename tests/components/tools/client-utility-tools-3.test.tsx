import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { CalendarEventGenerator } from "@/components/tools/calendar-event-generator"
import { CurlConverter } from "@/components/tools/curl-converter"
import { HarViewer } from "@/components/tools/har-viewer"
import { ImagesToPdf } from "@/components/tools/images-to-pdf"
import { JsonRepairTool } from "@/components/tools/json-repair"
import { JsonSchemaValidator } from "@/components/tools/json-schema-validator"
import { PdfToImages } from "@/components/tools/pdf-to-images"
import { RedirectGenerator } from "@/components/tools/redirect-generator"
import { SourceMapDecoder } from "@/components/tools/source-map-decoder"
import { SubnetCalculator } from "@/components/tools/subnet-calculator"
import { TableConverter } from "@/components/tools/table-converter"
import { ZipExplorer } from "@/components/tools/zip-explorer"

const code = (container: HTMLElement) =>
  container.querySelector("pre")?.textContent ?? ""

function choose(label: string, option: string) {
  fireEvent.click(screen.getByLabelText(label))
  fireEvent.click(screen.getByRole("option", { name: option }))
}

function openTab(name: string) {
  const tab = screen.getByRole("tab", { name })
  fireEvent.mouseDown(tab)
  fireEvent.click(tab)
}

describe("new tools", () => {
  test("cURL Converter switches language and reports bad commands", () => {
    const { container } = render(<CurlConverter />)
    expect(code(container)).toContain(
      'fetch("https://api.example.com/v1/orders"'
    )
    choose("Convert to", "Python requests")
    expect(code(container)).toContain("requests.post(")
    fireEvent.change(screen.getByLabelText("cURL command"), {
      target: { value: "wget https://x.dev" },
    })
    expect(screen.getByRole("alert")).toHaveTextContent("must start with curl")
  })

  test("Subnet Calculator shows facts, splits and plans", () => {
    render(<SubnetCalculator />)
    fireEvent.change(screen.getByLabelText("CIDR, or address and netmask"), {
      target: { value: "172.16.5.9/22" },
    })
    expect(screen.getByText("172.16.4.0/22")).toBeInTheDocument()
    expect(screen.getByText("172.16.7.255")).toBeInTheDocument()
    expect(screen.getByText("16 subnets")).toBeInTheDocument()
    openTab("Plan by hosts")
    expect(screen.getByText("172.16.4.0/25")).toBeInTheDocument()
    openTab("Merge list")
    expect(
      screen.getByText(/already covers 10\.0\.1\.64\/26/)
    ).toBeInTheDocument()
  })

  test("JSON Repair lists each change", () => {
    const { container } = render(<JsonRepairTool />)
    expect(JSON.parse(code(container))).toEqual({
      name: "devkit",
      ports: [3000, 3001],
      debug: null,
      note: 'it says "hi" back',
    })
    expect(screen.getByText("Removed a comment")).toBeInTheDocument()
  })

  test("JSON Schema Validator finds every sample problem, then passes", async () => {
    render(<JsonSchemaValidator />)
    expect(await screen.findByText("5 problems")).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("JSON data"), {
      target: { value: '{"id": 1, "email": "ana@example.com"}' },
    })
    expect(
      await screen.findByText("The data matches the schema.")
    ).toBeInTheDocument()
  })

  test("HAR Viewer reads the sample, filters and expands a request", () => {
    render(<HarViewer />)
    fireEvent.click(screen.getByRole("button", { name: "Sample" }))
    expect(screen.getByText(/failed with a server error/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("Filter requests"), {
      target: { value: "503" },
    })
    const row = screen.getByRole("button", { name: /\/api\/recommendations/ })
    expect(screen.queryByRole("button", { name: /hero\.webp/ })).toBeNull()
    fireEvent.click(row)
    expect(screen.getByText("Request headers")).toBeInTheDocument()
  })

  test("Source Map Decoder resolves the sample to the original line", () => {
    render(<SourceMapDecoder />)
    fireEvent.click(screen.getByRole("button", { name: "Sample" }))
    expect(screen.getByText(/src\/cart\.ts:8:/)).toBeInTheDocument()
    expect(screen.getByText(/src\/cart\.ts:15:/)).toBeInTheDocument()
    expect(screen.getByText(/src\/cart\.ts:19:/)).toBeInTheDocument()
  })

  test("Table Converter detects the format and converts", () => {
    const { container } = render(<TableConverter />)
    expect(screen.getByText("Read as Markdown")).toBeInTheDocument()
    expect(code(container)).toContain("Team,12.5,10")
    choose("Convert to", "JSON")
    expect(JSON.parse(code(container))[1]).toEqual({
      Plan: "Team",
      Price: 12.5,
      Seats: 10,
    })
  })

  test("Redirect Generator shortens chains and warns about them", () => {
    const { container } = render(<RedirectGenerator />)
    expect(code(container)).toContain(
      "location = /pricing-2025 { return 301 /pricing; }"
    )
    expect(screen.getByText(/takes 2 hops/)).toBeInTheDocument()
    choose("Platform", "Netlify")
    expect(code(container)).toContain("/about-us.html")
  })

  test("Calendar Event Generator writes a file and links, and checks times", () => {
    const { container } = render(<CalendarEventGenerator />)
    expect(code(container)).toContain("SUMMARY:Product demo")
    expect(screen.getAllByRole("link", { name: /Open/ })[0]).toHaveAttribute(
      "href",
      expect.stringContaining("calendar.google.com")
    )
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: " " } })
    expect(screen.getByRole("alert")).toHaveTextContent("title")
  })

  test("file tools start empty and accept files", async () => {
    render(<ImagesToPdf />)
    expect(screen.getByRole("button", { name: "Create PDF" })).toBeDisabled()
    expect(screen.getByLabelText("Add images")).toBeInTheDocument()
    render(<PdfToImages />)
    expect(screen.getByLabelText("Open a PDF")).toBeInTheDocument()
    render(<ZipExplorer />)
    fireEvent.change(screen.getByLabelText("Open a ZIP archive"), {
      target: { files: [new File(["not a zip"], "bad.zip")] },
    })
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("not a ZIP")
    )
  })
})
