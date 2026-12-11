import { headers } from "next/headers"

function normalizeOrigin(raw: string | undefined): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    return new URL(withProto).origin
  } catch {
    return null
  }
}

export async function getBaseURL(): Promise<string> {
  const envOrigin =
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ||
    normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
    normalizeOrigin(process.env.VERCEL_URL)
  if (envOrigin) return envOrigin

  try {
    const hdrs = await headers()
    const rawHost = hdrs.get("x-forwarded-host") || hdrs.get("host") || ""
    const host = rawHost.split(",")[0].trim()
    if (host && /^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) {
      const isLocal =
        host.startsWith("localhost") ||
        host.startsWith("127.0.0.1") ||
        host.startsWith("[::1]")
      const proto =
        hdrs.get("x-forwarded-proto") || (isLocal ? "http" : "https")
      return `${proto === "http" ? "http" : "https"}://${host}`
    }
  } catch {
    // Outside request context (e.g., static prerender)
  }

  return "http://localhost:3000"
}
