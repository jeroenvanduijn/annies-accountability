'use client';

import { useState } from 'react';
import { Settings } from '@/types';
import { saveSettings } from '@/lib/db';
import { 
  requestNotificationPermission, 
  isNotificationSupported, 
  isIOSDevice,
  setReminderTime 
} from '@/lib/notifications';
import { generateICSReminder, downloadFile } from '@/lib/utils';
import { Bell, BellOff, Calendar, ChevronRight, Sparkles } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [reminderTime, setReminderTimeState] = useState('20:00');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isIOS = typeof window !== 'undefined' && isIOSDevice();
  const notificationSupported = typeof window !== 'undefined' && isNotificationSupported();

  const handleRequestNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotificationsEnabled(granted);
  };

  const handleDownloadReminder = () => {
    const icsContent = generateICSReminder(reminderTime, name || 'there');
    downloadFile(icsContent, 'daily-checkin-reminder.ics', 'text/calendar');
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      const settings: Settings = {
        name: name.trim(),
        reminderTime,
        notificationsEnabled,
        onboardingComplete: true,
      };
      await saveSettings(settings);
      setReminderTime(reminderTime);
      onComplete();
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cfl-light flex flex-col">
      <div className="text-center pt-12 pb-8 px-6">
        <div className="w-16 h-16 rounded-full bg-cfl-red flex items-center justify-center mx-auto mb-6">
          <span className="text-white font-bold text-2xl">A</span>
        </div>
        <h1 className="text-2xl font-semibold text-cfl-dark mb-2">
          Welcome. Let&apos;s build consistency.
        </h1>
        <p className="text-gray-600">
          This is a simple daily check-in.<br />
          No perfection. Just awareness.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`w-2 h-2 rounded-full transition-all ${
              s === step ? 'bg-cfl-red w-6' : s < step ? 'bg-cfl-teal' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      <div className="flex-1 px-6 pb-8">
        <div className="max-w-md mx-auto">
          {step === 1 && (
            <div className="animate-fade-in space-y-6">
              <div className="card">
                <label className="block text-cfl-dark font-medium mb-3">
                  What should we call you?
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  autoFocus
                />
              </div>
              
              <button
                onClick={() => setStep(2)}
                disabled={!name.trim()}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in space-y-6">
              <div className="card">
                <label className="block text-cfl-dark font-medium mb-3">
                  When would you like your daily reminder?
                </label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTimeState(e.target.value)}
                  className="input text-center text-lg"
                />
                <p className="text-sm text-gray-500 mt-2 text-center">
                  A gentle nudge to check in each day
                </p>
              </div>
              
              <button
                onClick={() => setStep(3)}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in space-y-6">
              <div className="card">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-cfl-teal/20 flex items-center justify-center flex-shrink-0">
                    <Bell className="w-5 h-5 text-cfl-teal" />
                  </div>
                  <div>
                    <h3 className="font-medium text-cfl-dark mb-1">Daily reminders</h3>
                    <p className="text-sm text-gray-600">
                      Get a notification at {reminderTime} to remind you to check in.
                    </p>
                  </div>
                </div>

                {notificationSupported && !isIOS ? (
                  <button
                    onClick={handleRequestNotifications}
                    className={`w-full py-3 px-4 rounded-soft font-medium transition-all ${
                      notificationsEnabled
                        ? 'bg-cfl-teal/20 text-cfl-teal'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {notificationsEnabled ? (
                      <span className="flex items-center justify-center gap-2">
                        <Bell className="w-4 h-4" />
                        Notifications enabled
                      </span>
                    ) : (
                      'Enable notifications'
                    )}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 p-3 rounded-soft">
                      <BellOff className="w-4 h-4 flex-shrink-0" />
                      <span>
                        {isIOS 
                          ? 'Push notifications are limited on iOS. Use a calendar reminder instead.'
                          : 'Notifications not available. Use a calendar reminder instead.'}
                      </span>
                    </div>
                    <button
                      onClick={handleDownloadReminder}
                      className="w-full py-3 px-4 rounded-soft font-medium bg-cfl-yellow/20 text-cfl-dark hover:bg-cfl-yellow/30 transition-all flex items-center justify-center gap-2"
                    >
                      <Calendar className="w-4 h-4" />
                      Download calendar reminder
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleComplete}
                disabled={isLoading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  'Setting up...'
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Let&apos;s start
                  </>
                )}
              </button>

              <p className="text-center text-sm text-gray-500">
                You can change these settings anytime
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
