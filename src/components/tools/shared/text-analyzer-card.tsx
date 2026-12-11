"use client"

import { extractSentences, extractWords } from "@/lib/tools/text-metrics"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, StatsDisplay } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

export interface TextSampleOption {
  label: string
  text: string
}

interface TextAnalyzerCardProps {
  title: string
  ariaLabel: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  samples: TextSampleOption[]
  minHeightClass?: string
}

export function TextAnalyzerCard({
  title,
  ariaLabel,
  value,
  onChange,
  placeholder,
  samples,
  minHeightClass = "min-h-[260px]",
}: TextAnalyzerCardProps) {
  const words = extractWords(value).length
  const chars = Array.from(value).length
  const sentences = extractSentences(value).length

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5" />
            {title}
          </CardTitle>
          <div className="flex flex-wrap items-center gap-1.5">
            {samples.map((sample) => (
              <Button
                key={sample.label}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onChange(sample.text)}
              >
                {sample.label}
              </Button>
            ))}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onChange("")}
              disabled={!value}
            >
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
            <CopyButton text={value} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <Textarea
          aria-label={ariaLabel}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${minHeightClass} text-sm leading-relaxed`}
        />
        <StatsDisplay
          stats={[
            { label: "words", value: words },
            { label: "chars", value: chars },
            { label: "sentences", value: sentences },
          ]}
        />
      </CardContent>
    </Card>
  )
}
