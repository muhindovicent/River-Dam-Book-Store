import { prisma } from '@/lib/prisma'

export default async function ReservationsPage() {
  const reservations = await prisma.reservation.findMany({
    orderBy: { createdAt: 'desc' },
    include: { book: true },
    take: 20,
  })

  const statusColors: Record<string, string> = {
    PENDING: 'bg-muted/50 text-muted border border-muted/20',
    CONFIRMED: 'bg-primary/10 text-primary border border-primary/20',
    READY: 'bg-accent/10 text-accent border border-accent/20',
    PICKED_UP: 'bg-success/10 text-success border border-success/20',
    CANCELLED: 'bg-destructive/10 text-destructive border border-destructive/20',
    EXPIRED: 'bg-muted/50 text-muted border border-muted/20',
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Reservations</h1>
        <p className="text-muted-foreground">Manage customer book reservations</p>
      </div>

      <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Customer</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Book</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Qty</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reservations.map((r) => {
              const statusClass = statusColors[r.status] || statusColors.PENDING
              return (
                <tr key={r.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-foreground">{r.clientName}</p>
                    <p className="text-xs text-muted-foreground">{r.clientPhone}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{r.book.title}</td>
                  <td className="px-6 py-4 text-sm text-right font-mono text-muted-foreground">{r.quantity}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${statusClass}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
