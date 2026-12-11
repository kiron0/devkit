import { fireEvent, render, screen } from "@testing-library/react"

import { Playground } from "@/components/tools/playground"

describe("Playground", () => {
  test("executes JS code, captures console.log & return value, loads sample, and clears", () => {
    const { container } = render(<Playground />)

    const codeArea = screen.getByPlaceholderText(
      /Enter your JavaScript\/TypeScript code here/i
    ) as HTMLTextAreaElement

    fireEvent.click(screen.getByRole("button", { name: /^Run$/i }))
    const initialOut = container.querySelector("pre")?.textContent ?? ""
    expect(initialOut).toContain("Hello")
    expect(initialOut).toContain("3")

    fireEvent.change(codeArea, {
      target: { value: "const x = 6 * 7; console.log('Ans:', x); x" },
    })
    fireEvent.click(screen.getByRole("button", { name: /^Run$/i }))
    const calcOut = container.querySelector("pre")?.textContent ?? ""
    expect(calcOut).toContain("Ans: 42")
    expect(calcOut).toContain("42")

    fireEvent.change(codeArea, {
      target: { value: "throw new Error('boom')" },
    })
    fireEvent.click(screen.getByRole("button", { name: /^Run$/i }))
    expect(container.querySelector("pre")?.textContent ?? "").toContain("boom")

    fireEvent.click(screen.getByRole("button", { name: /^Sample$/i }))
    expect(codeArea.value).toContain("fibonacci")

    fireEvent.click(screen.getByRole("button", { name: /^Clear$/i }))
    expect(codeArea.value).toBe("")
  })
})
