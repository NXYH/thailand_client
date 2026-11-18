"use client"

import DOMPurify from "dompurify"
import { useEffect, useRef } from "react"

/** Sanitises on the client only (the store is client-side), then renders with child-selector styles. */
export function RichHtml({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current!.innerHTML = DOMPurify.sanitize(html)
  }, [html])
  return (
    <div
      ref={ref}
      className="max-w-none leading-relaxed text-foreground/90 [&_a]:text-primary [&_a]:underline [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:tracking-wide [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:my-4 [&_img]:rounded-xl [&_li]:my-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
    />
  )
}
