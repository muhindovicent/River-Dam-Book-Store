import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/admin/login')
  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-secondary p-4 space-y-4">
        <nav>
          <a href="/admin/dashboard" className="block px-3 py-2 rounded hover:bg-accent">Dashboard</a>
          <a href="/admin/books" className="block px-3 py-2 rounded hover:bg-accent">Books</a>
          <a href="/admin/inventory" className="block px-3 py-2 rounded hover:bg-accent">Inventory</a>
          <a href="/admin/reservations" className="block px-3 py-2 rounded hover:bg-accent">Reservations</a>
          <a href="/admin/pos" className="block px-3 py-2 rounded hover:bg-accent">POS</a>
          <a href="/admin/recommendations" className="block px-3 py-2 rounded hover:bg-accent">Recommendations</a>
          <a href="/admin/announcements" className="block px-3 py-2 rounded hover:bg-accent">Announcements</a>
          <a href="/admin/activity" className="block px-3 py-2 rounded hover:bg-accent">Activity Log</a>
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  )
}
