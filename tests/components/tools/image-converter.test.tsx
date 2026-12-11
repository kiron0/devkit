import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { ImageConverter } from "@/components/tools/image-converter"

describe("ImageConverter", () => {
  test("uploads image, rotates 90 degrees, and converts via canvas toBlob", async () => {
    const originalCreateElement = document.createElement.bind(document)
    const mockCtx = {
      save: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      drawImage: vi.fn(),
      restore: vi.fn(),
    }

    vi.spyOn(document, "createElement").mockImplementation(
      (tagName: string) => {
        if (tagName.toLowerCase() === "canvas") {
          return {
            width: 0,
            height: 0,
            getContext: () => mockCtx,
            toBlob: (cb: (b: Blob | null) => void, type?: string) => {
              cb(new Blob(["img-bytes"], { type: type || "image/jpeg" }))
            },
          } as unknown as HTMLCanvasElement
        }
        return originalCreateElement(tagName)
      }
    )

    // Trigger Image onload automatically in jsdom
    const OriginalImage = globalThis.Image
    class MockImage {
      width = 200
      height = 100
      onload: (() => void) | null = null
      set src(_val: string) {
        setTimeout(() => this.onload?.(), 0)
      }
    }
    vi.stubGlobal("Image", MockImage)

    try {
      const { container } = render(<ImageConverter />)
      const fileInput = container.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement
      const file = new File(["fake-png"], "sample.png", { type: "image/png" })
      fireEvent.change(fileInput, { target: { files: [file] } })

      expect(screen.getByText("sample.png")).toBeInTheDocument()
      expect(screen.getByText("PNG")).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: /Right/i }))
      expect(screen.getByText(/Rotation: 90°/i)).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: /Convert Image/i }))

      await waitFor(() => {
        expect(screen.getByText("Converted Image")).toBeInTheDocument()
      })
      expect(mockCtx.rotate).toHaveBeenCalled()
    } finally {
      vi.stubGlobal("Image", OriginalImage)
      vi.restoreAllMocks()
    }
  })
})
