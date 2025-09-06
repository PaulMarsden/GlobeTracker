"use client";
import React, { useState } from "react";
import DonutChart from "./DonutChart";

type Slice = { countryCode: string; label: string; value: number };

type DonutTogglePanelProps = {
  title?: string;
  manualData: Slice[];
  iphoneData: Slice[];
  colors: Record<string, string>;
  showBorder?: boolean;
};

export default function DonutTogglePanel({
  title = "Time spent by country",
  manualData,
  iphoneData,
  colors,
  showBorder = false,
}: DonutTogglePanelProps) {
  const [active, setActive] = useState<"Manual" | "iPhone">("Manual");

  const currentData = active === "Manual" ? manualData : iphoneData;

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
        {/* Toggle buttons */}
        <div className="mt-4 flex space-x-4">
          {["Manual", "iPhone"].map((label) => (
            <button
              key={label}
              onClick={() => setActive(label as "Manual" | "iPhone")}
              className={[
                "px-4 py-2 rounded-lg font-medium transition-colors",
                active === label
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200",
              ].join(" ")}
            >
              {label}
            </button>
          ))}
        </div>
        {/* Chart */}
        <div className="mt-6">
          <DonutChart
            data={currentData}
            colors={colors}
            centerLabel={active}
            height={288}
            className="w-full h-72"
          />
        </div>
      </div>
    </section>
  );
}
