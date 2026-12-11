import { fireEvent, render, screen } from "@testing-library/react"

import { SqlFormatterTool } from "@/components/tools/sql-formatter"

describe("SqlFormatterTool", () => {
  test("uppercases SQL keywords and inserts clause line breaks", () => {
    const { container } = render(<SqlFormatterTool />)

    const input = screen.getByPlaceholderText(
      "select * from users where active = true order by created_at desc"
    )
    fireEvent.change(input, {
      target: {
        value:
          "select id, name from users left join orders on users.id = orders.user_id where active = true group by id limit 20",
      },
    })

    const formatted = container.querySelector("pre")?.textContent ?? ""
    expect(formatted).toContain("SELECT id, name")
    expect(formatted).toContain("\nFROM users")
    expect(formatted).toContain("\n  LEFT JOIN orders")
    expect(formatted).toContain("\nWHERE active = true")
    expect(formatted).toContain("\nGROUP BY id")
    expect(formatted).toContain("\nLIMIT 20")
  })

  test("loads sample SQL and clears editor", () => {
    render(<SqlFormatterTool />)

    fireEvent.click(screen.getByRole("button", { name: /Sample/i }))
    const input = screen.getByPlaceholderText(
      "select * from users where active = true order by created_at desc"
    ) as HTMLTextAreaElement
    expect(input.value.length).toBeGreaterThan(10)

    fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    expect(input.value).toBe("")
    expect(
      screen.getByText("Formatted SQL will appear here")
    ).toBeInTheDocument()
  })
})
