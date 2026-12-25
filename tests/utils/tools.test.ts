import {
  getFeaturedTools,
  getPlannedTools,
  getPlannedToolsGroupedByCategory,
  getReadyTools,
  getReadyToolsGroupedByCategory,
  getToolById,
  getToolsByCategory,
  getToolStats,
  isToolCompleted,
  searchTools,
  TOOL_CATEGORIES,
  TOOLS,
} from "@/utils/tools"

describe("tools registry", () => {
  test("every tool has unique id, valid category, and matching path", () => {
    const ids = new Set<string>()
    const paths = new Set<string>()
    const titles = new Set<string>()
    const validCategories = new Set<string>(TOOL_CATEGORIES)

    for (const tool of TOOLS) {
      expect(tool.id).toBeTruthy()
      expect(ids.has(tool.id)).toBe(false)
      ids.add(tool.id)

      expect(paths.has(tool.path)).toBe(false)
      paths.add(tool.path)

      expect(titles.has(tool.title)).toBe(false)
      titles.add(tool.title)

      expect(tool.path).toBe(`/tools/${tool.id}`)
      expect(validCategories.has(tool.category)).toBe(true)
      expect(tool.title.trim().length).toBeGreaterThan(0)
      expect(tool.description.trim().length).toBeGreaterThan(0)
    }
  })

  test("ready and planned partition TOOLS cleanly", () => {
    const ready = getReadyTools()
    const planned = getPlannedTools()

    expect(ready.length).toBeGreaterThanOrEqual(36)
    expect(ready.length + planned.length).toBe(TOOLS.length)

    for (const tool of ready) {
      expect(isToolCompleted(tool)).toBe(true)
    }
    for (const tool of planned) {
      expect(isToolCompleted(tool)).toBe(false)
    }
  })

  test("getFeaturedTools returns only completed tools sorted by title", () => {
    const featured = getFeaturedTools()
    expect(featured.length).toBeGreaterThanOrEqual(6)
    for (let i = 0; i < featured.length; i++) {
      expect(featured[i].featured).toBe(true)
      expect(isToolCompleted(featured[i])).toBe(true)
      if (i > 0) {
        expect(
          featured[i - 1].title.localeCompare(featured[i].title)
        ).toBeLessThanOrEqual(0)
      }
    }
  })

  test("getToolById, getToolsByCategory, searchTools, and grouping helpers work", () => {
    expect(getToolById("regex-tester")?.title).toBe("Regex Tester")
    expect(getToolById("font-pairing-suggestions")?.title).toBe(
      "Font Pairing Suggestions"
    )
    expect(getToolById("non-existent-id")).toBeUndefined()

    const cssTools = getToolsByCategory("CSS Tools")
    expect(cssTools.length).toBeGreaterThanOrEqual(3)
    expect(cssTools.every((t) => t.category === "CSS Tools")).toBe(true)

    const jsonMatches = searchTools("json")
    expect(jsonMatches.some((t) => t.id === "json-formatter")).toBe(true)

    const ready = getReadyTools()
    const planned = getPlannedTools()
    const readyGrouped = getReadyToolsGroupedByCategory()
    const plannedGrouped = getPlannedToolsGroupedByCategory()
    const readySum = Object.values(readyGrouped).reduce(
      (n, arr) => n + arr.length,
      0
    )
    const plannedSum = Object.values(plannedGrouped).reduce(
      (n, arr) => n + arr.length,
      0
    )
    expect(readySum).toBe(ready.length)
    expect(plannedSum).toBe(planned.length)

    const stats = getToolStats()
    expect(stats.readyTools).toBe(ready.length)
    expect(stats.plannedTools).toBe(planned.length)
    expect(stats.totalTools).toBe(TOOLS.length)
    expect(stats.totalCategories).toBe(TOOL_CATEGORIES.length)
  })
})
