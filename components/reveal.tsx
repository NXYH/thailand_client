"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/** Rises into place the first time it scrolls into view. With `stagger`, its direct children rise one after another. */
export function Reveal({ children, className, delay = 0, stagger }: { children: React.ReactNode; className?: string; delay?: number; stagger?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} style={delay ? { ["--delay" as string]: `${delay}ms` } : undefined} className={cn(shown ? "reveal-in" : "reveal-waiting", stagger && "stagger", className)}>
      {children}
    </div>
  )
}
