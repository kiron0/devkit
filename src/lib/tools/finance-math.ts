export interface CompoundYearPoint {
  year: number
  contributions: number
  interest: number
  balance: number
}

export interface CompoundResult {
  finalBalance: number
  totalContributions: number
  totalInterest: number
  schedule: CompoundYearPoint[]
}

export function calculateCompoundInterest(opts: {
  principal: number
  monthlyContribution: number
  annualRatePercent: number
  years: number
  compoundsPerYear: number
}): CompoundResult {
  const principal = Math.max(0, opts.principal || 0)
  const monthlyContribution = Math.max(0, opts.monthlyContribution || 0)
  const annualRate = Math.max(0, opts.annualRatePercent || 0) / 100
  const years = Math.max(1, Math.min(60, Math.round(opts.years || 1)))
  const n = Math.max(1, opts.compoundsPerYear || 12)

  let balance = principal
  let totalContributions = principal
  const schedule: CompoundYearPoint[] = []

  const monthsTotal = years * 12
  const monthlyFactor = Math.pow(1 + annualRate / n, n / 12)

  for (let m = 1; m <= monthsTotal; m++) {
    balance = balance * monthlyFactor + monthlyContribution
    totalContributions += monthlyContribution
    if (m % 12 === 0) {
      schedule.push({
        year: m / 12,
        contributions: Math.round(totalContributions * 100) / 100,
        interest: Math.round((balance - totalContributions) * 100) / 100,
        balance: Math.round(balance * 100) / 100,
      })
    }
  }

  const finalBalance = Math.round(balance * 100) / 100
  const roundedContrib = Math.round(totalContributions * 100) / 100
  return {
    finalBalance,
    totalContributions: roundedContrib,
    totalInterest: Math.round((finalBalance - roundedContrib) * 100) / 100,
    schedule,
  }
}

export interface SavingsGoalResult {
  requiredMonthlyDeposit: number
  projectedFinal: number
  totalDeposits: number
  totalInterest: number
  monthsToTarget: number
}

export function calculateSavingsGoal(opts: {
  targetAmount: number
  initialSavings: number
  annualRatePercent: number
  months: number
}): SavingsGoalResult {
  const target = Math.max(0, opts.targetAmount || 0)
  const initial = Math.max(0, opts.initialSavings || 0)
  const months = Math.max(1, Math.min(600, Math.round(opts.months || 12)))
  const r = Math.max(0, opts.annualRatePercent || 0) / 100 / 12

  const futureInitial = initial * Math.pow(1 + r, months)
  const shortfall = Math.max(0, target - futureInitial)

  let requiredMonthly = 0
  if (shortfall > 0) {
    if (r === 0) {
      requiredMonthly = shortfall / months
    } else {
      const annuityFactor = (Math.pow(1 + r, months) - 1) / r
      requiredMonthly = shortfall / annuityFactor
    }
  }

  const roundedMonthly = Math.round(requiredMonthly * 100) / 100
  const totalDeposits =
    Math.round((initial + roundedMonthly * months) * 100) / 100
  const projectedFinal =
    r === 0
      ? totalDeposits
      : Math.round(
          (futureInitial +
            roundedMonthly * ((Math.pow(1 + r, months) - 1) / r)) *
            100
        ) / 100

  return {
    requiredMonthlyDeposit: roundedMonthly,
    projectedFinal,
    totalDeposits,
    totalInterest: Math.round((projectedFinal - totalDeposits) * 100) / 100,
    monthsToTarget: months,
  }
}

export interface TipSplitResult {
  subtotal: number
  taxAmount: number
  tipAmount: number
  totalAmount: number
  perPerson: number
}

export function calculateTipAndBillSplit(opts: {
  billAmount: number
  taxPercent: number
  tipPercent: number
  people: number
  tipOnPreTax?: boolean
  roundUpPerPerson?: boolean
}): TipSplitResult {
  const subtotal = Math.max(0, opts.billAmount || 0)
  const taxRate = Math.max(0, opts.taxPercent || 0) / 100
  const tipRate = Math.max(0, opts.tipPercent || 0) / 100
  const people = Math.max(1, Math.min(100, Math.round(opts.people || 1)))

  const taxAmount = subtotal * taxRate
  const tipBase = opts.tipOnPreTax !== false ? subtotal : subtotal + taxAmount
  const tipAmount = tipBase * tipRate
  let totalAmount = subtotal + taxAmount + tipAmount
  let perPerson = totalAmount / people

  if (opts.roundUpPerPerson) {
    perPerson = Math.ceil(perPerson)
    totalAmount = perPerson * people
  }

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    tipAmount: Math.round(tipAmount * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
    perPerson: Math.round(perPerson * 100) / 100,
  }
}

export function parsePageRanges(expr: string, totalPages: number): number[] {
  if (totalPages <= 0) return []
  const pages = new Set<number>()
  const parts = expr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/)
    if (rangeMatch) {
      const start = Math.max(1, Math.min(totalPages, Number(rangeMatch[1])))
      const end = Math.max(1, Math.min(totalPages, Number(rangeMatch[2])))
      const lo = Math.min(start, end)
      const hi = Math.max(start, end)
      for (let p = lo; p <= hi; p++) pages.add(p)
    } else if (/^\d+\s*-$|^-\s*\d+$/.test(part)) {
      const bound = Number(part.replace(/\D/g, ""))
      const start = part.startsWith("-") ? 1 : Math.max(1, bound)
      const end = part.startsWith("-")
        ? Math.min(bound, totalPages)
        : totalPages
      for (let p = start; p <= end; p++) pages.add(p)
    } else if (/^(odd|even)$/i.test(part)) {
      const first = part.toLowerCase() === "odd" ? 1 : 2
      for (let p = first; p <= totalPages; p += 2) pages.add(p)
    } else if (/^\d+$/.test(part)) {
      const p = Number(part)
      if (p >= 1 && p <= totalPages) pages.add(p)
    }
  }

  return Array.from(pages).sort((a, b) => a - b)
}
