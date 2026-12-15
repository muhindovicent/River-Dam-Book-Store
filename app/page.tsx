import { prisma } from '@/lib/prisma'
import { HeroSection } from '@/components/sections/Hero'
import { NewArrivalsSection } from '@/components/sections/NewArrivals'
import { RecommendationsSection } from '@/components/sections/NewArrivals'

export default async function HomePage() {
  const [books, announcements, recommendations] = await Promise.all([
    prisma.book.findMany({
      where: { isPublished: true, isArchived: false },
      orderBy: [{ isNew: 'desc' }, { createdAt: 'desc' }],
      take: 8,
    }),
    prisma.announcement.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
    prisma.recommendation.findMany({
      where: { status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      take: 4,
      select: {
        id: true,
        bookTitle: true,
        message: true,
        createdAt: true,
      },
    }),
  ])

  const newArrivals = books.filter((b) => b.isNew)
  const featuredBook = books[0] || null

  return (
    <main>
      <HeroSection featuredBook={featuredBook} announcements={announcements} />
      <NewArrivalsSection
        books={newArrivals}
        title="New Arrivals"
        subtitle="The latest books to arrive at River Dam Book Store."
      />
      <RecommendationsSection recommendations={recommendations} />
    </main>
  )
}
