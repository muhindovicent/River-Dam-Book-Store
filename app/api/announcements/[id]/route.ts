import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth-helpers'
import { z } from 'zod'
import { activityLogger } from '@/lib/actions/activity'

const updateAnnouncementSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  isPublished: z.boolean().optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireRole('CONTENT_MANAGER')
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const data = updateAnnouncementSchema.parse(body)

    const existing = await prisma.announcement.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Announcement not found' }, { status: 404 })
    }

    const announcement = await prisma.announcement.update({
      where: { id: params.id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.isPublished !== undefined && {
          isPublished: data.isPublished,
          publishedAt: data.isPublished ? new Date() : null,
        }),
      },
    })

    await activityLogger.log({
      type: 'ANNOUNCEMENT_PUBLISHED',
      actorId: (auth.session.user as { id?: string })?.id,
      actorName: auth.session.user?.name || 'Unknown',
      details: { title: announcement.title, isPublished: announcement.isPublished, previousIsPublished: existing.isPublished },
    })

    return NextResponse.json({ success: true, announcement })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
