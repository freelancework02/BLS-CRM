import { NextResponse, type NextRequest } from 'next/server'
import { logoutUser } from '@/lib/auth'

export async function POST() {
  await logoutUser()
  return NextResponse.json({ success: true })
}

export async function GET(request: NextRequest) {
  await logoutUser()
  return NextResponse.redirect(new URL('/login', request.url))
}

