import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const updateReservationSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'READY', 'PICKED_UP', 'CANCELLED', 'EXPIRED']),
  pickupDate: z.string().optional().nullable(),
})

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

    const existing = await prisma.reservation.findUnique({
      where: { id: params.id },
      include: { book: true },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Reservation not found' }, { status: 404 })
    }

    return await prisma.$transaction(async (tx) => {
      const reservation = await tx.reservation.update({
        where: { id: params.id },
        data: {
          status: data.status,
          ...(data.pickupDate !== undefined && { pickupDate: data.pickupDate ? new Date(data.pickupDate) : null }),
        },
        include: { book: true },
      })

      // Handle stock movements based on status transition
      if (data.status === 'PICKED_UP' && (existing.status === 'READY' || existing.status === 'CONFIRMED')) {
        // Convert reservation to sale: release reserved stock, reduce physical stock
        await tx.stockMovement.create({
          data: {
            bookId: existing.bookId,
            type: 'SOLD',
            quantity: -reservation.quantity,
            reference: reservation.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
          },
        })
        await tx.book.update({
          where: { id: existing.bookId },
          data: {
            physicalStock: { decrement: reservation.quantity },
            reservedStock: { decrement: reservation.quantity },
          },
        })
      } else if ((data.status === 'CANCELLED' || data.status === 'EXPIRED') && existing.status === 'PENDING') {
        // Release reserved stock
        await tx.stockMovement.create({
          data: {
            bookId: existing.bookId,
            type: 'RELEASED',
            quantity: reservation.quantity,
            reference: reservation.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
          },
        })
        await tx.book.update({
          where: { id: existing.bookId },
          data: {
            reservedStock: { decrement: reservation.quantity },
          },
        })
      }

      await activityLogger.log({
        type: `RESERVATION_${data.status}` as any,
        actorId: (auth.session.user as { id?: string })?.id,
        actorName: auth.session.user?.name || 'Unknown',
        bookId: existing.bookId,
        reservationId: reservation.id,
        details: { previousStatus: existing.status, newStatus: data.status, clientName: reservation.clientName },
      })

      return NextResponse.json({ success: true, reservation })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
