import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { Bip39Passphrase } from "@/components/tools/bip39-passphrase"

describe("Bip39Passphrase", () => {
  test("derives deterministic BIP39 PBKDF2-HMAC-SHA512 seed and reacts to optional passphrase", async () => {
    render(<Bip39Passphrase />)

    const standardMnemonic =
      "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about"

    fireEvent.change(screen.getByLabelText("Mnemonic Phrase (editable)"), {
      target: { value: standardMnemonic },
    })

    const seedArea = screen.getByLabelText(
      /Derived Seed/i
    ) as HTMLTextAreaElement

    // Standard BIP39 test vector for "abandon...about" with empty passphrase
    await waitFor(() => {
      expect(seedArea.value).toBe(
        "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4"
      )
    })

    fireEvent.change(
      screen.getByLabelText(/Optional BIP39 Passphrase/i),
      { target: { value: "TREZOR" } }
    )

    await waitFor(() => {
      expect(seedArea.value).toBe(
        "c55257c360c07c72029aebc1b53c05ed0362ada38ead3e3e9efa3708e53495531f09a6987599d18264c1e1c92f2cf141630c7a3c4ab7c81b2f001698e7463b04"
      )
    })
  })
})
