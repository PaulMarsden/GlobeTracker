import "./globals.css";
import { UserProvider } from "@/contexts/UserContext";
import UserSwitcher from "@/components/UserSwitcher";
import Navigation from "@/components/Navigation";
import Link from "next/link";

export const metadata = { title: "GlobeTracker" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[color:var(--bg)] text-[color:var(--fg)] font-sans antialiased">
        <UserProvider>
          <header className="w-full py-1 md:py-2 px-4 flex items-center justify-center">
            <Link href="/" className="brand-logo inline-flex items-center" aria-label="Go to home">
              <img src="/branding/globetracker.png" alt="GlobeTracker" />
            </Link>
          </header>
          
          <Navigation />
          
          {/* Main Content */}
          <main>
            {children}
          </main>
        </UserProvider>
      </body>
    </html>
  );
}

