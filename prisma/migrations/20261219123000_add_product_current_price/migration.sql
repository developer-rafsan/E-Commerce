-- Preserve product rows while safely populating the denormalized price used for database sorting.
ALTER TABLE "Product" ADD COLUMN "currentPrice" INTEGER NOT NULL DEFAULT 0;
UPDATE "Product" SET "currentPrice" = CASE WHEN "salePrice" IS NOT NULL AND "salePrice" < "price" THEN "salePrice" ELSE "price" END;
