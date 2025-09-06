'use client';
import * as React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis, Tooltip } from 'recharts';

export type RuleItem = {
  countryCode: string;                // 'UK','AE','ES','IT','SCH'
  ruleType: 'MAX' | 'MIN';
  thresholdDays: number;
  daysUsed: number;
  remaining: number;
  status?: 'ok' | 'warning' | 'over' | 'under';
  label?: string;
  meta?: { nextFreeDate?: string; window?: string }; // ← new
};

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0);

// Convert country codes to full names
const getCountryName = (countryCode: string) => {
  const code = countryCode?.toUpperCase();
  switch (code) {
    case 'AE': return 'United Arab Emirates';
    case 'FR': return 'France';
    case 'IT': return 'Italy';
    case 'ES': return 'Spain';
    case 'GB': return 'United Kingdom';
    case 'SCH': return 'Schengen';
    default: return countryCode?.toUpperCase() || 'Unknown';
  }
};

// Country-specific colors to match donut chart
const getCountryColor = (countryCode: string) => {
  const code = countryCode?.toUpperCase();
  switch (code) {
    case 'AE': return '#004C97'; // UAE - logo blue
    case 'FR': return '#16a34a'; // France - green
    case 'IT': return '#f472b6'; // Italy - pink
    case 'ES': return '#22c55e'; // Spain - light green
    case 'GB': return '#f59e0b'; // UK - orange
    case 'SCH': return '#E31C24'; // Schengen - logo red
    default: return '#6B7280'; // Default grey
  }
};

const statusColor = (s?: RuleItem['status']) =>
  s === 'ok' ? '#10B981' : s === 'warning' ? '#F59E0B' : s === 'over' || s === 'under' ? '#E31C24' : '#6B7280';

function deriveStatus(i: RuleItem): RuleItem['status'] {
  if (i.status) return i.status;
  const t = Math.max(1, i.thresholdDays);
  if (i.ruleType === 'MAX') {
    const r = clamp01(i.daysUsed / t);
    if (r > 1) return 'over';
    if (r >= 0.83) return 'warning';
    return 'ok';
  } else {
    const achieved = Math.max(0, i.thresholdDays - Math.max(0, i.remaining));
    const r = clamp01(achieved / t);
    if (r >= 1) return 'ok';
    if (r >= 0.75) return 'warning';
    return 'under';
  }
}

function titleText(i: RuleItem) {
  // Always use full country name, never abbreviations
  const name = getCountryName(i.countryCode);
  const used = Math.max(0, Math.round(i.daysUsed));
  const left = Math.max(0, Math.round(i.remaining));
  if (i.ruleType === 'MAX') return `${name} ${used}/${i.thresholdDays} — ${left} left`;
  return `${name} ${used}/${i.thresholdDays} — ${left > 0 ? `need ${left}` : 'done'}`;
}

// Badge component removed - country names are shown in the main text

export default function ResidencyProgress({ 
  items, 
  selectedYear, 
  onYearChange 
}: { 
  items: RuleItem[];
  selectedYear?: string;
  onYearChange?: (year: string) => void;
}) {
  if (!items?.length) {
    return (
      <section className="rounded-2xl shadow-sm p-5 md:p-6 bg-white dark:bg-neutral-900">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-black text-3xl leading-tight tracking-tight">Residency days</h2>
          {selectedYear && onYearChange && (
            <div className="flex items-center gap-2">
              <span className="font-bold text-black text-3xl leading-tight tracking-tight">Time period:</span>
              <select 
                className="bg-[color:var(--card)] rounded px-3 py-2 text-sm font-semibold"
                style={{ color: 'black' }}
                value={selectedYear}
                onChange={(e) => onYearChange(e.target.value)}
              >
                <option value="2024">January 1 – December 31, 2024</option>
                <option value="2023">January 1 – December 31, 2023</option>
                <option value="2025">January 1 – December 31, 2025</option>
                <option value="custom">Custom range...</option>
              </select>
            </div>
          )}
        </div>
        <p className="mt-2 text-sm text-neutral-500">No residency rules yet.</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl shadow-sm p-5 md:p-6 bg-white dark:bg-neutral-900">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-black text-3xl leading-tight tracking-tight">Residency days</h2>
        {selectedYear && onYearChange && (
          <div className="flex items-center gap-2">
            <span className="font-bold text-black text-3xl leading-tight tracking-tight">Time period:</span>
            <select 
              className="bg-[color:var(--card)] rounded px-3 py-2 text-sm font-semibold"
              style={{ color: 'black' }}
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
            >
              <option value="2024">January 1 – December 31, 2024</option>
              <option value="2023">January 1 – December 31, 2023</option>
              <option value="2025">January 1 – December 31, 2025</option>
              <option value="custom">Custom range...</option>
            </select>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((raw, idx) => {
          const t = Math.max(1, raw.thresholdDays);
          const achieved =
            raw.ruleType === 'MAX'
              ? Math.max(0, raw.daysUsed)
              : Math.max(0, raw.thresholdDays - Math.max(0, raw.remaining));
          const pct = Math.round(clamp01(achieved / t) * 100);
          const color = getCountryColor(raw.countryCode);
          const data = [{ name: raw.countryCode, value: pct, fill: color }];

          return (
            <div key={idx} role="group" aria-label={titleText(raw)} className="rounded-xl p-3 shadow-sm bg-white dark:bg-neutral-900">
              <div className="mb-2">
                <div className="text-xs font-medium truncate">{titleText(raw)}</div>
              </div>
              <div className="flex items-center gap-3">
                <RadialBarChart width={56} height={56} cx="50%" cy="50%" innerRadius="72%" outerRadius="100%" data={data} startAngle={90} endAngle={-270}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar dataKey="value" cornerRadius={6} background />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                </RadialBarChart>
                <div className="text-[12px] leading-5 text-neutral-700">
                  {raw.ruleType === 'MAX'
                    ? <>Used <span className="font-semibold">{Math.round(raw.daysUsed)}</span> / {t}</>
                    : <>Achieved <span className="font-semibold">{Math.round(achieved)}</span> / {t}</>}
                  {raw.countryCode?.toUpperCase() === 'SCH' && raw.meta?.nextFreeDate && (
                    <div className="text-[11px] text-neutral-500 mt-1">
                      Next free day: {new Date(raw.meta.nextFreeDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}