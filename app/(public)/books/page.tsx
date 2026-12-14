import { prisma } from '@/lib/prisma'

export default async function BooksPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const category = typeof searchParams.category === 'string' ? searchParams.category : undefined
  const search = typeof searchParams.q === 'string' ? searchParams.q : undefined

  const books = await prisma.book.findMany({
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
    orderBy: { createdAt: 'desc' },
  })

  const categories = await prisma.book.groupBy({
    by: ['category'],
    where: { isPublished: true, isArchived: false },
    _count: true,
  })

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Book Catalogue</h1>
      <div className="flex gap-4 mb-6">
        <input
          placeholder="Search books..."
          className="border rounded px-3 py-2 flex-1"
        />
        {categories.map((c) => (
          <button key={c.category} className="border rounded px-3 py-2 text-sm hover:bg-secondary">
            {c.category} ({c._count})
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {books.map((book) => (
          <div key={book.id} className="border rounded-lg p-4 hover:shadow-md transition">
            <h3 className="font-semibold">{book.title}</h3>
            <p className="text-sm text-muted-foreground">{book.author}</p>
            <p className="text-sm">{book.category}</p>
            <p className="font-bold mt-2">UGX {book.price.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">
              {book.physicalStock - book.reservedStock} available
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
