import { QuoteReady } from "@/components/quote-ready"

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  return <QuoteReady code={(await params).code} />
}
