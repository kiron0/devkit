import { fireEvent, render, screen } from "@testing-library/react"

import { YamlJsonConverter } from "@/components/tools/yaml-json-converter"

describe("YamlJsonConverter", () => {
  test("converts YAML with nested objects/arrays to JSON and round-trips JSON -> YAML", () => {
    const { container } = render(<YamlJsonConverter />)

    const jsonOut = container.querySelector("pre")?.textContent ?? ""
    expect(jsonOut).toContain('"app": "devkit"')
    expect(jsonOut).toContain('"port": 3000')
    expect(jsonOut).toContain('"tools"')

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    const yamlOut = container.querySelector("pre")?.textContent ?? ""
    expect(yamlOut).toContain("app: devkit")
    expect(yamlOut).toContain("port: 3000")
  })
})
