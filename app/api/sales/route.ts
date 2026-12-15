import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'

const saleSchema = z.object({
  customerName: z.string().optional().nullable(),
  customerPhone: z.string().optional().nullable(),
  paymentMethod: z.enum(['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER']),
  items: z.array(
    z.object({
      bookId: z.string().uuid('Invalid book ID'),
      quantity: z.number().int().positive('Quantity must be at least 1'),
    })
  ).min(1, 'At least one item is required'),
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
      // Consolidate duplicate book IDs in incoming sale requests
      const consolidatedItems = new Map<string, number>()
      for (const item of data.items) {
        const existing = consolidatedItems.get(item.bookId) || 0
        consolidatedItems.set(item.bookId, existing + item.quantity)
      }

      // Validate stock and calculate total with row-level locking
      let totalAmount = 0
      const validatedItems = []

      for (const [bookId, quantity] of Array.from(consolidatedItems.entries())) {
        // Lock the book row using SELECT ... FOR UPDATE to prevent concurrent overselling
        const bookResult = await tx.$queryRaw<{ id: string; physicalStock: number; reservedStock: number; price: number; title: string }[]>`
          SELECT id, "physicalStock", "reservedStock", price, title
          FROM "Book"
          WHERE id = ${bookId}
          FOR UPDATE
        `

        const book = bookResult[0]
        if (!book) {
          return NextResponse.json({ error: `Book not found: ${bookId}` }, { status: 404 })
        }

        const availableStock = book.physicalStock - book.reservedStock
        if (availableStock < quantity) {
          return NextResponse.json(
            { error: `Only ${availableStock} copy(ies) available` },
            { status: 400 }
          )
        }

        const subtotal = book.price * quantity
        totalAmount += subtotal

        validatedItems.push({ bookId, quantity, book: { ...book, price: Number(book.price) }, subtotal })
      }

      // Generate collision-resistant reference
      const reference = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`

      const sale = await tx.sale.create({
        data: {
          reference,
          totalAmount,
          paymentMethod: data.paymentMethod,
          customerName: data.customerName || undefined,
          customerPhone: data.customerPhone || undefined,
          staffId: (auth.session.user as { id?: string })?.id,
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
            staffId: (auth.session.user as { id?: string })?.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
            type: 'SOLD',
            quantity: -item.quantity,
            reference: sale.id,
          },
        })

        await tx.book.update({
          where: { id: item.bookId },
          data: {
            physicalStock: { decrement: item.quantity },
          },
        })
      }

      await tx.activity.create({
        data: {
          type: 'SALE_RECORDED',
          actorId: (auth.session.user as { id?: string })?.id,
          actorName: auth.session.user?.name || 'Unknown',
          saleId: sale.id,
          details: { reference, totalAmount, paymentMethod: data.paymentMethod, itemCount: validatedItems.length },
        },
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
