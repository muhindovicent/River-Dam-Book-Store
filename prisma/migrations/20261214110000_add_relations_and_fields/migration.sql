-- Add staffId and staff relation to StockMovement
ALTER TABLE "StockMovement" ADD COLUMN "staffId" TEXT;
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add reference and saleId to Reservation
ALTER TABLE "Reservation" ADD COLUMN "reference" TEXT;
ALTER TABLE "Reservation" ADD COLUMN "saleId" TEXT;
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_reference_key" UNIQUE ("reference");
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add staffId and staff relation to Sale
ALTER TABLE "Sale" ADD COLUMN "staffId" TEXT;
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add clientEmail and author to Recommendation
ALTER TABLE "Recommendation" ADD COLUMN "clientEmail" TEXT;
ALTER TABLE "Recommendation" ADD COLUMN "author" TEXT;

-- Make actorId optional in Activity
ALTER TABLE "Activity" ALTER COLUMN "actorId" DROP NOT NULL;

-- Add indexes for new foreign key columns
CREATE INDEX "StockMovement_staffId_idx" ON "StockMovement"("staffId");
CREATE INDEX "Reservation_reference_idx" ON "Reservation"("reference");
CREATE INDEX "Reservation_saleId_idx" ON "Reservation"("saleId");
CREATE INDEX "Sale_staffId_idx" ON "Sale"("staffId");
