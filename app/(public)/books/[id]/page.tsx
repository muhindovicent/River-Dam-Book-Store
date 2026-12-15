import { prisma } from '@/lib/prisma'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { ReservationForm } from './ReservationForm'

export default async function BookDetailPage({ params }: { params: { id: string } }) {
  const book = await prisma.book.findUnique({
    where: { id: params.id },
  })

  if (!book || !book.isPublished || book.isArchived) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-heading text-3xl text-foreground mb-4">Book Not Found</h1>
        <p className="text-muted-foreground">The book you are looking for does not exist.</p>
        <a href="/books" className="text-primary hover:underline mt-4 inline-block">
          Return to Catalogue
        </a>
      </div>
    )
  }

  const availableStock = book.physicalStock - book.reservedStock
  const inStock = availableStock > 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="mb-8">
        <ol className="flex items-center gap-2 text-sm text-muted-foreground">
          <li>
            <a href="/books" className="hover:text-primary transition-colors">
              Catalogue
            </a>
          </li>
          <li className="text-xs font-medium">/</li>
          <li className="text-foreground font-medium">{book.title}</li>
        </ol>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="relative">
          <div className="book-cover bg-primary/5 border border-border">
            <Image
              src={book.coverImageUrl || '/images/placeholder-book.svg'}
              alt={book.title}
              className="w-full h-auto block mx-auto"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
          {book.isNew && (
            <Badge className="absolute top-4 left-4 z-10 variant='outline'">New Arrival</Badge>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-accent uppercase mb-2 block">
              {book.category}
            </span>
            <h1 className="font-heading text-3xl md:text-4xl text-foreground leading-tight">
              {book.title}
            </h1>
            <p className="text-lg text-muted-foreground mt-2">
              By <span className="font-medium">{book.author}</span>
            </p>
            {book.isbn && (
              <p className="text-sm text-muted-foreground mt-1">ISBN: {book.isbn}</p>
            )}
          </div>

          <div className="pt-6 border-t border-border">
            <div className="flex items-baseline gap-2 mb-6">
              <span className="font-heading text-3xl md:text-4xl text-foreground">
                UGX <span className="price">{book.price.toLocaleString()}</span>
              </span>
              <span className="text-sm text-muted-foreground">per copy</span>
            </div>

            <ReservationForm
              book={book}
              availableStock={availableStock}
              inStock={inStock}
            />

            {book.description && (
              <div className="pt-6 border-t border-border">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Description</h3>
                <p className="text-muted-foreground leading-relaxed">{book.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
