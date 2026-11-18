"use client"

import { Copy, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { newId } from "@/lib/image"

export function AdminList<T extends { id: string; published?: boolean }>({ items, onChange, title, subtitle, image, blank, copy, editor }: {
  items: T[]
  onChange: (items: T[]) => Promise<boolean>
  title: (t: T) => string
  subtitle?: (t: T) => string
  image?: (t: T) => string | undefined
  blank: () => T
  /** Adjusts a duplicate before it is added, e.g. to keep a unique field unique. */
  copy?: (t: T) => T
  editor: (item: T, save: (t: T) => void, cancel: () => void) => React.ReactNode
}) {
  const [q, setQ] = useState("")
  const [editing, setEditing] = useState<T | null>(null)
  const [deleting, setDeleting] = useState<T | null>(null)

  if (editing) {
    const save = async (t: T) => {
      const exists = items.some((i) => i.id === t.id)
      const ok = await onChange(exists ? items.map((i) => (i.id === t.id ? t : i)) : [...items, t])
      if (ok) setEditing(null)
    }
    // key resets the editor's local state when switching items
    return <div key={editing.id}>{editor(editing, save, () => setEditing(null))}</div>
  }

  const shown = items.filter((i) => `${title(i)} ${subtitle?.(i) ?? ""}`.toLowerCase().includes(q.toLowerCase()))
  const togglePublish = (t: T) => onChange(items.map((i) => (i.id === t.id ? { ...i, published: !i.published } : i)))
  const duplicate = (t: T) => onChange([...items, { ...(copy ? copy(t) : t), id: newId(), published: false }])

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <Input className="max-w-xs" placeholder="Search" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button onClick={() => setEditing(blank())}><Plus /> Add new</Button>
      </div>
      {shown.length === 0 && <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">{items.length ? "Nothing matches your search." : "Nothing here yet."}</p>}
      <ul className="grid gap-3">
        {shown.map((t) => {
          const img = image?.(t)
          return (
            <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {img && <img src={img} alt="" className="size-14 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{title(t)}</p>
                {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle(t)}</p>}
              </div>
              {t.published !== undefined && <Badge variant={t.published ? "default" : "secondary"}>{t.published ? "Published" : "Draft"}</Badge>}
              <div className="flex gap-1">
                {t.published !== undefined && (
                  <Button variant="ghost" size="icon-sm" aria-label={t.published ? "Unpublish" : "Publish"} onClick={() => togglePublish(t)}>{t.published ? <EyeOff /> : <Eye />}</Button>
                )}
                <Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={() => setEditing(t)}><Pencil /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Duplicate" onClick={() => duplicate(t)}><Copy /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Delete" onClick={() => setDeleting(t)}><Trash2 /></Button>
              </div>
            </li>
          )
        })}
      </ul>
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>{deleting && title(deleting)} will be removed from the site. This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const d = deleting; setDeleting(null); if (d) onChange(items.filter((i) => i.id !== d.id)) }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
