import type { Metadata } from "next"
import { Geist_Mono, Onest } from "next/font/google"
import { Config } from "@/config"
import { Providers } from "@/providers"

import { cn } from "@/lib/utils"

import "@/styles/globals.css"

import { getBaseURL } from "@/utils/base-url"

const fontSans = Onest({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-onest",
})

const fontMono = Geist_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

export async function generateMetadata(): Promise<Metadata> {
  const BASE_URL = await getBaseURL()

  return {
    metadataBase: new URL(BASE_URL),
    title: {
      template: `%s | ${Config.title} - ${Config.slogan}`,
      absolute: `${Config.title} - ${Config.slogan}`,
    },
    description: Config.description,
    manifest: "/site.webmanifest",
    openGraph: {
      type: "website",
      siteName: Config.title,
      images: [
        {
          url: Config.ogImage,
          width: 1200,
          height: 630,
          alt: Config.title,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
    keywords: Config.keywords,
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(fontSans.variable, fontMono.variable)}
    >
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
