import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10)

  await prisma.staff.upsert({
    where: { email: 'admin@riverdambook.ug' },
    update: {},
    create: {
      name: 'System Administrator',
      email: 'admin@riverdambook.ug',
      passwordHash,
      role: Role.ADMIN,
    },
  })

  const sampleBooks = [
    { title: 'Things Fall Apart', author: 'Chinua Achebe', category: 'Fiction', price: 45000, stock: 5 },
    { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', category: 'Fiction', price: 55000, stock: 3 },
    { title: 'The River Between', author: 'Ngugi wa Thiongo', category: 'Fiction', price: 40000, stock: 7 },
    { title: 'Introduction to Economics', author: 'Samuelson', category: 'Education', price: 120000, stock: 2 },
    { title: 'Uganda History', author: 'A. B. K. Kasozi', category: 'History', price: 65000, stock: 4 },
  ]

  for (const book of sampleBooks) {
    await prisma.book.create({
      data: { ...book, physicalStock: book.stock, isNew: true, isPublished: true },
    })
  }
}

main().catch(console.error).finally(() => prisma.$disconnect())
