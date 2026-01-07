'use client';

import { useState, useEffect } from 'react';
import { Settings } from '@/types';
import { getSettings } from '@/lib/db';
import { getTodayISO, formatDateDisplay } from '@/lib/utils';
import Header from '@/components/Header';
import Onboarding from '@/components/Onboarding';
import CheckInForm from '@/components/CheckInForm';
import BookingCTA from '@/components/BookingCTA';

export default function HomePage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showBookingCTA, setShowBookingCTA] = useState(false);

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const s = await getSettings();
        setSettings(s || null);
      } catch (error) {
        console.error('Failed to check onboarding:', error);
      } finally {
        setIsLoading(false);
      }
    }
    checkOnboarding();
    
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error);
    }
  }, []);

  const handleOnboardingComplete = async () => {
    const s = await getSettings();
    setSettings(s || null);
  };

  const handleSave = () => {
    setShowBookingCTA(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cfl-light flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-cfl-red/20 animate-pulse-soft" />
      </div>
    );
  }

  if (!settings?.onboardingComplete) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const today = getTodayISO();
  const dateDisplay = formatDateDisplay(today);

  return (
    <div className="min-h-screen bg-cfl-light">
      <Header />
      
      <main className="max-w-lg mx-auto page-padding pb-24">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-cfl-dark mb-1">
            Today&apos;s check-in
          </h2>
          <p className="text-gray-500">
            {settings.name ? `Hey ${settings.name}` : 'Hey there'} · {dateDisplay}
          </p>
        </div>

        <CheckInForm onSave={handleSave} />

        {showBookingCTA && (
          <div className="mt-6 animate-slide-up">
            <BookingCTA variant="inline" />
          </div>
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 sm:hidden safe-area-bottom">
        <BookingCTA variant="inline" />
      </div>
    </div>
  );
}
