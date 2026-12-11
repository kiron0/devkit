import { fireEvent, render, screen } from "@testing-library/react"

import { hashBcrypt, verifyBcrypt } from "@/lib/tools/bcrypt"
import { BcryptGenerator } from "@/components/tools/bcrypt-generator"

describe("BcryptGenerator & OpenBSD Eksblowfish engine", () => {
  test("matches OpenBSD bcrypt reference test vectors", () => {
    expect(hashBcrypt("", "$2a$06$DCq7YPn5Rq63x1Lad4cll.")).toBe(
      "$2a$06$DCq7YPn5Rq63x1Lad4cll.TV4S6ytwfsfvkgY8jIucDrjc8deX1s."
    )
    expect(
      hashBcrypt(
        "abcdefghijklmnopqrstuvwxyz",
        "$2a$10$fVH8e28OQRj9tqiDXs1e1u"
      )
    ).toBe("$2a$10$fVH8e28OQRj9tqiDXs1e1uxpsjN0c7II7YPKXua2NAKYvM6iQk7dq")
    expect(
      verifyBcrypt(
        "abcdefghijklmnopqrstuvwxyz",
        "$2a$10$fVH8e28OQRj9tqiDXs1e1uxpsjN0c7II7YPKXua2NAKYvM6iQk7dq"
      )
    ).toBe(true)
    expect(
      verifyBcrypt(
        "wrong-pass",
        "$2a$10$fVH8e28OQRj9tqiDXs1e1uxpsjN0c7II7YPKXua2NAKYvM6iQk7dq"
      )
    ).toBe(false)
  })

  test("hashes passwords in UI and verifies matching vs mismatched candidate", () => {
    render(<BcryptGenerator />)

    expect(screen.getByText("Match")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Candidate Password"), {
      target: { value: "incorrect-secret" },
    })
    expect(screen.getByText("No Match")).toBeInTheDocument()
  })
})
