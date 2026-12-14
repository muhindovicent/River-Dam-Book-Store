import { describe, it, expect } from 'vitest'
import { bookSchema, reservationSchema, saleSchema, stockMovementSchema } from '@/lib/validations'

describe('bookSchema', () => {
  it('accepts a valid book', () => {
    const result = bookSchema.parse({
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      category: 'Fiction',
      price: 45000,
      physicalStock: 5,
    })
    expect(result.title).toBe('Things Fall Apart')
    expect(result.price).toBe(45000)
  })

  it('rejects missing title', () => {
    expect(() =>
      bookSchema.parse({ author: 'Chinua Achebe', category: 'Fiction', price: 45000 })
    ).toThrow()
  })

  it('rejects non-positive price', () => {
    expect(() =>
      bookSchema.parse({ title: 'Test', author: 'Author', category: 'Fiction', price: 0 })
    ).toThrow()
  })
})

describe('reservationSchema', () => {
  it('accepts a valid reservation', () => {
    const result = reservationSchema.parse({
      clientName: 'John Doe',
      clientPhone: '+256700000000',
      bookId: '123e4567-e89b-12d3-a456-426614174000',
      quantity: 1,
    })
    expect(result.clientName).toBe('John Doe')
    expect(result.quantity).toBe(1)
  })

  it('rejects missing client name', () => {
    expect(() =>
      reservationSchema.parse({ clientPhone: '+256700000000', bookId: '123e4567-e89b-12d3-a456-426614174000' })
    ).toThrow()
  })

  it('rejects zero quantity', () => {
    expect(() =>
      reservationSchema.parse({ clientName: 'John', clientPhone: '+256700000000', bookId: '123e4567-e89b-12d3-a456-426614174000', quantity: 0 })
    ).toThrow()
  })
})

describe('saleSchema', () => {
  it('accepts a valid sale', () => {
    const result = saleSchema.parse({
      customerName: 'Jane Doe',
      paymentMethod: 'CASH',
      items: [{ bookId: '123e4567-e89b-12d3-a456-426614174000', quantity: 2 }],
    })
    expect(result.paymentMethod).toBe('CASH')
    expect(result.items).toHaveLength(1)
  })

  it('rejects empty items array', () => {
    expect(() =>
      saleSchema.parse({ paymentMethod: 'CASH', items: [] })
    ).toThrow()
  })
})

describe('stockMovementSchema', () => {
  it('accepts a valid stock movement', () => {
    const result = stockMovementSchema.parse({
      bookId: '123e4567-e89b-12d3-a456-426614174000',
      type: 'RECEIVED',
      quantity: 10,
    })
    expect(result.type).toBe('RECEIVED')
    expect(result.quantity).toBe(10)
  })

  it('rejects zero quantity', () => {
    expect(() =>
      stockMovementSchema.parse({ bookId: '123e4567-e89b-12d3-a456-426614174000', type: 'RECEIVED', quantity: 0 })
    ).toThrow()
  })
})
