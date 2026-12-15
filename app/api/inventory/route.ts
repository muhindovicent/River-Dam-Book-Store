import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const stockMovementSchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  type: z.enum(['RECEIVED', 'ADJUSTED', 'DAMAGED', 'RETURNED']),
  quantity: z.number().int().refine((val) => val !== 0, 'Quantity must not be zero'),
  notes: z.string().optional(),
})

export async function GET() {
  const auth = await requireRole('SALES_ATTENDANT')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const movements = await prisma.stockMovement.findMany({
      orderBy: { createdAt: 'desc' },
      include: { book: true },
      take: 50,
    })

    return NextResponse.json({ movements })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole('SALES_ATTENDANT')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const data = stockMovementSchema.parse(body)

    return await prisma.$transaction(async (tx) => {
      // Lock the book row using SELECT ... FOR UPDATE
      const bookResult = await tx.$queryRaw<{ id: string; physicalStock: number; reservedStock: number; title: string }[]>`
        SELECT id, "physicalStock", "reservedStock", title
        FROM "Book"
        WHERE id = ${data.bookId}
        FOR UPDATE
      `

      const book = bookResult[0]
      if (!book) {
        return NextResponse.json({ error: 'Book not found' }, { status: 404 })
      }

      const staffId = (auth.session as { user?: { id?: string } })?.user?.id

      // Validate stock constraints: physicalStock - reservedStock must not go below 0
      const availableStock = book.physicalStock - book.reservedStock
      const change = data.type === 'RECEIVED' || data.type === 'RETURNED'
        ? Math.abs(data.quantity)
        : data.type === 'ADJUSTED'
        ? data.quantity
        : -Math.abs(data.quantity) // DAMAGED

      if (availableStock + change < 0) {
        return NextResponse.json(
          { error: `Cannot adjust stock: only ${availableStock} copy(ies) available after reservations` },
          { status: 400 }
        )
      }

      // Record the stock movement
      const movement = await tx.stockMovement.create({
        data: {
          bookId: data.bookId,
          staffId,
          createdBy: staffId || 'system',
          type: data.type,
          quantity: data.quantity,
          notes: data.notes || undefined,
        },
      })

      // Update book stock based on movement type
      if (data.type === 'RECEIVED') {
        await tx.book.update({
          where: { id: data.bookId },
          data: { physicalStock: { increment: Math.abs(data.quantity) } },
        })
      } else if (data.type === 'DAMAGED') {
        await tx.book.update({
          where: { id: data.bookId },
          data: { physicalStock: { decrement: Math.abs(data.quantity) } },
        })
      } else if (data.type === 'RETURNED') {
        await tx.book.update({
          where: { id: data.bookId },
          data: { physicalStock: { increment: Math.abs(data.quantity) } },
        })
      } else if (data.type === 'ADJUSTED') {
        await tx.book.update({
          where: { id: data.bookId },
          data: { physicalStock: { increment: data.quantity } },
        })
      }

      // Log activity
      await tx.activity.create({
        data: {
          type: `STOCK_${data.type}` as any,
          actorId: staffId ?? undefined,
          actorName: (auth.session as { user?: { name?: string } })?.user?.name || 'Unknown',
          bookId: data.bookId,
          details: { type: data.type, quantity: data.quantity, notes: data.notes, bookTitle: book.title },
        },
      })

      return NextResponse.json({ success: true, movement })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
