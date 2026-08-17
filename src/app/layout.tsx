import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'BLS Legal CRM — Legal Case Management',
  description:
    'BLS Legal CRM is a comprehensive case management system for legal firms — manage cases, clients, documents, and workflows in one place.',
  keywords: 'legal CRM, case management, law firm software, legal practice management',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
