"use client"

import { useState } from "react"
import { toast } from "sonner"

import { RichEditor } from "@/components/admin/rich-editor"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { contact } from "@/lib/store"

const KEYS = [["privacy", "Privacy"], ["terms", "Terms"], ["cancellation", "Cancellation"]] as const

export function PoliciesEditor() {
  const stored = contact.use()
  const ready = contact.useReady()
  if (!ready) return null
  return <Editors initial={stored.policies} />
}

function Editors({ initial }: { initial: Record<(typeof KEYS)[number][0], string> }) {
  const [policies, setPolicies] = useState(initial)
  const [saving, setSaving] = useState(false)
  const save = async () => {
    setSaving(true)
    const ok = await contact.set({ ...contact.get(), policies })
    setSaving(false)
    if (ok) toast.success("Policies saved")
    else toast.error("Could not save policies")
  }
  return (
    <div className="grid gap-4">
      <Tabs defaultValue="privacy">
        <TabsList>{KEYS.map(([k, l]) => <TabsTrigger key={k} value={k}>{l}</TabsTrigger>)}</TabsList>
        {KEYS.map(([k]) => (
          <TabsContent key={k} value={k}>
            <RichEditor value={policies[k]} onChange={(html) => setPolicies((p) => ({ ...p, [k]: html }))} />
          </TabsContent>
        ))}
      </Tabs>
      <div><Button onClick={save} disabled={saving}>Save policies</Button></div>
    </div>
  )
}
