"use client"

import { ArrowLeft, Download, Share2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useSyncExternalStore } from "react"
import { toast } from "sonner"

import { surface, WhatsAppButton } from "@/components/kit"
import { DetailSkeleton, NotFound } from "@/components/tours"
import { Button } from "@/components/ui/button"
import { decodeQuote, encodeQuote, NOTE, quoteCode, quoteMessage, quoteTotals, rupees } from "@/lib/quote"
import { contact, quotes } from "@/lib/store"
import type { Quote } from "@/lib/types"

/** Saves the quote on this device and opens its "Your quote is ready" page. */
export function useQuoteSender() {
  quotes.use() // subscribing loads saved quotes, so a new one is appended and not written over them
  const router = useRouter()
  return async (draft: Omit<Quote, "code" | "date">) => {
    const q: Quote = { ...draft, code: quoteCode(), date: new Date().toISOString() }
    await quotes.set([...quotes.get().slice(-49), q])
    // The quote also rides in the #fragment, so the link opens on any device (see encodeQuote).
    router.push(`/quote/${q.code}#${encodeQuote(q)}`)
  }
}

const onHash = (fn: () => void) => {
  window.addEventListener("hashchange", fn)
  return () => window.removeEventListener("hashchange", fn)
}

export function QuoteReady({ code }: { code: string }) {
  const saved = quotes.use().find((x) => x.code === code)
  const ready = quotes.useReady()
  const c = contact.use()
  const router = useRouter()
  const hash = useSyncExternalStore(onHash, () => location.hash.slice(1), () => "")
  const shared = hash ? decodeQuote(hash) : null
  const q = saved ?? (shared?.code === code ? shared : undefined)
  const mine = !!saved // made on this device, so "Edit details" has a form to go back to
  if (!q) return ready ? <NotFound what="Quote" href="/" back="Back to home" /> : <DetailSkeleton />
  const { subtotal, gst, total } = quoteTotals(q)
  const share = async () => {
    const url = `${location.origin}/quote/${q.code}#${encodeQuote(q)}`
    try {
      if (navigator.share) return await navigator.share({ title: `${c.name} quote ${q.code}`, url })
      await navigator.clipboard.writeText(url)
      toast.success("Link copied")
    } catch {} // share sheet dismissed
  }
  const money = (l: Quote["lines"][number]) => (l.amount ? rupees(l.amount) : l.detail?.includes("free") ? "Free" : "On request")

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16 print:max-w-none print:p-0">
      {/* Letterhead: the site header is hidden on paper. */}
      <div className="mb-8 hidden items-start justify-between border-b pb-4 print:flex">
        <p className="font-display text-3xl text-primary lowercase">{c.name}</p>
        <p className="text-right text-sm leading-snug">{[c.address, c.phone, c.email, c.tatLicence && `TAT licence ${c.tatLicence}`].filter(Boolean).map((x, i) => <span key={i} className="block">{x}</span>)}</p>
      </div>

      <div className="rise text-center print:text-left">
        <h1 className="font-display text-[2.5rem] sm:text-6xl print:text-3xl">Your quote is ready</h1>
        {mine && (
          <div className="mx-auto mt-6 max-w-xl rounded-3xl bg-sun/25 p-5 ring-1 ring-sun print:hidden">
            <p className="text-lg font-semibold">One step left: send it to us</p>
            <p className="mt-1 text-muted-foreground">We have not received this yet. Send it on WhatsApp and we will check availability and confirm your price.</p>
            <WhatsAppButton variant="solid" size="lg" className="mt-4 h-14 w-full text-base font-semibold" label="Send on WhatsApp" phone={q.phone} text={() => quoteMessage(q)} />
          </div>
        )}
      </div>

      <div className={surface + " mt-8 overflow-hidden print:shadow-none print:ring-0"}>
        <div className="flex flex-wrap items-end justify-between gap-3 bg-sand px-5 py-4 sm:px-8">
          <p><span className="block text-xs font-semibold tracking-[0.14em] text-primary uppercase">Quote code</span><span data-testid="quote-code" className="font-display text-3xl tabular-nums">{q.code}</span></p>
          <p className="text-sm text-muted-foreground">{new Date(q.date).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
        </div>

        <div className="space-y-6 p-5 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold">{q.title}</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-[0.9375rem] sm:grid-cols-2">
              {([["Name", q.who.name], ["Mobile", q.who.mobile], ...(q.who.email ? [["Email", q.who.email]] : []), ...q.details] as [string, string][]).map(([k, v]) => (
                <div key={k} className={k === "Notes" || k === "Remarks" || k === "Hotels" ? "sm:col-span-2" : undefined}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium whitespace-pre-line">{v}</dd></div>
              ))}
            </dl>
          </div>

          <table className="w-full text-[0.9375rem]">
            <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2 font-medium">Item</th><th className="py-2 text-right font-medium">Amount</th></tr></thead>
            <tbody>
              {q.lines.map((l, i) => (
                <tr key={i} className="border-b align-top">
                  <td className="py-3 pr-4"><span className="block font-medium">{l.label}</span>{l.detail && <span className="text-sm text-muted-foreground">{l.detail}</span>}</td>
                  <td className="py-3 text-right font-medium whitespace-nowrap tabular-nums">{money(l)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="tabular-nums">
              <tr><td className="pt-3 pr-4 text-right text-muted-foreground">Subtotal</td><td className="pt-3 text-right">{rupees(subtotal)}</td></tr>
              <tr><td className="py-1 pr-4 text-right text-muted-foreground">GST ({q.gstPercent}%)</td><td data-testid="quote-gst" className="py-1 text-right">{rupees(gst)}</td></tr>
              <tr><td className="pt-2 pr-4 text-right font-semibold">Total</td><td data-testid="quote-total" className="pt-2 text-right font-display text-2xl">{rupees(total)}</td></tr>
            </tfoot>
          </table>
          <p className="text-sm text-muted-foreground">{NOTE}</p>
        </div>

        <div className="flex flex-col gap-3 border-t p-5 sm:flex-row sm:justify-end sm:px-8 print:hidden">
          {mine && <Button type="button" variant="ghost" size="lg" className="sm:mr-auto" onClick={() => router.back()}><ArrowLeft /> Edit details</Button>}
          <Button type="button" variant="outline" size="lg" onClick={share}><Share2 /> Share link</Button>
          <Button type="button" variant="outline" size="lg" onClick={() => window.print()}><Download /> Download PDF</Button>
          {!mine && <WhatsAppButton variant="solid" size="lg" label="Ask about this quote" phone={q.phone} text={`Hi, I have a question about quote ${q.code}.`} />}
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground print:hidden">“Download PDF” opens your print window. Choose “Save as PDF” there.</p>
    </main>
  )
}
