import { NextRequest, NextResponse } from 'next/server'
import {
  getBankById,
  updateBank,
  deleteBank,
  toggleBankStatus,
} from '@/lib/masterStore'
import { getCurrentEmployee, isSuperAdmin } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const bank = getBankById(id)
    if (!bank) {
      return NextResponse.json({ success: false, error: 'Bank not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true, bank })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching bank'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can update bank details' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const body = await request.json()

    const updated = updateBank(id, {
      ...(body.name && { name: body.name.trim() }),
      ...(body.short_code && { short_code: body.short_code.trim().toUpperCase() }),
      ...(body.category && { category: body.category.trim() }),
      ...(body.nodal_officer !== undefined && { nodal_officer: body.nodal_officer.trim() }),
      ...(body.email !== undefined && { email: body.email.trim() }),
      ...(body.phone !== undefined && { phone: body.phone.trim() }),
      ...(body.base_fee !== undefined && { base_fee: Number(body.base_fee) }),
      ...(body.target_tat_hours !== undefined && { target_tat_hours: Number(body.target_tat_hours) }),
      ...(body.address !== undefined && { address: body.address.trim() }),
      ...(body.status && { status: body.status }),
    })

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Bank not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      bank: updated,
      message: `Bank "${updated.name}" updated successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update bank'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can modify bank status' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const updated = toggleBankStatus(id)
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Bank not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      bank: updated,
      message: `Bank status changed to ${updated.status}.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to toggle status'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const employee = await getCurrentEmployee()
    if (!isSuperAdmin(employee)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Admin can delete banks' },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const bank = getBankById(id)
    if (!bank) {
      return NextResponse.json({ success: false, error: 'Bank not found' }, { status: 404 })
    }

    const success = deleteBank(id)
    if (!success) {
      return NextResponse.json({ success: false, error: 'Failed to delete bank' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: `Bank "${bank.name}" removed successfully.`,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete bank'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
