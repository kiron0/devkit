import {
  aspectRatio,
  finalSize,
  NO_EDITS,
  toRecipe,
} from "@/components/tools/photo-editor/edits"

describe("photo editor edits", () => {
  test("no edits change nothing", () => {
    const recipe = toRecipe(NO_EDITS)
    expect(recipe.crop).toBeUndefined()
    expect(recipe.resize).toBeUndefined()
    expect(recipe.border).toBeUndefined()
    expect(finalSize(NO_EDITS, 3000, 2000)).toEqual({
      width: 3000,
      height: 2000,
    })
  })

  test("works out the saved size after turning, cropping and resizing", () => {
    const crop = { x: 0, y: 0, width: 0.5, height: 1 }
    const turned = { ...NO_EDITS, turns: 1, crop }
    expect(finalSize(turned, 3000, 2000)).toEqual({ width: 1000, height: 3000 })
    expect(
      finalSize({ ...turned, sizeMode: "exact", width: 500 }, 3000, 2000)
    ).toEqual({ width: 500, height: 1500 })
    expect(finalSize({ ...NO_EDITS, borderSize: 10 }, 3000, 2000)).toEqual({
      width: 3400,
      height: 2400,
    })
  })

  test("the original shape follows the turn", () => {
    const edits = { ...NO_EDITS, aspect: "original" }
    expect(aspectRatio(edits, 3000, 2000)).toBe(1.5)
    expect(aspectRatio({ ...edits, turns: 1 }, 3000, 2000)).toBeCloseTo(2 / 3)
    expect(aspectRatio(NO_EDITS, 3000, 2000)).toBeNull()
  })
})
