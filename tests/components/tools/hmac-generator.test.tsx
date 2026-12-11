import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { HmacGenerator } from "@/components/tools/hmac-generator"

describe("HmacGenerator", () => {
  test("computes RFC HMAC-SHA256 vector and verifies matching vs mismatched signatures", async () => {
    render(<HmacGenerator />)

    fireEvent.change(screen.getByLabelText("Secret Key"), {
      target: { value: "key" },
    })
    fireEvent.change(screen.getByLabelText("Message / Payload"), {
      target: { value: "The quick brown fox jumps over the lazy dog" },
    })

    const expectedHex =
      "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8"

    await waitFor(() => {
      expect(
        (screen.getByLabelText("Hex (lowercase)") as HTMLInputElement).value
      ).toBe(expectedHex)
    })

    const verifyInput = screen.getByLabelText(/Verify Signature/i)
    fireEvent.change(verifyInput, { target: { value: expectedHex } })
    expect(screen.getByText("Signature Match")).toBeInTheDocument()

    fireEvent.change(verifyInput, { target: { value: "deadbeef" } })
    expect(screen.getByText("Signature Mismatch")).toBeInTheDocument()
  })
})
