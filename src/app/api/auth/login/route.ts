import { NextResponse, type NextRequest } from 'next/server'
import { authenticateUser } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { identifier, password } = await request.json()
    console.log('[AUTH] Attempting login for:', identifier)

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Please enter your username/email/mobile and password' },
        { status: 400 }
      )
    }

    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined
    const userAgent = request.headers.get('user-agent') || undefined

    const result = await authenticateUser(identifier, password, ip, userAgent)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Invalid credentials' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      employee: result.employee,
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}
