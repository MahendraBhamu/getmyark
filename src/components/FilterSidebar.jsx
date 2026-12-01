import React from 'react';
import { Layers, RotateCcw } from 'lucide-react';
import { CategoryMark } from '../utils/categoryMarks';

export default function FilterSidebar({
  categories,
  selectedCategory,
  setSelectedCategory,
  selectedFee,
  setSelectedFee,
  selectedMode,
  setSelectedMode,
  selectedOrganizer,
  setSelectedOrganizer,
  categoryCounts,
  onResetFilters,
  hasActiveFilters,
}) {
  return (
    <aside className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-ink">Narrow it</h3>
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="text-xs font-semibold text-ink/45 hover:text-ink flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      <div>
        <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40 mb-3">
          Discipline
        </p>
        <div className="space-y-1">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-myark-light text-myark-dark font-semibold border border-myark-border/60'
                : 'text-ink/70 hover:bg-white/80 border border-transparent'
            }`}
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white text-myark shrink-0">
              <Layers className="w-3.5 h-3.5" />
            </span>
            <span className="flex-1 text-left">All</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 text-ink/45">
              {categoryCounts.all || 0}
            </span>
          </button>
          {Object.entries(categories).map(([key, meta]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                selectedCategory === key
                  ? 'bg-myark-light text-myark-dark font-semibold border border-myark-border/60'
                  : 'text-ink/70 hover:bg-white/80 border border-transparent'
              }`}
            >
              <CategoryMark category={key} size="sm" className="bg-white" />
              <span className="flex-1 text-left truncate">{meta.name.split('&')[0].trim()}</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 text-ink/45 shrink-0">
                {categoryCounts[key] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40 mb-3">
          Fee
        </p>
        <div className="space-y-1">
          {[
            { id: 'all', label: 'Any fee' },
            { id: 'free', label: 'Free only' },
            { id: 'nominal', label: 'Up to ₹250' },
            { id: 'paid', label: 'Above ₹250' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelectedFee(opt.id)}
              className={`w-full text-left px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                selectedFee === opt.id
                  ? 'bg-ink text-white font-semibold'
                  : 'text-ink/70 hover:bg-white/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40 mb-3">
          Format
        </p>
        <div className="space-y-1">
          {[
            { id: 'all', label: 'Any format' },
            { id: 'online', label: 'Online' },
            { id: 'offline', label: 'In person' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelectedMode(opt.id)}
              className={`w-full text-left px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                selectedMode === opt.id
                  ? 'bg-ink text-white font-semibold'
                  : 'text-ink/70 hover:bg-white/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40 mb-3">
          Organizer
        </p>
        <div className="space-y-1">
          {[
            { id: 'all', label: 'Any organizer' },
            { id: 'Government', label: 'Government' },
            { id: 'Autonomous/Academic', label: 'Academic councils' },
            { id: 'Private/Foundation', label: 'Foundations' },
            { id: 'International', label: 'International' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelectedOrganizer(opt.id)}
              className={`w-full text-left px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                selectedOrganizer === opt.id
                  ? 'bg-ink text-white font-semibold'
                  : 'text-ink/70 hover:bg-white/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
