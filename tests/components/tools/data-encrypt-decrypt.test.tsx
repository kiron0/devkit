import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { DataEncryptDecrypt } from "@/components/tools/data-encrypt-decrypt"

describe("DataEncryptDecrypt", () => {
  test("encrypts with AES-256-GCM, round-trips decryption, and rejects wrong passphrase", async () => {
    render(<DataEncryptDecrypt />)

    fireEvent.change(screen.getByLabelText("Plaintext"), {
      target: { value: "top-secret-payload" },
    })
    fireEvent.change(screen.getByLabelText("Encryption Passphrase"), {
      target: { value: "correct-passphrase" },
    })
    fireEvent.click(screen.getByRole("button", { name: /^Encrypt Data$/i }))

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Send to Decrypt/i })
      ).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole("button", { name: /Send to Decrypt/i }))
    fireEvent.click(screen.getByRole("button", { name: /^Decrypt Payload$/i }))

    await waitFor(() => {
      expect(
        (
          screen.getByPlaceholderText(
            /Verified plaintext appears here/i
          ) as HTMLTextAreaElement
        ).value
      ).toBe("top-secret-payload")
    })

    fireEvent.change(screen.getByLabelText("Decryption Passphrase"), {
      target: { value: "wrong-passphrase" },
    })
    fireEvent.click(screen.getByRole("button", { name: /^Decrypt Payload$/i }))

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /wrong passphrase|tampered/i
      )
    })
  })
})
