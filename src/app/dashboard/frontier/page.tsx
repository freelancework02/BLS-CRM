import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getFrontierEntriesAsync } from '@/lib/frontierStore'
import FrontierClient from './FrontierClient'
import './operations.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Frontier & Collection Dashboard — BLS Legal CRM',
  description: 'Log frontier collection entries, department source, borrower details, and report work completed.',
}

export default async function FrontierPage() {
  const employee = await getCurrentEmployee()
  if (!employee) {
    redirect('/login')
  }

  const initialData = await getFrontierEntriesAsync()

  return (
    <FrontierClient
      initialEntries={initialData.entries}
      initialStats={initialData.stats}
      currentUser={{
        full_name: employee.full_name,
        team_name: employee.team_name || 'Defenders',
        isAdmin: isSuperAdmin(employee),
      }}
    />
  )
}
