import { prisma } from '@/lib/prisma'

export default async function SalesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Sales Reports</h1>
        <p className="text-muted-foreground">View sales analytics and performance</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Today's Sales</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">UGX 0</p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">This Week</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">UGX 0</p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">This Month</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">UGX 0</p>
        </div>
      </div>

      <div className="bg-background rounded-xl border border-border shadow-sm p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Best Selling Books</h2>
        <p className="text-muted-foreground">No sales data available yet.</p>
      </div>
    </div>
  )
}
