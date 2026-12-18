import { PackageDetail } from "@/components/packages"
import { preview } from "@/lib/preview"
import { fromPrice, rupees } from "@/lib/quote"
import { seedPackages } from "@/lib/seed"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props) {
  const key = decodeURIComponent((await params).id)
  const p = seedPackages.find((x) => x.id === key)
  return preview(p && { title: p.title, text: `${p.days.length} days / ${p.nights} nights, from ${rupees(fromPrice(p))} per person. ${p.description}`, image: p.images[0] })
}

export default async function Page({ params }: Props) {
  const { id } = await params
  return <PackageDetail id={id} />
}
