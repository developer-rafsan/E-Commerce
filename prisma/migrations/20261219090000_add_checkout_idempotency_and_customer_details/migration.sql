-- Add nullable customer delivery details without changing existing accounts.
ALTER TABLE "User" ADD COLUMN "phone" TEXT;
ALTER TABLE "User" ADD COLUMN "district" TEXT;
ALTER TABLE "User" ADD COLUMN "area" TEXT;
ALTER TABLE "User" ADD COLUMN "address" TEXT;

-- A stable key makes retries of a checkout request idempotent.
ALTER TABLE "Order" ADD COLUMN "checkoutKey" TEXT;
CREATE UNIQUE INDEX "Order_checkoutKey_key" ON "Order"("checkoutKey");
