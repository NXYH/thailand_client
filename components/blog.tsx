"use client"

import Link from "next/link"
import { useState } from "react"

import { PriceTag, ProductCard, SectionHeading } from "@/components/kit"
import { RichHtml } from "@/components/rich-html"
import { cheapestTier, durationLabel, rupees } from "@/lib/quote"
import { blogs, fleet, packages, tours } from "@/lib/store"
import type { Blog } from "@/lib/types"
import { cn } from "@/lib/utils"

export const dateLabel = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
export const readMins = (html: string) => Math.max(1, Math.ceil(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200))

export function BlogCard({ b }: { b: Blog }) {
  return (
    <Link href={`/blog/${b.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[16/10] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {b.cover ? <img src={b.cover} alt={b.title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <span className="block size-full bg-primary/10" />}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">{b.category}</p>
        <h3 className="text-lg leading-snug font-semibold">{b.title}</h3>
        <p className="line-clamp-3 text-sm text-muted-foreground">{b.excerpt}</p>
        <p className="mt-auto pt-2 text-xs text-muted-foreground">{dateLabel(b.date)}</p>
      </div>
    </Link>
  )
}

export function BlogList() {
  const all = blogs.use().filter((b) => b.published).sort((a, b) => b.date.localeCompare(a.date))
  const [cat, setCat] = useState("All")
  const cats = ["All", ...new Set(all.map((b) => b.category))]
  const shown = cat === "All" ? all : all.filter((b) => b.category === cat)
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading title="Travel Notes" sub="Plain advice for planning Thailand from India." />
      <div className="mb-8 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn("rounded-full border px-4 py-1.5 text-sm transition-colors", c === cat ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted")}>
            {c}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="text-muted-foreground">No posts yet.</p> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{shown.map((b) => <BlogCard key={b.id} b={b} />)}</div>
      )}
    </main>
  )
}

function Related({ kind, id }: { kind: string; id: string }) {
  const t = tours.use(), p = packages.use(), f = fleet.use()
  if (kind === "tour") {
    const x = t.find((i) => i.id === id && i.published)
    return x ? <ProductCard href={`/tours/${x.id}`} image={x.images[0]} eyebrow="Day tour" title={x.title} meta={<span>{x.duration}</span>} price={<PriceTag from price={x.price} discountPrice={x.discountPrice} />} /> : null
  }
  if (kind === "package") {
    const x = p.find((i) => i.id === id && i.published)
    return x ? <ProductCard href={`/packages/${x.id}`} image={x.images[0]} eyebrow="Package" title={x.title} meta={<span>{durationLabel(x.days.length, x.nights)}</span>} price={<PriceTag from {...cheapestTier(x)} />} /> : null
  }
  const x = f.find((i) => i.id === id && i.published)
  return x ? <ProductCard href="/fleet" image={x.images[0]} eyebrow="Private car" title={x.name} meta={<span>{x.seats} seats</span>} price={<p className="font-semibold">{rupees(x.pricePerDay)} <span className="text-sm font-normal text-muted-foreground">/ day</span></p>} /> : null
}

export function BlogPost({ slug }: { slug: string }) {
  const all = blogs.use()
  const ready = blogs.useReady()
  const pool: Record<string, { id: string; published: boolean }[]> = { tour: tours.use(), package: packages.use(), vehicle: fleet.use() }
  const b = all.find((x) => x.slug === slug && x.published)
  if (!b) return <main className="mx-auto max-w-3xl px-4 py-24 text-center">{ready ? <><h1 className="font-display text-5xl">Post not found</h1><Link href="/blog" className="mt-4 inline-block text-primary underline">Back to blog</Link></> : null}</main>
  const related = b.related.filter((r) => pool[r.kind]?.some((i) => i.id === r.id && i.published)).slice(0, 3)
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm font-medium tracking-wide text-primary uppercase">{b.category}</p>
      <h1 className="mt-1 font-display text-5xl leading-tight tracking-wide sm:text-6xl">{b.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{dateLabel(b.date)} · {readMins(b.html)} min read</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {b.cover && <img src={b.cover} alt={b.title} className="my-6 aspect-[16/9] w-full rounded-2xl object-cover" />}
      <RichHtml html={b.html} />
      {related.length > 0 && (
        <section className="mt-14">
          <SectionHeading title="Plan This Trip" sub="Pick up where the post leaves off." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <Related key={r.kind + r.id} kind={r.kind} id={r.id} />)}
          </div>
        </section>
      )}
    </main>
  )
}
