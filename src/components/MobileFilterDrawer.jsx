import React from 'react';
import { classOrdinal } from '../utils/opportunityUtils';
import { CategoryMark } from '../utils/categoryMarks';
import { 
  X, 
  RotateCcw, 
  Filter,
  Layers,
} from 'lucide-react';

export default function MobileFilterDrawer({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  setSelectedCategory,
  selectedGrade,
  setSelectedGrade,
  selectedFee,
  setSelectedFee,
  selectedMode,
  setSelectedMode,
  selectedOrganizer,
  setSelectedOrganizer,
  categoryCounts,
  onResetFilters,
  totalResults
}) {
  if (!isOpen) return null;

  const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  return (
    <div className="fixed inset-0 z-50 lg:hidden bg-slate-900/60 backdrop-blur-2xs flex flex-col justify-end animate-fade-in">
      <div 
        className="bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Drawer Drag Bar & Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-myark" />
            <h3 className="text-base font-extrabold text-slate-900">
              Filter Competitions
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onResetFilters}
              className="text-xs font-bold text-rose-600 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Filters Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-sm">
          
          {/* Class / Grade Filter */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
              Select Student Class
            </label>
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => setSelectedGrade('all')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedGrade === 'all'
                    ? 'bg-myark text-white shadow-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-700'
                }`}
              >
                All Classes
              </button>
              {grades.map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGrade(selectedGrade === g ? 'all' : g)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedGrade === g
                      ? 'bg-myark text-white shadow-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-700'
                  }`}
                >
                  {classOrdinal(g)}
                </button>
              ))}
            </div>
          </div>

          {/* Discipline / Category */}
          <div className="pt-2 border-t border-ink/8">
            <label className="text-[12px] font-semibold uppercase tracking-[0.06em] text-ink/40 block mb-2.5">
              Category / Discipline
            </label>
            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-myark-light text-myark-dark border border-myark-border/70'
                    : 'text-ink/70 bg-paper/80 border border-transparent'
                }`}
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white text-myark shrink-0">
                  <Layers className="w-3.5 h-3.5" />
                </span>
                <span className="flex-1 text-left">All Disciplines</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-ink/45">
                  {categoryCounts.all || 0}
                </span>
              </button>

              {Object.entries(categories).map(([k, v]) => {
                const isSelected = selectedCategory === k;
                return (
                  <button
                    key={k}
                    onClick={() => setSelectedCategory(isSelected ? 'all' : k)}
                    className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      isSelected
                        ? 'bg-myark-light text-myark-dark border border-myark-border/70'
                        : 'text-ink/70 bg-paper/80 border border-transparent'
                    }`}
                  >
                    <CategoryMark category={k} size="sm" className="bg-white" />
                    <span className="flex-1 text-left truncate">{v.name.split('&')[0].trim()}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-ink/45 shrink-0">
                      {categoryCounts[k] || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Entry Fee Filter */}
          <div className="pt-2 border-t border-slate-100">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Entry Fee
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'all', label: 'All Contests' },
                { id: 'free', label: 'Free (₹0 Fee)' },
                { id: 'nominal', label: 'Nominal (≤ ₹250)' },
                { id: 'paid', label: 'Paid Entry' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFee(f.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border cursor-pointer ${
                    selectedFee === f.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mode */}
          <div className="pt-2 border-t border-slate-100">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Format / Mode
            </label>
            <div className="flex gap-2">
              {[
                { id: 'all', label: 'All Modes' },
                { id: 'online', label: 'Online / Remote' },
                { id: 'offline', label: 'In-Person' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMode(m.id)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold text-center border cursor-pointer ${
                    selectedMode === m.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Organizer Type */}
          <div className="pt-2 border-t border-slate-100">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Organizing Body
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'all', label: 'All Organizers' },
                { id: 'Government', label: 'Govt of India' },
                { id: 'Autonomous/Academic', label: 'Academic (HBCSE)' },
                { id: 'Private/Foundation', label: 'Foundations (Tata/SOF)' },
                { id: 'International', label: 'International' },
              ].map((org) => (
                <button
                  key={org.id}
                  onClick={() => setSelectedOrganizer(org.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border cursor-pointer ${
                    selectedOrganizer === org.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {org.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Drawer Sticky Bottom CTA */}
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-myark hover:bg-myark-dark active:scale-98 text-white font-bold text-sm shadow-md shadow-myark/20 transition-all cursor-pointer"
          >
            Show {totalResults} Opportunities
          </button>
        </div>

      </div>
    </div>
  );
}
