/*
  Warnings:

  - Added the required column `user_id` to the `evidence` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `trips` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Insert default user
INSERT INTO "users" ("id", "name", "email", "createdAt") VALUES ('default-user-me', 'Me', NULL, CURRENT_TIMESTAMP);

-- Add user_id columns as nullable first
ALTER TABLE "evidence" ADD COLUMN "user_id" TEXT;
ALTER TABLE "trips" ADD COLUMN "user_id" TEXT;

-- Update existing records to use the default user
UPDATE "evidence" SET "user_id" = 'default-user-me' WHERE "user_id" IS NULL;
UPDATE "trips" SET "user_id" = 'default-user-me' WHERE "user_id" IS NULL;

-- Make user_id columns NOT NULL
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

-- Redefine evidence table with NOT NULL user_id
CREATE TABLE "new_evidence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "storageUri" TEXT NOT NULL,
    "parsedData" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "user_id" TEXT NOT NULL,
    "linkedTripId" TEXT,
    CONSTRAINT "evidence_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "evidence_linkedTripId_fkey" FOREIGN KEY ("linkedTripId") REFERENCES "trips" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_evidence" ("createdAt", "id", "linkedTripId", "parsedData", "source", "storageUri", "type", "updatedAt", "user_id") SELECT "createdAt", "id", "linkedTripId", "parsedData", "source", "storageUri", "type", "updatedAt", "user_id" FROM "evidence";
DROP TABLE "evidence";
ALTER TABLE "new_evidence" RENAME TO "evidence";
CREATE INDEX "evidence_user_id_createdAt_idx" ON "evidence"("user_id", "createdAt");

-- Redefine trips table with NOT NULL user_id
CREATE TABLE "new_trips" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "countryCode" TEXT NOT NULL,
    "countryName" TEXT NOT NULL,
    "transportMode" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "user_id" TEXT NOT NULL,
    CONSTRAINT "trips_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_trips" ("countryCode", "countryName", "createdAt", "endDate", "id", "notes", "startDate", "transportMode", "updatedAt", "user_id") SELECT "countryCode", "countryName", "createdAt", "endDate", "id", "notes", "startDate", "transportMode", "updatedAt", "user_id" FROM "trips";
DROP TABLE "trips";
ALTER TABLE "new_trips" RENAME TO "trips";
CREATE INDEX "trips_user_id_createdAt_idx" ON "trips"("user_id", "createdAt");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
