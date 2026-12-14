'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Book {
  id: string
  title: string
  author: string
  price: number
  physicalStock: number
  reservedStock: number
  isArchived: boolean
}

interface CartItem {
  book: Book
  quantity: number
}

export default function POSPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [customerName, setCustomerName] = useState('')
  const paymentMethods = ['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER'] as const
  const [customerPhone, setCustomerPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'MOBILE_MONEY' | 'BANK_TRANSFER'>('CASH')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [showReceipt, setShowReceipt] = useState<{ reference: string; total: number; items: CartItem[] } | null>(null)

  useEffect(() => {
    fetchBooks()
  }, [])

  async function fetchBooks() {
    try {
      const res = await fetch('/api/books', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setBooks((data.books || []).filter((b: Book) => !b.isArchived))
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load books' })
    }
  }

  const filteredBooks = books.filter((b) =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.author.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const availableQty = (book: Book) => {
    const inCart = cart.find((c) => c.book.id === book.id)?.quantity || 0
    return book.physicalStock - book.reservedStock - inCart
  }

  const addToCart = (book: Book) => {
    if (availableQty(book) <= 0) return
    setCart((prev) => {
      const existing = prev.find((c) => c.book.id === book.id)
      if (existing) {
        if (existing.quantity < availableQty(book)) {
          return prev.map((c) =>
            c.book.id === book.id ? { ...c, quantity: c.quantity + 1 } : c
          )
        }
        return prev
      }
      return [...prev, { book, quantity: 1 }]
    })
  }

  const removeFromCart = (bookId: string) => {
    setCart((prev) => prev.filter((c) => c.book.id !== bookId))
  }

  const adjustQuantity = (bookId: string, delta: number) => {
    setCart((prev) => {
      const updated = prev
        .map((c): CartItem | null => {
          if (c.book.id !== bookId) return c
          const newQty = c.quantity + delta
          if (newQty <= 0) return null
          const book = c.book
          if (newQty > availableQty(book)) return c
          return { ...c, quantity: newQty }
        })
        .filter((c): c is CartItem => c !== null)
      return updated
    })
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.book.price * item.quantity, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (cart.length === 0) return

    setSubmitting(true)
    setMessage(null)

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName || undefined,
          customerPhone: customerPhone || undefined,
          paymentMethod,
          items: cart.map((item) => ({
            bookId: item.book.id,
            quantity: item.quantity,
          })),
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setShowReceipt({
          reference: data.sale.reference,
          total: data.sale.totalAmount,
          items: cart,
        })
        setCart([])
        setCustomerName('')
        setCustomerPhone('')
      } else {
        const err = await res.json()
        setMessage({ type: 'error', text: err.error || 'Failed to complete sale' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to complete sale' })
    } finally {
      setSubmitting(false)
    }
  }

  if (showReceipt) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        <div className="bg-primary rounded-xl p-8 text-primary-foreground inline-block mb-6">
          <h2 className="font-heading text-3xl mb-4">Sale Complete</h2>
          <p className="text-primary/90 mb-4">Reference: #{showReceipt.reference}</p>
          <p className="text-lg mb-6">Total: UGX {showReceipt.total.toLocaleString()}</p>
        </div>
        <div className="bg-background rounded-xl border border-border shadow-sm p-6">
          <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Items</h3>
          <div className="space-y-3 mb-6">
            {showReceipt.items.map((item) => (
              <div key={item.book.id} className="flex justify-between text-sm">
                <span>{item.book.title}</span>
                <span>{item.quantity} × UGX {item.book.price.toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-bold text-lg pt-4 border-t border-border">
            <span>Total</span>
            <span>UGX {showReceipt.total.toLocaleString()}</span>
          </div>
        </div>
        <div className="mt-6">
          <Button onClick={() => setShowReceipt(null)}>New Sale</Button>
          <Button variant="outline" onClick={() => window.print()}>Print Receipt</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl text-foreground mb-2">Point of Sale</h1>
        <p className="text-muted-foreground">Record in-store sales</p>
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

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <div className="bg-background rounded-xl border border-border shadow-sm p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Shopping Cart</h2>
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-muted-foreground">No items in cart</p>
                <p className="text-xs text-muted-foreground">Search for a book to add</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.book.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-16 bg-secondary/50 rounded flex items-center justify-center text-xs font-medium">
                        {item.book.title.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.book.title}</p>
                        <p className="text-xs text-muted-foreground">UGX {item.book.price.toLocaleString()} each</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => adjustQuantity(item.book.id, -1)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </Button>
                      <span className="w-8 text-center font-mono">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => adjustQuantity(item.book.id, 1)}
                        disabled={availableQty(item.book) <= 0}
                      >
                        +
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeFromCart(item.book.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="pt-4 border-t border-border flex justify-between items-center">
                  <span className="text-sm font-medium text-muted-foreground">Total</span>
                  <span className="font-heading text-xl font-bold text-foreground">
                    UGX {totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-background rounded-xl border border-border shadow-sm p-6 h-fit">
            <h2 className="font-heading text-lg font-semibold text-foreground mb-6">Search Books</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Search by title or author…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="space-y-2">
                {filteredBooks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No books found</p>
                ) : (
                  filteredBooks.map((book) => (
                    <div
                      key={book.id}
                      className="flex items-center justify-between p-3 bg-secondary rounded-lg border border-border cursor-pointer hover:bg-secondary hover:border-primary transition-colors"
                      onClick={() => addToCart(book)}
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{book.title}</p>
                        <p className="text-xs text-muted-foreground">{book.author}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-foreground">
                          UGX {book.price.toLocaleString()}
                        </p>
                        <p className="text-xs">
                          {availableQty(book) > 0 ? `${availableQty(book)} available` : 'Out of stock'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {cart.length > 0 && (
            <div className="mt-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Customer Name (optional)</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Amina Nakato"
                    className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Phone (optional)</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g., +256 700 000 000"
                    className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {paymentMethods.map((method) => (
                      <Button
                        key={method}
                        variant={paymentMethod === method ? 'default' : 'outline'}
                        onClick={() => setPaymentMethod(method)}
                        className="w-full text-sm"
                      >
                        {method === 'CASH' ? 'Cash' : method === 'MOBILE_MONEY' ? 'Mobile Money' : 'Bank Transfer'}
                      </Button>
                    ))}
                  </div>
                </div>
                <Button
                  onClick={handleSubmit}
                  className="w-full py-4 text-lg font-medium"
                  disabled={submitting || cart.length === 0}
                >
                  {submitting ? 'Processing…' : 'Complete Sale'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
