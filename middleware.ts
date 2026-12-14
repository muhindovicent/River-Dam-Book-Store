import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAdminRoute = req.nextUrl.pathname.startsWith('/admin')
    const isAuthRoute = req.nextUrl.pathname.startsWith('/api/auth')

    if (isAuthRoute) {
      return NextResponse.next()
    }

    if (isAdminRoute && !token) {
      return NextResponse.redirect(new URL('/admin/login', req.url))
    }

    if (isAdminRoute && token) {
      const role = (token as any).role as string | undefined
      const path = req.nextUrl.pathname

      const roleHierarchy: Record<string, number> = {
        SALES_ATTENDANT: 1,
        CONTENT_MANAGER: 2,
        MANAGER: 3,
        ADMIN: 4,
      }

      const routeMinRole: Record<string, string> = {
        '/admin/activity': 'MANAGER',
        '/admin/inventory': 'SALES_ATTENDANT',
        '/admin/pos': 'SALES_ATTENDANT',
        '/admin/reservations': 'SALES_ATTENDANT',
        '/admin/books': 'CONTENT_MANAGER',
        '/admin/recommendations': 'CONTENT_MANAGER',
        '/admin/announcements': 'CONTENT_MANAGER',
        '/admin/sales': 'MANAGER',
      }

      for (const [routePattern, minRole] of Object.entries(routeMinRole)) {
        if (path.startsWith(routePattern)) {
          const userLevel = roleHierarchy[role ?? 'SALES_ATTENDANT'] ?? 0
          const requiredLevel = roleHierarchy[minRole] ?? 0
          if (userLevel < requiredLevel) {
            return NextResponse.redirect(new URL('/admin/dashboard', req.url))
          }
          break
        }
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: '/admin/login',
    },
  }
)

export const config = {
  matcher: ['/admin/:path*', '/api/auth/:path*'],
}
