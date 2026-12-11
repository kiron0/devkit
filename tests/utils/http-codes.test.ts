import {
  COMMON_WORKFLOWS,
  GIT_FLAGS,
  GIT_OPERATIONS,
} from "@/utils/git-commands"
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  HTTP_STATUSES,
} from "@/utils/http-codes"

describe("http-codes and git-commands data", () => {
  test("HTTP_STATUSES covers standard status codes with complete metadata", () => {
    const byCode = new Map(HTTP_STATUSES.map((s) => [s.code, s]))
    expect(byCode.get(200)?.name).toBe("OK")
    expect(byCode.get(404)?.category).toBe("client-error")
    expect(byCode.get(500)?.category).toBe("server-error")

    for (const status of HTTP_STATUSES) {
      expect(status.code).toBeGreaterThanOrEqual(100)
      expect(status.code).toBeLessThan(600)
      expect(status.name.length).toBeGreaterThan(0)
      expect(status.description.length).toBeGreaterThan(0)
      expect(status.commonUseCases.length).toBeGreaterThan(0)
      expect(status.troubleshooting.length).toBeGreaterThan(0)
      expect(CATEGORY_COLORS[status.category]).toBeTruthy()
      expect(CATEGORY_ICONS[status.category]).toBeDefined()
    }
  })

  test("GIT_OPERATIONS, GIT_FLAGS, and COMMON_WORKFLOWS are well-formed", () => {
    expect(GIT_OPERATIONS.length).toBeGreaterThan(5)
    for (const op of GIT_OPERATIONS) {
      expect(op.value).toBeTruthy()
      expect(op.label).toBeTruthy()
      expect(op.icon).toBeDefined()
    }
    expect(GIT_FLAGS.commit.length).toBeGreaterThan(0)
    expect(COMMON_WORKFLOWS.length).toBeGreaterThan(0)
    for (const wf of COMMON_WORKFLOWS) {
      expect(wf.steps.length).toBeGreaterThan(0)
    }
  })
})
