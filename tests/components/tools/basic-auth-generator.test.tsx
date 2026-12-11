import { fireEvent, render, screen } from "@testing-library/react"

import { BasicAuthGenerator } from "@/components/tools/basic-auth-generator"

describe("BasicAuthGenerator", () => {
  test("encodes credentials to HTTP Basic Authorization header and decodes headers back", () => {
    render(<BasicAuthGenerator />)

    fireEvent.change(screen.getByLabelText("Username"), {
      target: { value: "admin" },
    })
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret" },
    })

    expect(
      (screen.getByLabelText("HTTP Header") as HTMLInputElement).value
    ).toBe("Authorization: Basic YWRtaW46c2VjcmV0")
    expect(
      (screen.getByLabelText("Base64 Token") as HTMLInputElement).value
    ).toBe("YWRtaW46c2VjcmV0")

    const decodeTab = screen.getByRole("tab", { name: /Decode Header/i })
    fireEvent.mouseDown(decodeTab)
    fireEvent.click(decodeTab)

    expect(
      (screen.getByLabelText("Decoded Username") as HTMLInputElement).value
    ).toBe("admin")
    expect(
      (screen.getByLabelText("Decoded Password") as HTMLInputElement).value
    ).toBe("secret")
  })
})
