'use client';

import Header from '@/components/Header';
import SettingsForm from '@/components/SettingsForm';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-cfl-light">
      <Header />
      
      <main className="max-w-lg mx-auto page-padding pb-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-cfl-dark mb-1">Settings</h2>
          <p className="text-gray-500">Customize your experience</p>
        </div>

        <SettingsForm />
      </main>
    </div>
  );
}
