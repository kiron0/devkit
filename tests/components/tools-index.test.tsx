import { getReadyToolsGroupedByCategory, getToolStats } from "@/utils"
import { render, screen } from "@testing-library/react"

import { Tools } from "@/components/tools"

describe("Tools directory", () => {
  test("displays tool counts beside All categories and each category button", () => {
    render(<Tools />)

    const stats = getToolStats()
    const allCategoriesBtn = screen.getByRole("button", {
      name: /All categories/i,
    })
    expect(allCategoriesBtn).toHaveTextContent(String(stats.readyTools))

    const grouped = getReadyToolsGroupedByCategory()
    for (const [category, tools] of Object.entries(grouped)) {
      const btn = screen.getByRole("button", {
        name: new RegExp(`^${category}\\s*${tools.length}$`),
      })
      expect(btn).toBeInTheDocument()
    }
  })
})
