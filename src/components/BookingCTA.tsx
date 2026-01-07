'use client';

import { ExternalLink, Heart } from 'lucide-react';

interface BookingCTAProps {
  variant?: 'card' | 'inline';
}

export default function BookingCTA({ variant = 'card' }: BookingCTAProps) {
  const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL || '';
  const cflUrl = process.env.NEXT_PUBLIC_CFL_URL || 'https://www.crossfitleiden.com';
  
  if (!bookingUrl) return null;
  
  if (variant === 'inline') {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-4">
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm font-medium text-cfl-teal hover:text-cfl-teal/80 transition-colors"
        >
          <Heart className="w-4 h-4" />
          Book a session with Annie
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    );
  }
  
  return (
    <div className="card bg-gradient-to-br from-cfl-teal/5 to-cfl-teal/10 border border-cfl-teal/20">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-cfl-teal/20 flex items-center justify-center flex-shrink-0">
          <Heart className="w-5 h-5 text-cfl-teal" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-cfl-dark mb-1">Need extra support?</h3>
          <p className="text-sm text-gray-600 mb-3">
            Book a 1:1 session with Annie to talk through your goals, challenges, or anything else on your mind.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm py-2 px-4 inline-flex items-center justify-center gap-2"
            >
              Book a session
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={cflUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline text-sm py-2 px-4 inline-flex items-center justify-center gap-2"
            >
              Train with CrossFit Leiden
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
