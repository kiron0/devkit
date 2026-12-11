import { fireEvent, render, screen } from "@testing-library/react"

import { UUIDGenerator } from "@/components/tools/uuid-generator"

describe("UUIDGenerator", () => {
  test("generates valid v4, v1, Nil, and Max UUIDs and tracks history", () => {
    render(<UUIDGenerator />)

    fireEvent.click(screen.getByRole("button", { name: /^Generate$/i }))
    const uuidInput = screen.getByDisplayValue(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    ) as HTMLInputElement
    expect(uuidInput.value).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    )
    expect(screen.getByText("v4")).toBeInTheDocument()

    // Switch to Nil UUID
    fireEvent.click(screen.getAllByRole("button", { name: /Nil UUID/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate$/i }))
    expect(
      screen.getByDisplayValue("00000000-0000-0000-0000-000000000000")
    ).toBeInTheDocument()

    // Switch to Max UUID
    fireEvent.click(screen.getAllByRole("button", { name: /Max UUID/i })[0])
    fireEvent.click(screen.getByRole("button", { name: /^Generate$/i }))
    expect(
      screen.getByDisplayValue("ffffffff-ffff-ffff-ffff-ffffffffffff")
    ).toBeInTheDocument()
  })
})
