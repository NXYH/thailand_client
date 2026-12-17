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

export const viewport: Viewport = { themeColor: "#fcf6e8" }

// Runs before paint so a saved dark theme never flashes cream first.
const themeScript = `try{if(localStorage.theme==="dark")document.documentElement.classList.add("dark")}catch{}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={cn("antialiased", jakarta.variable)}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
