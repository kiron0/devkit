import { Analytics } from "@vercel/analytics/next"
import NextTopLoader from "nextjs-toploader"

import { Toaster } from "@/components/ui/toaster"
import { ScrollToTop } from "@/components/common/scroll-to-top"
import { CommandMenuProvider } from "@/components/common/command-menu"

import { ThemeProvider } from "@/providers/theme-provider"

export function Providers({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange
    >
      <CommandMenuProvider>
        <main>{children}</main>
        <ScrollToTop />
        <Toaster />
        <NextTopLoader showForHashAnchor={false} />
        <Analytics />
      </CommandMenuProvider>
    </ThemeProvider>
  )
}
