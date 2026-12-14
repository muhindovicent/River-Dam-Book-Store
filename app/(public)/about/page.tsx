import { prisma } from '@/lib/prisma'

export default async function AboutPage() {
  const announcements = await prisma.announcement.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-12">
        <h1 className="font-heading text-3xl md:text-4xl text-foreground mb-6">About River Dam Book Store</h1>
        <div className="prose prose-lg text-muted-foreground max-w-none">
          <p className="leading-relaxed mb-6">
            River Dam Book Store has been a fixture of Kampala's literary community for over 11 years. Located in the heart of the city, we've built our reputation on offering the most recent books on the market alongside beloved classics.
          </p>
          <p className="leading-relaxed mb-6">
            Our participation in the recent book reading and expo affirmed what our regular customers already knew — River Dam is where readers find what they're looking for. From fiction to non-fiction, education to history, our shelves reflect the diverse interests of Kampala's readers.
          </p>
          <p className="leading-relaxed mb-6">
            Today, we're excited to extend our shelves online. Browse our catalogue, reserve books for in-store pickup, and share your recommendations with our community.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 mb-12">
        <div className="bg-secondary rounded-xl p-8 border border-border">
          <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Visit Us</h2>
          <p className="text-muted-foreground mb-4">
            River Dam Book Store<br/>
            Kampala, Uganda
          </p>
          <p className="text-muted-foreground mb-4">
            Phone: +256 000 000 000<br/>
            Email: info@riverdambook.ug
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Opening Hours</h2>
          <dl className="space-y-3">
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
      </div>

      {announcements.length > 0 && (
        <div>
          <h2 className="font-heading text-xl font-semibold text-foreground mb-6">Latest Announcements</h2>
          <div className="space-y-4">
            {announcements.map((a) => (
              <div key={a.id} className="border-l-4 border-primary pl-4 py-3">
                <h3 className="font-heading text-base font-semibold text-foreground">{a.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
