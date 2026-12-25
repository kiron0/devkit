"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  applyBitOp,
  BIT_OPS,
  floatFromHex,
  inspectFloat,
  inspectInteger,
  parseIntegerInput,
  type BitOp,
  type FloatPrecision,
  type IntWidth,
} from "@/lib/tools/binary-tools"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { ErrorNote } from "@/components/tools/shared/tool-panels"

const WIDTHS: IntWidth[] = [8, 16, 32, 64]

function BitGrid({
  bits,
  onToggle,
  groups,
}: {
  bits: string
  onToggle?: (index: number) => void
  groups?: Array<{ from: number; to: number; className: string }>
}) {
  const classFor = (i: number) =>
    groups?.find((g) => i >= g.from && i < g.to)?.className ?? ""
  const rows = bits.match(/.{1,32}/g) ?? []
  return (
    <div className="-m-1 space-y-1.5 overflow-x-auto p-1">
      {rows.map((row, r) => (
        <div key={r} className="flex gap-0.5">
          {[...row].map((b, c) => {
            const i = r * 32 + c
            return (
              <Button
                variant="bare"
                size="bare"
                key={i}
                type="button"
                disabled={!onToggle}
                onClick={() => onToggle?.(i)}
                title={`bit ${bits.length - 1 - i}`}
                aria-label={`Bit ${bits.length - 1 - i}: ${b}`}
                className={`h-7 w-5 shrink-0 rounded-sm border font-mono text-xs transition-colors ${
                  b === "1"
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background text-muted-foreground"
                } ${classFor(i)} ${c % 8 === 0 && c > 0 ? "ml-1.5" : ""} enabled:hover:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]`}
              >
                {b}
              </Button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b py-2 text-sm last:border-b-0">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="flex min-w-0 items-center gap-2">
        <code className="font-mono break-all">{value}</code>
        <CopyButton text={value} />
      </span>
    </div>
  )
}

function IntegerPanel() {
  const [input, setInput] = useState("-42")
  const [width, setWidth] = useState<IntWidth>(32)
  const [operand, setOperand] = useState("0x0F")
  const [op, setOp] = useState<BitOp>("and")

  const parsed = useMemo(() => {
    try {
      return { value: parseIntegerInput(input), error: "" }
    } catch (err) {
      return {
        value: BigInt(0),
        error: err instanceof Error ? err.message : "Invalid number",
      }
    }
  }, [input])
  const view = inspectInteger(parsed.value, width)

  const opResult = useMemo(() => {
    try {
      const b = parseIntegerInput(operand)
      return {
        view: inspectInteger(applyBitOp(op, parsed.value, b, width), width),
        error: "",
      }
    } catch (err) {
      return {
        view: null,
        error: err instanceof Error ? err.message : "Invalid operand",
      }
    }
  }, [op, operand, parsed.value, width])

  const toggle = (i: number) => {
    const bitPos = BigInt(width - 1 - i)
    const next = view.unsigned ^ (BigInt(1) << bitPos)
    setInput(String(BigInt.asIntN(width, next)))
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">Integer</CardTitle>
            <Tabs
              value={String(width)}
              onValueChange={(v) => setWidth(Number(v) as IntWidth)}
            >
              <TabsList>
                {WIDTHS.map((w) => (
                  <TabsTrigger key={w} value={String(w)}>
                    {w}-bit
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <Input
            aria-label="Integer value"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="font-mono"
            placeholder="42, -1, 0xFF, 0b1010"
          />
          {parsed.error && <ErrorNote>{parsed.error}</ErrorNote>}
          {view.wrapped && !parsed.error && (
            <p className="text-sm text-amber-700 dark:text-amber-300">
              Value does not fit in {width} bits; showing the wrapped result.
            </p>
          )}
          <BitGrid bits={view.binary} onToggle={toggle} />
          <p className="text-muted-foreground text-xs">
            Click a bit to flip it. Bit 0 is on the right.
          </p>
          <div>
            <Field label="Unsigned" value={view.unsigned.toString()} />
            <Field
              label="Signed (two's complement)"
              value={view.signed.toString()}
            />
            <Field label="Hex" value={`0x${view.hex}`} />
            <Field label="Octal" value={`0o${view.octal}`} />
            <Field
              label="Bytes (big-endian)"
              value={view.bytesBigEndian.join(" ")}
            />
            <Field
              label="Bytes (little-endian)"
              value={view.bytesLittleEndian.join(" ")}
            />
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">{view.popcount} set bits</Badge>
            <Badge variant="outline">{view.leadingZeros} leading zeros</Badge>
            <Badge variant="outline">{view.trailingZeros} trailing zeros</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Bitwise operation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bit-op">Operation</Label>
              <Select value={op} onValueChange={(v) => setOp(v as BitOp)}>
                <SelectTrigger id="bit-op">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BIT_OPS.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bit-b">B</Label>
              <Input
                id="bit-b"
                value={operand}
                onChange={(e) => setOperand(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>
          {opResult.error ? (
            <ErrorNote>{opResult.error}</ErrorNote>
          ) : (
            opResult.view && (
              <>
                <BitGrid bits={opResult.view.binary} />
                <div>
                  <Field
                    label="Unsigned"
                    value={opResult.view.unsigned.toString()}
                  />
                  <Field
                    label="Signed"
                    value={opResult.view.signed.toString()}
                  />
                  <Field label="Hex" value={`0x${opResult.view.hex}`} />
                  <Field label="Binary" value={opResult.view.binary} />
                </div>
              </>
            )
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function FloatPanel() {
  const [input, setInput] = useState("0.1")
  const [hexInput, setHexInput] = useState("")
  const [precision, setPrecision] = useState<FloatPrecision>(64)

  const value = useMemo(() => {
    if (hexInput.trim()) {
      try {
        return { v: floatFromHex(hexInput, precision), error: "" }
      } catch (err) {
        return {
          v: NaN,
          error: err instanceof Error ? err.message : "Invalid hex",
        }
      }
    }
    const t = input.trim().toLowerCase()
    const v =
      t === "inf" || t === "infinity"
        ? Infinity
        : t === "-inf" || t === "-infinity"
          ? -Infinity
          : t === "nan"
            ? NaN
            : Number(t)
    if (t === "" || (Number.isNaN(v) && t !== "nan"))
      return { v: NaN, error: "Enter a decimal number, Infinity, or NaN" }
    return { v, error: "" }
  }, [input, hexInput, precision])

  const view = inspectFloat(value.v, precision)
  const expLen = view.exponentBits.length
  const bits = `${view.sign}${view.exponentBits}${view.mantissaBits}`

  return (
    <Card className="min-w-0">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">IEEE-754 float</CardTitle>
          <Tabs
            value={String(precision)}
            onValueChange={(v) => setPrecision(Number(v) as FloatPrecision)}
          >
            <TabsList>
              <TabsTrigger value="32">float32</TabsTrigger>
              <TabsTrigger value="64">float64</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="float-dec">Decimal value</Label>
            <Input
              id="float-dec"
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setHexInput("")
              }}
              className="font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="float-hex">Or raw hex bits</Label>
            <Input
              id="float-hex"
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              placeholder={precision === 32 ? "3DCCCCCD" : "3FB999999999999A"}
              className="font-mono"
            />
          </div>
        </div>
        {value.error && <ErrorNote>{value.error}</ErrorNote>}
        <BitGrid
          bits={bits}
          groups={[
            { from: 0, to: 1, className: "ring-1 ring-rose-500/60" },
            { from: 1, to: 1 + expLen, className: "ring-1 ring-sky-500/60" },
          ]}
        />
        <div className="flex flex-wrap gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-1 ring-rose-500/60" />
            sign
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-1 ring-sky-500/60" />
            exponent ({expLen} bits)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border" />
            mantissa ({view.mantissaBits.length} bits)
          </span>
          <Badge variant="outline">{view.kind}</Badge>
        </div>
        <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
          <div>
            <Field label="Stored value" value={String(view.stored)} />
            <Field label="Exact stored decimal" value={view.exactDecimal} />
            <Field
              label="Rounding error"
              value={
                view.roundingError === 0
                  ? "0 (exact)"
                  : view.roundingError.toExponential(6)
              }
            />
          </div>
          <div>
            <Field label="Hex bits" value={`0x${view.hex}`} />
            <Field
              label="Sign"
              value={view.sign ? "1 (negative)" : "0 (positive)"}
            />
            <Field
              label="Exponent"
              value={`${view.exponentRaw} raw, 2^${view.exponentUnbiased}`}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function BitwiseFloatInspector() {
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])
  return (
    <ToolLayout
      title="Bitwise & IEEE-754 Inspector"
      description="See integers as 8 to 64 bits with two's complement, endianness, and bitwise operations, and break float32 or float64 values into sign, exponent, mantissa, and exact stored decimal"
    >
      <div className="space-y-6">
        <Tabs defaultValue="int">
          <TabsList>
            <TabsTrigger value="int">Integers</TabsTrigger>
            <TabsTrigger value="float">Floats</TabsTrigger>
          </TabsList>
          <TabsContent value="int" className="mt-4">
            <IntegerPanel />
          </TabsContent>
          <TabsContent value="float" className="mt-4">
            <FloatPanel />
          </TabsContent>
        </Tabs>
        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
