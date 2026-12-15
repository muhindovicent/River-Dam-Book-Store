import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'

const updateReservationSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'READY', 'PICKED_UP', 'CANCELLED', 'EXPIRED']),
  pickupDate: z.string().optional().nullable(),
  paymentMethod: z.enum(['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER']).optional(),
})

// Valid status transitions
const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED', 'EXPIRED'],
  CONFIRMED: ['READY', 'CANCELLED', 'EXPIRED'],
  READY: ['PICKED_UP', 'CANCELLED', 'EXPIRED'],
  PICKED_UP: [],
  CANCELLED: [],
  EXPIRED: [],
}

// Terminal states where no further transitions are allowed
const TERMINAL_STATES = ['PICKED_UP', 'CANCELLED', 'EXPIRED']

// States where stock is reserved (held)
const RESERVED_STATES = ['PENDING', 'CONFIRMED', 'READY']

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole('SALES_ATTENDANT')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const data = updateReservationSchema.parse(body)

    return await prisma.$transaction(async (tx) => {
      // Lock the reservation row for update inside the transaction
      const existingResult = await tx.$queryRaw<{ id: string; status: string; bookId: string; quantity: number; clientName: string; clientPhone: string; bookTitle: string; bookPrice: number }[]>`
        SELECT r.id, r.status, r."bookId", r.quantity, r."clientName", r."clientPhone", b.title as "bookTitle", b.price as "bookPrice"
        FROM "Reservation" r
        JOIN "Book" b ON b.id = r."bookId"
        WHERE r.id = ${params.id}
        FOR UPDATE
      `

      const existing = existingResult[0]
      if (!existing) {
        return NextResponse.json({ error: 'Reservation not found' }, { status: 404 })
      }

      // Prevent transitions from terminal states
      if (TERMINAL_STATES.includes(existing.status)) {
        return NextResponse.json(
          { error: `Cannot transition from terminal state ${existing.status}` },
          { status: 400 }
        )
      }

      // Validate status transition
      const allowedTransitions = VALID_TRANSITIONS[existing.status]
      if (!allowedTransitions || !allowedTransitions.includes(data.status)) {
        return NextResponse.json(
          { error: `Invalid transition from ${existing.status} to ${data.status}` },
          { status: 400 }
        )
      }

      // For PICKED_UP, require payment method
      if (data.status === 'PICKED_UP' && !data.paymentMethod) {
        return NextResponse.json(
          { error: 'Payment method is required when collecting a reservation' },
          { status: 400 }
        )
      }

      // Prevent duplicate pickup: only process if status is actually changing to PICKED_UP
      const wasAlreadyPickedUp = existing.status === 'PICKED_UP'

      // Prevent duplicate stock release: only release if moving FROM a reserved state
      const wasReserved = RESERVED_STATES.includes(existing.status)

      const reservation = await tx.reservation.update({
        where: { id: params.id },
        data: {
          status: data.status,
          ...(data.pickupDate !== undefined && { pickupDate: data.pickupDate ? new Date(data.pickupDate) : null }),
        },
        include: { book: true },
      })

      // Lock the book row for stock update inside the same transaction
      await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM "Book" WHERE id = ${existing.bookId} FOR UPDATE
      `

      // Handle stock movements based on status transition
      if (data.status === 'PICKED_UP' && wasReserved && !wasAlreadyPickedUp) {
        // Convert reservation to sale: release reserved stock, reduce physical stock
        await tx.stockMovement.create({
          data: {
            bookId: existing.bookId,
            staffId: (auth.session.user as { id?: string })?.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
            type: 'SOLD',
            quantity: -reservation.quantity,
            reference: reservation.id,
          },
        })
        await tx.book.update({
          where: { id: existing.bookId },
          data: {
            physicalStock: { decrement: reservation.quantity },
            reservedStock: { decrement: reservation.quantity },
          },
        })

        // Create a Sale record for the picked-up reservation
        const saleReference = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`
        const sale = await tx.sale.create({
          data: {
            reference: saleReference,
            totalAmount: existing.bookPrice * reservation.quantity,
            paymentMethod: data.paymentMethod as any,
            customerName: reservation.clientName,
            customerPhone: reservation.clientPhone,
            staffId: (auth.session.user as { id?: string })?.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
            items: {
              create: {
                bookId: existing.bookId,
                quantity: reservation.quantity,
                unitPrice: existing.bookPrice,
                subtotal: existing.bookPrice * reservation.quantity,
              },
            },
          },
        })

        // Link the sale to the reservation
        await tx.reservation.update({
          where: { id: params.id },
          data: { saleId: sale.id },
        })

        await tx.activity.create({
          data: {
            type: 'RESERVATION_PICKED_UP',
            actorId: (auth.session.user as { id?: string })?.id,
            actorName: auth.session.user?.name || 'Unknown',
            bookId: existing.bookId,
            reservationId: reservation.id,
            saleId: sale.id,
            details: {
              previousStatus: existing.status,
              newStatus: data.status,
              clientName: reservation.clientName,
              saleReference,
              totalAmount: existing.bookPrice * reservation.quantity,
              paymentMethod: data.paymentMethod,
            },
          },
        })
      } else if ((data.status === 'CANCELLED' || data.status === 'EXPIRED') && wasReserved && !wasAlreadyPickedUp) {
        // Release reserved stock
        await tx.stockMovement.create({
          data: {
            bookId: existing.bookId,
            staffId: (auth.session.user as { id?: string })?.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
            type: 'RELEASED',
            quantity: reservation.quantity,
            reference: reservation.id,
          },
        })
        await tx.book.update({
          where: { id: existing.bookId },
          data: {
            reservedStock: { decrement: reservation.quantity },
          },
        })

        await tx.activity.create({
          data: {
            type: `RESERVATION_${data.status}`,
            actorId: (auth.session.user as { id?: string })?.id,
            actorName: auth.session.user?.name || 'Unknown',
            bookId: existing.bookId,
            reservationId: reservation.id,
            details: { previousStatus: existing.status, newStatus: data.status, clientName: reservation.clientName },
          },
        })
      } else if (data.status === 'CONFIRMED' && existing.status === 'PENDING' && !wasAlreadyPickedUp) {
        await tx.activity.create({
          data: {
            type: 'RESERVATION_CONFIRMED',
            actorId: (auth.session.user as { id?: string })?.id,
            actorName: auth.session.user?.name || 'Unknown',
            bookId: existing.bookId,
            reservationId: reservation.id,
            details: { previousStatus: existing.status, newStatus: data.status, clientName: reservation.clientName },
          },
        })
      } else if (data.status === 'READY' && (existing.status === 'PENDING' || existing.status === 'CONFIRMED') && !wasAlreadyPickedUp) {
        await tx.activity.create({
          data: {
            type: 'RESERVATION_READY',
            actorId: (auth.session.user as { id?: string })?.id,
            actorName: auth.session.user?.name || 'Unknown',
            bookId: existing.bookId,
            reservationId: reservation.id,
            details: { previousStatus: existing.status, newStatus: data.status, clientName: reservation.clientName },
          },
        })
      }

      return NextResponse.json({ success: true, reservation })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
