// Data Models for Annie's Accountability

export interface Entry {
  id: string;
  dateISO: string;           // YYYY-MM-DD format
  createdAt: string;         // ISO timestamp
  updatedAt: string;         // ISO timestamp
  caloriesInRange: boolean | null;
  proteinHit: boolean | null;
  steps: number | null;
  morningRoutine: boolean | null;
  training: boolean | null;
  sleep: number | null;      // 1-5 scale
  notes: string;
  didBest: boolean | null;
}

export interface Settings {
  name: string;
  reminderTime: string;      // HH:MM format
  notificationsEnabled: boolean;
  onboardingComplete: boolean;
}

export interface WeeklySummary {
  daysCaloriesInRange: number;
  daysProteinHit: number;
  trainingDays: number;
  averageSleep: number | null;
  averageSteps: number | null;
  totalEntries: number;
}

export type FilterPeriod = '7days' | '30days' | 'all';
