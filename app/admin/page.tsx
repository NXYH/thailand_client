import type { Metadata } from "next"

import { Admin } from "@/components/admin/shell"

export const metadata: Metadata = { robots: { index: false } }

export default function Page() {
  return <Admin />
}
