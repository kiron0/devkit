"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { WEIGHT_UNITS } from "@/lib/tools/converters"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { UnitConversionBoard } from "@/components/tools/unit-converter/unit-board"

export function WeightConverter() {
  const [amount, setAmount] = useState("1")
  const [fromUnit, setFromUnit] = useState("kg")
  const [toUnit, setToUnit] = useState("lb")

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Weight Converter"
      description="Convert metric and imperial mass and weight units including kilograms, grams, milligrams, metric tons, pounds, ounces, stones, and carats"
    >
      <div className="space-y-6">
        <UnitConversionBoard
          units={WEIGHT_UNITS}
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
          presets={[
            { label: "1 kg", value: "1", unitId: "kg" },
            { label: "100 g", value: "100", unitId: "g" },
            { label: "16 oz", value: "16", unitId: "oz" },
            { label: "1 t", value: "1", unitId: "t" },
          ]}
        />

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
