import { prisma } from '@/lib/prisma'

export default async function ActivityPage() {
  const activities = await prisma.activity.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Activity Log</h1>
        <p className="text-muted-foreground">Audit trail of all staff actions</p>
      </div>

      <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Actor</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Action</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Details</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {activities.map((a) => (
              <tr key={a.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-foreground">{a.actorName}</p>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {a.type.replace(/_/g, ' ')}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {a.details ? JSON.stringify(a.details) : '—'}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {new Date(a.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
