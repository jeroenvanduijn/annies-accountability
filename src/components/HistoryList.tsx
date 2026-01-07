'use client';

import { useState, useEffect } from 'react';
import { Entry, FilterPeriod, WeeklySummary } from '@/types';
import { getAllEntries, getEntriesInRange } from '@/lib/db';
import { 
  formatDateDisplay, 
  calculateStreak, 
  calculateWeeklySummary,
  getDateRangeForFilter 
} from '@/lib/utils';
import { 
  Flame, Calendar, TrendingUp, Moon, Footprints,
  Check, X, Minus, ChevronDown, ChevronUp
} from 'lucide-react';

export default function HistoryList() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [filter, setFilter] = useState<FilterPeriod>('7days');
  const [streak, setStreak] = useState(0);
  const [summary, setSummary] = useState<WeeklySummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function loadEntries() {
      setIsLoading(true);
      try {
        const allEntries = await getAllEntries();
        setStreak(calculateStreak(allEntries));
        
        const { start, end } = getDateRangeForFilter(filter);
        const filtered = filter === 'all' 
          ? allEntries 
          : await getEntriesInRange(start, end);
        
        setEntries(filtered);
        setSummary(calculateWeeklySummary(filtered));
      } catch (error) {
        console.error('Failed to load entries:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadEntries();
  }, [filter]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-16 bg-white rounded-softer animate-pulse"></div>
        <div className="h-32 bg-white rounded-softer animate-pulse"></div>
        {[1, 2, 3].map(i => (
          <div key={i} className="h-20 bg-white rounded-softer animate-pulse"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {streak > 0 && (
        <div className="streak-badge mx-auto">
          <Flame className="w-5 h-5 text-orange-500" />
          <span>{streak} day{streak !== 1 ? 's' : ''} in a row</span>
        </div>
      )}

      <div className="flex items-center justify-center gap-2">
        {([
          { value: '7days', label: '7 days' },
          { value: '30days', label: '30 days' },
          { value: 'all', label: 'All time' },
        ] as const).map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === value
                ? 'bg-cfl-dark text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {summary && summary.totalEntries > 0 && (
        <div className="card">
          <h3 className="font-medium text-cfl-dark mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Summary
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <SummaryItem 
              icon={<Calendar className="w-4 h-4" />}
              label="Calories in range"
              value={`${summary.daysCaloriesInRange}/${summary.totalEntries}`}
            />
            <SummaryItem 
              icon={<Check className="w-4 h-4" />}
              label="Protein hit"
              value={`${summary.daysProteinHit}/${summary.totalEntries}`}
            />
            <SummaryItem 
              icon={<TrendingUp className="w-4 h-4" />}
              label="Training days"
              value={`${summary.trainingDays}`}
            />
            <SummaryItem 
              icon={<Moon className="w-4 h-4" />}
              label="Avg sleep"
              value={summary.averageSleep !== null ? `${summary.averageSleep}/5` : '—'}
            />
            <SummaryItem 
              icon={<Footprints className="w-4 h-4" />}
              label="Avg steps"
              value={summary.averageSteps !== null ? summary.averageSteps.toLocaleString() : '—'}
              className="col-span-2"
            />
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No entries yet</p>
          <p className="text-sm text-gray-400 mt-1">Start your first check-in today</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="font-medium text-cfl-dark flex items-center gap-2 px-1">
            <Calendar className="w-4 h-4" />
            Your diary
          </h3>
          {entries.map((entry) => (
            <EntryCard 
              key={entry.id} 
              entry={entry}
              isExpanded={expandedId === entry.id}
              onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
            />
          ))}
        </div>
      )}

      {entries.length > 0 && streak === 0 && (
        <p className="text-center text-sm text-gray-500 py-4">
          Every day is a fresh start. You&apos;ve got this.
        </p>
      )}
    </div>
  );
}

function SummaryItem({ icon, label, value, className = '' }: { 
  icon: React.ReactNode; label: string; value: string; className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="font-semibold text-cfl-dark">{value}</p>
      </div>
    </div>
  );
}

function EntryCard({ entry, isExpanded, onToggle }: { 
  entry: Entry; isExpanded: boolean; onToggle: () => void;
}) {
  const indicators = [
    { key: 'caloriesInRange', value: entry.caloriesInRange },
    { key: 'proteinHit', value: entry.proteinHit },
    { key: 'morningRoutine', value: entry.morningRoutine },
    { key: 'training', value: entry.training },
  ];

  return (
    <div className="card">
      <button onClick={onToggle} className="w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-left">
            <p className="font-medium text-cfl-dark">{formatDateDisplay(entry.dateISO)}</p>
            {entry.steps !== null && (
              <p className="text-sm text-gray-500">{entry.steps.toLocaleString()} steps</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {indicators.map(({ key, value }) => (
              <div
                key={key}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                  value === true ? 'bg-cfl-teal/20 text-cfl-teal'
                    : value === false ? 'bg-gray-100 text-gray-400'
                    : 'bg-gray-50 text-gray-300'
                }`}
              >
                {value === true ? <Check className="w-3 h-3" /> 
                  : value === false ? <X className="w-3 h-3" /> 
                  : <Minus className="w-3 h-3" />}
              </div>
            ))}
          </div>
          {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> 
            : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-3 animate-fade-in">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <DetailItem label="Calories in range" value={entry.caloriesInRange} />
            <DetailItem label="Protein hit" value={entry.proteinHit} />
            <DetailItem label="Morning routine" value={entry.morningRoutine} />
            <DetailItem label="Training" value={entry.training} />
          </div>
          
          {entry.sleep !== null && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Sleep quality</span>
              <span className="font-medium">{entry.sleep}/5</span>
            </div>
          )}
          
          {entry.didBest !== null && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Did my best</span>
              <span className={`font-medium ${entry.didBest ? 'text-cfl-teal' : 'text-gray-600'}`}>
                {entry.didBest ? 'Yes' : 'No'}
              </span>
            </div>
          )}
          
          {entry.notes && (
            <div className="text-sm">
              <p className="text-gray-500 mb-1">Notes</p>
              <p className="text-cfl-dark bg-gray-50 p-3 rounded-soft whitespace-pre-wrap">
                {entry.notes}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: boolean | null }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-500">{label}</span>
      <span className={`font-medium ${
        value === true ? 'text-cfl-teal' : value === false ? 'text-gray-400' : 'text-gray-300'
      }`}>
        {value === true ? 'Yes' : value === false ? 'No' : '—'}
      </span>
    </div>
  );
}
