"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { GENERAL_UNIT_CATEGORIES } from "@/lib/tools/converters"
import { Button } from "@/components/ui/button"
import { FeatureGrid, ToolLayout } from "@/components/common"

import { UnitConversionBoard } from "./unit-board"

export function UnitConverter() {
  const [categoryId, setCategoryId] = useState(GENERAL_UNIT_CATEGORIES[0].id)
  const category =
    GENERAL_UNIT_CATEGORIES.find((c) => c.id === categoryId) ??
    GENERAL_UNIT_CATEGORIES[0]

  const [amount, setAmount] = useState("1")
  const [fromUnit, setFromUnit] = useState(category.units[2].id)
  const [toUnit, setToUnit] = useState(category.units[3].id)

  const handleCategoryChange = (nextId: string) => {
    const nextCat =
      GENERAL_UNIT_CATEGORIES.find((c) => c.id === nextId) ??
      GENERAL_UNIT_CATEGORIES[0]
    setCategoryId(nextCat.id)
    setFromUnit(nextCat.units[0].id)
    setToUnit(nextCat.units[1]?.id ?? nextCat.units[0].id)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Unit Converter"
      description="Convert metric, imperial, and digital measurements across length, area, volume, speed, storage, pressure, and energy"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {GENERAL_UNIT_CATEGORIES.map((cat) => (
            <Button
              key={cat.id}
              type="button"
              variant={cat.id === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => handleCategoryChange(cat.id)}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        <UnitConversionBoard
          units={category.units}
          amount={amount}
          fromUnit={fromUnit}
          toUnit={toUnit}
          onAmountChange={setAmount}
          onFromChange={setFromUnit}
          onToChange={setToUnit}
          onSwap={() => {
            setFromUnit(toUnit)
            setToUnit(fromUnit)
          }}
        />

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
