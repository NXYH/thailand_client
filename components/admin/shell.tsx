"use client"

import { ExternalLink, LogOut, Menu } from "lucide-react"
import { useState } from "react"

import { Wordmark } from "@/components/brand"
import { BlogsAdmin } from "@/components/admin/blogs"
import { ContactAdmin } from "@/components/admin/contact"
import { FleetAdmin } from "@/components/admin/fleet"
import { leaveEdit } from "@/components/admin/list"
import { Login } from "@/components/admin/login"
import { PackagesAdmin } from "@/components/admin/packages"
import { StaffAdmin } from "@/components/admin/staff"
import { TestimonialsAdmin } from "@/components/admin/testimonials"
import { ToursAdmin } from "@/components/admin/tours"
import { SectionHeading } from "@/components/kit"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { canManage, SECTIONS } from "@/lib/auth"
import { contact, staff } from "@/lib/store"
import { cn } from "@/lib/utils"

const KEY = "chalo-admin"
export const getSession = () => {
  try { return sessionStorage.getItem(KEY) } catch { return null }
}
export const setSession = (id: string | null) => {
  try {
    if (id) sessionStorage.setItem(KEY, id)
    else sessionStorage.removeItem(KEY)
  } catch {}
}

const VIEWS: Record<string, () => React.ReactNode> = {
  tours: () => <ToursAdmin />,
  packages: () => <PackagesAdmin />,
  fleet: () => <FleetAdmin />,
  testimonials: () => <TestimonialsAdmin />,
  blogs: () => <BlogsAdmin />,
  contact: () => <ContactAdmin />,
  staff: () => <StaffAdmin />,
}

export function Admin() {
  const ready = staff.useReady()
  const list = staff.use()
  const [sid, setSid] = useState<string | null>(getSession) // only read once `ready`, which is client-only

  if (!ready) return <main className="grid min-h-screen place-items-center text-muted-foreground">Loading…</main>
  const me = list.find((s) => s.id === sid)
  if (!me) return <Login onLogin={(id) => { setSession(id); setSid(id) }} />
  return <Shell me={me} onLogout={() => { setSession(null); setSid(null) }} />
}

function Shell({ me, onLogout }: { me: ReturnType<typeof staff.get>[number]; onLogout: () => void }) {
  const c = contact.use()
  const items = [...SECTIONS.filter((s) => canManage(me, s.key)), ...(me.role === "owner" ? [{ key: "staff", label: "Staff" }] : [])]
  // The open section survives a reload (this tab only).
  const [active, setActiveRaw] = useState(() => { try { return sessionStorage.getItem(KEY + "-section") ?? "" } catch { return "" } })
  const setActive = (k: string) => { setActiveRaw(k); try { sessionStorage.setItem(KEY + "-section", k) } catch {} }
  const [open, setOpen] = useState(false)
  const current = items.find((i) => i.key === active) ?? items[0]

  const nav = (
    <nav aria-label="Admin sections" className="grid gap-1">
      {items.map((i) => (
        <button
          key={i.key}
          onClick={() => { if (i.key !== current?.key && !leaveEdit()) return; setActive(i.key); setOpen(false) }}
          className={cn("rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-muted", current?.key === i.key && "bg-primary text-primary-foreground hover:bg-primary")}
        >
          {i.label}
        </button>
      ))}
    </nav>
  )
  const foot = (
    <div className="grid gap-2 border-t pt-4">
      <p className="truncate text-sm text-muted-foreground">{me.name}</p>
      <a href="/" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"><ExternalLink className="size-4" /> View the site</a>
      <Button variant="outline" size="sm" onClick={() => leaveEdit() && onLogout()}><LogOut /> Log out</Button>
    </div>
  )
  const brand = <Wordmark />

  return (
    <div className="min-h-screen bg-muted/40 lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between gap-6 border-r bg-background p-5 lg:flex">
        <div className="grid gap-6">{brand}{nav}</div>
        {foot}
      </aside>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background px-4 py-3 lg:hidden">
        {brand}
        <Button variant="outline" size="icon-sm" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></Button>
      </header>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex flex-col justify-between p-5">
          <SheetHeader className="p-0"><SheetTitle className="font-display text-3xl text-primary">{c.name}</SheetTitle></SheetHeader>
          <div className="flex-1 py-4">{nav}</div>
          {foot}
        </SheetContent>
      </Sheet>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-4xl">
          {current ? (
            <>
              <SectionHeading title={current.key === "contact" ? "Contact info and brand" : current.label} />
              {VIEWS[current.key]!()}
            </>
          ) : (
            <p className="text-muted-foreground">You don&apos;t have access to any sections yet. Ask the owner.</p>
          )}
        </div>
      </main>
    </div>
  )
}
