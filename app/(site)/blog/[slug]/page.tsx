import { BlogPost } from "@/components/blog"
import { preview } from "@/lib/preview"
import { seedBlogs } from "@/lib/seed"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const key = decodeURIComponent((await params).slug)
  const b = seedBlogs.find((x) => x.slug === key)
  return preview(b && { title: b.title, text: b.excerpt, image: b.cover })
}

export default async function Page({ params }: Props) {
  return <BlogPost slug={(await params).slug} />
}
