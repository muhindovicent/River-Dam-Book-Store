import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const recommendationSchema = z.object({
  clientName: z.string().min(2),
  clientPhone: z.string().min(5),
  clientEmail: z.string().email().optional(),
  bookTitle: z.string().min(2),
  author: z.string().optional(),
  message: z.string().min(10),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = recommendationSchema.parse(body)

    const recommendation = await prisma.recommendation.create({
      data: {
        clientName: data.clientName,
        clientPhone: data.clientPhone,
        clientEmail: data.clientEmail,
        bookTitle: data.bookTitle,
        message: data.message,
        status: 'PENDING',
      },
    })

    await activityLogger.log({
      type: 'RECOMMENDATION_SUBMITTED',
      actorName: data.clientName,
      details: { bookTitle: data.bookTitle, recommendationId: recommendation.id },
    })

    return NextResponse.json({ success: true, id: recommendation.id })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
