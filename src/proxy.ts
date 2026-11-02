import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE_NAME } from '@/lib/auth'

export async function proxy(request: NextRequest) {
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const { pathname } = request.nextUrl

  // Protected paths
  const isProtected = pathname.startsWith('/dashboard') ||
                      pathname.startsWith('/cases') ||
                      pathname.startsWith('/clients') ||
                      pathname.startsWith('/documents') ||
                      pathname.startsWith('/hearings') ||
                      pathname.startsWith('/employees') ||
                      pathname.startsWith('/roles') ||
                      pathname.startsWith('/teams') ||
                      pathname.startsWith('/projects')

  // Protected API routes: prevent unauthorized tampering and data harvesting
  const isPublicApi = pathname === '/api/auth/login' ||
                      pathname === '/api/auth/logout' ||
                      (pathname === '/api/entries/in' && request.method === 'GET')

  if (!sessionToken && pathname.startsWith('/api') && !isPublicApi) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: Valid session required' },
      { status: 401 }
    )
  }

  // 1. If not logged in and visiting protected page → redirect to /login
  if (!sessionToken && isProtected) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 2. If logged in and visiting /login → redirect to /dashboard
  if (sessionToken && pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // 3. Root redirect
  if (pathname === '/') {
    return NextResponse.redirect(new URL(sessionToken ? '/dashboard' : '/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
