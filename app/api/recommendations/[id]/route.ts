import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const moderateSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'FOR_SOURCING']),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole('CONTENT_MANAGER')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const data = moderateSchema.parse(body)

    const existing = await prisma.recommendation.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Recommendation not found' }, { status: 404 })
    }

    const recommendation = await prisma.recommendation.update({
      where: { id: params.id },
      data: {
        status: data.status,
        reviewedBy: (auth.session.user as { id?: string })?.id,
        reviewedAt: new Date(),
      },
    })

    const activityType =
      data.status === 'APPROVED'
        ? 'RECOMMENDATION_APPROVED'
        : data.status === 'REJECTED'
        ? 'RECOMMENDATION_REJECTED'
        : 'RECOMMENDATION_SUBMITTED'

    await activityLogger.log({
      type: activityType as any,
      actorId: (auth.session.user as { id?: string })?.id,
      actorName: auth.session.user?.name || 'Unknown',
      details: { bookTitle: recommendation.bookTitle, previousStatus: existing.status, newStatus: data.status },
    })

    return NextResponse.json({ success: true, recommendation })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
