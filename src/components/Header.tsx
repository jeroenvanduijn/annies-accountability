'use client';

import Link from 'next/link';
import { CalendarDays, History, Settings, ExternalLink } from 'lucide-react';

interface HeaderProps {
  showNav?: boolean;
}

export default function Header({ showNav = true }: HeaderProps) {
  const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL || '';
  
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-lg mx-auto px-5 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-cfl-red flex items-center justify-center">
              <span className="text-white font-semibold text-sm">A</span>
            </div>
            <div className="leading-tight">
              <h1 className="font-semibold text-cfl-dark text-sm">Annie&apos;s Accountability</h1>
              <p className="text-[10px] text-gray-500">by CrossFit Leiden</p>
            </div>
          </Link>
          
          {bookingUrl && (
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-cfl-teal hover:text-cfl-teal/80 transition-colors"
            >
              Book a session
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
        
        {showNav && (
          <nav className="flex items-center justify-center gap-1 mt-3">
            <NavLink href="/" icon={<CalendarDays className="w-4 h-4" />} label="Today" />
            <NavLink href="/history" icon={<History className="w-4 h-4" />} label="History" />
            <NavLink href="/settings" icon={<Settings className="w-4 h-4" />} label="Settings" />
          </nav>
        )}
      </div>
    </header>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
    >
      {icon}
      {label}
    </Link>
  );
}
