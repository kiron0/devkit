const title = "DevKit"

export const Config = {
  title,
  slogan: "Developer tools that run in your browser",
  description: `Free tools for developers and everyday files: format JSON, test regex, convert and compress images, edit photos and merge PDFs. ${title} runs in your browser, with no account.`,
  shortDescription:
    "Tools for code, data, images and PDFs that run in your browser",
  keywords: [
    "regex tester",
    "json formatter",
    "base64 encoder",
    "url encoder",
    "password generator",
    "hash generator",
    "color converter",
    "text utilities",
    "image converter",
    "image compressor",
    "photo editor",
    "heic to jpg",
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
      title: "Works on your device",
      description:
        "Files, tokens and code you add stay in your browser and are not uploaded",
      icon: "shield",
    },
    {
      title: "Keyboard first",
      description:
        "Press ⌘K or Ctrl+K on any page, type a few letters and open the tool",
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
