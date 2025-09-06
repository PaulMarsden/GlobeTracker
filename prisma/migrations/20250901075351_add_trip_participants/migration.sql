-- CreateTable
CREATE TABLE "trip_participants" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trip_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "trip_participants_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "trip_participants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "trip_participants_user_id_trip_id_idx" ON "trip_participants"("user_id", "trip_id");

-- CreateIndex
CREATE INDEX "trip_participants_trip_id_idx" ON "trip_participants"("trip_id");

-- CreateIndex
CREATE UNIQUE INDEX "trip_participants_trip_id_user_id_key" ON "trip_participants"("trip_id", "user_id");

-- Backfill: For every existing Trip, create a TripParticipant row for the Trip creator (userId)
INSERT INTO "trip_participants" ("id", "trip_id", "user_id", "role", "createdAt")
SELECT 
    'tp-' || substr(t.id, 1, 8) || '-' || substr(t.user_id, 1, 8) as id,
    t.id as trip_id,
    t.user_id as user_id,
    'primary' as role,
    CURRENT_TIMESTAMP as createdAt
FROM "trips" t
WHERE NOT EXISTS (
    SELECT 1 FROM "trip_participants" tp 
    WHERE tp.trip_id = t.id AND tp.user_id = t.user_id
);
