import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { ArrowRight } from "@/components/icons"

export function NotFound() {
  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col items-start justify-center px-6">
      <span className="text-subtle-foreground font-mono text-xs tabular-nums">
        404
      </span>
      <h1 className="text-foreground mt-2 text-2xl leading-[1.15] font-medium tracking-[-0.02em]">
        Page not found
      </h1>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        The route you requested is not in DevKit
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link href="/tools" className={buttonVariants({ variant: "default" })}>
          Open workbench
          <ArrowRight className="size-4 stroke-[1.5]" />
        </Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Home
        </Link>
      </div>
    </div>
  )
}
