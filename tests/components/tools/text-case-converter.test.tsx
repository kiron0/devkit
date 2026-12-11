import { fireEvent, render, screen } from "@testing-library/react"

import { TextCaseConverter } from "@/components/tools/text-case-converter"

describe("TextCaseConverter", () => {
  test("converts mixed identifiers across all naming conventions", () => {
    render(<TextCaseConverter />)

    const textarea = screen.getByPlaceholderText(
      /Enter words, sentences, or identifiers/i
    )
    fireEvent.change(textarea, { target: { value: "user_profileV2-item" } })

    expect(screen.getByTestId("case-UPPERCASE")).toHaveTextContent(
      "USER_PROFILEV2-ITEM"
    )
    expect(screen.getByTestId("case-lowercase")).toHaveTextContent(
      "user_profilev2-item"
    )
    expect(screen.getByTestId("case-camelCase")).toHaveTextContent(
      "userProfileV2Item"
    )
    expect(screen.getByTestId("case-PascalCase")).toHaveTextContent(
      "UserProfileV2Item"
    )
    expect(screen.getByTestId("case-snake_case")).toHaveTextContent(
      "user_profile_v2_item"
    )
    expect(screen.getByTestId("case-SCREAMING_SNAKE_CASE")).toHaveTextContent(
      "USER_PROFILE_V2_ITEM"
    )
    expect(screen.getByTestId("case-kebab-case")).toHaveTextContent(
      "user-profile-v2-item"
    )
    expect(screen.getByTestId("case-dot.case")).toHaveTextContent(
      "user.profile.v2.item"
    )
    expect(screen.getByTestId("case-path/case")).toHaveTextContent(
      "user/profile/v2/item"
    )
  })
})
