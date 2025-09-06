'use client';

import React from 'react';
import DonutChart from './DonutChart';

interface DonutPanelProps {
  title: string;
  centerLabel?: string;
  data: Array<{ name: string; value: number }>;
  showLegend?: boolean;
}

export default function DonutPanel({ title, centerLabel, data, showLegend = true }: DonutPanelProps) {
  return (
    <section className="w-full">
      <h3 className="mb-2 font-bold text-black text-lg">{title}</h3>
      <div className="relative">
        <DonutChart data={data} centerLabel={centerLabel} showLegend={showLegend} />
      </div>
    </section>
  );
}
