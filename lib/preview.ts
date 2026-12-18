import type { Metadata } from "next"

/** Link preview for a detail page. ponytail: read from the sample data on the server, so items added in admin get the site-wide preview until the backend lands. */
export const preview = (x: { title: string; text: string; image?: string } | undefined): Metadata =>
  x ? { description: x.text, openGraph: { type: "website", siteName: "Indiago", title: `${x.title} | Indiago`, description: x.text, images: x.image?.startsWith("/") ? [x.image] : undefined } } : {}
