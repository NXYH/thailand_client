"use client"

import DOMPurify from "dompurify"
import { useMemo } from "react"

let hooked = false
function purify(html: string) {
  if (typeof window === "undefined") return ""
  if (!hooked) {
    hooked = true
    DOMPurify.addHook("afterSanitizeAttributes", (n) => {
      if (n.tagName === "A" && /^https?:/i.test(n.getAttribute("href") ?? "")) {
        n.setAttribute("target", "_blank")
        n.setAttribute("rel", "noopener noreferrer")
      }
    })
  }
  return DOMPurify.sanitize(html, { ADD_ATTR: ["target"] })
}

/** Sanitises on the client only (the store is client-side), synchronously, so there is no empty flash. */
export function RichHtml({ html }: { html: string }) {
  const clean = useMemo(() => purify(html), [html])
  return (
    <div
      suppressHydrationWarning
      className="max-w-none leading-relaxed text-foreground/90 [&_a]:text-primary [&_a]:underline [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:tracking-wide [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:my-4 [&_img]:rounded-xl [&_li]:my-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  )
}
