import { Check, X } from "@/components/icons"

import { cn } from "@/lib/utils"

interface ValidationBadgeProps {
  isValid: boolean | null
  validText?: string
  invalidText?: string
  className?: string
}

export function ValidationBadge({
  isValid,
  validText = "Valid",
  invalidText = "Invalid",
  className = "",
}: ValidationBadgeProps) {
  if (isValid === null) return null

  const cleanValid = validText.replace(/^[✓✔✗✕]\s*/u, "")
  const cleanInvalid = invalidText.replace(/^[✓✔✗✕]\s*/u, "")

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 font-mono text-xs font-normal tabular-nums",
        isValid
          ? "border-positive/25 bg-positive/10 text-positive"
          : "border-destructive/25 bg-destructive/10 text-destructive",
        className
      )}
    >
      {isValid ? (
        <Check className="size-3.5 stroke-[1.5]" aria-hidden="true" />
      ) : (
        <X className="size-3.5 stroke-[1.5]" aria-hidden="true" />
      )}
      {isValid ? cleanValid : cleanInvalid}
    </span>
  )
}
