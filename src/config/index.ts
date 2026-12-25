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
      title: "Tools for the whole job",
      description:
        "Regex, JSON, JWT, cURL, HAR, SQL, CSS, PDF and image tools in one workbench",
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
      title: "Copy or download",
      description:
        "Copy the output or download it as a file without signing in",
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
