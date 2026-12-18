-- Keep cleanup of expired rate-limit records efficient as the table grows.
CREATE INDEX "OrderAttempt_createdAt_idx" ON "OrderAttempt"("createdAt");
