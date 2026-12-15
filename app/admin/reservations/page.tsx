'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Reservation {
  id: string
  clientName: string
  clientPhone: string
  clientEmail: string | null
  bookId: string
  book: { id: string; title: string; author: string }
  status: string
  quantity: number
  pickupDate: string | null
  createdAt: string
  updatedAt: string
}

const statusLabels: Record<string, string> = {
  PENDING: 'Pending Confirmation',
  CONFIRMED: 'Confirmed',
  READY: 'Ready for Pickup',
  PICKED_UP: 'Picked Up',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-muted/50 text-muted border border-muted/20',
  CONFIRMED: 'bg-primary/10 text-primary border border-primary/20',
  READY: 'bg-accent/10 text-accent border border-accent/20',
  PICKED_UP: 'bg-success/10 text-success border border-success/20',
  CANCELLED: 'bg-destructive/10 text-destructive border border-destructive/20',
  EXPIRED: 'bg-muted/50 text-muted border border-muted/20',
}

const PAYMENT_METHODS: Array<{ value: string; label: string }> = [
  { value: 'CASH', label: 'Cash' },
  { value: 'MOBILE_MONEY', label: 'Mobile Money' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
]

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [updating, setUpdating] = useState<{ id: string; status: string } | null>(null)

  useEffect(() => {
    fetchReservations()
  }, [])

  async function fetchReservations() {
    try {
      const res = await fetch('/api/reservations', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setReservations(data.reservations || [])
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load reservations' })
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(id: string, status: string, paymentMethod?: string) {
    if (!confirm(`Change reservation status to ${statusLabels[status]}?`)) return

    setUpdating({ id, status })

    try {
      const body: Record<string, string | undefined> = { status }
      if (status === 'PICKED_UP' && paymentMethod) {
        body.paymentMethod = paymentMethod
      }

      const res = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        setMessage({ type: 'success', text: `Reservation status updated to ${statusLabels[status]}` })
        await fetchReservations()
      } else {
        const err = await res.json()
        setMessage({ type: 'error', text: err.error || 'Failed to update reservation' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update reservation' })
    } finally {
      setUpdating(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Reservations</h1>
        <p className="text-muted-foreground">Manage customer book reservations</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg border ${
          message.type === 'success' ? 'bg-success/10 text-success border-success/20' : 'bg-destructive/10 text-destructive border-destructive/20'
        }`}>
          <p className="text-sm">{message.text}</p>
          <button
            onClick={() => setMessage(null)}
            className="mt-2 text-xs underline hover:opacity-70"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Customer</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Book</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Qty</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reservations.map((r) => {
              const statusClass = statusColors[r.status] || statusColors.PENDING
              const isActionable = r.status === 'PENDING' || r.status === 'CONFIRMED' || r.status === 'READY'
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
                      {statusLabels[r.status] || r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {isActionable ? (
                      <div className="flex items-center justify-end gap-2">
                        {r.status === 'PENDING' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateStatus(r.id, 'CONFIRMED')}
                            className="text-primary hover:bg-primary hover:text-primary-foreground"
                          >
                            Confirm
                          </Button>
                        )}
                        {(r.status === 'PENDING' || r.status === 'CONFIRMED') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateStatus(r.id, 'READY')}
                            className="text-accent hover:bg-accent hover:text-accent-foreground"
                          >
                            Mark Ready
                          </Button>
                        )}
                        {r.status === 'READY' && (
                          <div className="relative">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setUpdating({ id: r.id, status: 'PICKED_UP' })
                              }}
                              className="text-success hover:bg-success/10 flex items-center gap-2"
                              disabled={updating?.id === r.id}
                            >
                              Mark Picked Up
                            </Button>
                            {updating?.id === r.id && updating.status === 'PICKED_UP' && (
                              <div className="absolute bottom-full left-0 right-0 mt-2 bg-background rounded-lg border border-border shadow-sm p-3 z-10">
                                <p className="text-xs font-medium text-foreground mb-2">Payment Method:</p>
                                <div className="flex gap-2">
                                  {PAYMENT_METHODS.map((pm) => (
                                    <Button
                                      key={pm.value}
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        updateStatus(r.id, 'PICKED_UP', pm.value)
                                        setUpdating(null)
                                      }}
                                    >
                                      {pm.label}
                                    </Button>
                                  ))}
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setUpdating(null)}
                                    className="text-xs"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                        {(r.status === 'PENDING' || r.status === 'CONFIRMED' || r.status === 'READY') && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => updateStatus(r.id, 'CANCELLED')}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Completed</span>
                    )}
                  </td>
                </tr>
              )
            })}
            {reservations.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  No reservations yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
