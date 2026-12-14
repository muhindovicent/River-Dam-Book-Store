# River Dam Book Store

Digital bookstore platform for River Dam Book, Kampala, Uganda.

## Overview

- Public book catalogue with search, filters, and new arrivals
- Client book reservations for in-store pickup (pay in-store)
- Client book recommendations with staff moderation
- Admin dashboard: book management, inventory, POS sales, reports, activity log
- Role-based access: Admin, Manager, Sales Attendant, Content Manager
- Audit logging for all staff actions
- PostgreSQL database with Prisma ORM
- Next.js (App Router) + TypeScript + Tailwind CSS

## Tech Stack

- **Framework:** Next.js 14 (App Router), TypeScript
- **Database:** PostgreSQL (Neon/Supabase)
- **ORM:** Prisma
- **Auth:** NextAuth.js (role-based)
- **Styling:** Tailwind CSS
- **Validation:** Zod
- **Package Manager:** pnpm
- **Currency:** UGX (Ugandan Shillings)

## Local Development

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env.local
# Edit .env.local with your DATABASE_URL and NEXTAUTH_SECRET

# Generate Prisma client
pnpm db:generate

# Push schema to database
pnpm db:push

# Seed sample data
pnpm db:seed

# Run development server
pnpm dev
```

Open http://localhost:3000

## Admin Access

Default admin account (created by seed):
- Email: `admin@riverdambook.ug`
- Password: `admin123`

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript check |
| `pnpm test` | Run Vitest unit tests |
| `pnpm test:e2e` | Run Playwright E2E tests |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push Prisma schema to DB |
| `pnpm db:migrate` | Run Prisma migrations |
| `pnpm db:seed` | Seed sample data |
| `pnpm studio` | Open Prisma Studio |

## Deployment

1. Set up PostgreSQL on Neon or Supabase
2. Add `DATABASE_URL` and `NEXTAUTH_SECRET` to deployment env vars
3. Deploy Next.js app on Vercel, Render, or Railway
4. Run `prisma migrate deploy` on production

## License

Private - River Dam Book Store
