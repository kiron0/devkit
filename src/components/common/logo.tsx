import Image from "next/image"
import { Config } from "@/config"

import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  priority?: boolean
}

export function Logo({ className, priority = false }: LogoProps) {
  return (
    <Image
      src={Config.logo}
      alt="DevKit mark"
      width={64}
      height={64}
      priority={priority}
      className={cn("size-6 shrink-0 object-contain", className)}
    />
  )
}
