import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google" // Or any other font you prefer, e.g., a nice Arabic font
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { LanguageProvider } from "@/contexts/language-context" // Import LanguageProvider

const inter = Inter({ subsets: ["latin"] }) // Consider an Arabic font for better RTL experience

export const metadata: Metadata = {
  title: "Professional VCF Manager", // Changed to English for metadata
  description: "Efficiently manage, edit, and search contacts from VCF files.", // Changed to English for metadata
  icons: {
    icon: "/favicon.ico", // Example, you might want to add a favicon
  },
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html suppressHydrationWarning>
      {/* lang and dir will be set by LanguageProvider */}
      <body className={`${inter.className} antialiased`}>
        {/* Added antialiased for smoother fonts */}
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false} // Disable system if you want dark mode to be strictly default
          disableTransitionOnChange
        >
          <LanguageProvider>{children}</LanguageProvider> {/* Wrap children with LanguageProvider */}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
