"use client"

import { useMemo, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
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
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Download, Plus, Trash2 } from "@/components/icons"

interface InvoiceLine {
  id: string
  description: string
  quantity: number
  rate: number
}

const CURRENCIES: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "CA$",
  AUD: "A$",
}

export function InvoiceGenerator() {
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-001")
  const [issueDate, setIssueDate] = useState("2026-12-11")
  const [dueDate, setDueDate] = useState("2026-12-25")
  const [currency, setCurrency] = useState("USD")
  const [fromName, setFromName] = useState("DevKit Studio\nhello@devkit.local")
  const [toName, setToName] = useState("Acme Corporation\nbilling@acme.example")
  const [notes, setNotes] = useState(
    "Thank you for your business. Payment due within 14 days."
  )
  const [taxRate, setTaxRate] = useState(10)
  const [discountRate, setDiscountRate] = useState(0)
  const [items, setItems] = useState<InvoiceLine[]>([
    {
      id: "line-1",
      description: "Web Engineering & Architecture",
      quantity: 10,
      rate: 120,
    },
    {
      id: "line-2",
      description: "UI Design System Audit",
      quantity: 4,
      rate: 95,
    },
  ])
  const lineIdRef = useRef(2)

  const symbol = CURRENCIES[currency] ?? "$"
  const fmt = (n: number) => `${symbol}${n.toFixed(2)}`

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.rate),
      0
    )
    const discountAmount = subtotal * (Math.max(0, discountRate) / 100)
    const taxable = Math.max(0, subtotal - discountAmount)
    const taxAmount = taxable * (Math.max(0, taxRate) / 100)
    const grandTotal = taxable + taxAmount
    return { subtotal, discountAmount, taxAmount, grandTotal }
  }, [items, taxRate, discountRate])

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `line-${++lineIdRef.current}`,
        description: "New Service",
        quantity: 1,
        rate: 100,
      },
    ])
  }

  const updateItem = (id: string, patch: Partial<InvoiceLine>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    )
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id))
  }

  const downloadPdf = async () => {
    const { jsPDF } = await import("jspdf")
    const doc = new jsPDF({ unit: "pt", format: "a4" })
    doc.setFontSize(22)
    doc.text(`INVOICE ${invoiceNumber}`, 48, 60)
    doc.setFontSize(10)
    doc.text(`Issue: ${issueDate}   Due: ${dueDate}`, 48, 82)

    doc.setFontSize(11)
    doc.text("From:", 48, 120)
    doc.text(fromName, 48, 136)
    doc.text("Bill To:", 320, 120)
    doc.text(toName, 320, 136)

    let y = 210
    doc.setFontSize(10)
    doc.text("Description", 48, y)
    doc.text("Qty", 340, y)
    doc.text("Rate", 400, y)
    doc.text("Amount", 480, y)
    y += 14
    doc.line(48, y, 545, y)
    y += 18

    for (const item of items) {
      const amount = Math.max(0, item.quantity) * Math.max(0, item.rate)
      doc.text(item.description.slice(0, 48), 48, y)
      doc.text(String(item.quantity), 340, y)
      doc.text(fmt(item.rate), 400, y)
      doc.text(fmt(amount), 480, y)
      y += 20
    }

    y += 14
    doc.line(340, y, 545, y)
    y += 20
    doc.text(`Subtotal: ${fmt(totals.subtotal)}`, 390, y)
    y += 16
    if (totals.discountAmount > 0) {
      doc.text(
        `Discount (${discountRate}%): -${fmt(totals.discountAmount)}`,
        390,
        y
      )
      y += 16
    }
    doc.text(`Tax (${taxRate}%): ${fmt(totals.taxAmount)}`, 390, y)
    y += 18
    doc.setFontSize(13)
    doc.text(`Total: ${fmt(totals.grandTotal)}`, 390, y)

    if (notes.trim()) {
      doc.setFontSize(9)
      doc.text(notes.trim(), 48, Math.min(760, y + 48))
    }

    const safeFile =
      invoiceNumber.trim().replace(/[^a-z0-9._-]+/gi, "-") || "invoice"
    doc.save(`${safeFile}.pdf`)
  }

  const textSummary = [
    `Invoice ${invoiceNumber} (${issueDate} -> ${dueDate})`,
    ...items.map(
      (it) =>
        `- ${it.description}: ${it.quantity} x ${fmt(it.rate)} = ${fmt(it.quantity * it.rate)}`
    ),
    `Total (${currency}): ${fmt(totals.grandTotal)}`,
  ].join("\n")

  const features = getCommonFeatures(["PRIVACY", "COPY_READY", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="Invoice Generator"
      description="Build itemized invoices with tax, discount, multi-currency totals, live preview, and instant PDF export"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button type="button" onClick={downloadPdf}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button type="button" variant="outline" onClick={addItem}>
            <Plus className="h-4 w-4" />
            Add Line Item
          </Button>
          <CopyButton text={textSummary} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Invoice Editor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="inv-num">Invoice #</Label>
                  <Input
                    id="inv-num"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inv-cur">Currency</Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger id="inv-cur">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(CURRENCIES).map((c) => (
                        <SelectItem key={c} value={c}>
                          {c} ({CURRENCIES[c]})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inv-issue">Issue Date</Label>
                  <Input
                    id="inv-issue"
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inv-due">Due Date</Label>
                  <Input
                    id="inv-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="inv-from">From</Label>
                  <Textarea
                    id="inv-from"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inv-to">Bill To</Label>
                  <Textarea
                    id="inv-to"
                    value={toName}
                    onChange={(e) => setToName(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Line Items</Label>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 items-center gap-2"
                  >
                    <Input
                      className="col-span-6"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.id, { description: e.target.value })
                      }
                      aria-label="Item description"
                    />
                    <Input
                      className="col-span-2"
                      type="number"
                      min={0}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, {
                          quantity: Number(e.target.value) || 0,
                        })
                      }
                      aria-label="Item quantity"
                    />
                    <Input
                      className="col-span-3"
                      type="number"
                      min={0}
                      value={item.rate}
                      onChange={(e) =>
                        updateItem(item.id, {
                          rate: Number(e.target.value) || 0,
                        })
                      }
                      aria-label="Item rate"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="col-span-1"
                      aria-label="Remove item"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="inv-tax">Tax (%)</Label>
                  <Input
                    id="inv-tax"
                    type="number"
                    min={0}
                    step="0.5"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inv-discount">Discount (%)</Label>
                  <Input
                    id="inv-discount"
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={discountRate}
                    onChange={(e) =>
                      setDiscountRate(Number(e.target.value) || 0)
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="inv-notes">Payment Notes</Label>
                <Textarea
                  id="inv-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[60px]"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Invoice Totals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="bg-primary/10 border-primary/20 rounded-lg border p-4 text-center">
                <div className="text-muted-foreground text-xs uppercase">
                  Amount Due
                </div>
                <div className="text-primary mt-1 font-mono text-3xl font-semibold">
                  {fmt(totals.grandTotal)}
                </div>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono">{fmt(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-muted-foreground">
                  Discount ({discountRate}%)
                </span>
                <span className="font-mono">-{fmt(totals.discountAmount)}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-muted-foreground">Tax ({taxRate}%)</span>
                <span className="font-mono">{fmt(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total ({currency})</span>
                <span className="font-mono">{fmt(totals.grandTotal)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
