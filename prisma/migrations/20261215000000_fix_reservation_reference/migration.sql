-- Backfill any existing reservation records with a collision-resistant reference before enforcing NOT NULL
UPDATE "Reservation"
SET "reference" = 'RES-' || EXTRACT(YEAR FROM "createdAt")::text || '-' || LPAD(EXTRACT(EPOCH FROM "createdAt")::text, 6, '0')
WHERE "reference" IS NULL;

-- Make reference NOT NULL
ALTER TABLE "Reservation" ALTER COLUMN "reference" SET NOT NULL;

-- Add stock constraints: physicalStock >= 0, reservedStock >= 0, reservedStock <= physicalStock
ALTER TABLE "Book" ADD CONSTRAINT "Book_physical_stock_non_negative" CHECK ("physicalStock" >= 0);
ALTER TABLE "Book" ADD CONSTRAINT "Book_reserved_stock_non_negative" CHECK ("reservedStock" >= 0);
ALTER TABLE "Book" ADD CONSTRAINT "Book_reserved_not_exceed_physical" CHECK ("reservedStock" <= "physicalStock");