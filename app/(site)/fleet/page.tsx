import { FleetBrowser } from "@/components/fleet"
import { PageHeader } from "@/components/kit"

export default function Page() {
  return (
    <main>
      <PageHeader eyebrow="Fleet" title="Airport transfers and private cars" sub="Airport to hotel, hotel to hotel, or your own driver for the day. All at fixed prices." />
      <FleetBrowser />
    </main>
  )
}
