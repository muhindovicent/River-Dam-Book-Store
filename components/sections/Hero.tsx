'use client'

import { Image } from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Book } from '@/lib/validations'

interface HeroProps {
  featuredBook: Book | null
  announcements: Array<{ id: string; title: string; slug: string; content: string }>
}

export function HeroSection({ featuredBook, announcements }: HeroProps) {
  const latestAnnouncement = announcements[0]

  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      <div className="absolute inset-0 -z-10 bg-primary/5"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-accent uppercase">
              River Dam Book Store
            </span>
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl text-foreground leading-tight mb-4">
              A literary haven in the heart of Kampala
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
              Serving readers for over 11 years. Discover new arrivals, curated collections, and staff recommendations. Reserve your next read for pickup in-store.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/books" className="w-full sm:w-auto">
                <Button size="lg">Browse the Catalogue</Button>
              </Link>
              <Link href="/about" className="w-full sm:w-auto">
                <Button size="lg" variant="outline">
                  About Us
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative group">
            {featuredBook ? (
              <div className="relative">
                <div className="book-cover bg-primary/10">
                  <Image
                    src={featuredBook.coverImageUrl || '/images/placeholder-book.svg'}
                    alt={featuredBook.title}
                    className="w-full h-auto block mx-auto"
                    sizes="(max-width: 768px) 200px, 300px"
                    priority
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-background border border-border p-4 rounded-lg shadow-xl">
                  <h3 className="font-heading text-lg font-semibold">{featuredBook.title}</h3>
                  <p className="text-sm text-muted-foreground">{featuredBook.author}</p>
                  <span className="block mt-2 text-sm font-medium">
                    UGX <span className="price">{featuredBook.price.toLocaleString()}</span>
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 bg-secondary rounded-lg border border-border">
                <span className="text-muted-foreground text-lg font-medium">
                  Featured book coming soon
                </span>
              </div>
            )}
            {latestAnnouncement && (
              <div className="absolute bottom-0 left-0 right-0 bg-background border-t border-border p-6 transform translate-y-4 sm:translate-y-0 md:translate-y-8 group-hover:translate-y-0 transition-transform duration-500">
                <span className="text-xs font-semibold text-accent uppercase mb-1">Announcement</span>
                <h4 className="font-heading text-lg font-semibold">{latestAnnouncement.title}</h4>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{latestAnnouncement.content}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
