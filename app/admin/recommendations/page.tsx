'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Recommendation {
  id: string
  clientName: string
  clientPhone: string | null
  bookTitle: string
  message: string
  status: string
  createdAt: string
}

const statusLabels: Record<string, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  FOR_SOURCING: 'For Sourcing',
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-muted/50 text-muted border border-muted/20',
  APPROVED: 'bg-success/10 text-success border border-success/20',
  REJECTED: 'bg-destructive/10 text-destructive border border-destructive/20',
  FOR_SOURCING: 'bg-accent/10 text-accent border border-accent/20',
}

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetchRecommendations()
  }, [])

  async function fetchRecommendations() {
    try {
      const res = await fetch('/api/recommendations?admin=true', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setRecommendations(data.recommendations || [])
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load recommendations' })
    } finally {
      setLoading(false)
    }
  }

  async function moderate(id: string, status: string) {
    if (!confirm(`Mark this recommendation as ${status.toLowerCase()}?`)) return

    try {
      const res = await fetch(`/api/recommendations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        setMessage({ type: 'success', text: `Recommendation ${status.toLowerCase()}` })
        await fetchRecommendations()
      } else {
        const err = await res.json()
        setMessage({ type: 'error', text: err.error || 'Failed to update recommendation' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update recommendation' })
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
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Book Recommendations</h1>
        <p className="text-muted-foreground">Review and moderate customer book recommendations</p>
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
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Book Title</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Customer</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {recommendations.map((r) => {
              const statusClass = statusColors[r.status] || statusColors.PENDING
              const isPending = r.status === 'PENDING'
              return (
                <tr key={r.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-foreground">{r.bookTitle}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{r.clientName}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${statusClass}`}>
                      {statusLabels[r.status] || r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {isPending ? (
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => moderate(r.id, 'APPROVED')}
                          className="text-success hover:bg-success/10"
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => moderate(r.id, 'REJECTED')}
                          className="text-destructive hover:bg-destructive/10"
                        >
                          Reject
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => moderate(r.id, 'FOR_SOURCING')}
                          className="text-accent hover:bg-accent/10"
                        >
                          For Sourcing
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Reviewed</span>
                    )}
                  </td>
                </tr>
              )
            })}
            {recommendations.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                  No recommendations yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
