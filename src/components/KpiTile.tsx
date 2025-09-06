import React from 'react';

export default function KpiTile({label, value, delta, className}: {label: string; value: React.ReactNode; delta?: {value: string; positive?: boolean}; className?: string}) {
  return (
    <div className={`rounded-2xl border border-[color:var(--muted)] bg-[color:var(--card)] p-4 flex flex-col gap-2 ${className || ''}`}>
      <div className="text-sm text-slate-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
      {delta && (
        <span className={`w-fit text-xs rounded-md px-2 py-0.5 ${delta.positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {delta.value}
        </span>
      )}
    </div>
  );
}