import { prisma } from '@/lib/prisma'

export default async function InventoryPage() {
  const stockMovements = await prisma.stockMovement.findMany({
    orderBy: { createdAt: 'desc' },
    include: { book: true },
    take: 30,
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Inventory Management</h1>
        <p className="text-muted-foreground">Track stock movements and inventory history</p>
      </div>

      <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Book</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Type</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Qty</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Reference</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {stockMovements.map((m) => (
              <tr key={m.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-foreground">{m.book.title}</p>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{m.type}</td>
                <td className="px-6 py-4 text-sm text-right font-mono">
                  {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{m.reference || '—'}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {new Date(m.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
