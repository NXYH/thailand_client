import { TourDetail } from "@/components/tours"
import { preview } from "@/lib/preview"
import { rupees, sale } from "@/lib/quote"
import { seedTours } from "@/lib/seed"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const key = decodeURIComponent((await params).id)
  const t = seedTours.find((x) => x.id === key)
  return preview(t && { title: t.title, text: `${t.location} · ${t.duration} · ${rupees(sale(t))} per adult. ${t.description}`, image: t.images[0] })
}

export default async function Page({ params }: Props) {
  return <TourDetail id={(await params).id} />
}
