// src/lib/schengenWindow.ts
import { addDays, isAfter } from 'date-fns';

export const SCHENGEN_CODES = [
  'AT','BE','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IT','LV','LI','LT',
  'LU','MT','NL','NO','PL','PT','SK','SI','ES','SE','CH'
];

export const isSchengen = (code: string) =>
  SCHENGEN_CODES.includes((code || '').toUpperCase());

function eachDateInclusive(start: Date, end: Date) {
  const out: string[] = [];
  let d = new Date(start);
  while (!isAfter(d, end)) {
    out.push(d.toISOString().slice(0, 10)); // YYYY-MM-DD
    d = addDays(d, 1);
  }
  return out;
}

/**
 * Returns total Schengen days in the last 180 (rolling, inclusive of today)
 * and the next date a day drops out of the window (when you regain 1 day) if at/over 90.
 */
export function schengenUsageAndNextFreeDay(
  trips: Array<{ countryCode: string; startDate: Date | string; endDate: Date | string }>,
  today = new Date()
) {
  const t0 = new Date(today);
  const windowStart = addDays(t0, -179); // inclusive window [today-179, today]
  const days = new Set<string>();

  for (const trip of trips) {
    if (!isSchengen(trip.countryCode)) continue;
    const s = new Date(trip.startDate);
    const e = new Date(trip.endDate);
    // clamp to the window
    const clampedStart = new Date(Math.max(+s, +windowStart));
    const clampedEnd = new Date(Math.min(+e, +t0));
    if (clampedStart > clampedEnd) continue;
    for (const d of eachDateInclusive(clampedStart, clampedEnd)) days.add(d);
  }

  const sorted = Array.from(days).sort(); // chronological
  const used = sorted.length;

  // Always calculate nextFreeDate when there are Schengen days in the window
  let nextFreeDate: Date | null = null;
  if (sorted.length > 0) {
    // Oldest counted day leaves the 180-day window 180 days after it occurred.
    const earliest = new Date(sorted[0]);
    nextFreeDate = addDays(earliest, 180);
  }

  return { used, nextFreeDate };
}