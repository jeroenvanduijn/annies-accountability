'use client';

import { useState, useEffect } from 'react';
import { Entry } from '@/types';
import { saveEntry, getEntryByDate, generateId } from '@/lib/db';
import { getTodayISO } from '@/lib/utils';
import { Check, Sparkles } from 'lucide-react';

interface CheckInFormProps {
  onSave?: () => void;
}

export default function CheckInForm({ onSave }: CheckInFormProps) {
  const [entry, setEntry] = useState<Partial<Entry>>({
    caloriesInRange: null,
    proteinHit: null,
    steps: null,
    morningRoutine: null,
    training: null,
    sleep: null,
    notes: '',
    didBest: null,
  });
  const [existingId, setExistingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadTodayEntry() {
      try {
        const todayEntry = await getEntryByDate(getTodayISO());
        if (todayEntry) {
          setEntry(todayEntry);
          setExistingId(todayEntry.id);
        }
      } catch (error) {
        console.error('Failed to load today entry:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadTodayEntry();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      const fullEntry: Entry = {
        id: existingId || generateId(),
        dateISO: getTodayISO(),
        createdAt: existingId ? (entry as Entry).createdAt || now : now,
        updatedAt: now,
        caloriesInRange: entry.caloriesInRange ?? null,
        proteinHit: entry.proteinHit ?? null,
        steps: entry.steps ?? null,
        morningRoutine: entry.morningRoutine ?? null,
        training: entry.training ?? null,
        sleep: entry.sleep ?? null,
        notes: entry.notes || '',
        didBest: entry.didBest ?? null,
      };
      
      await saveEntry(fullEntry);
      setExistingId(fullEntry.id);
      setShowSuccess(true);
      onSave?.();
      
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to save entry:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = <K extends keyof Entry>(field: K, value: Entry[K]) => {
    setEntry(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="card animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-12 bg-gray-100 rounded-soft"></div>
          ))}
        </div>
      </div>
    );
  }

  if (showSuccess) {
    return (
      <div className="card text-center py-12 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-cfl-teal/20 flex items-center justify-center mx-auto mb-4 animate-check">
          <Check className="w-8 h-8 text-cfl-teal" />
        </div>
        <h2 className="text-xl font-semibold text-cfl-dark mb-2">Done.</h2>
        <p className="text-gray-600">See you tomorrow.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <QuestionCard
        question="Calories within range?"
        value={entry.caloriesInRange ?? null}
        onChange={(v) => updateField('caloriesInRange', v)}
      />

      <QuestionCard
        question="Protein hit?"
        value={entry.proteinHit ?? null}
        onChange={(v) => updateField('proteinHit', v)}
      />

      <div className="card">
        <label className="block text-cfl-dark font-medium mb-3">
          Steps today
        </label>
        <input
          type="number"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="e.g. 8500"
          value={entry.steps ?? ''}
          onChange={(e) => updateField('steps', e.target.value ? parseInt(e.target.value) : null)}
          className="input"
        />
      </div>

      <QuestionCard
        question="Morning routine done?"
        value={entry.morningRoutine ?? null}
        onChange={(v) => updateField('morningRoutine', v)}
      />

      <QuestionCard
        question="Training done?"
        value={entry.training ?? null}
        onChange={(v) => updateField('training', v)}
      />

      <div className="card">
        <label className="block text-cfl-dark font-medium mb-3">
          Sleep quality (1 to 5)
        </label>
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => updateField('sleep', n)}
              className={`sleep-btn ${entry.sleep === n ? 'sleep-btn-active' : 'sleep-btn-inactive'}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <label className="block text-cfl-dark font-medium mb-3">
          Notes
        </label>
        <textarea
          placeholder="Ups, downs, stress, wins. Write it here."
          value={entry.notes}
          onChange={(e) => updateField('notes', e.target.value)}
          rows={3}
          className="input resize-none"
        />
      </div>

      <div className="card bg-gradient-to-br from-cfl-yellow/10 to-cfl-yellow/5 border border-cfl-yellow/20">
        <div className="flex items-start gap-3 mb-3">
          <Sparkles className="w-5 h-5 text-cfl-yellow mt-0.5 flex-shrink-0" />
          <label className="text-cfl-dark font-medium">
            Did you do the best you could today, given the day you had?
          </label>
        </div>
        <div className="flex gap-3 ml-8">
          <button
            type="button"
            onClick={() => updateField('didBest', true)}
            className={`toggle-btn ${entry.didBest === true ? 'toggle-btn-yes' : 'toggle-btn-inactive'}`}
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => updateField('didBest', false)}
            className={`toggle-btn ${entry.didBest === false ? 'toggle-btn-no' : 'toggle-btn-inactive'}`}
          >
            No
          </button>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving}
        className="btn-primary w-full text-lg py-4"
      >
        {isSaving ? 'Saving...' : existingId ? 'Update today' : 'Save today'}
      </button>
    </div>
  );
}

function QuestionCard({
  question,
  value,
  onChange,
}: {
  question: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="card">
      <label className="block text-cfl-dark font-medium mb-3">
        {question}
      </label>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`toggle-btn ${value === true ? 'toggle-btn-yes' : 'toggle-btn-inactive'}`}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`toggle-btn ${value === false ? 'toggle-btn-no' : 'toggle-btn-inactive'}`}
        >
          No
        </button>
      </div>
    </div>
  );
}
