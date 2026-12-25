import type { MetadataRoute } from "next"
import { getBaseURL } from "@/utils/base-url"

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = await getBaseURL()
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
