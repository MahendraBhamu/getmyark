import React from 'react';
import { classOrdinal } from '../utils/opportunityUtils';
import { X } from 'lucide-react';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function ChildClassBar({
  selectedGrade,
  setSelectedGrade,
  compact = false,
}) {
  if (selectedGrade !== 'all' && compact) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-myark-light/80 border border-myark-border px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-myark">
            Showing for
          </p>
          <p className="font-display text-lg font-semibold text-ink mt-0.5">
            Class {selectedGrade}
          </p>
        </div>
        <button
          onClick={() => setSelectedGrade('all')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-ink/60 hover:text-ink bg-white/70 cursor-pointer"
        >
          Change
          <X className="w-3 h-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40">
          Select class
        </p>
        {selectedGrade !== 'all' && (
          <button
            onClick={() => setSelectedGrade('all')}
            className="text-xs font-semibold text-myark cursor-pointer"
          >
            Show all classes
          </button>
        )}
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
        {GRADES.map((g) => (
          <button
            key={g}
            onClick={() => setSelectedGrade(selectedGrade === g ? 'all' : g)}
            className={`min-w-12 py-2.5 px-3 rounded-2xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              selectedGrade === g
                ? 'bg-ink text-white'
                : 'bg-white/80 text-ink/70 border border-ink/10 hover:border-ink/25'
            }`}
          >
            {classOrdinal(g)}
          </button>
        ))}
      </div>
      <p className="text-[12px] text-ink/40">
        Saved on this device so students, parents, and teachers see the right list next time.
      </p>
    </div>
  );
}
