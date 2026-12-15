'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ReservationFormProps {
  book: { id: string; title: string; physicalStock: number; reservedStock: number }
  availableStock: number
  inStock: boolean
}

export function ReservationForm({ book, availableStock, inStock }: ReservationFormProps) {
  const [reserving, setReserving] = useState(false)
  const [reservationResult, setReservationResult] = useState<{ success: boolean; message: string; reference?: string } | null>(null)

  async function handleReserve(e: React.FormEvent) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget as HTMLFormElement)
    const quantity = parseInt(formData.get('quantity') as string, 10) || 1

    setReserving(true)
    setReservationResult(null)

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: formData.get('clientName') as string,
          clientPhone: formData.get('clientPhone') as string,
          clientEmail: formData.get('clientEmail') as string || undefined,
          bookId: book.id,
          quantity,
        }),
      })

      if (res.ok) {
        const result = await res.json()
        const reference = result.reservation?.reference || result.reference
        setReservationResult({
          success: true,
          message: `Reservation confirmed. Reference: #${reference}`,
          reference,
        })
      } else {
        const error = await res.json()
        setReservationResult({
          success: false,
          message: error.error || 'Failed to create reservation. Please try again.',
        })
      }
    } catch {
      setReservationResult({
        success: false,
        message: 'Failed to create reservation. Please try again.',
      })
    } finally {
      setReserving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        {inStock ? (
          <Badge variant="success">Available ({availableStock} in stock)</Badge>
        ) : (
          <Badge variant="destructive">Out of Stock</Badge>
        )}
      </div>

      {reservationResult && (
        <div
          className={`p-4 rounded-lg border ${
            reservationResult.success
              ? 'bg-success/10 text-success border-success/20'
              : 'bg-destructive/10 text-destructive border-destructive/20'
          }`}
        >
          <p className="text-sm">{reservationResult.message}</p>
          {reservationResult.success && (
            <button
              onClick={() => setReservationResult(null)}
              className="mt-3 text-xs text-success underline hover:text-success/90"
            >
              Reserve another copy
            </button>
          )}
          {reservationResult.success && reservationResult.reference && (
            <a
              href={`/reservation/${encodeURIComponent(reservationResult.reference)}`}
              className="mt-2 text-xs text-primary underline hover:text-primary/90 block text-center"
            >
              View reservation status →
            </a>
          )}
        </div>
      )}

      {inStock && !reservationResult && (
        <form onSubmit={handleReserve} className="space-y-4 bg-background p-6 rounded-lg border border-border shadow-sm">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Your Name</label>
            <input
              name="clientName"
              type="text"
              placeholder="e.g., Amina Nakato"
              required
              className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
            <input
              name="clientPhone"
              type="tel"
              placeholder="e.g., +256 700 000 000"
              required
              className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email Address (optional)</label>
            <input
              name="clientEmail"
              type="email"
              placeholder="e.g., amina@example.com"
              className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-foreground">Quantity</label>
            <input
              name="quantity"
              type="number"
              defaultValue="1"
              min="1"
              max={Math.min(availableStock, 5)}
              className="w-20 border border-input rounded-lg px-3 py-2 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <Button type="submit" className="w-full py-4 text-lg font-medium" disabled={reserving}>
            {reserving ? 'Reserving…' : 'Reserve for In-Store Pickup'}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            Pay when you collect at our Kampala store.
          </p>
        </form>
      )}

      {!inStock && !reservationResult && (
        <div className="bg-primary/5 border border-primary/10 rounded-lg p-6 text-center">
          <p className="text-sm text-primary/80 font-medium">
            This book is currently unavailable for reservation.
          </p>
        </div>
      )}
    </div>
  )
}
