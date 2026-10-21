import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'BLS Legal CRM — Enterprise Legal Case Management & Practice Analytics',
  description:
    'BLS Legal CRM is an enterprise-grade legal case management and advocate productivity analytics platform.',
  keywords: 'legal CRM, case management, law firm software, legal practice management, legal analytics',
  icons: {
    icon: '/images/bls-emblem.png',
    shortcut: '/images/bls-emblem.png',
    apple: '/images/bls-emblem.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={jakarta.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
