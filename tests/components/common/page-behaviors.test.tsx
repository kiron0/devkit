import { createElement } from "react"
import { fireEvent, render } from "@testing-library/react"

import { ExternalLink } from "@/components/common/external-link"
import { PageBehaviors } from "@/components/common/page-behaviors"

vi.mock("next/navigation", () => ({ usePathname: () => "/" }))

const Anchor = ({ to, children }: { to: string; children: string }) =>
  createElement("a", { href: to }, children)

function placeAt(top: number) {
  return vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockReturnValue({ top } as DOMRect)
}

describe("PageBehaviors", () => {
  beforeEach(() => window.history.replaceState({}, "", "/"))
  afterEach(() => vi.restoreAllMocks())

  test("section links scroll without leaving a hash", () => {
    const { container } = render(
      <>
        <PageBehaviors />
        <Anchor to="/#about">About</Anchor>
        <section id="about">About section</section>
      </>
    )
    const section = container.querySelector("section")!
    const scroll = vi.spyOn(section, "scrollIntoView").mockReturnValue()
    const wasFollowed = fireEvent.click(container.querySelector("a")!)
    expect(wasFollowed).toBe(false)
    expect(scroll).toHaveBeenCalled()
    expect(section).toHaveFocus()
    expect(window.location.hash).toBe("")
  })

  test("a link to the current page scrolls to the top", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockReturnValue()
    const { container } = render(
      <>
        <PageBehaviors />
        <Anchor to="/">DevKit</Anchor>
      </>
    )
    expect(fireEvent.click(container.querySelector("a")!)).toBe(false)
    expect(scroll).toHaveBeenCalledWith({ top: 0 })
  })

  test("new-tab clicks are left alone", () => {
    const { container } = render(
      <>
        <PageBehaviors />
        <Anchor to="/#about">About</Anchor>
        <section id="about" />
      </>
    )
    const link = container.querySelector("a")!
    link.addEventListener("click", (event) => event.preventDefault())
    fireEvent.click(link, { metaKey: true })
    expect(container.querySelector("section")).not.toHaveFocus()
  })

  test("only sections below the screen wait to be revealed", () => {
    placeAt(5000)
    const below = render(
      <>
        <PageBehaviors />
        <div data-reveal>Later</div>
      </>
    )
    expect(below.getByText("Later")).toHaveAttribute(
      "data-reveal-state",
      "waiting"
    )
    below.unmount()
    placeAt(100)
    const visible = render(
      <>
        <PageBehaviors />
        <div data-reveal>Now</div>
      </>
    )
    expect(visible.getByText("Now")).not.toHaveAttribute("data-reveal-state")
  })

  test("external links open a new tab and say so", () => {
    const { getByRole } = render(
      <ExternalLink href="https://github.com">GitHub</ExternalLink>
    )
    const link = getByRole("link", { name: "GitHub (opens in a new tab)" })
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  })
})
