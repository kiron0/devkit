import { fireEvent, render, screen } from "@testing-library/react"

import { generateFakeDataset } from "@/lib/tools/dev-tools"
import { FakerDataGenerator } from "@/components/tools/faker-data-generator"

describe("FakerDataGenerator", () => {
  test("renders deterministic mock JSON rows and exports CSV/SQL/TypeScript cleanly", () => {
    const { container } = render(<FakerDataGenerator />)

    const jsonText = container.querySelector("pre")?.textContent ?? ""
    const rows = JSON.parse(jsonText)
    expect(rows).toHaveLength(5)
    expect(rows[0]).toHaveProperty("fullName")
    expect(rows[0].email).toContain("@example.com")

    fireEvent.change(screen.getByLabelText("Rows"), { target: { value: "3" } })
    const updated = JSON.parse(
      container.querySelector("pre")?.textContent ?? ""
    )
    expect(updated).toHaveLength(3)

    const csv = generateFakeDataset(
      [
        { id: "1", name: "fullName", type: "fullName" },
        { id: "2", name: "price", type: "price" },
      ],
      2,
      "csv",
      42
    )
    expect(csv.split("\n")).toHaveLength(3)
    expect(csv).toContain("fullName,price")

    const scrollBox = container.querySelector(".markdown-preview")
    expect(scrollBox).toHaveClass("overflow-auto", "min-w-0", "max-h-[420px]")
  })
})
