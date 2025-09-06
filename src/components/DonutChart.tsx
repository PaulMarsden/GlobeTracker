'use client';

import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

// Country-specific color mapping
const getCountryColor = (countryName: string) => {
  const name = countryName?.toLowerCase();
  switch (name) {
    case 'united arab emirates': return '#004C97'; // Blue
    case 'spain': return '#E31C24';               // Red
    case 'france': return '#6E6E6E';              // Gray
    case 'italy': return '#C0C0C0';               // Silver
    default: return '#94a3b8';                    // Default gray
  }
};

interface DonutChartProps {
  data: Array<{ countryCode: string; label: string; value: number }>;
  colors: Record<string, string>;
  centerLabel?: string;
  className?: string; // optional Tailwind sizing on outer div
  height?: number;    // explicit pixel height for ResponsiveContainer
}

export default function DonutChart(props: DonutChartProps) {
  const { data, colors, centerLabel, className, height } = props;
  // Check for empty state
  const isEmpty = !data || data.length === 0 || data.every(d => !d.value);
  
  // Use empty data with neutral gray for empty state
  const chartData = isEmpty ? [{ countryCode: 'Empty', label: 'Empty', value: 100 }] : data;
  
  const H = height ?? 288; // 288px ≈ Tailwind h-72 (numeric height required)
  return (
    <div className={className ?? "w-full"}>
      {/* width '99%' is a known, reliable nudge for flex/grid parents */}
      <ResponsiveContainer width="99%" height={H}>
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="label" innerRadius={90} outerRadius={120}>
            {chartData.map((entry, i) => (
              <Cell 
                key={i} 
                fill={isEmpty ? '#e5e7eb' : (colors[entry.countryCode] || getCountryColor(entry.label))} 
              />
            ))}
          </Pie>
          <Legend wrapperStyle={{fontSize: 12}} />
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      {centerLabel && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-sm text-[color:var(--fg)] opacity-80">{centerLabel}</span>
        </div>
      )}
    </div>
  );
}