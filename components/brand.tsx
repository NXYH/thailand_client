"use client"

import { contact } from "@/lib/store"
import { cn } from "@/lib/utils"

export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  const { name, logo } = contact.use()
  if (logo)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt={name} className={cn("h-9 w-auto", className)} />
  return (
    <span className={cn("font-display text-[1.7rem] lowercase", light ? "text-white" : "text-primary", className)}>
      {name}
      <span className="text-sun">.</span>
    </span>
  )
}
