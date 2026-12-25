import { Analytics } from "@vercel/analytics/next"
import NextTopLoader from "nextjs-toploader"

import { Toaster } from "@/components/ui/toaster"
import { CommandMenuProvider } from "@/components/common/command-menu"
import { PageBehaviors } from "@/components/common/page-behaviors"
import { ScrollToTop } from "@/components/common/scroll-to-top"

import { ThemeProvider } from "@/providers/theme-provider"

export function Providers({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <CommandMenuProvider>
        <main>{children}</main>
        <ScrollToTop />
        <PageBehaviors />
        <Toaster />
        <NextTopLoader showForHashAnchor={false} />
        <Analytics />
      </CommandMenuProvider>
    </ThemeProvider>
  )
}
