import { NotFound } from "@/components/tours"
import { SiteShell } from "@/components/site-shell"

export default function Missing() {
  return (
    <SiteShell>
      <NotFound what="Page" href="/" back="Back to home" />
    </SiteShell>
  )
}
