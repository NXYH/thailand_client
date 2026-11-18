import { BlogPost } from "@/components/blog"

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <BlogPost slug={(await params).slug} />
}
