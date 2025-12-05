import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
})

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ["latin"],
  variable: "--font-jetbrains", 
})

export const metadata: Metadata = {
  title: "Dev Wrapped 2025 | Your Year in Code",
  description: "Your personalized developer year-in-review. See your coding stats, top languages, and memorable commits.",
  openGraph: {
    title: "Dev Wrapped 2025",
    description: "What kind of developer were you this year?",
    type: "website",
    siteName: "Dev Wrapped 2025",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
  },
  icons: {
    icon: "/icon.png", // Simplified: Next.js handles sizes automatically if you put icon.png in /public
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#09090b", // Matches your dark bg
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* 3. Apply the font variables here */}
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground`} suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>
  )
}