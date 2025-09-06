"use client";

import countries from "@/data/countries.json";
import { useState, useEffect } from "react";

export default function CountrySelect({ value, onChange }: {
  value?: string;
  onChange: (val: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("");

  // Update selected country display when value changes
  useEffect(() => {
    const country = countries.find(c => c.code === value);
    setSelectedCountry(country ? `${country.name} (${country.code})` : "");
  }, [value]);

  const filtered = countries.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  const handleCountrySelect = (countryCode: string) => {
    onChange(countryCode);
    setSearch("");
    setIsOpen(false);
  };

  const handleSearchFocus = () => {
    setIsOpen(true);
    setSearch("");
  };

  return (
    <div className="w-full relative">
      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          placeholder={selectedCountry || "Search and select a country..."}
          value={search}
          onChange={e => setSearch(e.target.value)}
          onFocus={handleSearchFocus}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          className="w-full h-11 px-3 border border-[color:var(--muted)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)] focus:border-[color:var(--brand)] transition-colors bg-white"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Dropdown Results */}
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-[color:var(--muted)] rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-500">
              No countries found matching &quot;{search}&quot;
            </div>
          ) : (
            filtered.slice(0, 10).map(c => (
              <button
                key={c.code}
                type="button"
                onClick={() => handleCountrySelect(c.code)}
                className="w-full text-left px-4 py-3 hover:bg-[color:var(--brand-100)] focus:bg-[color:var(--brand-100)] focus:outline-none text-sm border-b border-gray-100 last:border-b-0"
              >
                <div className="font-medium text-[color:var(--fg)]">{c.name}</div>
                <div className="text-xs text-gray-500">{c.code}</div>
              </button>
            ))
          )}
          {filtered.length > 10 && (
            <div className="px-4 py-2 text-xs text-gray-500 border-t border-gray-100">
              Showing first 10 results. Keep typing to narrow down...
            </div>
          )}
        </div>
      )}

      {/* Hidden select for form validation */}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        required
        className="sr-only"
        tabIndex={-1}
      >
        <option value="">Select a country</option>
        {countries.map(c => (
          <option key={c.code} value={c.code}>
            {c.name} ({c.code})
          </option>
        ))}
      </select>
    </div>
  );
}
