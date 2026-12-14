import { prisma } from '@/lib/prisma'

export default async function ReservationStatusPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const ref = typeof searchParams.ref === 'string' ? searchParams.ref : undefined

  if (!ref) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl text-foreground mb-4">Reservation Status</h1>
        <p className="text-muted-foreground">Please provide a reservation reference to check status.</p>
      </div>
    )
  }

  const reservation = await prisma.reservation.findFirst({
    where: {
      OR: [
        { id: ref },
        { clientPhone: ref },
      ],
    },
    include: { book: true },
  })

  if (!reservation) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl text-foreground mb-4">Reservation Not Found</h1>
        <p className="text-muted-foreground">No reservation matches that reference or phone number.</p>
      </div>
    )
  }

  const statusLabels: Record<string, string> = {
    PENDING: 'Pending Confirmation',
    CONFIRMED: 'Confirmed',
    READY: 'Ready for Pickup',
    PICKED_UP: 'Picked Up',
    CANCELLED: 'Cancelled',
    EXPIRED: 'Expired',
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-20">
      <div className="text-center mb-10">
        <h1 className="font-heading text-3xl text-foreground mb-4">Reservation Status</h1>
        <p className="text-muted-foreground">Reference: #{reservation.id}</p>
      </div>

      <div className="bg-background rounded-xl border border-border shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              reservation.status === 'PICKED_UP'
                ? 'bg-success/10 text-success border border-success/20'
                : reservation.status === 'READY'
                ? 'bg-accent/10 text-accent border border-accent/20'
                : reservation.status === 'CONFIRMED'
                ? 'bg-primary/10 text-primary border border-primary/20'
                : reservation.status === 'PENDING'
                ? 'bg-muted/50 text-muted border border-muted/20'
                : 'bg-destructive/10 text-destructive border border-destructive/20'
            }`}
          >
            {statusLabels[reservation.status] || reservation.status}
          </span>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="font-heading text-xl font-semibold text-foreground mb-2">{reservation.book.title}</h2>
            <p className="text-sm text-muted-foreground">By {reservation.book.author}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-secondary rounded-lg border border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Quantity</p>
              <p className="text-lg font-medium text-foreground">{reservation.quantity}</p>
            </div>
            <div className="p-4 bg-secondary rounded-lg border border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Price per copy</p>
              <p className="text-lg font-medium text-foreground">UGX {reservation.book.price.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary rounded-lg border border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Total</p>
              <p className="text-lg font-medium text-foreground">UGX {(reservation.book.price * reservation.quantity).toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary rounded-lg border border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Payment</p>
              <p className="text-lg font-medium text-foreground">Pay in-store</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            Bring this reference to our Kampala store to collect your book. Payment is made at the counter.
          </p>
        </div>
      </div>
    </div>
  )
}
