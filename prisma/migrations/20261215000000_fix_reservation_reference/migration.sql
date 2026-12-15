-- Backfill any existing reservation records with a reference before enforcing NOT NULL
UPDATE "Reservation"
SET "reference" = 'RES-' || EXTRACT(YEAR FROM "createdAt")::text || '-' || LPAD(EXTRACT(EPOCH FROM "createdAt")::text, 6, '0')
WHERE "reference" IS NULL;

-- Make reference NOT NULL
ALTER TABLE "Reservation" ALTER COLUMN "reference" SET NOT NULL;

-- Add stock constraint: physicalStock must be >= reservedStock
ALTER TABLE "Book" ADD CONSTRAINT "Book_stock_non_negative" CHECK ("physicalStock" >= "reservedStock");
