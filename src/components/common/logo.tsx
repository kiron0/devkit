import Image from "next/image"

import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  priority?: boolean
}

export function Logo({ className, priority = false }: LogoProps) {
  return (
    <>
      <Image
        src="/logo-mark.svg"
        alt="DevKit"
        width={64}
        height={64}
        priority={priority}
        className={cn("size-6 shrink-0 object-contain dark:hidden", className)}
      />
      <Image
        src="/logo-mark-light.svg"
        alt="DevKit"
        width={64}
        height={64}
        priority={priority}
        className={cn(
          "hidden size-6 shrink-0 object-contain dark:block",
          className
        )}
      />
    </>
  )
}
