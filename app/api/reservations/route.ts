import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const reservationSchema = z.object({
  clientName: z.string().min(2, 'Name must be at least 2 characters'),
  clientPhone: z.string().min(5, 'Phone number is required'),
  clientEmail: z.string().email().optional().or(z.literal('')),
  bookId: z.string().uuid('Invalid book ID'),
  quantity: z.number().int().positive('Quantity must be at least 1').max(5, 'Maximum 5 copies per reservation'),
})

export async function GET(req: NextRequest) {
  const auth = await requireRole('SALES_ATTENDANT')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const bookId = searchParams.get('bookId')

    const where: Record<string, unknown> = {}
    if (status) where.status = status
    if (bookId) where.bookId = bookId

    const reservations = await prisma.reservation.findMany({
      where,
      include: { book: true },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ reservations })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = reservationSchema.parse(body)

    return await prisma.$transaction(async (tx) => {
      // Lock the book row using SELECT ... FOR UPDATE to prevent concurrent double-booking
      const bookResult = await tx.$queryRaw<{ id: string; physicalStock: number; reservedStock: number; isPublished: boolean; isArchived: boolean; title: string }[]>`
        SELECT id, "physicalStock", "reservedStock", "isPublished", "isArchived", title
        FROM "Book"
        WHERE id = ${data.bookId}
        FOR UPDATE
      `

      const book = bookResult[0]
      if (!book) {
        return NextResponse.json({ error: 'Book not found' }, { status: 404 })
      }

      if (!book.isPublished || book.isArchived) {
        return NextResponse.json({ error: 'Book is not available for reservation' }, { status: 400 })
      }

      const availableStock = book.physicalStock - book.reservedStock
      if (availableStock < data.quantity) {
        return NextResponse.json(
          { error: `Only ${availableStock} copy(ies) available for reservation` },
          { status: 400 }
        )
      }

      // Generate a collision-resistant reservation reference using UUID suffix
      const reference = `RES-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8)}`;

      const reservation = await tx.reservation.create({
        data: {
          reference,
          clientName: data.clientName,
          clientPhone: data.clientPhone,
          clientEmail: data.clientEmail || undefined,
          bookId: data.bookId,
          quantity: data.quantity,
          status: 'PENDING',
        },
      })

      // Reserve stock: increment reservedStock
      await tx.book.update({
        where: { id: data.bookId },
        data: {
          reservedStock: { increment: data.quantity },
        },
      })

      // Record stock movement
      await tx.stockMovement.create({
        data: {
          bookId: data.bookId,
          type: 'RESERVED',
          quantity: -data.quantity,
          reference: reservation.id,
          createdBy: 'system',
        },
      })

      // Log activity
      await tx.activity.create({
        data: {
          type: 'RESERVATION_CREATED',
          actorId: null,
          actorName: data.clientName,
          bookId: data.bookId,
          reservationId: reservation.id,
          details: { reference, bookTitle: book.title, quantity: data.quantity },
        },
      })

      return NextResponse.json({ success: true, reservation: { ...reservation, reference } })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
