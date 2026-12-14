import { z } from 'zod'

export type Book = {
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
  createdAt: Date
  updatedAt: Date
}

export const bookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  isbn: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  physicalStock: z.number().min(0).default(0),
  isPublished: z.boolean().default(true),
})

export const reservationSchema = z.object({
  clientName: z.string().min(1),
  clientPhone: z.string().min(1),
  clientEmail: z.string().email().optional(),
  bookId: z.string().uuid(),
  quantity: z.number().int().positive().default(1),
})

export const saleSchema = z.object({
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER']),
  items: z.array(
    z.object({ bookId: z.string().uuid(), quantity: z.number().int().positive() })
  ).min(1),
})

export const stockMovementSchema = z.object({
  bookId: z.string().uuid(),
  type: z.enum(['RECEIVED', 'ADJUSTED', 'DAMAGED', 'RETURNED', 'SOLD', 'RESERVED', 'RELEASED']),
  quantity: z.number().int().refine((val) => val !== 0, { message: 'Quantity must not be zero' }),
  notes: z.string().optional(),
})
