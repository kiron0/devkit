import { fireEvent, render, screen } from "@testing-library/react"

import { SocialShareLinkGenerator } from "@/components/tools/social-share-link-generator"

describe("SocialShareLinkGenerator", () => {
  test("generates URL-encoded share links across platforms as inputs change", () => {
    render(<SocialShareLinkGenerator />)

    fireEvent.change(screen.getByLabelText("Page URL"), {
      target: { value: "https://example.org/post?a=1" },
    })
    fireEvent.change(screen.getByLabelText("Title / Text"), {
      target: { value: "Launch Day!" },
    })

    expect(screen.getByText("X (Twitter)")).toBeInTheDocument()
    expect(
      screen.getByDisplayValue(
        "https://twitter.com/intent/tweet?url=https%3A%2F%2Fexample.org%2Fpost%3Fa%3D1&text=Launch%20Day!&hashtags=webdev%2Ctypescript"
      )
    ).toBeInTheDocument()
    expect(
      screen.getByDisplayValue(
        "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fexample.org%2Fpost%3Fa%3D1"
      )
    ).toBeInTheDocument()
  })
})
