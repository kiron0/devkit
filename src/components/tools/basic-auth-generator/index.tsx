"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { decodeBasicAuth, encodeBasicAuth } from "@/lib/tools/security-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Eye, EyeOff, Lock, RotateCcw } from "@/components/icons"

export function BasicAuthGenerator() {
  const [username, setUsername] = useState("devkit_admin")
  const [password, setPassword] = useState("s3cr3t_token!")
  const [targetUrl, setTargetUrl] = useState(
    "https://api.example.com/v1/profile"
  )
  const [showPassword, setShowPassword] = useState(false)
  const [rawHeader, setRawHeader] = useState(
    "Authorization: Basic YWRtaW46c2VjcmV0"
  )

  const encoded = useMemo(
    () => encodeBasicAuth(username, password, targetUrl),
    [username, password, targetUrl]
  )

  const decoded = useMemo(() => decodeBasicAuth(rawHeader), [rawHeader])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Basic Auth Generator"
      description="Encode UTF-8 credentials into RFC 7617 HTTP Basic Authorization headers or decode existing tokens locally"
    >
      <div className="space-y-6">
        <Tabs defaultValue="encode">
          <ToolControls>
            <TabsList>
              <TabsTrigger value="encode">Encode Credentials</TabsTrigger>
              <TabsTrigger value="decode">Decode Header</TabsTrigger>
            </TabsList>
            <Button
              variant="outline"
              onClick={() => {
                setUsername("")
                setPassword("")
                setRawHeader("")
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
          </ToolControls>

          <TabsContent value="encode" className="mt-4 space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Lock className="h-5 w-5" />
                    Credentials
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <div className="space-y-2">
                    <Label htmlFor="ba-user">Username</Label>
                    <Input
                      id="ba-user"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="username or API key"
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ba-pass">Password</Label>
                    <div className="flex gap-2">
                      <Input
                        id="ba-pass"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="password or secret"
                        className="font-mono text-sm"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ba-url">Request URL (for snippets)</Label>
                    <Input
                      id="ba-url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Generated Output</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor="ba-header"
                        className="text-muted-foreground text-xs"
                      >
                        HTTP Header
                      </Label>
                      <CopyButton text={encoded.header} />
                    </div>
                    <Input
                      id="ba-header"
                      readOnly
                      value={encoded.header}
                      className="font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor="ba-token"
                        className="text-muted-foreground text-xs"
                      >
                        Base64 Token
                      </Label>
                      <CopyButton text={encoded.token} />
                    </div>
                    <Input
                      id="ba-token"
                      readOnly
                      value={encoded.token}
                      className="font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-muted-foreground text-xs">
                        cURL Snippet
                      </Label>
                      <CopyButton text={encoded.curlSnippet} />
                    </div>
                    <Textarea
                      readOnly
                      value={encoded.curlSnippet}
                      className="min-h-[68px] font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-muted-foreground text-xs">
                        fetch() Snippet
                      </Label>
                      <CopyButton text={encoded.fetchSnippet} />
                    </div>
                    <Textarea
                      readOnly
                      value={encoded.fetchSnippet}
                      className="min-h-[100px] font-mono text-xs"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="decode" className="mt-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    Authorization Header or Base64 Token
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Textarea
                    value={rawHeader}
                    onChange={(e) => setRawHeader(e.target.value)}
                    placeholder="Paste 'Authorization: Basic ...' or raw Base64 token..."
                    className="min-h-[180px] font-mono text-sm"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Decoded Credentials
                    </CardTitle>
                    <Badge
                      variant={decoded.valid ? "secondary" : "destructive"}
                    >
                      {decoded.valid ? "Valid Token" : "Invalid"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  {decoded.valid ? (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="ba-dec-user">Decoded Username</Label>
                          <CopyButton text={decoded.username} />
                        </div>
                        <Input
                          id="ba-dec-user"
                          readOnly
                          value={decoded.username}
                          className="font-mono text-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="ba-dec-pass">Decoded Password</Label>
                          <CopyButton text={decoded.password} />
                        </div>
                        <Input
                          id="ba-dec-pass"
                          readOnly
                          value={decoded.password}
                          className="font-mono text-sm"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                      {decoded.error}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
