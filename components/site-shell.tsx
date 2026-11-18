import Link from "next/link"

const nav = [
  ["/", "Home"], ["/tours", "Day tours"], ["/packages", "Packages"], ["/fleet", "Fleet"],
  ["/reviews", "Reviews"], ["/blog", "Blog"], ["/about", "About"], ["/contact", "Contact"],
  ["/privacy", "Privacy"], ["/terms", "Terms"], ["/cancellation", "Cancellation"],
]

// Task 2 rebuilds this.
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3 text-sm sm:px-6">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} className="text-muted-foreground hover:text-foreground">{label}</Link>
          ))}
        </nav>
      </header>
      {children}
    </>
  )
}
