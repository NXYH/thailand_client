import { FleetBrowser } from "@/components/fleet"
import { PageHeader } from "@/components/kit"

export default function Page() {
  return (
    <main>
      <PageHeader eyebrow="Fleet" title="Private cars with a driver, anywhere in Thailand" sub="Tell us your group size and we show only the vehicles that fit." />
      <FleetBrowser />
    </main>
  )
}
