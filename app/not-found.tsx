import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
        <span className="text-primary font-bold text-2xl">📖</span>
      </div>
      <h1 className="font-heading text-4xl text-foreground mb-4">Page Not Found</h1>
      <p className="text-muted-foreground mb-8">
        The page you're looking for doesn't exist. But you can still find a great book.
      </p>
      <Link href="/books" className="inline-flex items-center gap-2 text-primary font-medium hover:text-primary/90 transition-colors">
        Browse the Catalogue &rarr;
      </Link>
    </div>
  )
}
