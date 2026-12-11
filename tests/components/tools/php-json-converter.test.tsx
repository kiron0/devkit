import { fireEvent, render, screen } from "@testing-library/react"

import { PhpJsonConverter } from "@/components/tools/php-json-converter"

describe("PhpJsonConverter", () => {
  test("converts JSON to PHP short array syntax and safely parses PHP arrays back to JSON", () => {
    const { container } = render(<PhpJsonConverter />)

    const phpOut = container.querySelector("pre")?.textContent ?? ""
    expect(phpOut).toContain("'app' => 'DevKit'")
    expect(phpOut).toContain("'port' => 3000")

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    const jsonOut = container.querySelector("pre")?.textContent ?? ""
    expect(jsonOut).toContain('"app": "DevKit"')
    expect(jsonOut).toContain('"debug": false')
  })
})
