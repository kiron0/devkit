"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { ANGLE_UNITS, convertByUnits } from "@/lib/tools/converters"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { UnitConversionBoard } from "@/components/tools/unit-converter/unit-board"

export function AngleConverter() {
  const [amount, setAmount] = useState("45")
  const [fromUnit, setFromUnit] = useState("deg")
  const [toUnit, setToUnit] = useState("rad")

  const numeric = Number(amount)
  const valid = amount.trim() !== "" && Number.isFinite(numeric)
  const degrees = valid ? convertByUnits(numeric, fromUnit, "deg", ANGLE_UNITS) : 0
  const radians = (degrees * Math.PI) / 180
  const normalizedDeg = ((degrees % 360) + 360) % 360
  const radOnCircle = ((-normalizedDeg + 90) * Math.PI) / 180
  const dialX = 60 + 42 * Math.sin((normalizedDeg * Math.PI) / 180)
  const dialY = 60 - 42 * Math.cos((normalizedDeg * Math.PI) / 180)
  void radOnCircle

  const tanVal =
    Math.abs(Math.cos(radians)) < 1e-10
      ? "Undefined"
      : Math.tan(radians).toFixed(6)

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Angle Converter"
      description="Convert between degrees, radians, gradians, turns, arcminutes, and arcseconds with live trigonometric readouts"
    >
      <div className="space-y-6">
        <UnitConversionBoard
          units={ANGLE_UNITS}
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
            { label: "45°", value: "45", unitId: "deg" },
            { label: "90°", value: "90", unitId: "deg" },
            { label: "180°", value: "180", unitId: "deg" },
            { label: "1 rad", value: "1", unitId: "rad" },
          ]}
        />

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Dial & Trigonometry</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-8">
            <svg
              width="120"
              height="120"
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle
                cx="60"
                cy="60"
                r="46"
                className="stroke-border fill-secondary/20"
                strokeWidth="2"
              />
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="16"
                className="stroke-muted-foreground/50"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <line
                x1="60"
                y1="60"
                x2={dialX}
                y2={dialY}
                className="stroke-primary"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="60" cy="60" r="3" className="fill-primary" />
            </svg>

            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="bg-secondary/30 rounded-lg border p-3">
                <div className="text-muted-foreground text-xs">sin(θ)</div>
                <div className="mt-1 font-mono text-lg font-semibold">
                  {Math.sin(radians).toFixed(6)}
                </div>
              </div>
              <div className="bg-secondary/30 rounded-lg border p-3">
                <div className="text-muted-foreground text-xs">cos(θ)</div>
                <div className="mt-1 font-mono text-lg font-semibold">
                  {Math.cos(radians).toFixed(6)}
                </div>
              </div>
              <div className="bg-secondary/30 rounded-lg border p-3">
                <div className="text-muted-foreground text-xs">tan(θ)</div>
                <div className="mt-1 font-mono text-lg font-semibold">
                  {tanVal}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
