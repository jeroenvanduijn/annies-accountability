'use client';

import { useState, useEffect } from 'react';
import { Settings } from '@/types';
import { getSettings, saveSettings, deleteSettings, deleteAllEntries, exportData } from '@/lib/db';
import { exportToJSON, exportToCSV, downloadFile, generateICSReminder } from '@/lib/utils';
import { 
  requestNotificationPermission, isNotificationSupported, isIOSDevice,
  setReminderTime, getNotificationPermission
} from '@/lib/notifications';
import { User, Bell, Download, Trash2, Calendar, AlertTriangle, Check, ExternalLink } from 'lucide-react';

export default function SettingsForm() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<string>('');

  const isIOS = typeof window !== 'undefined' && isIOSDevice();
  const notificationSupported = typeof window !== 'undefined' && isNotificationSupported();

  useEffect(() => {
    async function loadSettings() {
      try {
        const s = await getSettings();
        setSettings(s || {
          name: '', reminderTime: '20:00', notificationsEnabled: false, onboardingComplete: false,
        });
        
        const permission = getNotificationPermission();
        if (permission === 'granted') setNotificationStatus('enabled');
        else if (permission === 'denied') setNotificationStatus('denied');
        else setNotificationStatus('');
      } catch (error) {
        console.error('Failed to load settings:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await saveSettings(settings);
      setReminderTime(settings.reminderTime);
      setSaveMessage('Settings saved');
      setTimeout(() => setSaveMessage(null), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRequestNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (settings) {
      setSettings({ ...settings, notificationsEnabled: granted });
      setNotificationStatus(granted ? 'enabled' : 'denied');
    }
  };

  const handleDownloadReminder = () => {
    if (!settings) return;
    const icsContent = generateICSReminder(settings.reminderTime, settings.name || 'there');
    downloadFile(icsContent, 'daily-checkin-reminder.ics', 'text/calendar');
  };

  const handleExportJSON = async () => {
    const data = await exportData();
    const json = exportToJSON(data);
    downloadFile(json, `annies-accountability-export-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
  };

  const handleExportCSV = async () => {
    const data = await exportData();
    const csv = exportToCSV(data.entries);
    downloadFile(csv, `annies-accountability-export-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAllEntries();
      await deleteSettings();
      window.location.reload();
    } catch (error) {
      console.error('Failed to delete data:', error);
    }
  };

  if (isLoading || !settings) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-white rounded-softer animate-pulse"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
            <User className="w-5 h-5 text-gray-500" />
          </div>
          <div>
            <h3 className="font-medium text-cfl-dark">Your name</h3>
            <p className="text-sm text-gray-500">How we greet you</p>
          </div>
        </div>
        <input
          type="text"
          value={settings.name}
          onChange={(e) => setSettings({ ...settings, name: e.target.value })}
          placeholder="Your name"
          className="input"
        />
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
            <Bell className="w-5 h-5 text-gray-500" />
          </div>
          <div>
            <h3 className="font-medium text-cfl-dark">Daily reminder</h3>
            <p className="text-sm text-gray-500">When to nudge you</p>
          </div>
        </div>
        <input
          type="time"
          value={settings.reminderTime}
          onChange={(e) => setSettings({ ...settings, reminderTime: e.target.value })}
          className="input text-center"
        />
        
        <div className="mt-4 space-y-2">
          {notificationSupported && !isIOS && (
            <button
              onClick={handleRequestNotifications}
              disabled={notificationStatus === 'denied'}
              className={`w-full py-3 px-4 rounded-soft font-medium transition-all flex items-center justify-center gap-2 ${
                notificationStatus === 'enabled' ? 'bg-cfl-teal/20 text-cfl-teal'
                  : notificationStatus === 'denied' ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {notificationStatus === 'enabled' ? (
                <><Check className="w-4 h-4" />Notifications enabled</>
              ) : notificationStatus === 'denied' ? (
                'Notifications blocked in browser'
              ) : 'Enable notifications'}
            </button>
          )}
          
          <button
            onClick={handleDownloadReminder}
            className="w-full py-3 px-4 rounded-soft font-medium bg-cfl-yellow/20 text-cfl-dark hover:bg-cfl-yellow/30 transition-all flex items-center justify-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Download calendar reminder
          </button>
          
          {isIOS && (
            <p className="text-xs text-gray-500 text-center">
              iOS has limited notification support. Calendar reminders work best.
            </p>
          )}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {isSaving ? 'Saving...' : saveMessage ? (
          <><Check className="w-4 h-4" />{saveMessage}</>
        ) : 'Save changes'}
      </button>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
            <Download className="w-5 h-5 text-gray-500" />
          </div>
          <div>
            <h3 className="font-medium text-cfl-dark">Export your data</h3>
            <p className="text-sm text-gray-500">Download all your entries</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportJSON}
            className="flex-1 py-2 px-4 rounded-soft font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all text-sm"
          >
            JSON
          </button>
          <button
            onClick={handleExportCSV}
            className="flex-1 py-2 px-4 rounded-soft font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all text-sm"
          >
            CSV
          </button>
        </div>
      </div>

      <div className="card border border-red-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h3 className="font-medium text-cfl-dark">Delete all data</h3>
            <p className="text-sm text-gray-500">This cannot be undone</p>
          </div>
        </div>
        
        {showDeleteConfirm ? (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-start gap-2 p-3 bg-red-50 rounded-soft">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">
                Are you sure? All your check-ins and settings will be permanently deleted. 
                This is a fresh start, and that&apos;s okay if you need it.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 px-4 rounded-soft font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAll}
                className="flex-1 py-2 px-4 rounded-soft font-medium bg-red-500 text-white hover:bg-red-600 transition-all"
              >
                Yes, delete everything
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full py-2 px-4 rounded-soft font-medium text-red-500 border border-red-200 hover:bg-red-50 transition-all"
          >
            Delete all my data
          </button>
        )}
      </div>

      <div className="text-center space-y-2 py-4">
        <a
          href="https://www.crossfitleiden.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-cfl-teal transition-colors"
        >
          CrossFit Leiden
          <ExternalLink className="w-3 h-3" />
        </a>
        <p className="text-xs text-gray-400">Made with care for our community</p>
      </div>
    </div>
  );
}
