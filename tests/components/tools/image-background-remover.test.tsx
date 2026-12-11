import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { ImageBackgroundRemover } from "@/components/tools/image-background-remover"

const mockSegmentImage = vi
  .fn()
  .mockResolvedValue("data:image/png;base64,CUTOUT")

vi.mock("remove-bg-browser", () => ({
  segmentImage: mockSegmentImage,
}))

describe("ImageBackgroundRemover", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test("uploads an image, runs segmentImage, and renders processed output", async () => {
    const { container } = render(<ImageBackgroundRemover />)

    const fileInput = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement
    const file = new File(["photo"], "portrait.png", { type: "image/png" })
    fireEvent.change(fileInput, { target: { files: [file] } })

    expect(screen.getByText("portrait.png")).toBeInTheDocument()
    const processBtn = screen.getByRole("button", { name: /Process All/i })
    expect(processBtn).not.toBeDisabled()

    fireEvent.click(processBtn)

    await waitFor(() => {
      expect(mockSegmentImage).toHaveBeenCalledWith(file)
      expect(
        screen.getByRole("button", { name: /Download All/i })
      ).not.toBeDisabled()
    })
  })
})
