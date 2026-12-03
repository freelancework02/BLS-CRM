import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getScanningEntriesAsync } from '@/lib/scanningStore'
import ScanningClient from './ScanningClient'
import '../frontier/operations.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Document Scanning Dashboard — BLS Legal CRM',
  description: 'Log scanned documents by department, track document counts, and monitor scanning productivity.',
}

export default async function ScanningPage() {
  const employee = await getCurrentEmployee()
  if (!employee) {
    redirect('/login')
  }

  const initialData = await getScanningEntriesAsync()

  return (
    <ScanningClient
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
