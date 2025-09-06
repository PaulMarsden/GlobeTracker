'use client';

import React from 'react';
import Card from './Card';
import DonutChart from './DonutChart';

interface DonutPairPanelProps {
  title: string;
  leftLabel: string;
  rightLabel: string;
  leftData: Array<{ countryCode: string; label: string; value: number }>;
  rightData: Array<{ countryCode: string; label: string; value: number }>;
  colors: Record<string, string>;
  showBorder?: boolean;
}

export default function DonutPairPanel({
  title,
  leftLabel,
  rightLabel,
  leftData,
  rightData,
  colors,
  showBorder = false
}: DonutPairPanelProps) {
  return (
    <section
      className={[
        "rounded-2xl bg-white shadow-sm",
        showBorder ? "border" : "",
      ].join(" ")}
    >
      <div className="p-5 md:p-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="min-w-0">
            <div className="text-base font-semibold text-slate-800 mb-2">{leftLabel}</div>
            <DonutChart
              data={leftData}
              colors={colors}
              centerLabel={leftLabel}
              height={288}
              className="w-full h-72"
            />
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold text-slate-800 mb-2">{rightLabel}</div>
            <DonutChart
              data={rightData}
              colors={colors}
              centerLabel={rightLabel}
              height={288}
              className="w-full h-72"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
