'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Announcement {
  id: string
  title: string
  content: string
  isPublished: boolean
  createdAt: string
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  async function fetchAnnouncements() {
    try {
      const res = await fetch('/api/announcements?admin=true', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setAnnouncements(data.announcements || [])
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load announcements' })
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    const formData = new FormData(e.currentTarget as HTMLFormElement)
    const body = {
      title: formData.get('title'),
      content: formData.get('content'),
      isPublished: formData.get('isPublished') === 'true',
    }

    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        setMessage({ type: 'success', text: 'Announcement created successfully' })
        setShowForm(false)
        await fetchAnnouncements()
      } else {
        const err = await res.json()
        setMessage({ type: 'error', text: err.error || 'Failed to create announcement' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to create announcement' })
    } finally {
      setSubmitting(false)
    }
  }

  async function togglePublish(id: string, isPublished: boolean) {
    try {
      const res = await fetch(`/api/announcements/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished }),
      })
      if (res.ok) {
        setMessage({ type: 'success', text: `Announcement ${isPublished ? 'published' : 'unpublished'}` })
        await fetchAnnouncements()
      } else {
        const err = await res.json()
        setMessage({ type: 'error', text: err.error || 'Failed to update announcement' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update announcement' })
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
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Announcements</h1>
          <p className="text-muted-foreground">Publish news and events for your customers</p>
        </div>
        <Button onClick={() => setShowForm(true)}>Create Announcement</Button>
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
        <div className="bg-background rounded-xl border border-border shadow-sm p-6 max-w-2xl">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Create Announcement</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Title</label>
              <input
                name="title"
                type="text"
                required
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Content</label>
              <textarea
                name="content"
                rows={4}
                required
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                id="isPublished"
                name="isPublished"
                type="checkbox"
                defaultChecked
                className="rounded border-primary"
              />
              <label htmlFor="isPublished" className="text-sm text-foreground">Publish immediately</label>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Publishing…' : 'Create Announcement'}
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
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Title</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Date</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {announcements.map((a) => (
              <tr key={a.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-foreground">{a.title}</p>
                </td>
                <td className="px-6 py-4">
                  {a.isPublished ? (
                    <span className="px-2 py-1 text-xs font-medium bg-success/10 text-success border border-success/20 rounded">
                      Published
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs font-medium bg-muted/50 text-muted border border-muted/50 rounded">
                      Draft
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {new Date(a.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => togglePublish(a.id, !a.isPublished)}
                  >
                    {a.isPublished ? 'Unpublish' : 'Publish'}
                  </Button>
                </td>
              </tr>
            ))}
            {announcements.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                  No announcements yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
