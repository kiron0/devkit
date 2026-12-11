import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { GzipConverter } from "@/components/tools/gzip-converter"

describe("GzipConverter", () => {
  test("compresses UTF-8 text into Base64 payload and decompresses back accurately", async () => {
    render(<GzipConverter />)

    const output = screen.getByPlaceholderText(
      "Result will appear here..."
    ) as HTMLTextAreaElement

    await waitFor(() => {
      expect(output.value.length).toBeGreaterThan(0)
    })

    const originalText = "DevKit client-side GZip compression test. ".repeat(10)
    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))

    await waitFor(() => {
      expect(output.value).toBe(originalText)
    })
  })
})
