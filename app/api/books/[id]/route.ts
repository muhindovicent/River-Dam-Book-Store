import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const updateBookSchema = z.object({
  title: z.string().min(1).optional(),
  author: z.string().min(1).optional(),
  isbn: z.string().optional().nullable(),
  category: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  coverImageUrl: z.string().optional().nullable(),
  price: z.number().positive().optional(),
  // physicalStock and reservedStock are NOT updatable via this endpoint -
  // stock changes must go through the inventory movement workflow
  isPublished: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  isNew: z.boolean().optional(),
})

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole('CONTENT_MANAGER')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const data = updateBookSchema.parse(body)

    const existing = await prisma.book.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    }

    const book = await prisma.book.update({
      where: { id: params.id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.author !== undefined && { author: data.author }),
        ...(data.isbn !== undefined && { isbn: data.isbn || undefined }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.description !== undefined && { description: data.description || undefined }),
        ...(data.coverImageUrl !== undefined && { coverImageUrl: data.coverImageUrl || undefined }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
        ...(data.isArchived !== undefined && { isArchived: data.isArchived }),
        ...(data.isNew !== undefined && { isNew: data.isNew }),
      },
    })

    await activityLogger.log({
      type: 'BOOK_UPDATED',
      actorId: (auth.session.user as { id?: string })?.id,
      actorName: auth.session.user?.name || 'Unknown',
      bookId: book.id,
      details: { title: book.title, changes: data },
    })

    return NextResponse.json({ success: true, book })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole('CONTENT_MANAGER')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const existing = await prisma.book.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    }

    const book = await prisma.book.update({
      where: { id: params.id },
      data: { isArchived: true, isPublished: false },
    })

    await activityLogger.log({
      type: 'BOOK_ARCHIVED',
      actorId: (auth.session.user as { id?: string })?.id,
      actorName: auth.session.user?.name || 'Unknown',
      bookId: book.id,
      details: { title: book.title },
    })

    return NextResponse.json({ success: true, book })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
