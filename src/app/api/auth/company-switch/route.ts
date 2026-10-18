import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { ACTIVE_COMPANY_COOKIE_NAME, getCurrentEmployee } from '@/lib/auth'
import { CompanyEntity, COMPANIES } from '@/lib/masterTypes'

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const targetCompany = body.company as CompanyEntity

    if (!targetCompany || !COMPANIES[targetCompany]) {
      return NextResponse.json(
        { success: false, error: 'Invalid company entity specified' },
        { status: 400 }
      )
    }

    // Verify user has permission to access this company
    const allowed = employee.allowed_companies || ['BLS_LLP', 'BLS_ENFORCEMENT']
    if (!allowed.includes(targetCompany)) {
      return NextResponse.json(
        { success: false, error: `You do not have access to ${COMPANIES[targetCompany].name}. Contact Admin.` },
        { status: 403 }
      )
    }

    const cookieStore = await cookies()
    cookieStore.set(ACTIVE_COMPANY_COOKIE_NAME, targetCompany, {
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      httpOnly: false, // Accessible from client-side for immediate state sync
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    })

    const redirectTo = targetCompany === 'BLS_ENFORCEMENT' ? '/dashboard/possession-tracker' : '/dashboard'

    return NextResponse.json({
      success: true,
      active_company: targetCompany,
      company_details: COMPANIES[targetCompany],
      redirect_to: redirectTo,
      message: `Switched corporate entity to ${COMPANIES[targetCompany].name}`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to switch company'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
