import type { Section, Staff } from "./types.ts"

// ponytail: demo-grade client-side auth; Supabase Auth replaces this file.
export async function hashPassword(email: string, password: string) {
  const bytes = new TextEncoder().encode(`${email.toLowerCase()}:${password}`)
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("")
}

export async function checkLogin(staff: Staff[], email: string, password: string) {
  const hash = await hashPassword(email, password)
  return staff.find((s) => s.email.toLowerCase() === email.toLowerCase() && s.passHash === hash) ?? null
}

export const canManage = (s: Staff, section: Section) => s.role === "owner" || s.sections.includes(section)

export const SECTIONS: { key: Section; label: string }[] = [
  { key: "tours", label: "Day tours" },
  { key: "packages", label: "Packages" },
  { key: "fleet", label: "Fleet" },
  { key: "testimonials", label: "Testimonials" },
  { key: "blogs", label: "Blogs" },
  { key: "contact", label: "Contact info" },
]
