ALTER TABLE "OrderAttempt" ADD COLUMN "ipKey" TEXT NOT NULL DEFAULT 'legacy';

CREATE INDEX "OrderAttempt_ipKey_createdAt_idx" ON "OrderAttempt"("ipKey", "createdAt");
