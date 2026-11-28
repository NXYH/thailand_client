import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"

import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

// One family for headings and body; --font-heading stays separate so a display face can be swapped in later.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" })

export const metadata: Metadata = {
  description: "Thailand day tours, holiday packages and private cars with driver for Indian travellers, priced in rupees, with help planning your trip on WhatsApp.",
}

export const viewport: Viewport = { themeColor: "#ffffff" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={cn("antialiased", jakarta.variable)}>
      <body>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
