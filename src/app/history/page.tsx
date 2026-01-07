'use client';

import Header from '@/components/Header';
import HistoryList from '@/components/HistoryList';
import BookingCTA from '@/components/BookingCTA';

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-cfl-light">
      <Header />
      
      <main className="max-w-lg mx-auto page-padding pb-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-cfl-dark mb-1">Your history</h2>
          <p className="text-gray-500">Look back at your journey</p>
        </div>

        <HistoryList />

        <div className="mt-8">
          <BookingCTA />
        </div>
      </main>
    </div>
  );
}
