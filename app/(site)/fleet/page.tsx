import { FleetBrowser } from "@/components/fleet"

export default function Page() {
  return (
    <main>
      <section className="bg-primary px-4 py-12 text-primary-foreground sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-display text-5xl tracking-wide sm:text-6xl">Private cars with driver, anywhere in Thailand</h1>
          <p className="mt-3 max-w-2xl opacity-90">Tell us your group size and route. We show only the vehicles that fit.</p>
        </div>
      </section>
      <FleetBrowser />
    </main>
  )
}
