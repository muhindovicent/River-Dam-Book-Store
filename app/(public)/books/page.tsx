import { prisma } from '@/lib/prisma'
import { BookCard } from '@/components/sections/NewArrivals'

export default async function BooksPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const category = typeof searchParams.category === 'string' ? searchParams.category : undefined
  const search = typeof searchParams.q === 'string' ? searchParams.q : undefined

  const [books, categories] = await Promise.all([
    prisma.book.findMany({
      where: {
        isPublished: true,
        isArchived: false,
        ...(category ? { category } : {}),
        ...(search ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { author: { contains: search, mode: 'insensitive' } },
          ],
        } : {}),
      },
      orderBy: [{ isNew: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.book.groupBy({
      by: ['category'],
      where: { isPublished: true, isArchived: false },
      _count: true,
    }),
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-10">
        <div>
          <h1 className="font-heading text-3xl md:text-4xl text-foreground mb-2">Book Catalogue</h1>
          <p className="text-muted-foreground">
            {books.length} books available
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            placeholder="Search titles, authors…"
            className="border border-input rounded-lg px-4 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-background w-full sm:w-64"
          />
          <select
            defaultValue={category || ''}
            className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category} ({c._count})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {books.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-muted-foreground text-lg">No books found matching your search.</p>
        </div>
      )}
    </div>
  )
}
