import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot as SlotPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const LAYOUT =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[8px] text-sm font-medium transition-[color,background-color,border-color,opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] [&_svg:not([class*='size-'])]:size-4 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"

const buttonVariantsBase = cva(
  "cursor-pointer outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: [
          LAYOUT,
          "bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-primary/90",
        ],
        destructive: [
          LAYOUT,
          "bg-destructive text-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        ],
        outline: [
          LAYOUT,
          "border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:bg-accent hover:text-accent-foreground",
        ],
        secondary: [
          LAYOUT,
          "bg-secondary text-secondary-foreground border border-border dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:bg-secondary/80",
        ],
        ghost: [LAYOUT, "hover:bg-accent hover:text-accent-foreground"],
        link: [LAYOUT, "text-foreground underline-offset-4 hover:underline"],
        bare: "",
      },
      size: {
        default: "h-9 px-4 py-2 pointer-coarse:min-h-11 has-[>svg]:px-3",
        sm: "h-8 rounded-[8px] gap-1.5 px-3 pointer-coarse:min-h-11 has-[>svg]:px-2.5",
        lg: "h-11 rounded-[8px] px-5 has-[>svg]:px-4",
        icon: "size-9 pointer-coarse:min-h-11 pointer-coarse:min-w-11",
        bare: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function buttonVariants(props?: Parameters<typeof buttonVariantsBase>[0]) {
  return cn(buttonVariantsBase(props))
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? SlotPrimitive.Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
