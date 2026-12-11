import { fireEvent, render, screen } from "@testing-library/react"

import { decodeUlid } from "@/lib/tools/dev-tools"
import { UlidGenerator } from "@/components/tools/ulid-generator"

describe("UlidGenerator", () => {
  test("generates strictly monotonic 26-char Crockford Base32 ULIDs and decodes standard vector", () => {
    render(<UlidGenerator />)

    const box = screen.getByLabelText("Generated ULIDs") as HTMLTextAreaElement
    const lines = box.value.trim().split("\n")
    expect(lines).toHaveLength(5)
    for (let i = 1; i < lines.length; i++) {
      expect(lines[i] > lines[i - 1]).toBe(true)
      expect(lines[i]).toHaveLength(26)
    }

    // Known ULID timestamp 1465824320894 => 01AN4Z07BY, 1469918176385 => 01ARYZ6S41
    const known = decodeUlid("01AN4Z07BY79KA1307SR9X4MV3")
    expect(known.valid).toBe(true)
    expect(known.timestampMs).toBe(1465824320894)
    expect(decodeUlid("01ARYZ6S41TSV4RRFFQ69G5FAV").timestampMs).toBe(
      1469918176385
    )

    fireEvent.change(screen.getByLabelText("ULID String"), {
      target: { value: "not-a-valid-ulid" },
    })
    expect(screen.getByText(/ULID must be 26 characters/i)).toBeInTheDocument()
  })
})
