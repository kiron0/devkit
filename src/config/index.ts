const title = "DevKit"

export const Config = {
  title,
  slogan: "Local browser utilities for developers",
  description: `${title} is a local-first workbench of developer utilities—regex testing, JSON formatting, JWT inspection, encoding, CSS generators, and converters—running directly in your browser.`,
  shortDescription:
    "Local-first browser utilities for regex, JSON, JWT, encoding, CSS, and data conversion",
  keywords: [
    "regex tester",
    "json formatter",
    "base64 encoder",
    "url encoder",
    "password generator",
    "hash generator",
    "color converter",
    "text utilities",
    "uuid generator",
    "developer tools",
    "next.js",
    "typescript",
    "web development",
    "code validation",
    "tailwindcss",
    "shadcn-ui",
    "development utilities",
  ],
  features: [
    {
      title: "38 working utilities",
      description:
        "Regex, JSON, JWT, cron, SQL, CSS layout, QR codes, and image tools ready to use now",
      icon: "wrench",
    },
    {
      title: "Local execution",
      description:
        "Payloads, tokens, and snippets stay in your browser tab with no server upload",
      icon: "shield",
    },
    {
      title: "Keyboard first",
      description:
        "Jump to any utility from anywhere with Command+K or filter directly in the workbench",
      icon: "keyboard",
    },
    {
      title: "Direct export",
      description:
        "Copy formatted output, download files, or share state via URL parameters without signing in",
      icon: "share",
    },
  ],
  author: {
    name: "Toufiq Hasan Kiron",
    url: "https://github.com/kiron0",
  },
  defaultAvatar: "/favicon.ico",
  logo: "/logo.png",
  ogImage: "/og.png",
  social: {
    github: "https://github.com/kiron0/devkit",
    twitter: "#",
    linkedin: "#",
  },
  env: {
    nodeEnv: process.env.NEXT_PUBLIC_NODE_ENV as "development" | "production",
  },
}
