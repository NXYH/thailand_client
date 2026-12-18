import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"

import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

// One family for headings and body; --font-heading stays separate so a display face can be swapped in later.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" })

// Link previews (WhatsApp, Facebook...) need the live address to find their photo. Vercel and Render provide it; anywhere else set NEXT_PUBLIC_SITE_URL.
const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.RENDER_EXTERNAL_URL)

export const metadata: Metadata = {
  ...(site ? { metadataBase: new URL(site) } : {}),
  openGraph: { type: "website", siteName: "Indiago", title: "Indiago: Thailand holidays for Indian travellers", images: ["/images/hero-phuket.webp"] },
  description: "Thailand day tours, holiday packages and private cars with driver for Indian travellers, priced in rupees, with help planning your trip on WhatsApp.",
}

export const viewport: Viewport = { themeColor: "#f6fafc" }

// Runs before paint so a saved dark theme never flashes the light theme first.
const themeScript = `try{if(localStorage.theme==="dark")document.documentElement.classList.add("dark")}catch{}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={cn("antialiased", jakarta.variable)}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <Toaster position="top-center" offset={76} mobileOffset={76} />
      </body>
    </html>
  )
}
