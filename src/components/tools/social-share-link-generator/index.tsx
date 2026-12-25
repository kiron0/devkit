"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { generateSocialShareLinks } from "@/lib/tools/seo-tools"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"

export function SocialShareLinkGenerator() {
  const [url, setUrl] = useState("https://devkit.kiron.dev")
  const [title, setTitle] = useState(
    "DevKit — Fast Client-Side Developer Utilities"
  )
  const [description, setDescription] = useState(
    "160+ privacy-first utilities running locally in your browser."
  )
  const [hashtags, setHashtags] = useState("webdev,typescript")

  const links = useMemo(
    () => generateSocialShareLinks({ url, title, description, hashtags }),
    [url, title, description, hashtags]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Social Share Link Generator"
      description="Create properly encoded share URLs and safe rel='noopener noreferrer' HTML snippets for X/Twitter, LinkedIn, Reddit, WhatsApp, and email"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Share Payload</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ss-url">Page URL</Label>
              <Input
                id="ss-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="font-mono text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ss-tags">Hashtags (comma-separated)</Label>
              <Input
                id="ss-tags"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ss-title">Title / Text</Label>
              <Input
                id="ss-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ss-desc">Email Body Summary</Label>
              <Textarea
                id="ss-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[38px] text-sm"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {links.map((item) => (
            <Card key={item.platform}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{item.platform}</CardTitle>
                  <div className="flex gap-1.5">
                    <CopyButton text={item.url} size="sm" variant="outline" />
                    <CopyButton
                      text={item.htmlAnchor}
                      size="sm"
                      variant="ghost"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-1.5 pt-0">
                <Input
                  aria-label={`${item.platform} share link`}
                  readOnly
                  value={item.url}
                  className="font-mono text-xs"
                />
                <div className="text-muted-foreground truncate font-mono text-[0.6875rem]">
                  {item.htmlAnchor}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
