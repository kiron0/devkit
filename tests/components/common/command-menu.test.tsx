import { getReadyTools } from "@/utils/tools"
import { fireEvent, render, screen } from "@testing-library/react"

import { CommandMenuProvider } from "@/components/common/command-menu"

vi.mock("nextjs-toploader/app", () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

describe("CommandMenu", () => {
  test("shows the real number of tools and hides an empty planned count", () => {
    render(<CommandMenuProvider>content</CommandMenuProvider>)
    fireEvent.keyDown(window, { key: "k", metaKey: true })

    expect(
      screen.getByText(`${getReadyTools().length} ready`)
    ).toBeInTheDocument()
    expect(screen.queryByText(/planned$/)).not.toBeInTheDocument()
  })
})
