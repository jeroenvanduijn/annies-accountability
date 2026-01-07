import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Entry, Settings } from '@/types';

interface AnnieDB extends DBSchema {
  entries: {
    key: string;
    value: Entry;
    indexes: { 'by-date': string };
  };
  settings: {
    key: string;
    value: Settings;
  };
}

const DB_NAME = 'annies-accountability';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<AnnieDB>> | null = null;

function getDB(): Promise<IDBPDatabase<AnnieDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AnnieDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('entries')) {
          const entryStore = db.createObjectStore('entries', { keyPath: 'id' });
          entryStore.createIndex('by-date', 'dateISO');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveEntry(entry: Entry): Promise<void> {
  const db = await getDB();
  await db.put('entries', entry);
}

export async function getEntryByDate(dateISO: string): Promise<Entry | undefined> {
  const db = await getDB();
  const entries = await db.getAllFromIndex('entries', 'by-date', dateISO);
  return entries[0];
}

export async function getAllEntries(): Promise<Entry[]> {
  const db = await getDB();
  const entries = await db.getAll('entries');
  return entries.sort((a, b) => 
    new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
  );
}

export async function getEntriesInRange(startDate: string, endDate: string): Promise<Entry[]> {
  const db = await getDB();
  const allEntries = await db.getAll('entries');
  return allEntries
    .filter(entry => entry.dateISO >= startDate && entry.dateISO <= endDate)
    .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
}

export async function deleteAllEntries(): Promise<void> {
  const db = await getDB();
  await db.clear('entries');
}

const SETTINGS_KEY = 'user-settings';

export async function getSettings(): Promise<Settings | undefined> {
  const db = await getDB();
  const result = await db.get('settings', SETTINGS_KEY);
  return result;
}

export async function saveSettings(settings: Settings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { ...settings, id: SETTINGS_KEY } as Settings & { id: string });
}

export async function deleteSettings(): Promise<void> {
  const db = await getDB();
  await db.delete('settings', SETTINGS_KEY);
}

export async function exportData(): Promise<{ entries: Entry[]; settings: Settings | undefined }> {
  const entries = await getAllEntries();
  const settings = await getSettings();
  return { entries, settings };
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
