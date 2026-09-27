import type { Metadata } from 'next'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import { getBankWiseReport } from '@/lib/caseStore'
import BankReportsClient from './BankReportsClient'

export const metadata: Metadata = {
  title: 'Bank Wise Reports & Collection — BLS Legal CRM',
  description: 'Monthly, yearly, and custom bank-wise collection audit, reconciliation, and CSV export.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function BankReportsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams
  const employee = await getCurrentEmployee()
  const teamScope = getUserTeamScope(employee)
  const isTeamScoped = Boolean(teamScope)

  const periodType = (resolvedParams.periodType as 'all' | 'monthly' | 'yearly' | 'custom') || 'all'
  const year = (resolvedParams.year as string) || '2026'
  const month = (resolvedParams.month as string) || '06'
  const bank = (resolvedParams.bank as string) || 'all'
  const team = teamScope || (resolvedParams.team as string) || 'all'
  const startDate = (resolvedParams.startDate as string) || ''
  const endDate = (resolvedParams.endDate as string) || ''

  const initialReportData = getBankWiseReport({
    periodType,
    year,
    month,
    startDate,
    endDate,
    bank,
    team,
  })

  return (
    <BankReportsClient
      initialData={initialReportData}
      initialPeriodType={periodType}
      initialYear={year}
      initialMonth={month}
      initialBank={bank}
      teamScope={teamScope}
      isTeamScoped={isTeamScoped}
    />
  )
}
