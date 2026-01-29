import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ClientShell } from "@/components/layout/client-shell"
import { ConfirmDialogProvider } from "@/lib/hooks/use-confirm"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "MatchMyVoucher.com - Tenant Directory & Voucher-Friendly Leads",
  description: "Public searchable tenant directory and agent lead capture platform for voucher holders",
  generator: "v0.app",
  icons: {
    icon: "/logo-icon.svg",
    apple: "/logo-icon.svg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        <ConfirmDialogProvider>
          <ClientShell>{children}</ClientShell>
        </ConfirmDialogProvider>
      </body>
    </html>
  )
}
