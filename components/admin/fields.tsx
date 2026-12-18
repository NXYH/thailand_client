"use client"

import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { useId, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { shrinkImage } from "@/lib/image"

function Field({ label, hint, error, id, children }: { label: string; hint?: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </div>
  )
}

export function TextField({ label, value, onChange, textarea, type, hint, error, autoComplete }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; type?: string; hint?: string; error?: string; autoComplete?: string }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {textarea ? (
        <Textarea id={id} value={value} rows={4} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} type={type} value={value} autoComplete={autoComplete} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  )
}

export function NumberField({ label, value, onChange, min, error }: { label: string; value: number | null; onChange: (v: number | null) => void; min?: number; error?: string }) {
  const id = useId()
  return (
    <Field label={label} error={error} id={id}>
      <Input id={id} type="number" min={min} value={value ?? ""} aria-invalid={!!error} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
    </Field>
  )
}

export function ListField({ label, value, onChange, placeholder }: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const id = useId()
  // Keep the raw text locally so a trailing newline survives while typing.
  const [text, setText] = useState(value.join("\n"))
  return (
    <Field label={label} hint="One per line" id={id}>
      <Textarea
        id={id}
        value={text}
        rows={5}
        placeholder={placeholder}
        onChange={(e) => {
          setText(e.target.value)
          onChange(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean))
        }}
      />
    </Field>
  )
}

export function ImagesField({ label, value, onChange, max = 8 }: { label: string; value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const id = useId()
  const [url, setUrl] = useState("")
  const move = (i: number, d: number) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d]!, next[i]!]
    onChange(next)
  }
  const upload = async (files: FileList | null) => {
    if (!files) return
    try {
      const added: string[] = []
      for (const f of Array.from(files).slice(0, max - value.length)) added.push(await shrinkImage(f))
      onChange([...value, ...added])
    } catch {
      toast.error("That file could not be read as an image.")
    }
  }
  const addUrl = () => {
    if (!url.trim()) return
    onChange([...value, url.trim()])
    setUrl("")
  }
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((src, i) => (
            <li key={i} className="overflow-hidden rounded-lg border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
              <div className="flex justify-between p-1">
                <Button type="button" variant="ghost" size="icon-xs" aria-label="Move left" disabled={i === 0} onClick={() => move(i, -1)}><ArrowLeft /></Button>
                <Button type="button" variant="ghost" size="icon-xs" aria-label="Remove image" onClick={() => onChange(value.filter((_, j) => j !== i))}><X /></Button>
                <Button type="button" variant="ghost" size="icon-xs" aria-label="Move right" disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowRight /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {value.length < max && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input id={id} type="file" accept="image/*" multiple onChange={(e) => { upload(e.target.files); e.target.value = "" }} />
          <div className="flex gap-2">
            <Input value={url} placeholder="or paste an image URL" aria-label="Image URL" onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())} />
            <Button type="button" variant="outline" onClick={addUrl}>Add</Button>
          </div>
        </div>
      )}
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
      <input type="checkbox" className="size-4 accent-primary" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}
