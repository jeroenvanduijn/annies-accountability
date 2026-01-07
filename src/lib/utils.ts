import { Entry, WeeklySummary, FilterPeriod } from '@/types';
import { format, subDays, parseISO, isValid } from 'date-fns';

export function getTodayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function formatDateDisplay(dateISO: string): string {
  const date = parseISO(dateISO);
  if (!isValid(date)) return dateISO;
  
  const today = new Date();
  const yesterday = subDays(today, 1);
  
  if (format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) {
    return 'Today';
  }
  if (format(date, 'yyyy-MM-dd') === format(yesterday, 'yyyy-MM-dd')) {
    return 'Yesterday';
  }
  
  return format(date, 'EEEE, d MMMM');
}

export function calculateStreak(entries: Entry[]): number {
  if (entries.length === 0) return 0;
  
  const sorted = [...entries].sort((a, b) => 
    new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
  );
  
  let streak = 0;
  let expectedDate = new Date();
  
  const todayEntry = sorted.find(e => e.dateISO === getTodayISO());
  if (!todayEntry) {
    expectedDate = subDays(expectedDate, 1);
  }
  
  for (const entry of sorted) {
    const expectedDateStr = format(expectedDate, 'yyyy-MM-dd');
    
    if (entry.dateISO === expectedDateStr) {
      streak++;
      expectedDate = subDays(expectedDate, 1);
    } else if (entry.dateISO < expectedDateStr) {
      break;
    }
  }
  
  return streak;
}

export function calculateWeeklySummary(entries: Entry[]): WeeklySummary {
  if (entries.length === 0) {
    return {
      daysCaloriesInRange: 0,
      daysProteinHit: 0,
      trainingDays: 0,
      averageSleep: null,
      averageSteps: null,
      totalEntries: 0,
    };
  }
  
  const daysCaloriesInRange = entries.filter(e => e.caloriesInRange === true).length;
  const daysProteinHit = entries.filter(e => e.proteinHit === true).length;
  const trainingDays = entries.filter(e => e.training === true).length;
  
  const sleepEntries = entries.filter(e => e.sleep !== null);
  const averageSleep = sleepEntries.length > 0
    ? sleepEntries.reduce((sum, e) => sum + (e.sleep || 0), 0) / sleepEntries.length
    : null;
  
  const stepEntries = entries.filter(e => e.steps !== null);
  const averageSteps = stepEntries.length > 0
    ? Math.round(stepEntries.reduce((sum, e) => sum + (e.steps || 0), 0) / stepEntries.length)
    : null;
  
  return {
    daysCaloriesInRange,
    daysProteinHit,
    trainingDays,
    averageSleep: averageSleep !== null ? Math.round(averageSleep * 10) / 10 : null,
    averageSteps,
    totalEntries: entries.length,
  };
}

export function getDateRangeForFilter(filter: FilterPeriod): { start: string; end: string } {
  const today = new Date();
  const end = format(today, 'yyyy-MM-dd');
  
  switch (filter) {
    case '7days':
      return { start: format(subDays(today, 6), 'yyyy-MM-dd'), end };
    case '30days':
      return { start: format(subDays(today, 29), 'yyyy-MM-dd'), end };
    case 'all':
    default:
      return { start: '1970-01-01', end };
  }
}

export function exportToJSON(data: { entries: Entry[]; settings: unknown }): string {
  return JSON.stringify(data, null, 2);
}

export function exportToCSV(entries: Entry[]): string {
  if (entries.length === 0) return '';
  
  const headers = [
    'Date', 'Calories In Range', 'Protein Hit', 'Steps', 'Morning Routine',
    'Training', 'Sleep Quality', 'Did Best', 'Notes', 'Created At', 'Updated At'
  ];
  
  const rows = entries.map(entry => [
    entry.dateISO,
    entry.caloriesInRange === null ? '' : entry.caloriesInRange ? 'Yes' : 'No',
    entry.proteinHit === null ? '' : entry.proteinHit ? 'Yes' : 'No',
    entry.steps === null ? '' : entry.steps.toString(),
    entry.morningRoutine === null ? '' : entry.morningRoutine ? 'Yes' : 'No',
    entry.training === null ? '' : entry.training ? 'Yes' : 'No',
    entry.sleep === null ? '' : entry.sleep.toString(),
    entry.didBest === null ? '' : entry.didBest ? 'Yes' : 'No',
    `"${entry.notes.replace(/"/g, '""')}"`,
    entry.createdAt,
    entry.updatedAt
  ]);
  
  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateICSReminder(reminderTime: string, name: string): string {
  const [hours, minutes] = reminderTime.split(':');
  const now = new Date();
  
  const dtstart = format(now, "yyyyMMdd") + `T${hours}${minutes}00`;
  const uid = `annies-accountability-${Date.now()}@crossfitleiden.com`;
  
  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CrossFit Leiden//Annie's Accountability//EN
BEGIN:VEVENT
UID:${uid}
DTSTAMP:${format(now, "yyyyMMdd'T'HHmmss")}Z
DTSTART:${dtstart}
DURATION:PT5M
RRULE:FREQ=DAILY
SUMMARY:Daily Check-in Reminder
DESCRIPTION:Hey ${name}! Time for your daily check-in with Annie's Accountability.
BEGIN:VALARM
TRIGGER:-PT0M
ACTION:DISPLAY
DESCRIPTION:Time for your daily check-in!
END:VALARM
END:VEVENT
END:VCALENDAR`;
}
