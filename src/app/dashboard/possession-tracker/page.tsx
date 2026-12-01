import { redirect } from 'next/navigation'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'
import {
  getPossessionCases,
  getPossessionStats,
  getPossessionFilterOptions,
} from '@/lib/possessionStore'
import PossessionTrackerClient from './PossessionTrackerClient'
import './possession-tracker.css'

export const metadata = {
  title: 'SARFAESI Section 14 Possession Tracker | BLS Enforcement Private Limited',
  description:
    'Physical property possession tracking, DM/CJM court orders, pursis writs, police bhatta, and panchnama reports under SARFAESI Section 14.',
}

export default async function PossessionTrackerPage() {
  const employee = await getCurrentEmployee()
  if (!employee) {
    redirect('/login')
  }

  // Possession Tracker is strictly in BLS Enforcement Private Limited
  // It is NOT accessible when user is browsing under BLS LLP
  if (employee.active_company !== 'BLS_ENFORCEMENT') {
    redirect('/dashboard')
  }

  // Enforce menu-level RBAC permission unless SuperAdmin
  if (
    !isSuperAdmin(employee) &&
    employee.allowed_menus &&
    employee.allowed_menus.length > 0 &&
    !employee.allowed_menus.includes('possession_tracker')
  ) {
    redirect('/dashboard')
  }

  const initialData = getPossessionCases({
    page: 1,
    pageSize: 20,
    stage: 'all',
    statusBucket: 'all',
  })
  const initialStats = getPossessionStats()
  const filterOptions = getPossessionFilterOptions()

  return (
    <PossessionTrackerClient
      initialCases={initialData.records}
      initialTotal={initialData.totalCount}
      initialTotalPages={initialData.totalPages}
      initialStats={initialStats}
      filterOptions={filterOptions}
      currentEmployee={employee}
    />
  )
}
