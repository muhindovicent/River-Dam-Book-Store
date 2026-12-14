import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'

export async function GET() {
  const auth = await requireRole('CONTENT_MANAGER')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const recommendations = await prisma.recommendation.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ recommendations })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
