import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const createBookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  isbn: z.string().optional().nullable(),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional().nullable(),
  coverImageUrl: z.string().optional().nullable(),
  price: z.number().positive('Price must be positive'),
  physicalStock: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
  isNew: z.boolean().default(false),
})

export async function GET() {
  const auth = await requireRole('SALES_ATTENDANT')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const books = await prisma.book.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ books })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole('CONTENT_MANAGER')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const data = createBookSchema.parse(body)

    return await prisma.$transaction(async (tx) => {
      const book = await tx.book.create({
        data: {
          title: data.title,
          author: data.author,
          isbn: data.isbn || undefined,
          category: data.category,
          description: data.description || undefined,
          coverImageUrl: data.coverImageUrl || undefined,
          price: data.price,
          physicalStock: data.physicalStock,
          reservedStock: 0,
          isPublished: data.isPublished,
          isNew: data.isNew,
        },
      })

      // Record opening stock movement if physicalStock > 0
      if (data.physicalStock > 0) {
        await tx.stockMovement.create({
          data: {
            bookId: book.id,
            staffId: (auth.session.user as { id?: string })?.id,
            createdBy: (auth.session.user as { id?: string })?.id || 'system',
            type: 'RECEIVED',
            quantity: data.physicalStock,
            notes: 'Opening stock',
          },
        })
      }

      await activityLogger.log({
        type: 'BOOK_ADDED',
        actorId: (auth.session.user as { id?: string })?.id,
        actorName: auth.session.user?.name || 'Unknown',
        bookId: book.id,
        details: { title: book.title, category: book.category, price: book.price },
      })

      return NextResponse.json({ success: true, book })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
