"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { flipCoins, rollDice } from "@/lib/tools/interactive-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { RefreshCw } from "@/components/icons"

export function DiceCoinRoller() {
  const [sides, setSides] = useState(6)
  const [diceCount, setDiceCount] = useState(2)
  const [modifier, setModifier] = useState(0)
  const [diceResult, setDiceResult] = useState<{
    rolls: number[]
    subtotal: number
    total: number
  }>({ rolls: [3, 5], subtotal: 8, total: 8 })

  const [coinCount, setCoinCount] = useState(1)
  const [coinFlips, setCoinFlips] = useState<Array<"Heads" | "Tails">>([
    "Heads",
  ])

  const handleRollDice = (s = sides, c = diceCount, m = modifier) => {
    setDiceResult(rollDice(s, c, m))
  }

  const handleFlipCoins = (c = coinCount) => {
    setCoinFlips(flipCoins(c))
  }

  const headsCount = coinFlips.filter((c) => c === "Heads").length
  const tailsCount = coinFlips.length - headsCount
  const features = getCommonFeatures(["PRIVACY", "CUSTOMIZABLE", "REAL_TIME"])

  return (
    <ToolLayout
      title="Dice & Coin Roller"
      description="Unbiased CSPRNG polyhedral dice (d4–d100) and multi-coin flip simulator powered by crypto.getRandomValues"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Polyhedral Dice Roller
                </CardTitle>
                <Badge variant="outline" className="font-mono">
                  {diceCount}d{sides}
                  {modifier >= 0 ? `+${modifier}` : modifier}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {[4, 6, 8, 10, 12, 20, 100].map((d) => (
                  <Button
                    key={d}
                    type="button"
                    size="sm"
                    variant={sides === d ? "default" : "outline"}
                    onClick={() => {
                      setSides(d)
                      handleRollDice(d, diceCount, modifier)
                    }}
                  >
                    d{d}
                  </Button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="dice-sides">Die</Label>
                  <Select
                    value={String(sides)}
                    onValueChange={(v) => setSides(Number(v))}
                  >
                    <SelectTrigger id="dice-sides">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[4, 6, 8, 10, 12, 20, 100].map((d) => (
                        <SelectItem key={d} value={String(d)}>
                          d{d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dice-count">Count</Label>
                  <Input
                    id="dice-count"
                    type="number"
                    min={1}
                    max={50}
                    value={diceCount}
                    onChange={(e) =>
                      setDiceCount(
                        Math.max(1, Math.min(50, Number(e.target.value) || 1))
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dice-mod">Modifier</Label>
                  <Input
                    id="dice-mod"
                    type="number"
                    min={-100}
                    max={100}
                    value={modifier}
                    onChange={(e) => setModifier(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <Button type="button" onClick={() => handleRollDice()}>
                <RefreshCw className="h-4 w-4" />
                Roll Dice
              </Button>

              <div className="bg-secondary/30 space-y-3 rounded-lg border p-4">
                <div className="text-center font-mono text-4xl font-semibold">
                  {diceResult.total}
                </div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {diceResult.rolls.map((val, i) => (
                    <Badge key={i} variant="secondary" className="font-mono">
                      {val}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Coin Flip Simulator</CardTitle>
                <Badge variant="outline" className="font-mono">
                  H: {headsCount} · T: {tailsCount}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="coin-count">Number of Coins</Label>
                  <Input
                    id="coin-count"
                    type="number"
                    min={1}
                    max={50}
                    value={coinCount}
                    onChange={(e) =>
                      setCoinCount(
                        Math.max(1, Math.min(50, Number(e.target.value) || 1))
                      )
                    }
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => handleFlipCoins()}
                  >
                    <RefreshCw className="h-4 w-4" />
                    Flip Coin{coinCount > 1 ? "s" : ""}
                  </Button>
                </div>
              </div>

              <div className="bg-secondary/30 flex min-h-[140px] flex-wrap items-center justify-center gap-2 rounded-lg border p-4">
                {coinFlips.map((side, i) => (
                  <Badge
                    key={i}
                    variant={side === "Heads" ? "default" : "secondary"}
                    className="px-3 py-1 text-sm"
                  >
                    {side}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
