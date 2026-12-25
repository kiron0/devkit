import type { Metadata } from "next"

import { Tools } from "@/components/tools"

export const metadata: Metadata = {
  title: "All Tools",
  description:
    "Every DevKit tool by category. Search formatters, converters, validators, generators and debuggers that run in your browser.",
  alternates: { canonical: "/tools" },
}

export default function Page() {
  return <Tools />
}
