import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const saleSchema = z.object({
  customerName: z.string().optional().nullable(),
  customerPhone: z.string().optional().nullable(),
  paymentMethod: z.enum(['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER']),
  items: z.array(
    z.object({
      bookId: z.string().uuid(),
      quantity: z.number().int().positive(),
    })
  ).min(1),
})

export async function POST(req: NextRequest) {
  const auth = await requireRole('SALES_ATTENDANT')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const data = saleSchema.parse(body)

    return await prisma.$transaction(async (tx) => {
      // Validate stock and calculate total
      let totalAmount = 0
      const validatedItems = []

      for (const item of data.items) {
        const book = await tx.book.findUnique({
          where: { id: item.bookId },
        })

        if (!book) {
          return NextResponse.json({ error: `Book not found: ${item.bookId}` }, { status: 404 })
        }

        const availableStock = book.physicalStock - book.reservedStock
        if (availableStock < item.quantity) {
          return NextResponse.json(
            { error: `Only ${availableStock} copy(ies) of "${book.title}" available` },
            { status: 400 }
          )
        }

        const subtotal = book.price * item.quantity
        totalAmount += subtotal

        validatedItems.push({ ...item, book, subtotal })
      }

      // Generate reference
      const reference = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`

      const sale = await tx.sale.create({
        data: {
          reference,
          totalAmount,
          paymentMethod: data.paymentMethod,
          customerName: data.customerName || undefined,
          customerPhone: data.customerPhone || undefined,
          createdBy: (auth.session.user as { id?: string })?.id || 'system',
        },
      })

      for (const item of validatedItems) {
        await tx.saleItem.create({
          data: {
            saleId: sale.id,
            bookId: item.bookId,
            quantity: item.quantity,
            unitPrice: item.book.price,
            subtotal: item.subtotal,
          },
        })

        await tx.stockMovement.create({
          data: {
            bookId: item.bookId,
            type: 'SOLD',
            quantity: -item.quantity,
            reference: sale.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
          },
        })

        await tx.book.update({
          where: { id: item.bookId },
          data: {
            physicalStock: { decrement: item.quantity },
          },
        })
      }

      await activityLogger.log({
        type: 'SALE_RECORDED',
        actorId: (auth.session.user as { id?: string })?.id,
        actorName: auth.session.user?.name || 'Unknown',
        saleId: sale.id,
        details: { reference, totalAmount, paymentMethod: data.paymentMethod, itemCount: validatedItems.length },
      })

      return NextResponse.json({ success: true, sale })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
