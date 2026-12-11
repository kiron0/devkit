"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateCreditCardNumber } from "@/lib/tools/validators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { CheckCircle, XCircle } from "@/components/icons"

export function CreditCardValidator() {
  const [cardInput, setCardInput] = useState("4111 1111 1111 1111")

  const result = useMemo(() => validateCreditCardNumber(cardInput), [cardInput])

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Credit Card Validator"
      description="Validate payment card numbers offline using Luhn's mod-10 checksum algorithm and detect issuing networks from BIN prefixes"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Visa Test", num: "4111 1111 1111 1111" },
            { label: "Mastercard Test", num: "5500 0000 0000 0004" },
            { label: "Amex Test", num: "3782 8224 6310 005" },
            { label: "Invalid Checksum", num: "4111 1111 1111 1112" },
          ].map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCardInput(preset.num)}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Luhn & Network Check</CardTitle>
              <Badge variant={result.valid ? "default" : "destructive"}>
                {result.valid ? "Valid Card Number" : "Invalid Card Number"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cc-input">Card Number</Label>
              <Input
                id="cc-input"
                value={cardInput}
                onChange={(e) => setCardInput(e.target.value)}
                placeholder="Enter card digits..."
                className="font-mono text-base"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  Card Network
                </div>
                <div
                  className="mt-1 font-mono text-base font-semibold"
                  data-testid="cc-network"
                >
                  {result.network}
                </div>
              </div>
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  Luhn Checksum
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-base font-semibold">
                  {result.luhnValid ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                      Pass
                    </>
                  ) : (
                    <>
                      <XCircle className="text-destructive h-4 w-4" />
                      Fail
                    </>
                  )}
                </div>
              </div>
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">
                  Length Check
                </div>
                <div className="mt-1 font-mono text-base font-semibold">
                  {result.digits.length} digits (
                  {result.lengthValid ? "OK" : "Bad"})
                </div>
              </div>
              <div className="bg-secondary/30 rounded-md border p-3">
                <div className="text-muted-foreground text-xs">Masked PAN</div>
                <div className="mt-1 truncate font-mono text-base font-semibold">
                  {result.masked || "—"}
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
