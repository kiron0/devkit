import { fireEvent, render, screen } from "@testing-library/react"

import { phpSerialize, phpUnserialize } from "@/lib/tools/dev-tools-part2"
import { PhpSerializeUnserialize } from "@/components/tools/php-serialize-unserialize"

describe("PhpSerializeUnserialize", () => {
  test("handles UTF-8 byte lengths cleanly across PHP serialize() <-> JSON", () => {
    render(<PhpSerializeUnserialize />)

    const output = screen.getByLabelText(
      "PHP Converter Output"
    ) as HTMLTextAreaElement
    const decoded = JSON.parse(output.value)
    expect(decoded.user).toBe("kiron 🚀")
    expect(decoded.roles).toEqual(["admin", "editor"])
    expect(decoded.active).toBe(true)

    fireEvent.click(screen.getByRole("button", { name: /Swap/i }))
    // 'kiron 🚀' has 6 ASCII + 4 UTF-8 bytes for 🚀 = 10 bytes
    expect(output.value).toContain('s:10:"kiron 🚀";')

    const complex = { nested: [1, 2.5, null, false], ok: true }
    expect(phpUnserialize(phpSerialize(complex))).toEqual(complex)
  })
})
