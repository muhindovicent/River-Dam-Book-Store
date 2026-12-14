import { prisma } from '@/lib/prisma'

export default async function HomePage() {
  const newArrivals = await prisma.book.findMany({
    where: { isPublished: true },
    take: 6,
    orderBy: { createdAt: 'desc' },
  })
  const recommendations = await prisma.recommendation.findMany({
    where: { status: 'APPROVED' },
    take: 6,
    orderBy: { createdAt: 'desc' },
  })

  return (
    <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-6">River Dam Book Store</h1>
      <p className="mb-8">Established in Kampala, Uganda — serving readers for over 11 years.</p>

      <section className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">New Arrivals</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {newArrivals.map((book) => (
            <div key={book.id} className="border p-4 rounded">
              <h3 className="font-medium">{book.title}</h3>
              <p className="text-sm text-muted-foreground">{book.author}</p>
              <p className="font-bold">UGX {book.price.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Reader Recommendations</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec) => (
            <div key={rec.id} className="border p-4 rounded">
              <h3 className="font-medium">{rec.bookTitle}</h3>
              <p className="text-sm">{rec.message}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
