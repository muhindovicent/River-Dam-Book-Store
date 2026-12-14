import { prisma } from '@/lib/prisma'

export default async function POSPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Point of Sale</h1>
        <p className="text-muted-foreground">Record in-store sales</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-background rounded-xl border border-border shadow-sm p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Shopping Cart</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-secondary rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">No items in cart</p>
                  <p className="text-xs text-muted-foreground">Search for a book to add</p>
                </div>
                <p className="text-lg font-bold text-foreground">UGX 0</p>
              </div>
            </div>
            <div className="mt-6">
              <button className="w-full bg-secondary text-secondary-foreground px-4 py-3 rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors">
                Complete Sale
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-background rounded-xl border border-border shadow-sm p-6 h-fit">
            <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Search Books</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Search by title or ISBN…"
                className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Search results will appear here</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
