# Travel Day Ledger – V1 Spec

A local-first iOS app for tracking and reporting cross-border travel days, tax residency, and compliance. Built in SwiftUI with iCloud sync, local database fallback, and optional CSV/PDF export.

---

## Core Entities

### Trip
- **Fields:** 
  - id (UUID)
  - date (start, end)
  - country (ISO code + display name)
  - transport_mode (enum: plane, car, train, boat, other)
  - notes (free text)
  - evidence_ids [array of linked Evidence]

### Evidence
- **Fields:**
  - id (UUID)
  - type (photo, PDF, screenshot, email, etc.)
  - source (manual, share-extension, OCR-parsed)
  - storage (local/iCloud reference)
  - parsed_data (JSON blob: flight no, boarding pass text, geotags, etc.)
  - linked_trip_id (optional, can be attached later)

### Reports
- Export views with filter controls:
  - Date range
  - Country
  - Output: CSV, PDF

---

## Features

### 1. Trip Management
- Create, edit, delete trips.
- Attach multiple evidence files.
- Quick-add mode (minimal fields, add details later).

### 2. Share Extension
- System share sheet → Add to Travel Ledger.
- Supports Photos, Files, Mail, Safari (PDFs, images, text).
- OCR pass (see below).

### 3. Evidence Handling
- Attach to trip or hold in “Unassigned Evidence” inbox.
- OCR parsing on import:
  - Extracts text (boarding pass numbers, country codes, dates).
  - Suggests linking to a trip.
- Evidence searchable by parsed content.

### 4. Parsing / OCR
- Use Vision framework (on-device).
- Extract:
  - Country names
  - Airport codes
  - Dates
  - Names
  - Flight numbers
- Store results in `parsed_data`.

### 5. Reports
- Summary by date range and country.
- Counts: total days, per-country split.
- Export CSV/PDF.

### 6. Storage & Sync
- Local-first with Core Data/SQLite.
- Sync via iCloud (CloudKit).
- Offline: retain 2 days of unsynced changes before prompting user.

### 7. Security
- App-level passcode/Face ID lock.
- Evidence stored encrypted in iCloud.

---

## Roadmap

### V1
- Trip entity CRUD
- Evidence inbox
- Share extension with OCR
- iCloud sync
- Reports export

### Deferred
- Calendar ingest & auto-suggestions
- Location Proof mapping
- Multi-user collaboration

---

## Notes
- Build SwiftUI + Core Data stack.
- Use Apple Vision for OCR.
- Keep evidence raw files accessible, parsed JSON flexible.
- Reports generated with PDFKit for PDF export.
