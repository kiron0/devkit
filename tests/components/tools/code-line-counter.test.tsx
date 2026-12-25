import { fireEvent, render, screen } from "@testing-library/react"

import { countCodeLines } from "@/lib/tools/dev-tools"
import { CodeLineCounter } from "@/components/tools/code-line-counter"

describe("CodeLineCounter", () => {
  test("counts executable code, single/multi-line comments, and blank lines accurately", () => {
    render(<CodeLineCounter />)

    expect(screen.getByTestId("stat-total-lines")).toHaveTextContent("8")
    expect(screen.getByTestId("stat-code-lines")).toHaveTextContent("5")
    expect(screen.getByTestId("stat-comment-lines")).toHaveTextContent("3")
    expect(screen.getByTestId("stat-blank-lines")).toHaveTextContent("0")

    fireEvent.change(screen.getByLabelText("Source Code"), {
      target: { value: "// single\nconst x = 1\n\nconst y = 2" },
    })
    expect(screen.getByTestId("stat-code-lines")).toHaveTextContent("2")
    expect(screen.getByTestId("stat-comment-lines")).toHaveTextContent("1")
    expect(screen.getByTestId("stat-blank-lines")).toHaveTextContent("1")

    const py = countCodeLines('# comment\n"""doc\nblock"""\nx = 1', "python")
    expect(py.commentLines).toBe(3)
    expect(py.codeLines).toBe(1)
  })
})
