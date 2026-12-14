import { prisma } from '@/lib/prisma'

export default async function SalesPage() {
  const [sales, salesStats] = await Promise.all([
    prisma.sale.findMany({
      orderBy: { createdAt: 'desc' },
      include: { items: { include: { book: true } } },
      take: 50,
    }),
    prisma.sale.aggregate({
      _sum: { totalAmount: true },
      _count: true,
    }),
  ])

  const totalRevenue = salesStats._sum.totalAmount || 0
  const totalSales = salesStats._count || 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todaySales = await prisma.sale.aggregate({
    where: { createdAt: { gte: today } },
    _sum: { totalAmount: true },
  })

  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekSales = await prisma.sale.aggregate({
    where: { createdAt: { gte: weekAgo } },
    _sum: { totalAmount: true },
  })

  const monthAgo = new Date()
  monthAgo.setMonth(monthAgo.getMonth() - 1)
  const monthSales = await prisma.sale.aggregate({
    where: { createdAt: { gte: monthAgo } },
    _sum: { totalAmount: true },
  })

  // Best selling books
  const bestSellers = await prisma.saleItem.groupBy({
    by: ['bookId'],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 5,
  })

  const bestSellerDetails = await Promise.all(
    bestSellers.map((bs) =>
      prisma.book.findUnique({
        where: { id: bs.bookId },
      })
    )
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Sales Reports</h1>
        <p className="text-muted-foreground">View sales analytics and performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Today's Sales</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">
            UGX {(todaySales._sum.totalAmount || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">This Week</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">
            UGX {(weekSales._sum.totalAmount || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">This Month</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">
            UGX {(monthSales._sum.totalAmount || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Total Revenue</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">
            UGX {totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
            <h2 className="font-heading text-lg font-semibold text-foreground mb-6 p-6 border-b border-border">
              Recent Transactions
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Reference</th>
                    <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Amount (UGX)</th>
                    <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Payment Method</th>
                    <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Items</th>
                    <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-foreground font-mono">{sale.reference}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-right font-mono text-foreground">
                        {sale.totalAmount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground capitalize">
                        {sale.paymentMethod}
                      </td>
                      <td className="px-6 py-4 text-sm text-right">{sale.items.length}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(sale.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        No sales recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-background rounded-xl border border-border shadow-sm p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Best Selling Books</h2>
            {bestSellerDetails.length === 0 ? (
              <p className="text-muted-foreground">No sales data available yet.</p>
            ) : (
              <div className="space-y-4">
                {bestSellerDetails.map((book, idx) => {
                  const bs = bestSellers[idx]
                  if (!book) return null
                  return (
                    <div key={book.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                      <div>
                        <p className="text-sm font-medium text-foreground">{book.title}</p>
                        <p className="text-xs text-muted-foreground">#{idx + 1} best seller</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-foreground">
                          {bs._sum.quantity} sold
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
