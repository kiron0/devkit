import Link from "next/link"
import { getReadyTools } from "@/utils"

import { buttonVariants } from "@/components/ui/button"
import { ArrowLeft, Wrench } from "@/components/icons"

export const ComingSoon = () => {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-xl flex-col items-start justify-center px-6 py-16 md:px-8">
      <div className="border-border bg-card flex size-10 items-center justify-center rounded-[10px] border">
        <Wrench
          className="text-subtle-foreground size-5 stroke-[1.5]"
          aria-hidden="true"
        />
      </div>

      <span className="text-brand mt-6 font-mono text-xs">Planned</span>

      <h1 className="text-foreground mt-2 text-2xl leading-[1.15] font-medium tracking-[-0.02em] sm:text-3xl">
        This utility is in development
      </h1>

      <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
        This tool is queued for a future release. The {getReadyTools().length}{" "}
        ready ones are in the workbench.
      </p>

      <div className="mt-8 flex items-center gap-3">
        <Link
          href="/tools"
          className={buttonVariants({
            variant: "default",
            size: "default",
          })}
        >
          <ArrowLeft className="size-4 stroke-[1.5]" />
          Browse ready tools
        </Link>
      </div>
    </div>
  )
}
