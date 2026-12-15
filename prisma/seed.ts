import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD
  const adminName = process.env.ADMIN_NAME || 'System Administrator'

  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required for seeding')
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10)

  await prisma.staff.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
    },
  })

  // Only seed sample books in development - never in production
  if (process.env.NODE_ENV === 'development') {
    const sampleBooks = [
      { title: 'Things Fall Apart', author: 'Chinua Achebe', category: 'Fiction', price: 45000, stock: 5 },
      { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', category: 'Fiction', price: 55000, stock: 3 },
      { title: 'The River Between', author: 'Ngugi wa Thiongo', category: 'Fiction', price: 40000, stock: 7 },
      { title: 'Introduction to Economics', author: 'Samuelson', category: 'Education', price: 120000, stock: 2 },
      { title: 'Uganda History', author: 'A. B. K. Kasozi', category: 'History', price: 65000, stock: 4 },
    ]

    for (const book of sampleBooks) {
      await prisma.book.create({
        data: {
          title: book.title,
          author: book.author,
          category: book.category,
          price: book.price,
          physicalStock: book.stock,
          isPublished: true,
        },
      })
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect())