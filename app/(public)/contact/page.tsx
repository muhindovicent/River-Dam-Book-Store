import Link from 'next/link'

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-12">
        <h1 className="font-heading text-3xl md:text-4xl text-foreground mb-6">Contact Us</h1>
        <p className="text-muted-foreground">
          Have a question about our books, reservations, or events? We'd love to hear from you.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="bg-secondary rounded-xl p-8 border border-border">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Visit Our Store</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              River Dam Book Store is located in the heart of Kampala, Uganda. We welcome you to browse our shelves,
              discover new arrivals, and pick up your reservations in person.
            </p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="text-muted-foreground">Location:</span>
                <span className="text-foreground">Kampala, Uganda</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-muted-foreground">Phone:</span>
                <span className="text-foreground">+256 000 000 000</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-muted-foreground">Email:</span>
                <span className="text-foreground">info@riverdambook.ug</span>
              </li>
            </ul>
          </div>

          <div className="space-y-6">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Opening Hours</h2>
            <dl className="space-y-4">
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground">Monday – Friday</dt>
                <dd className="text-foreground">9:00 AM – 6:00 PM</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground">Saturday</dt>
                <dd className="text-foreground">9:00 AM – 5:00 PM</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground">Sunday</dt>
                <dd className="text-foreground">Closed</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-6">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-4">How Reservations Work</h2>
            <ol className="space-y-4 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="text-primary font-medium">1.</span>
                <span>Browse our catalogue and select a book.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-medium">2.</span>
                <span>Reserve it online with your name and phone number.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-medium">3.</span>
                <span>Visit our store to collect your book and pay at the counter.</span>
              </li>
            </ol>
          </div>
        </div>

        <div className="bg-background rounded-xl border border-border shadow-sm p-8">
          <h2 className="font-heading text-xl font-semibold text-foreground mb-6">Send a Message</h2>
          <form className="space-y-4" action="#" method="POST">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Your Name</label>
              <input type="text" required className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
              <input type="email" required className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
              <input type="tel" className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Message</label>
              <textarea rows={4} required className="w-full border border-input rounded-lg px-4 py-2.5 text-sm bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <Button variant="outline" type="submit" className="w-full py-3">
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

import { Button } from '@/components/ui/button'
