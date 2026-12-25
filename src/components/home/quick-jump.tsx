"use client"

import { Button } from "@/components/ui/button"
import { Kbd, useCommandMenu } from "@/components/common"

export function QuickJump() {
  const { setOpen } = useCommandMenu()
  return (
    <Button
      type="button"
      variant="bare"
      size="bare"
      onClick={() => setOpen(true)}
      className="hover:text-foreground inline-flex min-h-6 items-center gap-1.5 rounded-[6px] transition-colors duration-150 pointer-coarse:min-h-11"
    >
      <Kbd>⌘K</Kbd>
      <span>find a tool</span>
    </Button>
  )
}
