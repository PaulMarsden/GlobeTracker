export type Purpose =
  | "living_residence"
  | "work"
  | "transit"
  | "other";

/**
 * Core trip shape used for residency counting.
 * - entry_at / exit_at are ISO timestamps (e.g., "2026-02-03T09:30:00")
 *   in the local time of the country entered (see rules.default_tz).
 * - If you only have dates, you can set times later; counting uses defaults.
 */
export interface Trip {
  countryCode: string;   // e.g. "ES", "IT", "FR", "UAE"
  countryName: string;   // e.g. "Spain"
  purpose: Purpose;
  entry_at?: string;     // ISO local timestamp (optional)
  exit_at?: string;      // ISO local timestamp (optional)
}
