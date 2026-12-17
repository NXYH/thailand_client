"use client"

import { useSyncExternalStore } from "react"
import { toast } from "sonner"

import { newId } from "@/lib/image"
import { seedBlogs, seedContact, seedFleet, seedPackages, seedTestimonials, seedTours, seedTransfers } from "@/lib/seed"
import type { Quote, Staff } from "@/lib/types"

export { newId }

// ponytail: IndexedDB instead of a DB, as this is a demo. Admin edits only reach this browser.
// Supabase replaces this file; components only touch use/get/set/ready/useReady.
const DB = "chalo"
const STORE = "kv"
const isClient = typeof window !== "undefined"

let dbPromise: Promise<IDBDatabase> | null = null
const db = () =>
  (dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  }))

const run = async <R,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<R>) => {
  const tx = (await db()).transaction(STORE, mode)
  let result: R
  return new Promise<R>((resolve, reject) => {
    const req = fn(tx.objectStore(STORE))
    req.onsuccess = () => (result = req.result)
    // Resolve on commit, not request success: quota failures abort the transaction.
    tx.oncomplete = () => resolve(result)
    tx.onabort = tx.onerror = () => reject(tx.error ?? req.error)
  })
}

const channel = isClient && "BroadcastChannel" in window ? new BroadcastChannel("chalo") : null

function persisted<T>(key: string, initial: T) {
  let value = initial
  let isReady = false
  let started = false
  let gen = 0 // bumps on every local set so a stale load never overwrites it
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((fn) => fn())

  const load = async () => {
    const startGen = gen
    try {
      const saved = await run<T | undefined>("readonly", (s) => s.get(key))
      // Merge so data saved before a new field existed still gets that field.
      if (saved !== undefined && gen === startGen)
        value = Array.isArray(initial) ? saved : { ...initial, ...saved }
    } catch {
      // storage blocked: keep the current value in memory
    }
    isReady = true
    notify()
  }

  const start = () => {
    if (started) return
    started = true
    try {
      localStorage.removeItem("chalo-site")
      localStorage.removeItem("chalo-cart")
    } catch {}
    channel?.addEventListener("message", (e) => e.data === key && load())
    load()
  }

  const subscribe = (fn: () => void) => {
    listeners.add(fn)
    start()
    return () => void listeners.delete(fn)
  }

  return {
    get: () => value,
    use: () => useSyncExternalStore(subscribe, () => value, () => initial),
    ready: () => isReady,
    useReady: () => useSyncExternalStore(subscribe, () => isReady, () => false),
    async set(next: T) {
      value = next
      gen++
      notify()
      try {
        await run("readwrite", (s) => s.put(next, key))
        channel?.postMessage(key)
        return true
      } catch {
        toast.error("Couldn't save. Your browser storage may be full or blocked.")
        return false
      }
    },
  }
}

export const tours = persisted("chalo-v3-tours", seedTours)
export const packages = persisted("chalo-v4-packages", seedPackages)
// ponytail: keys bumped to re-seed photos (packages, fleet, blogs) and the Indiago name; old saves are ignored, not migrated.
// Internal "chalo" names stay so saved staff logins and carts survive the rename.
export const fleet = persisted("chalo-v5-fleet", seedFleet)
export const blogs = persisted("chalo-v4-blogs", seedBlogs)
export const testimonials = persisted("chalo-v2-testimonials", seedTestimonials)
export const contact = persisted("chalo-v3-contact", seedContact)
export const staff = persisted<Staff[]>("chalo-v2-staff", [])
export const cart = persisted<string[]>("chalo-v2-cart", [])
export const transfers = persisted("chalo-v1-transfers", seedTransfers)
// ponytail: quotes stay on the device that made them. Staff see them once the backend stores them.
export const quotes = persisted<Quote[]>("chalo-v1-quotes", [])
