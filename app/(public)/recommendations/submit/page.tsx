'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const recommendationSchema = z.object({
  clientName: z.string().min(2, 'Please enter your name'),
  clientPhone: z.string().min(5, 'Please enter a valid phone number'),
  clientEmail: z.string().email().optional().or(z.literal('')),
  bookTitle: z.string().min(2, 'Please enter the book title'),
  author: z.string().optional(),
  message: z.string().min(10, 'Please tell us more about this book (minimum 10 characters)'),
})

export default function RecommendationSubmitPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof recommendationSchema>>({
    resolver: zodResolver(recommendationSchema),
    defaultValues: {
      clientName: '',
      clientPhone: '',
      clientEmail: '',
      bookTitle: '',
      author: '',
      message: '',
    },
  })

  async function onSubmit(data: z.infer<typeof recommendationSchema>) {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: data.clientName,
          clientPhone: data.clientPhone,
          clientEmail: data.clientEmail || undefined,
          bookTitle: data.bookTitle,
          author: data.author || undefined,
          message: data.message,
        }),
      })

      if (response.ok) {
        setSubmitted(true)
      } else {
        alert('Failed to submit recommendation. Please try again.')
      }
    } catch {
      alert('Failed to submit recommendation. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="bg-primary rounded-xl p-10 text-primary-foreground">
          <h2 className="font-heading text-3xl mb-4">Thank You!</h2>
          <p className="text-primary/90 mb-6">
            Your book recommendation has been received. Our team will review it and may feature it on our recommendations page.
          </p>
          <a href="/books" className="text-sm font-medium underline underline-offset-4 hover:text-primary-foreground/90">
            Browse the Catalogue &rarr;
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl md:text-4xl text-foreground mb-4">Recommend a Book</h1>
        <p className="text-muted-foreground">
          Is there a book you'd love to see at River Dam Book Store? Tell us about it and we'll consider adding it to our collection.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 bg-background p-8 rounded-xl border border-border shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Your Name</label>
            <input
              {...register('clientName')}
              type="text"
              placeholder="e.g., Amina Nakato"
              className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {errors.clientName && <p className="text-xs text-destructive mt-1">{errors.clientName.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
            <input
              {...register('clientPhone')}
              type="tel"
              placeholder="e.g., +256 700 000 000"
              className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {errors.clientPhone && <p className="text-xs text-destructive mt-1">{errors.clientPhone.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Email Address (optional)</label>
          <input
            {...register('clientEmail')}
            type="email"
            placeholder="e.g., amina@example.com"
            className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.clientEmail && <p className="text-xs text-destructive mt-1">{errors.clientEmail.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Book Title</label>
          <input
            {...register('bookTitle')}
            type="text"
            placeholder="e.g., The River Between"
            className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.bookTitle && <p className="text-xs text-destructive mt-1">{errors.bookTitle.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Author (optional)</label>
          <input
            {...register('author')}
            type="text"
            placeholder="e.g., Ngugi wa Thiong'o"
            className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Why do you recommend this book?</label>
          <textarea
            {...register('message')}
            rows={5}
            placeholder="Tell us about the book — what it's about, why you enjoyed it, and why others should read it."
            className="border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.message && <p className="text-xs text-destructive mt-1">{errors.message.message}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting…' : 'Submit Recommendation'}
        </Button>
      </form>
    </div>
  )
}
