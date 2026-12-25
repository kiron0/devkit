import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { readKey } from "openpgp"

import { PgpKeyGenerator } from "@/components/tools/pgp-key-generator"

describe("PgpKeyGenerator", () => {
  test("generates keys that OpenPGP can read back, with the User ID and a reveal toggle", async () => {
    render(<PgpKeyGenerator />)

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Grace Hopper" },
    })
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "grace@navy.mil" },
    })

    fireEvent.click(screen.getByRole("button", { name: /Generate Key Pair/i }))

    await waitFor(() => {
      expect(screen.getByText(/Key ID:/i)).toBeInTheDocument()
    })

    const areas = [
      screen.getByLabelText("Armored Public Key") as HTMLTextAreaElement,
      screen.getByLabelText("Armored Private Key") as HTMLTextAreaElement,
    ]
    const publicKeyText = areas[0].value
    const hiddenPrivateText = areas[1].value

    expect(publicKeyText).toContain("-----BEGIN PGP PUBLIC KEY BLOCK-----")
    const publicKey = await readKey({ armoredKey: publicKeyText })
    expect(publicKey.getUserIDs()).toEqual([
      "Grace Hopper (DevKit Signing Key) <grace@navy.mil>",
    ])
    expect(publicKeyText).toContain("-----END PGP PUBLIC KEY BLOCK-----")
    expect(hiddenPrivateText).toContain("Private key hidden for safety")

    fireEvent.click(screen.getByRole("button", { name: /Reveal Private Key/i }))
    expect(areas[1].value).toContain("-----BEGIN PGP PRIVATE KEY BLOCK-----")
  })
})
