// src/components/Navigation.tsx
'use client';

import Link from 'next/link';
import { useTheme } from 'next-themes';

export default function Navigation() {
  const { theme, setTheme } = useTheme();

  const isLight = theme === 'light';

  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b bg-background text-foreground">
      <Link href="/" className="text-lg font-semibold">
        GlobeTracker
      </Link>

      <button
        onClick={() => setTheme(isLight ? 'dark' : 'light')}
        className="px-3 py-2 rounded-md border hover:bg-accent hover:text-accent-foreground transition-colors"
        aria-label="Toggle theme"
      >
        {isLight ? 'Dark' : 'Light'}
      </button>
    </nav>
  );
}
