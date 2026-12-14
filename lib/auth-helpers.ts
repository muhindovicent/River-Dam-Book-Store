import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const roleHierarchy: Record<string, number> = {
  SALES_ATTENDANT: 1,
  CONTENT_MANAGER: 2,
  MANAGER: 3,
  ADMIN: 4,
}

export async function getSession() {
  return getServerSession(authOptions)
}

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return { error: 'Unauthorized', status: 401 }
  }
  return { session }
}

export async function requireRole(minRole: string) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return { error: 'Unauthorized', status: 401 }
  }

  const userRole = (session.user as any)?.role as string | undefined
  const userLevel = roleHierarchy[userRole ?? 'SALES_ATTENDANT'] ?? 0
  const requiredLevel = roleHierarchy[minRole] ?? 0

  if (userLevel < requiredLevel) {
    return { error: 'Forbidden', status: 403 }
  }

  return { session }
}
