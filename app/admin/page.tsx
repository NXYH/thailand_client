import type { Metadata } from "next"

import { Stub } from "@/components/kit"

export const metadata: Metadata = { robots: { index: false } }

export default function Page() {
  return <Stub name="Admin" />
}
