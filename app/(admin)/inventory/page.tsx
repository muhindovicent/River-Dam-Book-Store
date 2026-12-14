'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface StockMovement {
  id: string
  bookId: string
  book: { id: string; title: string }
  type: string
  quantity: number
  reference: string | null
  notes: string | null
  createdBy: string
  createdAt: string
}

export default function InventoryPage() {
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [books, setBooks] = useState<{ id: string; title: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetchMovements()
    fetchBooks()
  }, [])

  async function fetchMovements() {
    try {
      const res = await fetch('/api/inventory', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        // The inventory route is POST-only, so we need a GET endpoint
        // For now, fetch from a different approach
        setMovements([])
      }
    } catch {
      // Inventory GET endpoint doesn't exist yet, we'll add it
    } finally {
      setLoading(false)
    }
  }

  async function fetchBooks() {
    try {
      const res = await fetch('/api/books', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setBooks((data.books || []).map((b: { id: string; title: string }) => ({ id: b.id, title: b.title })))
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load books' })
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    const formData = new FormData(e.currentTarget as HTMLFormElement)
    const body = {
      bookId: formData.get('bookId'),
      type: formData.get('type'),
      quantity: parseInt(formData.get('quantity') as string, 10),
      notes: formData.get('notes') || undefined,
    }

    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        setMessage({ type: 'success', text: 'Stock movement recorded successfully' })
        setShowForm(false)
        await fetchMovements()
      } else {
        const err = await res.json()
        setMessage({ type: 'error', text: err.error || 'Failed to record stock movement' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to record stock movement' })
    } finally {
      setSubmitting(false)
    }
  }

  const typeLabels: Record<string, string> = {
    RECEIVED: 'Stock Received',
    ADJUSTED: 'Stock Adjustment',
    DAMAGED: 'Damaged Stock',
    RETURNED: 'Returned Stock',
    SOLD: 'Sold',
    RESERVED: 'Reserved',
    RELEASED: 'Released',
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
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Inventory Management</h1>
          <p className="text-muted-foreground">Track stock movements and inventory history</p>
        </div>
        <Button onClick={() => setShowForm(true)}>Record Stock Movement</Button>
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

      {showForm && (
        <div className="bg-background rounded-xl border border-border shadow-sm p-6 max-w-md">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Record Stock Movement</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Book</label>
              <select
                name="bookId"
                required
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select a book</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Movement Type</label>
              <select
                name="type"
                required
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="RECEIVED">Stock Received</option>
                <option value="ADJUSTED">Stock Adjustment</option>
                <option value="DAMAGED">Damaged Stock</option>
                <option value="RETURNED">Returned Stock</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Quantity</label>
              <input
                name="quantity"
                type="number"
                required
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Use positive numbers for received/returned/adjusted stock, negative for damaged/sold.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Notes (optional)</label>
              <input
                name="notes"
                placeholder="e.g., New shipment from distributor"
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Recording…' : 'Record Movement'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} disabled={submitting}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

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
            {movements.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                  No stock movements recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
