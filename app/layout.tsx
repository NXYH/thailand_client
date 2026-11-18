import type { Metadata, Viewport } from "next"
import { Bebas_Neue, Poppins } from "next/font/google"

import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" })
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas" })

export const metadata: Metadata = {
  description: "Thailand day tours, holiday packages and private cars with driver for Indian travellers, priced in rupees, with help planning your trip on WhatsApp.",
}

export const viewport: Viewport = { themeColor: "#ffffff" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={cn("antialiased", poppins.variable, bebas.variable)}>
      <body>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
