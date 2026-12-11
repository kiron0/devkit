import { fireEvent, render, screen } from "@testing-library/react"

import { HtmlPreviewer } from "@/components/tools/html-previewer"

describe("HtmlPreviewer", () => {
  test("composes sandboxed iframe srcDoc with HTML, CSS, JS and switches viewport widths", () => {
    render(<HtmlPreviewer />)

    const iframe = screen.getByTitle("HTML Live Preview") as HTMLIFrameElement
    expect(iframe.getAttribute("sandbox")).toBe("allow-scripts")
    const srcDoc = iframe.getAttribute("srcdoc") ?? ""
    expect(srcDoc).toContain("Sandboxed HTML Preview")
    expect(srcDoc).toContain("<style>")
    expect(srcDoc).toContain("let clicks = 0")

    fireEvent.click(screen.getByRole("button", { name: "Mobile" }))
    expect(iframe.style.width).toBe("375px")

    fireEvent.change(screen.getByLabelText("HTML Code"), {
      target: { value: "<h2>Updated Preview</h2>" },
    })
    expect(iframe.getAttribute("srcdoc")).toContain("<h2>Updated Preview</h2>")
  })
})
