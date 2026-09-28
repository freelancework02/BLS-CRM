import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import { getBanks, getBankStats } from '@/lib/masterStore'
import BankManagementClient from './BankManagementClient'

export const metadata: Metadata = {
  title: 'Bank & Institution Master — BLS Legal CRM',
  description: 'Manage empanelled banks, NBFCs, fee agreements, and institutional contacts.',
}

export default async function BanksPage() {
  const employee = await getCurrentEmployee()

  if (!employee) {
    redirect('/login')
  }

  // RBAC: Only SuperAdmin / Admin has access to Bank Master
  if (!isSuperAdmin(employee)) {
    redirect('/dashboard')
  }

  const result = getBanks({ page: 1, pageSize: 15 })
  const initialStats = getBankStats()

  return (
    <BankManagementClient
      initialBanks={result.banks}
      initialTotal={result.total}
      initialPage={result.page}
      initialPageSize={result.pageSize}
      initialTotalPages={result.totalPages}
      initialStats={initialStats}
    />
  )
}
