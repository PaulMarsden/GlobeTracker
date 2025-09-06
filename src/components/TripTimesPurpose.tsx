"use client";
import React from "react";
import type { Purpose } from "@/types/trip";

type Props = {
  entryAt?: string;     // "YYYY-MM-DDTHH:MM" or "YYYY-MM-DD"
  exitAt?: string;      // same
  purpose?: Purpose;
  onChange: (next: { entry_at?: string; exit_at?: string; purpose?: Purpose }) => void;
};

/**
 * Drop-in helper for trip forms. Optional fields; safe for existing pages.
 * Use alongside your date pickers, or replace them and rely on datetime-local inputs here.
 */
export default function TripTimesPurpose({ entryAt, exitAt, purpose, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-custom-fg mb-2">
          Entry Time <span className="text-red-500">*</span>
        </label>
        <input
          type="datetime-local"
          value={entryAt ?? ""}
          onChange={(e) => onChange({ entry_at: e.target.value })}
          className="w-full px-4 py-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white"
          required
        />
        <p className="mt-1 text-xs text-custom-muted">Local time in the destination country.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-custom-fg mb-2">
          Exit Time <span className="text-red-500">*</span>
        </label>
        <input
          type="datetime-local"
          value={exitAt ?? ""}
          onChange={(e) => onChange({ exit_at: e.target.value })}
          className="w-full px-4 py-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white"
          required
        />
        <p className="mt-1 text-xs text-custom-muted">Local time in the destination country.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-custom-fg mb-2">
          Purpose <span className="text-red-500">*</span>
        </label>
        <select
          value={purpose ?? "living_residence"}
          onChange={(e) => onChange({ purpose: e.target.value as Purpose })}
          className="w-full h-11 px-3 border border-custom-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-colors bg-white"
          required
        >
          <option value="living_residence">Living / Residence</option>
          <option value="work">Work</option>
          <option value="transit">Transit</option>
          <option value="other">Other</option>
        </select>
      </div>
    </div>
  );
}
