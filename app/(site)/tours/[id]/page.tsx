import { TourDetail } from "@/components/tours"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <TourDetail id={(await params).id} />
}
