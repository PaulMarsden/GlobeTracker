"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "@heroicons/react/24/solid";

export default function Navigation() {
  const { theme, setTheme } = useTheme();

  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b border-border bg-background">
      {/* Left: Logo / App title */}
      <Link href="/" className="text-lg font-semibold">
        GlobeTracker
      </Link>

      {/* Center: Navigation links */}
      <div className="flex items-center gap-6">
        <Link 
          href="/" 
          className="text-sm text-[color:var(--fg)] opacity-70 hover:opacity-100 transition-opacity"
        >
          Dashboard
        </Link>
        <Link 
          href="/trips" 
          className="text-sm text-[color:var(--fg)] opacity-70 hover:opacity-100 transition-opacity"
        >
          Trips
        </Link>

        <Link 
          href="/residency" 
          className="text-sm text-[color:var(--fg)] opacity-70 hover:opacity-100 transition-opacity"
        >
          Residency Rules
        </Link>
      </div>

      {/* Right: Dark/Light toggle */}
      <button
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        className="p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        {theme === "light" ? (
          <MoonIcon className="h-5 w-5" />
        ) : (
          <SunIcon className="h-5 w-5" />
        )}
      </button>
    </nav>
  );
}
