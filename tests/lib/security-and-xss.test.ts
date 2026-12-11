import { renderDynamicTool } from "@/utils/tool-components"
import { TOOLS } from "@/utils/tools"
import { act, renderHook } from "@testing-library/react"

import { decryptData, encryptData } from "@/lib/tools/security-tools"
import { useRegex } from "@/hooks/use-regex"

describe("security & bundle integrity regressions", () => {
  test("useRegex HTML-escapes matched and unmatched text in highlightedText", () => {
    const { result } = renderHook(() => useRegex(0))

    act(() => {
      result.current.updatePattern("<img[^>]+>")
      result.current.updateTestString(
        'Hello <img src=x onerror="alert(1)"> <script>1</script>'
      )
    })
    act(() => {
      result.current.immediateTest()
    })

    const html = result.current.result.highlightedText
    expect(html).not.toContain("<img")
    expect(html).not.toContain("<script")
    expect(html).toContain("&lt;img")
    expect(html).toContain("&lt;script&gt;")
    expect(html).toContain("<mark ")
  })

  test("decryptData rejects tampered PBKDF2 iteration counts outside safe bounds", async () => {
    const token = await encryptData("secret", "correct-horse-battery", {
      iterations: 10_000,
    })
    const decoded = JSON.parse(
      Buffer.from(token.slice(4), "base64").toString("utf8")
    )
    decoded.iter = 50_000_000
    const tampered = `DK1.${Buffer.from(JSON.stringify(decoded)).toString("base64")}`

    await expect(
      decryptData(tampered, "correct-horse-battery")
    ).rejects.toThrow("Unsupported or incomplete ciphertext envelope")
  })

  test("every tool in TOOLS has a valid dynamic component loader", () => {
    for (const tool of TOOLS) {
      expect(renderDynamicTool(tool.id)).not.toBeNull()
    }
    expect(renderDynamicTool("non-existent-tool")).toBeNull()
  })
})
