import { prisma } from '@/lib/prisma'

export default async function DashboardPage() {
  const [totalBooks, totalStock, pendingReservations, recentActivity, lowStockBooks] = await Promise.all([
    prisma.book.count({ where: { isPublished: true, isArchived: false } }),
    prisma.book.aggregate({ _sum: { physicalStock: true } }),
    prisma.reservation.count({ where: { status: 'PENDING' } }),
    prisma.activity.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { book: true, reservation: true },
    }),
    prisma.book.findMany({
      where: {
        isPublished: true,
        isArchived: false,
        physicalStock: { lte: 5 },
      },
      orderBy: { physicalStock: 'asc' },
      take: 5,
    }),
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your bookstore operations
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Total Titles</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">{totalBooks}</p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Copies in Stock</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">{totalStock._sum.physicalStock || 0}</p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Pending Reservations</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">{pendingReservations}</p>
        </div>
        <div className="bg-background p-6 rounded-xl border border-border shadow-sm">
          <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Low Stock Alerts</p>
          <p className="font-heading text-2xl font-bold text-foreground mt-2">{lowStockBooks.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-background rounded-xl border border-border shadow-sm p-6">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-6">Low Stock Alerts</h2>
            {lowStockBooks.length === 0 ? (
              <p className="text-muted-foreground">All titles are well stocked.</p>
            ) : (
              <div className="space-y-4">
                {lowStockBooks.map((book) => (
                  <div key={book.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{book.title}</p>
                      <p className="text-xs text-muted-foreground">{book.author}</p>
                    </div>
                    <span className="text-sm font-medium text-destructive">
                      {book.physicalStock} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="bg-background rounded-xl border border-border shadow-sm p-6">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-6">Recent Activity</h2>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-muted-foreground">No recent activity.</p>
              ) : (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <div>
                      <p className="text-sm text-foreground">{activity.actorName}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.type.replace(/_/g, ' ')}
                        {activity.createdAt ? ` • ${new Date(activity.createdAt).toLocaleDateString()}` : ''}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
