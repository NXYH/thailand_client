"use client"

import { Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { TextField, Toggle } from "@/components/admin/fields"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { hashPassword, SECTIONS } from "@/lib/auth"
import { validEmail } from "@/lib/quote"
import { newId } from "@/lib/image"
import { staff } from "@/lib/store"
import type { Section, Staff } from "@/lib/types"

type Draft = { id: string; name: string; email: string; password: string; sections: Section[]; role: Staff["role"]; isNew: boolean }

export function StaffAdmin() {
  const list = staff.use()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState<Staff | null>(null)

  const edit = (s?: Staff) => {
    setError("")
    setDraft(s ? { ...s, password: "", isNew: false } : { id: newId(), name: "", email: "", password: "", sections: [], role: "staff", isNew: true })
  }

  const save = async () => {
    if (!draft) return
    const email = draft.email.trim()
    if (!draft.name.trim() || !email || !validEmail(email)) return setError("Enter a name and a valid email.")
    if (draft.isNew && list.some((s) => s.email.toLowerCase() === email.toLowerCase())) return setError("That email already has an account.")
    if ((draft.isNew || draft.password) && draft.password.length < 8) return setError("Use a password of at least 8 characters.")
    const old = list.find((s) => s.id === draft.id)
    const next: Staff = {
      id: draft.id, name: draft.name.trim(), email, role: draft.role,
      sections: draft.role === "owner" ? [] : draft.sections,
      passHash: draft.password ? await hashPassword(email, draft.password) : old!.passHash,
    }
    if (await staff.set(old ? list.map((s) => (s.id === next.id ? next : s)) : [...list, next])) setDraft(null)
  }

  if (draft) {
    const set = (p: Partial<Draft>) => setDraft({ ...draft, ...p })
    return (
      <Card>
        <CardContent className="grid gap-4">
          <TextField label="Name" value={draft.name} onChange={(name) => set({ name })} />
          {/* The password hash includes the email, so email is fixed once the account exists. */}
          {draft.isNew ? <TextField label="Email" type="email" value={draft.email} onChange={(email) => set({ email })} /> : <p className="text-sm text-muted-foreground">Email: {draft.email}</p>}
          <TextField label={draft.isNew ? "Password" : "Reset password"} type="password" autoComplete="new-password" value={draft.password} onChange={(password) => set({ password })} hint={draft.isNew ? "At least 8 characters" : "Leave blank to keep the current password"} error={error} />
          {draft.role === "staff" && (
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-medium">Can manage</legend>
              {SECTIONS.map((s) => (
                <Toggle key={s.key} label={s.label} checked={draft.sections.includes(s.key)} onChange={(on) => set({ sections: on ? [...draft.sections, s.key] : draft.sections.filter((k) => k !== s.key) })} />
              ))}
            </fieldset>
          )}
          <div className="flex gap-2">
            <Button onClick={save}>Save</Button>
            <Button variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4">
      <div><Button onClick={() => edit()}><Plus /> Add staff</Button></div>
      <ul className="grid gap-3">
        {list.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{s.name}</p>
              <p className="truncate text-sm text-muted-foreground">{s.email} · {s.role === "owner" ? "All sections" : s.sections.map((k) => SECTIONS.find((x) => x.key === k)?.label).join(", ") || "No sections"}</p>
            </div>
            {s.role === "owner" && <Badge>Owner</Badge>}
            <Button variant="ghost" size="icon-sm" aria-label={`Edit ${s.name}`} onClick={() => edit(s)}><Pencil /></Button>
            {s.role !== "owner" && <Button variant="ghost" size="icon-sm" aria-label={`Delete ${s.name}`} onClick={() => setDeleting(s)}><Trash2 /></Button>}
          </li>
        ))}
      </ul>
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this staff member?</AlertDialogTitle>
            <AlertDialogDescription>{deleting?.name} will no longer be able to log in.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const d = deleting; setDeleting(null); if (d) staff.set(list.filter((s) => s.id !== d.id)) }}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
