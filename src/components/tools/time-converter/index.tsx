"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { TIME_UNITS } from "@/lib/tools/converters"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { UnitConversionBoard } from "@/components/tools/unit-converter/unit-board"

export function TimeConverter() {
  const [amount, setAmount] = useState("1")
  const [fromUnit, setFromUnit] = useState("h")
  const [toUnit, setToUnit] = useState("min")

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Time Converter"
      description="Convert durations across nanoseconds, microseconds, milliseconds, seconds, minutes, hours, days, weeks, months, and years"
    >
      <div className="space-y-6">
        <UnitConversionBoard
          units={TIME_UNITS}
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
            { label: "1 s", value: "1", unitId: "s" },
            { label: "24 h", value: "24", unitId: "h" },
            { label: "7 d", value: "7", unitId: "d" },
            { label: "1 yr", value: "1", unitId: "yr" },
          ]}
        />

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
