import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const createRecommendationSchema = z.object({
  clientName: z.string().min(2, 'Name must be at least 2 characters'),
  clientPhone: z.string().min(5, 'Phone number is required'),
  clientEmail: z.string().email().optional().or(z.literal('')),
  bookTitle: z.string().min(2, 'Book title must be at least 2 characters'),
  author: z.string().optional().or(z.literal('')),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const admin = searchParams.get('admin') === 'true'

  if (admin) {
    const auth = await requireRole('CONTENT_MANAGER')
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
  }

  try {
    const recommendations = await prisma.recommendation.findMany({
      where: admin ? {} : { status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      select: admin
        ? {}
        : {
            id: true,
            bookTitle: true,
            message: true,
            createdAt: true,
          },
    })

    return NextResponse.json({ recommendations })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = createRecommendationSchema.parse(body)

    const recommendation = await prisma.recommendation.create({
      data: {
        clientName: data.clientName,
        clientPhone: data.clientPhone,
        clientEmail: data.clientEmail || undefined,
        bookTitle: data.bookTitle,
        author: data.author || undefined,
        message: data.message,
        status: 'PENDING',
      },
    })

    // Log activity (system-generated, no staff actor)
    await prisma.activity.create({
      data: {
        type: 'RECOMMENDATION_SUBMITTED',
        actorId: null,
        actorName: data.clientName,
        details: { bookTitle: data.bookTitle, author: data.author, recommendationId: recommendation.id },
      },
    })

    return NextResponse.json({ success: true, recommendation })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
