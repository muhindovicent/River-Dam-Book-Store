import { prisma } from '@/lib/prisma'
import { RecommendationCard } from '@/components/sections/NewArrivals'

export default async function RecommendationsPage() {
  const recommendations = await prisma.recommendation.findMany({
    where: { status: 'APPROVED' },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      bookTitle: true,
      message: true,
      createdAt: true,
    },
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-10">
        <h1 className="font-heading text-3xl md:text-4xl text-foreground mb-4">Reader Recommendations</h1>
        <p className="text-muted-foreground">
          Books our community would love to see on our shelves. If you have a suggestion,{' '}
          <a href="/recommendations/submit" className="text-primary hover:underline">submit a recommendation</a>.
        </p>
      </div>

      {recommendations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-secondary rounded-xl border border-border">
          <h2 className="font-heading text-2xl text-foreground mb-4">No recommendations yet</h2>
          <p className="text-muted-foreground max-w-md mb-6">Be the first to recommend a book you'd love to read.</p>
          <a href="/recommendations/submit" className="text-sm font-medium text-primary hover:text-primary/90 transition-colors">
            Submit a Recommendation &rarr;
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {recommendations.map((rec) => (
            <RecommendationCard
              key={rec.id}
              id={rec.id}
              bookTitle={rec.bookTitle}
              message={rec.message}
              createdAt={rec.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  )
}
