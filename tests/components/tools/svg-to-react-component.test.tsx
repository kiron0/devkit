import { fireEvent, render, screen } from "@testing-library/react"

import { SvgToReactComponent } from "@/components/tools/svg-to-react-component"

describe("SvgToReactComponent", () => {
  test("converts raw SVG into typed TSX component with camelCased attrs, style object, and currentColor", () => {
    const { container } = render(<SvgToReactComponent />)

    const tsx = container.querySelector("pre")?.textContent ?? ""
    expect(tsx).toContain('import type { SVGProps } from "react"')
    expect(tsx).toContain(
      "export function BoltIcon(props: SVGProps<SVGSVGElement>)"
    )
    expect(tsx).toContain('className="icon-bolt"')
    expect(tsx).toContain("strokeWidth=")
    expect(tsx).toContain('stroke="currentColor"')
    expect(tsx).toContain('{ fillOpacity: "0.2" }')
    expect(tsx).toContain("{...props}")

    fireEvent.click(screen.getByLabelText(/TypeScript/i))
    const jsx = container.querySelector("pre")?.textContent ?? ""
    expect(jsx).toContain("export function BoltIcon(props)")
    expect(jsx).not.toContain("SVGProps")
  })
})
