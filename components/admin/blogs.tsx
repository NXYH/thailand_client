"use client"

import { useState } from "react"

import { ImagesField, TextField, Toggle } from "@/components/admin/fields"
import { AdminList } from "@/components/admin/list"
import { RichEditor } from "@/components/admin/rich-editor"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { newId } from "@/lib/image"
import { blogs, fleet, packages, tours } from "@/lib/store"
import type { Blog, Related } from "@/lib/types"

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const trimDashes = (s: string) => s.replace(/^-+|-+$/g, "")
const today = () => new Date().toISOString().slice(0, 10)

function RelatedPicker({ value, onChange }: { value: Related[]; onChange: (v: Related[]) => void }) {
  const options: (Related & { name: string })[] = [
    ...tours.use().map((t) => ({ kind: "tour" as const, id: t.id, name: t.title })),
    ...packages.use().map((p) => ({ kind: "package" as const, id: p.id, name: p.title })),
    ...fleet.use().map((v) => ({ kind: "vehicle" as const, id: v.id, name: v.name })),
  ]
  const has = (o: Related) => value.some((r) => r.kind === o.kind && r.id === o.id)
  const toggle = (o: Related) => onChange(has(o) ? value.filter((r) => !(r.kind === o.kind && r.id === o.id)) : [...value, { kind: o.kind, id: o.id }])
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">Related tours, packages and vehicles (up to 3)</legend>
      <div className="grid max-h-56 gap-1 overflow-y-auto rounded-lg border p-2 sm:grid-cols-2">
        {options.map((o) => (
          <label key={`${o.kind}-${o.id}`} className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-primary" checked={has(o)} disabled={!has(o) && value.length >= 3} onChange={() => toggle(o)} />
            <span className="truncate">{o.name}</span>
            <span className="ml-auto text-xs text-muted-foreground">{o.kind}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Editor({ item, save, cancel }: { item: Blog; save: (b: Blog) => void; cancel: () => void }) {
  const all = blogs.use()
  const [b, setB] = useState(item)
  // New posts follow the title until the slug is edited by hand.
  const [auto, setAuto] = useState(!item.slug)
  const [tried, setTried] = useState(false)
  const [touched, setTouched] = useState(false)
  const set = (p: Partial<Blog>) => setB((x) => ({ ...x, ...p }))
  const categories = [...new Set(all.map((x) => x.category).filter(Boolean))]
  const errors = {
    title: b.title.trim() ? "" : "Required",
    slug: !trimDashes(b.slug) ? "Required" : all.some((x) => x.id !== b.id && x.slug === trimDashes(b.slug)) ? "Another post already uses this slug" : "",
  }
  const show = (k: keyof typeof errors) => (tried || (k === "slug" && (touched || errors.slug !== "Required")) ? errors[k] : "")
  return (
    <Card>
      <CardContent className="grid gap-4">
        <TextField label="Title" value={b.title} error={show("title")} onChange={(title) => set({ title, ...(auto ? { slug: slugify(title) } : {}) })} />
        <div onBlur={() => { setTouched(true); set({ slug: trimDashes(b.slug) }) }}>
          <TextField label="Slug" value={b.slug} hint="Used in the post address" error={show("slug")} onChange={(v) => { setAuto(false); set({ slug: v.toLowerCase().replace(/[^a-z0-9-]+/g, "-") }) }} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="blog-category">Category</Label>
          <Input id="blog-category" list="blog-categories" value={b.category} onChange={(e) => set({ category: e.target.value })} />
          <datalist id="blog-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <ImagesField label="Cover image" max={1} value={b.cover ? [b.cover] : []} onChange={(v) => set({ cover: v[0] ?? "" })} />
        <TextField label="Excerpt" textarea value={b.excerpt} onChange={(excerpt) => set({ excerpt })} />
        <TextField label="Date" type="date" value={b.date} onChange={(date) => set({ date })} />
        <div className="grid gap-1.5">
          <Label>Body</Label>
          <RichEditor value={b.html} onChange={(html) => set({ html })} />
        </div>
        <RelatedPicker value={b.related} onChange={(related) => set({ related })} />
        <Toggle label="Published" checked={b.published} onChange={(published) => set({ published })} />
        <div className="flex gap-2">
          <Button onClick={() => (Object.values(errors).some(Boolean) ? setTried(true) : save({ ...b, title: b.title.trim(), slug: trimDashes(b.slug) }))}>Save</Button>
          <Button variant="outline" onClick={cancel}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function BlogsAdmin() {
  const items = blogs.use()
  return (
    <AdminList
      items={items}
      onChange={(next) => blogs.set(next)}
      title={(b) => b.title}
      subtitle={(b) => `${b.category} · ${b.date}`}
      image={(b) => b.cover}
      blank={() => ({ id: newId(), slug: "", title: "", category: "", cover: "", excerpt: "", html: "", date: today(), related: [], published: false })}
      copy={(b) => {
        let slug = `${b.slug}-copy`
        for (let n = 2; items.some((x) => x.slug === slug); n++) slug = `${b.slug}-copy-${n}`
        return { ...b, slug }
      }}
      editor={(item, save, cancel) => <Editor item={item} save={save} cancel={cancel} />}
    />
  )
}
