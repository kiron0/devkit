import { fireEvent, render, screen } from "@testing-library/react"

import { UidUlidDecoder } from "@/components/tools/uid-ulid-decoder"

describe("UidUlidDecoder", () => {
  test("auto-detects and decodes UUID v7, ULID, MongoDB ObjectId, and Snowflake timestamps", () => {
    render(<UidUlidDecoder />)

    expect(screen.getAllByText("UUID v7").length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText("RFC 4122 / RFC 9562")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "ULID" }))
    expect(screen.getAllByText("ULID").length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText("1469918176385")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "ObjectId" }))
    expect(screen.getByText("MongoDB ObjectId")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Snowflake" }))
    expect(screen.getByText("Snowflake ID")).toBeInTheDocument()
  })
})
