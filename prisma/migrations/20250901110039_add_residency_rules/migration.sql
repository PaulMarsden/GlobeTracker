-- CreateTable
CREATE TABLE "residency_rules" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "countryCode" TEXT NOT NULL,
    "ruleType" TEXT NOT NULL,
    "windowType" TEXT NOT NULL,
    "windowAnchor" TEXT,
    "thresholdDays" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "residency_rules_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "residency_rules_userId_countryCode_active_idx" ON "residency_rules"("userId", "countryCode", "active");
