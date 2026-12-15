import { prisma } from '@/lib/prisma'

export const activityLogger = {
  async log({
    type,
    actorId,
    actorName,
    details,
    bookId,
    reservationId,
    saleId,
  }: {
    type: string
    actorId?: string
    actorName: string
    details?: Record<string, unknown>
    bookId?: string
    reservationId?: string
    saleId?: string
  }) {
    return prisma.activity.create({
      data: {
        type: type as any,
        actorId: actorId ?? undefined,
        actorName,
        details: details ? details as any : null,
        bookId,
        reservationId,
        saleId,
      },
    })
  },
}
