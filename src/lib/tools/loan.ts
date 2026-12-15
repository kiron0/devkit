export function roundCents(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function monthlyPayment(
  principal: number,
  annualRatePct: number,
  months: number
): number {
  if (principal <= 0 || months <= 0) return 0
  const r = annualRatePct / 100 / 12
  if (r === 0) return roundCents(principal / months)
  return roundCents((principal * r) / (1 - (1 + r) ** -months))
}

export interface ExtraPayment {
  month: number
  amount: number
}

export interface ScheduleRow {
  month: number
  payment: number
  principal: number
  interest: number
  extra: number
  balance: number
  totalInterest: number
}

export interface LoanResult {
  payment: number
  schedule: ScheduleRow[]
  totalInterest: number
  totalPaid: number
  months: number
  baselineInterest: number
  baselineMonths: number
  interestSaved: number
  monthsSaved: number
}

function amortize(
  principal: number,
  annualRatePct: number,
  months: number,
  extraMonthly: number,
  extras: ExtraPayment[]
) {
  const r = annualRatePct / 100 / 12
  const payment = monthlyPayment(principal, annualRatePct, months)
  const rows: ScheduleRow[] = []
  let balance = roundCents(principal)
  let totalInterest = 0
  let month = 0
  while (balance > 0 && month < months * 2 + 12) {
    month++
    const interest = roundCents(balance * r)
    let principalPart = roundCents(Math.min(payment - interest, balance))
    if (principalPart < 0) principalPart = 0
    const oneTime = extras
      .filter((e) => e.month === month)
      .reduce((s, e) => s + e.amount, 0)
    let extra = roundCents(
      Math.min(Math.max(0, extraMonthly + oneTime), balance - principalPart)
    )
    if (month === months && balance - principalPart - extra > 0) {
      principalPart = roundCents(balance - extra)
    }
    if (extra < 0) extra = 0
    balance = roundCents(balance - principalPart - extra)
    totalInterest = roundCents(totalInterest + interest)
    rows.push({
      month,
      payment: roundCents(principalPart + interest),
      principal: principalPart,
      interest,
      extra,
      balance,
      totalInterest,
    })
  }
  return { payment, rows, totalInterest }
}

export function buildLoan(
  principal: number,
  annualRatePct: number,
  months: number,
  extraMonthly = 0,
  extras: ExtraPayment[] = []
): LoanResult {
  if (!(principal > 0)) throw new Error("Loan amount must be greater than 0")
  if (!(months >= 1 && months <= 1200))
    throw new Error("Term must be between 1 and 1200 months")
  if (!(annualRatePct >= 0 && annualRatePct <= 100))
    throw new Error("Rate must be between 0% and 100%")
  const withExtra = amortize(
    principal,
    annualRatePct,
    months,
    extraMonthly,
    extras
  )
  const baseline =
    extraMonthly > 0 || extras.length
      ? amortize(principal, annualRatePct, months, 0, [])
      : withExtra
  const totalPaid = roundCents(
    withExtra.rows.reduce((s, r) => s + r.payment + r.extra, 0)
  )
  return {
    payment: withExtra.payment,
    schedule: withExtra.rows,
    totalInterest: withExtra.totalInterest,
    totalPaid,
    months: withExtra.rows.length,
    baselineInterest: baseline.totalInterest,
    baselineMonths: baseline.rows.length,
    interestSaved: roundCents(baseline.totalInterest - withExtra.totalInterest),
    monthsSaved: baseline.rows.length - withExtra.rows.length,
  }
}

export interface MortgageCosts {
  propertyTaxYearly: number
  insuranceYearly: number
  hoaMonthly: number
  pmiRatePct: number
}

export function monthlyHousingCost(
  loanAmount: number,
  homePrice: number,
  payment: number,
  c: MortgageCosts
) {
  const ltv = homePrice > 0 ? loanAmount / homePrice : 0
  const pmi = ltv > 0.8 ? roundCents((loanAmount * c.pmiRatePct) / 100 / 12) : 0
  const tax = roundCents(c.propertyTaxYearly / 12)
  const insurance = roundCents(c.insuranceYearly / 12)
  return {
    principalAndInterest: payment,
    tax,
    insurance,
    hoa: roundCents(c.hoaMonthly),
    pmi,
    total: roundCents(payment + tax + insurance + c.hoaMonthly + pmi),
    ltv,
  }
}

export function yearlySummary(schedule: ScheduleRow[]) {
  const years: Array<{
    year: number
    principal: number
    interest: number
    balance: number
  }> = []
  for (const row of schedule) {
    const y = Math.ceil(row.month / 12)
    let entry = years[y - 1]
    if (!entry) {
      entry = { year: y, principal: 0, interest: 0, balance: 0 }
      years[y - 1] = entry
    }
    entry.principal = roundCents(entry.principal + row.principal + row.extra)
    entry.interest = roundCents(entry.interest + row.interest)
    entry.balance = row.balance
  }
  return years
}

export function scheduleToCsv(schedule: ScheduleRow[]): string {
  const header = "month,payment,principal,interest,extra,balance,total_interest"
  const rows = schedule.map((r) =>
    [
      String(r.month),
      ...[
        r.payment,
        r.principal,
        r.interest,
        r.extra,
        r.balance,
        r.totalInterest,
      ].map((n) => n.toFixed(2)),
    ].join(",")
  )
  return [header, ...rows].join("\n") + "\n"
}
