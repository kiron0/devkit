import { act } from "@testing-library/react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"

import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const state = vi.hoisted(() => ({
  theme: undefined as string | undefined,
}))

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: state.theme, resolvedTheme: state.theme }),
}))

const DARK_TEXT = "rgb(171, 178, 191)"
const LIGHT_TEXT = "rgb(56, 58, 66)"

function toRgb(value: string) {
  const probe = document.createElement("span")
  probe.style.color = value
  document.body.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

async function hydrateWith(theme: string) {
  const element = <CodeHighlighter language="json">{"{}"}</CodeHighlighter>
  state.theme = undefined
  const container = document.createElement("div")
  container.innerHTML = renderToString(element)
  document.body.append(container)

  state.theme = theme
  const mismatches: unknown[] = []
  const consoleError = vi
    .spyOn(console, "error")
    .mockImplementation((...args) => mismatches.push(args))
  await act(async () => {
    hydrateRoot(container, element, {
      onRecoverableError: (error) => mismatches.push(error),
    })
  })
  consoleError.mockRestore()

  return {
    color: toRgb(container.querySelector("pre")!.style.color),
    mismatches,
  }
}

describe("CodeHighlighter", () => {
  test.each([
    ["dark", DARK_TEXT],
    ["light", LIGHT_TEXT],
  ])("uses %s theme colors after hydration", async (theme, expected) => {
    const { color, mismatches } = await hydrateWith(theme)
    expect(mismatches).toEqual([])
    expect(color).toBe(expected)
  })
})
