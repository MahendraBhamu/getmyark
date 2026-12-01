import React from 'react';
import { 
  GraduationCap, 
  Trophy, 
  Cpu, 
  Mic, 
  Video, 
  Sparkles, 
  Music, 
  Palette, 
  Globe, 
  Layers, 
  Filter, 
  RotateCcw,
  Check
} from 'lucide-react';

const ICON_MAP = {
  GraduationCap,
  Trophy,
  Cpu,
  Mic,
  Video,
  Sparkles,
  Music,
  Palette,
  Globe
};

export default function FiltersBar({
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
  sortBy,
  setSortBy,
  categoryCounts,
  filteredCount,
  onResetFilters,
  hasActiveFilters
}) {
  const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  return (
    <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-3">
        
        {/* Category Horizontal Scroll Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-semibold">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shrink-0 transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Categories</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              selectedCategory === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {categoryCounts.all || 0}
            </span>
          </button>

          {Object.entries(categories).map(([catKey, catData]) => {
            const Icon = ICON_MAP[catData.icon] || Trophy;
            const isSelected = selectedCategory === catKey;
            const count = categoryCounts[catKey] || 0;

            return (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(catKey)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{catData.name.split('&')[0].trim()}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grades & Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 text-xs">
          
          {/* Class / Grade Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-slate-500 font-semibold uppercase tracking-wider text-[11px] shrink-0 mr-1">
              Filter by Class:
            </span>
            <button
              onClick={() => setSelectedGrade('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                selectedGrade === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Classes
            </button>
            {grades.map((grade) => (
              <button
                key={grade}
                onClick={() => setSelectedGrade(grade)}
                className={`px-2 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                  selectedGrade === grade
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {grade}th
              </button>
            ))}
          </div>

          {/* Secondary Dropdowns & Sort */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Fee Filter */}
            <select
              value={selectedFee}
              onChange={(e) => setSelectedFee(e.target.value)}
              aria-label="Filter by Fee"
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">Fee: All</option>
              <option value="free">Free Only (₹0)</option>
              <option value="nominal">Nominal (≤₹250)</option>
              <option value="paid">Paid Entry</option>
            </select>

            {/* Mode Filter */}
            <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value)}
              aria-label="Filter by Mode"
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer hidden md:block"
            >
              <option value="all">Mode: All</option>
              <option value="online">Online / Remote</option>
              <option value="offline">In-Person Centers</option>
            </select>

            {/* Organizer Type */}
            <select
              value={selectedOrganizer}
              onChange={(e) => setSelectedOrganizer(e.target.value)}
              aria-label="Filter by Organizer"
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer hidden lg:block"
            >
              <option value="all">Organizer: All</option>
              <option value="Government">Govt of India</option>
              <option value="Autonomous/Academic">Academic/HBCSE</option>
              <option value="Private/Foundation">Foundations (Tata/SOF)</option>
              <option value="International">International (Harvard/USA)</option>
            </select>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort opportunities by"
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="deadline">Upcoming Deadline</option>
              <option value="title">A to Z</option>
            </select>

            {/* Reset Button */}
            {hasActiveFilters && (
              <button
                onClick={onResetFilters}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors cursor-pointer"
                title="Reset all filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

        </div>

        {/* Results summary pill */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium pt-1">
          <div>
            Showing <span className="font-bold text-slate-800">{filteredCount}</span> opportunities
            {selectedGrade !== 'all' && <span> for <span className="text-indigo-600 font-bold">Class {selectedGrade}</span></span>}
            {selectedCategory !== 'all' && <span> in <span className="text-indigo-600 font-bold">{categories[selectedCategory]?.name}</span></span>}
          </div>
          <div className="hidden sm:block">
            Tip: Click on any opportunity to view the step-by-step application pipeline.
          </div>
        </div>

      </div>
    </div>
  );
}
