import type { Metadata } from 'next'
import { getCurrentEmployee, getUserTeamScope } from '@/lib/auth'
import { getCashDiaryEntries, getCashDiaryStats, CashDiaryQueryParams } from '@/lib/cashDiaryStore'
import CashDiaryClient from './CashDiaryClient'

export const metadata: Metadata = {
  title: 'Daily Cash Diary — BLS Legal CRM',
  description: 'Daily cash book, expense tracking, and firm disbursement ledger.',
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function DailyCashDiaryPage({ searchParams }: PageProps) {
  const employee = await getCurrentEmployee()
  const teamScope = getUserTeamScope(employee)

  const resolvedParams = await searchParams
  const page = parseInt((resolvedParams.page as string) || '1', 10)
  const query = (resolvedParams.q as string) || ''
  const team = teamScope || (resolvedParams.team as string) || ''
  const category = (resolvedParams.category as string) || ''
  const paymentMode = (resolvedParams.mode as string) || ''
  const dateFilter = (resolvedParams.dateFilter as CashDiaryQueryParams['dateFilter']) || 'all'

  const {
    records,
    totalCount,
    totalPages,
    currentPage,
    pageSize,
    totalAmountFiltered,
  } = getCashDiaryEntries({
    page,
    pageSize: 20,
    query,
    team,
    category,
    paymentMode,
    dateFilter,
  })

  const stats = getCashDiaryStats(team || undefined)

  return (
    <CashDiaryClient
      initialRecords={records}
      initialStats={stats}
      totalCount={totalCount}
      totalPages={totalPages}
      currentPage={currentPage}
      pageSize={pageSize}
      totalAmountFiltered={totalAmountFiltered}
      currentEmployeeName={employee?.full_name || employee?.username || 'BLS Admin'}
      teamScope={teamScope}
    />
  )
}
