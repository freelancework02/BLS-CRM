import { NextRequest, NextResponse } from 'next/server'
import {
  getBanks,
  createBank,
  getBankStats,
} from '@/lib/masterStore'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!employee) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Session required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('q') || ''
    const status = searchParams.get('status') || 'all'
    const category = searchParams.get('category') || 'all'
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '15', 10)

    const result = getBanks({ search, status, category, page, pageSize })
    const stats = getBankStats()

    return NextResponse.json({
      success: true,
      ...result,
      stats,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch banks'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can add banks' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      name,
      short_code,
      category,
      nodal_officer,
      email,
      phone,
      base_fee,
      target_tat_hours,
      address,
      status,
    } = body

    if (!name?.trim() || !short_code?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Bank Name and Short Code are required' },
        { status: 400 }
      )
    }

    const newBank = createBank({
      name: name.trim(),
      short_code: short_code.trim().toUpperCase(),
      category: category?.trim() || 'Financial Institution',
      nodal_officer: nodal_officer?.trim() || 'Nodal Legal Desk',
      email: email?.trim() || '',
      phone: phone?.trim() || '',
      base_fee: Number(base_fee) || 1200,
      target_tat_hours: Number(target_tat_hours) || 48,
      address: address?.trim() || '',
      status: status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
    })

    return NextResponse.json({
      success: true,
      bank: newBank,
      message: `Bank "${newBank.name}" added successfully to Bank Master.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to add bank'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
