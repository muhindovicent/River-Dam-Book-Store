import { prisma } from '@/lib/prisma'

export default async function BooksPage() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Book Management</h1>
          <p className="text-muted-foreground">Manage your book catalogue and inventory</p>
        </div>
        <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
          Add New Book
        </button>
      </div>

      <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Title</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Author</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Category</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Price (UGX)</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Stock</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-foreground">{book.title}</p>
                  <p className="text-xs text-muted-foreground">{book.isbn || 'No ISBN'}</p>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{book.author}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{book.category}</td>
                <td className="px-6 py-4 text-sm text-right font-mono text-muted-foreground">
                  {book.price.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-sm text-right">
                  {book.physicalStock - book.reservedStock} / {book.physicalStock}
                </td>
                <td className="px-6 py-4">
                  {book.isPublished ? (
                    <span className="px-2 py-1 text-xs font-medium bg-success/10 text-success border border-success/20 rounded">
                      Published
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs font-medium bg-muted/50 text-muted border border-muted/50 rounded">
                      Hidden
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
