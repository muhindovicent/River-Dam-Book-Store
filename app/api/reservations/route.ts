import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const reservationSchema = z.object({
  clientName: z.string().min(2),
  clientPhone: z.string().min(5),
  clientEmail: z.string().email().optional(),
  bookId: z.string().uuid(),
  quantity: z.number().int().positive().max(5).default(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = reservationSchema.parse(body)

    return await prisma.$transaction(async (tx) => {
      const book = await tx.book.findUnique({
        where: { id: data.bookId },
      })

      if (!book) {
        return NextResponse.json({ error: 'Book not found' }, { status: 404 })
      }

      const availableStock = book.physicalStock - book.reservedStock
      if (availableStock < data.quantity) {
        return NextResponse.json(
          { error: `Only ${availableStock} copy(ies) available` },
          { status: 400 }
        )
      }

      const reservation = await tx.reservation.create({
        data: {
          clientName: data.clientName,
          clientPhone: data.clientPhone,
          clientEmail: data.clientEmail,
          bookId: data.bookId,
          quantity: data.quantity,
          status: 'PENDING',
        },
      })

      await tx.stockMovement.create({
        data: {
          bookId: data.bookId,
          type: 'RESERVED',
          quantity: -data.quantity,
          reference: reservation.id,
          createdBy: 'customer',
        },
      })

      await tx.book.update({
        where: { id: data.bookId },
        data: {
          reservedStock: { increment: data.quantity },
        },
      })

      await activityLogger.log({
        type: 'RESERVATION_CREATED',
        actorName: data.clientName,
        bookId: data.bookId,
        reservationId: reservation.id,
        details: { bookTitle: book.title, quantity: data.quantity },
      })

      return NextResponse.json({ success: true, id: reservation.id })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
