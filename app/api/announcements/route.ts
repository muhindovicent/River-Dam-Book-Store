import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const createAnnouncementSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  isPublished: z.boolean().default(false),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const admin = searchParams.get('admin') === 'true'

  if (admin) {
    const auth = await requireRole('CONTENT_MANAGER')
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
  }

  try {
    const announcements = await prisma.announcement.findMany({
      where: admin ? {} : { isPublished: true },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ announcements })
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
    const data = createAnnouncementSchema.parse(body)

    const announcement = await prisma.announcement.create({
      data: {
        title: data.title,
        content: data.content,
        isPublished: data.isPublished,
        createdBy: (auth.session.user as { id?: string })?.id || 'system',
        publishedAt: data.isPublished ? new Date() : null,
      },
    })

    await activityLogger.log({
      type: 'ANNOUNCEMENT_PUBLISHED',
      actorId: (auth.session.user as { id?: string })?.id,
      actorName: auth.session.user?.name || 'Unknown',
      details: { title: announcement.title, isPublished: announcement.isPublished },
    })

    return NextResponse.json({ success: true, announcement })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
