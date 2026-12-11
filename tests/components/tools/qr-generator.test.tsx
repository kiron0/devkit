import { fireEvent, render, screen } from "@testing-library/react"

const mockAppend = vi.fn()
const mockUpdate = vi.fn()
const mockDownload = vi.fn().mockResolvedValue(undefined)

vi.mock("qr-code-styling", () => {
  return {
    default: vi.fn().mockImplementation(function () {
      return {
        append: mockAppend,
        update: mockUpdate,
        download: mockDownload,
      }
    }),
  }
})

import { QRGenerator } from "@/components/tools/qr-generator"

describe("QRGenerator", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test("initializes QRCodeStyling, updates data on input change, and triggers PNG/JPG download", async () => {
    render(<QRGenerator />)

    expect(mockAppend).toHaveBeenCalledTimes(1)

    const dataInput = screen.getByPlaceholderText("https://kiron.dev")
    fireEvent.change(dataInput, {
      target: { value: "https://example.org/devkit" },
    })

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ data: "https://example.org/devkit" })
    )

    fireEvent.click(screen.getByRole("button", { name: /^PNG$/i }))
    expect(mockDownload).toHaveBeenCalledWith(
      expect.objectContaining({ extension: "png" })
    )

    fireEvent.click(screen.getByRole("button", { name: /^JPG$/i }))
    expect(mockDownload).toHaveBeenCalledWith(
      expect.objectContaining({ extension: "jpeg" })
    )
  })
})
