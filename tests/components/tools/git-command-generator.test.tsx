import { fireEvent, render, screen } from "@testing-library/react"

import { GitCommandGenerator } from "@/components/tools/git-command-generator"

describe("GitCommandGenerator", () => {
  test("builds git commands from selected operation, target, and flags", () => {
    render(<GitCommandGenerator />)

    fireEvent.click(screen.getByRole("combobox"))
    fireEvent.click(screen.getByRole("option", { name: /Commit Changes/i }))

    const targetInput = screen.getByPlaceholderText(
      /e\.g\., \. \(current directory\)/i
    )
    fireEvent.change(targetInput, { target: { value: '"feat: add tests"' } })

    fireEvent.click(screen.getByRole("button", { name: "-m" }))
    expect(
      screen.getByText('git commit "feat: add tests" -m')
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Copy Command/i }))
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      'git commit "feat: add tests" -m'
    )
  })

  test("switches to Common Workflows and Quick Reference tabs", () => {
    render(<GitCommandGenerator />)

    const workflowsTab = screen.getByRole("tab", { name: /Common Workflows/i })
    fireEvent.mouseDown(workflowsTab)
    fireEvent.click(workflowsTab)
    expect(screen.getByText("Clean Working Directory")).toBeInTheDocument()
  })
})
