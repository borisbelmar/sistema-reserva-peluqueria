import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = request.cookies.get('admin_session')?.value
    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    // Verificación optimista: solo checa existencia del cookie.
    // Cada Server Action admin re-verifica con jwtVerify (defensa en profundidad).
  }
  return NextResponse.next()
}

export const config = {
  matcher: '/admin/:path*',
}
