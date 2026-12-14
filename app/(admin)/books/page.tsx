'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

interface Book {
  id: string
  title: string
  author: string
  isbn: string | null
  category: string
  description: string | null
  coverImageUrl: string | null
  price: number
  physicalStock: number
  reservedStock: number
  isPublished: boolean
  isArchived: boolean
  isNew: boolean
  createdAt: string
  updatedAt: string
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const formData = {
    title: editingBook?.title || '',
    author: editingBook?.author || '',
    isbn: editingBook?.isbn || '',
    category: editingBook?.category || '',
    description: editingBook?.description || '',
    coverImageUrl: editingBook?.coverImageUrl || '',
    price: editingBook?.price?.toString() || '',
    physicalStock: editingBook?.physicalStock?.toString() || '',
    isPublished: editingBook?.isPublished?.toString() || 'true',
    isArchived: editingBook?.isArchived?.toString() || 'false',
    isNew: editingBook?.isNew?.toString() || 'false',
  }

  useEffect(() => {
    fetchBooks()
  }, [])

  async function fetchBooks() {
    try {
      const res = await fetch('/api/books', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setBooks(data.books || [])
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load books' })
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    const formData = new FormData(e.currentTarget as HTMLFormElement)
    const body: any = {
      title: formData.get('title'),
      author: formData.get('author'),
      isbn: formData.get('isbn') || undefined,
      category: formData.get('category'),
      description: formData.get('description') || undefined,
      coverImageUrl: formData.get('coverImageUrl') || undefined,
      price: parseFloat(formData.get('price') as string),
      physicalStock: parseInt(formData.get('physicalStock') as string, 10) || 0,
      isPublished: formData.get('isPublished') === 'true',
      isArchived: formData.get('isArchived') === 'true',
      isNew: formData.get('isNew') === 'true',
    }

    try {
      if (formMode === 'create') {
        const res = await fetch('/api/books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (res.ok) {
          setMessage({ type: 'success', text: 'Book added successfully' })
          setShowForm(false)
          await fetchBooks()
        } else {
          const err = await res.json()
          setMessage({ type: 'error', text: err.error || 'Failed to add book' })
        }
      } else {
        const res = await fetch(`/api/books/${editingBook?.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (res.ok) {
          setMessage({ type: 'success', text: 'Book updated successfully' })
          setShowForm(false)
          setEditingBook(null)
          setFormMode('create')
          await fetchBooks()
        } else {
          const err = await res.json()
          setMessage({ type: 'error', text: err.error || 'Failed to update book' })
        }
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save book' })
    } finally {
      setSubmitting(false)
    }
  }

  async function toggleArchive(book: Book) {
    if (!confirm(`Are you sure you want to ${book.isArchived ? 'restore' : 'archive'} "${book.title}"?`)) return

    try {
      const res = await fetch(`/api/books/${book.id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setMessage({ type: 'success', text: `Book ${book.isArchived ? 'restored' : 'archived'} successfully` })
        await fetchBooks()
      } else {
        const err = await res.json()
        setMessage({ type: 'error', text: err.error || 'Failed to archive book' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to archive book' })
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
          <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Book Management</h1>
          <p className="text-muted-foreground">Manage your book catalogue and inventory</p>
        </div>
        <Button onClick={() => { setFormMode('create'); setEditingBook(null); setShowForm(true) }}>
          Add New Book
        </Button>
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
        <div className="bg-background rounded-xl border border-border shadow-sm p-6">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-6">
            {formMode === 'create' ? 'Add New Book' : 'Edit Book'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Title</label>
                <input
                  name="title"
                  defaultValue={formData.title}
                  required
                  className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Author</label>
                <input
                  name="author"
                  defaultValue={formData.author}
                  required
                  className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">ISBN</label>
                <input
                  name="isbn"
                  defaultValue={formData.isbn}
                  className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                <input
                  name="category"
                  defaultValue={formData.category}
                  required
                  className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Description</label>
              <textarea
                name="description"
                defaultValue={formData.description}
                rows={3}
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Cover Image URL</label>
              <input
                name="coverImageUrl"
                defaultValue={formData.coverImageUrl}
                placeholder="https://example.com/cover.jpg"
                className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Price (UGX)</label>
                <input
                  name="price"
                  type="number"
                  defaultValue={formData.price}
                  required
                  className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Physical Stock</label>
                <input
                  name="physicalStock"
                  type="number"
                  defaultValue={formData.physicalStock}
                  required
                  className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="isPublished"
                name="isPublished"
                type="checkbox"
                defaultChecked={formData.isPublished === 'true'}
                className="rounded border-primary"
              />
              <label htmlFor="isPublished" className="text-sm text-foreground">Publish to catalogue</label>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="isNew"
                name="isNew"
                type="checkbox"
                defaultChecked={formData.isNew === 'true'}
                className="rounded border-primary"
              />
              <label htmlFor="isNew" className="text-sm text-foreground">Mark as new arrival</label>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="isArchived"
                name="isArchived"
                type="checkbox"
                defaultChecked={formData.isArchived === 'true'}
                className="rounded border-primary"
              />
              <label htmlFor="isArchived" className="text-sm text-foreground">Archive (hide from catalogue)</label>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving…' : formMode === 'create' ? 'Add Book' : 'Update Book'}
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
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Author</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Category</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Price (UGX)</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Available</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Total</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-foreground">{book.title}</p>
                  <p className="text-xs text-muted-foreground">{book.isbn || 'No ISBN'}</p>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{book.author}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{book.category}</td>
                <td className="px-6 py-4 text-sm text-right font-mono text-muted-foreground">
                  {book.price.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-sm text-right font-mono">
                  {book.physicalStock - book.reservedStock}
                </td>
                <td className="px-6 py-4 text-sm text-right font-mono">
                  {book.physicalStock}
                </td>
                <td className="px-6 py-4">
                  {book.isArchived ? (
                    <span className="px-2 py-1 text-xs font-medium bg-muted/50 text-muted border border-muted/50 rounded">
                      Archived
                    </span>
                  ) : book.isPublished ? (
                    <span className="px-2 py-1 text-xs font-medium bg-success/10 text-success border border-success/20 rounded">
                      Published
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs font-medium bg-muted/50 text-muted border border-muted/50 rounded">
                      Hidden
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setFormMode('edit')
                        setEditingBook(book)
                        setShowForm(true)
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => toggleArchive(book)}
                    >
                      {book.isArchived ? 'Restore' : 'Archive'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                  No books in the catalogue yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
