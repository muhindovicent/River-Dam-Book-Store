import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface AdminLayoutProps {
  children: React.ReactNode
  session?: any
}

export default async function AdminLayout({ children, session }: AdminLayoutProps) {
  const userSession = session || (await getServerSession(authOptions))

  if (!userSession) {
    redirect('/admin/login')
  }

  const role = (userSession.user?.role || 'SALES_ATTENDANT') as 'ADMIN' | 'MANAGER' | 'SALES_ATTENDANT' | 'CONTENT_MANAGER'
  const roleLabel = {
    ADMIN: 'Administrator',
    MANAGER: 'Manager',
    SALES_ATTENDANT: 'Sales Attendant',
    CONTENT_MANAGER: 'Content Manager',
  }[role] || 'Staff'

  const navItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
    { name: 'Books', href: '/admin/books', icon: '📚' },
    { name: 'Inventory', href: '/admin/inventory', icon: '📦' },
    { name: 'Reservations', href: '/admin/reservations', icon: '📋' },
    { name: 'POS', href: '/admin/pos', icon: '💳' },
    { name: 'Sales', href: '/admin/sales', icon: '🧾' },
    { name: 'Recommendations', href: '/admin/recommendations', icon: '✍️' },
    { name: 'Announcements', href: '/admin/announcements', icon: '📢' },
    { name: 'Activity Log', href: '/admin/activity', icon: '📝' },
  ]

  const accessibleNav = navItems.filter((item) => {
    const roleMinRole: Record<string, string> = {
      '/admin/activity': 'MANAGER',
      '/admin/sales': 'MANAGER',
      '/admin/inventory': 'SALES_ATTENDANT',
      '/admin/pos': 'SALES_ATTENDANT',
      '/admin/reservations': 'SALES_ATTENDANT',
      '/admin/books': 'CONTENT_MANAGER',
      '/admin/recommendations': 'CONTENT_MANAGER',
      '/admin/announcements': 'CONTENT_MANAGER',
    }
    const minRole = roleMinRole[item.href]
    if (!minRole) return true
    const hierarchy: Record<string, number> = {
      SALES_ATTENDANT: 1,
      CONTENT_MANAGER: 2,
      MANAGER: 3,
      ADMIN: 4,
    }
    return (hierarchy[role] ?? 0) >= (hierarchy[minRole] ?? 0)
  })

  return (
    <div className="flex h-screen bg-secondary overflow-hidden">
      <aside className="w-64 bg-background border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-medium text-sm">
              RD
            </div>
            <span className="font-heading font-bold text-lg tracking-tight">River Dam</span>
          </div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Book Store Management
          </p>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {accessibleNav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                typeof window !== 'undefined' && window.location.pathname === item.href
                  ? 'bg-primary text-primary-foreground'
                  : 'text-secondary-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <span>{item.icon}</span>
              {item.name}
            </a>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="p-3 rounded-lg bg-secondary border border-border">
            <p className="text-xs font-medium text-foreground">{userSession.user?.name}</p>
            <p className="text-xs text-muted-foreground">{roleLabel}</p>
          </div>
          <a href="/api/auth/signout" className="block mt-3 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors">
            Sign Out
          </a>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-background">
        <div className="px-6 py-4">
          {children}
        </div>
      </main>
    </div>
  )
}
