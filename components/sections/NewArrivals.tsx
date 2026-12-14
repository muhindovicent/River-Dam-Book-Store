'use client'

import Link from 'next/link'
import { Image } from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Book } from '@/lib/validations'

interface BookCardProps {
  book: Book
  showReserveButton?: boolean
}

export function BookCard({ book, showReserveButton = true }: BookCardProps) {
  const availableStock = book.physicalStock - book.reservedStock
  const inStock = availableStock > 0

  return (
    <article className="book-card group border border-border rounded-lg bg-background overflow-hidden hover:border-primary/30 transition-smooth">
      <div className="relative">
        <div className="book-cover">
          <Image
            src={book.coverImageUrl || '/images/placeholder-book.svg'}
            alt={book.title}
            className="w-full h-full object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
        {book.isNew && (
          <Badge className="absolute top-4 left-4 z-10 variant='outline'">New Arrival</Badge>
        )}
        {inStock ? (
          <Badge className="absolute top-4 right-4 z-10 variant='success'">In Stock</Badge>
        ) : (
          <Badge className="absolute top-4 right-4 z-10 variant='destructive'">Out of Stock</Badge>
        )}
      </div>
      <div className="p-4">
        <Link href={`/books/${book.id}`} className="block">
          <h3 className="font-heading text-lg font-semibold text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">
            {book.title}
          </h3>
          <p className="text-sm text-muted-foreground">{book.author}</p>
          <p className="text-sm text-muted-foreground">{book.category}</p>
        </Link>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-heading text-lg font-semibold text-foreground">
            UGX <span className="price">{book.price.toLocaleString()}</span>
          </span>
        </div>
        {showReserveButton && inStock && (
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            className="mt-4 w-full py-2.5 text-sm font-medium text-primary border border-primary rounded hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            Reserve for Pickup
          </button>
        )}
      </div>
    </article>
  )
}

interface NewArrivalsProps {
  books: Book[]
  title?: string
  subtitle?: string
}

export function NewArrivalsSection({ books, title = 'New Arrivals', subtitle }: NewArrivalsProps) {
  return (
    <section className="editorial-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-header">
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </div>
    </section>
  )
}

interface RecommendationCardProps {
  id: string
  bookTitle: string
  clientName: string
  message: string
  createdAt: Date
}

export function RecommendationCard({ id, bookTitle, clientName, message, createdAt }: RecommendationCardProps) {
  return (
    <article className="border border-border rounded-lg bg-background p-6 hover:border-primary/30 transition-smooth">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-medium text-foreground">
          {clientName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h4 className="font-heading text-sm font-semibold text-foreground">{clientName}</h4>
          <p className="text-xs text-muted-foreground">
            {new Date(createdAt).toLocaleDateString('en-UG', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>
      <h5 className="font-heading text-base font-semibold text-foreground mb-2">{bookTitle}</h5>
      <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
    </article>
  )
}

interface RecommendationsSectionProps {
  recommendations: Array<{
    id: string
    clientName: string
    bookTitle: string
    message: string
    createdAt: Date
  }>
}

export function RecommendationsSection({ recommendations }: RecommendationsSectionProps) {
  return (
    <section className="editorial-section bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-header text-center">
          <h2 className="section-title">Reader Recommendations</h2>
          <p className="section-subtitle">
            Books our community would love to see on our shelves.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {recommendations.map((rec) => (
            <RecommendationCard key={rec.id} {...rec} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/recommendations/submit" className="text-sm font-medium text-primary hover:text-primary/90 transition-colors">
            Submit a Recommendation &rarr;
          </Link>
        </div>
      </div>
    </section>
  )
}
