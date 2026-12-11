import { fireEvent, render, screen, waitFor } from "@testing-library/react"

const mockAddImage = vi.fn()
const mockAddPage = vi.fn()
const mockSave = vi.fn()

vi.mock("jspdf", () => ({
  jsPDF: vi.fn().mockImplementation(function () {
    return {
      addImage: mockAddImage,
      addPage: mockAddPage,
      getNumberOfPages: () => 1,
      setPage: vi.fn(),
      setFontSize: vi.fn(),
      text: vi.fn(),
      internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } },
      save: mockSave,
    }
  }),
}))

vi.mock("html2canvas", () => ({
  default: vi.fn().mockResolvedValue({
    width: 800,
    height: 600,
    toDataURL: () => "data:image/jpeg;base64,PAGE",
  }),
}))

vi.mock("pdfjs-dist", () => ({
  version: "4.0.0",
  GlobalWorkerOptions: { workerSrc: "" },
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({
      numPages: 1,
      getPage: vi.fn().mockResolvedValue({
        getTextContent: vi.fn().mockResolvedValue({
          items: [{ str: "Extracted PDF Heading" }],
        }),
        getViewport: vi.fn(() => ({ width: 595, height: 842 })),
      }),
    }),
  })),
}))

import { HtmlPdfConverter } from "@/components/tools/html-pdf-converter"

describe("HtmlPdfConverter", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test("generates and saves PDF from HTML and extracts HTML when uploading a PDF", async () => {
    const { container } = render(<HtmlPdfConverter />)

    fireEvent.click(screen.getByRole("button", { name: /Download PDF/i }))

    await waitFor(() => {
      expect(mockAddImage).toHaveBeenCalled()
      expect(mockSave).toHaveBeenCalled()
    })

    const pdfToHtmlTab = screen.getByRole("tab", { name: /PDF → HTML/i })
    fireEvent.mouseDown(pdfToHtmlTab)
    fireEvent.click(pdfToHtmlTab)

    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement
    const pdfFile = new File(["%PDF-1.4"], "report.pdf", {
      type: "application/pdf",
    })
    // Polyfill arrayBuffer in jsdom if needed
    Object.defineProperty(pdfFile, "arrayBuffer", {
      value: async () => new Uint8Array([1, 2, 3]).buffer,
    })

    fireEvent.change(fileInput, { target: { files: [pdfFile] } })

    await waitFor(() => {
      expect(
        screen.getByDisplayValue(/Extracted PDF Heading/i)
      ).toBeInTheDocument()
    })
  })
})
