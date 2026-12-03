import React, { useRef } from 'react';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { HeroCategoryIllustration } from '../utils/heroCategoryIllustrations';

const CATEGORIES = [
  { id: 'all', label: 'Everything' },
  { id: 'olympiads', label: 'Olympiads' },
  { id: 'scholarships', label: 'Scholarships' },
  { id: 'tech_science', label: 'Tech & fairs' },
  { id: 'debate_mun', label: 'Debate & MUN' },
  { id: 'creative_writing', label: 'Writing & art' },
  { id: 'film_auditions', label: 'Film & media' },
  { id: 'dance_arts', label: 'Dance' },
  { id: 'music_theatre', label: 'Music' },
  { id: 'foreign_exchanges', label: 'Exchanges' },
  { id: 'sports_wellness', label: 'Sports & health' },
];

const QUICK_CLASSES = [
  { label: 'Class 1–5', grade: 4 },
  { label: 'Class 6–8', grade: 7 },
  { label: 'Class 9–10', grade: 9 },
  { label: 'Class 11–12', grade: 11 },
];

export default function Hero({
  totalCount,
  deadlines14Count = 0,
  selectedCategory,
  setSelectedCategory,
  selectedGrade = 'all',
  onSelectGrade,
  onOpenChecker,
  categoryCounts = {},
  spotlightItems = [],
  onSelectOpportunity,
}) {
  const remembersClass = selectedGrade !== 'all';
  const railRef = useRef(null);

  const scrollRail = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  return (
    <section className="relative bg-white border-b border-ink/8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-12 pb-6 sm:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Human Copy + 1-Tap Class Chips */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-surface border border-ink/10 text-[11px] sm:text-xs font-semibold text-ink/70">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>Updated daily from official circulars · Classes 1–12</span>
            </div>

            <h1 className="font-display text-[1.75rem] sm:text-5xl font-semibold tracking-tight text-ink leading-[1.12]">
              Helping school students discover Olympiads, scholarships, and{' '}
              <span className="text-myark">national stages.</span>
            </h1>

            <p className="animate-rise-late text-sm sm:text-lg text-ink/60 leading-relaxed max-w-xl">
              {remembersClass
                ? `Showing Class ${selectedGrade} · ${totalCount} open listings with clear eligibility and direct official links.`
                : `Browse ${totalCount} school competitions, govt scholarships, and sports trials across India. No ads, no middlemen.`}
            </p>
            {deadlines14Count > 0 && (
              <p className="text-xs font-semibold text-[#0B7A6C]">
                {deadlines14Count} {deadlines14Count === 1 ? 'deadline' : 'deadlines'} in the next 14 days
              </p>
            )}

            {/* 1-Tap Class Quick Selector */}
            {onSelectGrade && (
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none pt-0.5 pb-0.5">
                <span className="text-[11px] sm:text-xs font-semibold text-ink/45 shrink-0 mr-0.5">
                  Class:
                </span>
                {QUICK_CLASSES.map((qc) => {
                  const isActive =
                    (qc.grade === 4 && selectedGrade >= 1 && selectedGrade <= 5) ||
                    (qc.grade === 7 && selectedGrade >= 6 && selectedGrade <= 8) ||
                    (qc.grade === 9 && selectedGrade >= 9 && selectedGrade <= 10) ||
                    (qc.grade === 11 && selectedGrade >= 11 && selectedGrade <= 12);
                  return (
                    <button
                      key={qc.label}
                      type="button"
                      onClick={() => onSelectGrade(isActive ? 'all' : qc.grade)}
                      className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-ink text-white border-ink'
                          : 'bg-surface text-ink/70 border-ink/10 hover:border-myark/40 hover:text-ink'
                      }`}
                    >
                      {qc.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="animate-rise-late flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                onClick={onOpenChecker}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-myark hover:bg-myark-dark text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <span>{remembersClass ? `Change Class (${selectedGrade})` : 'Find by exact class'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#explore-section"
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold text-ink/70 hover:text-ink hover:bg-surface transition-colors"
              >
                {remembersClass ? 'See matching list' : 'Browse all open'}
              </a>
            </div>
          </div>

          {/* Right: Live Weekly Spotlight (desktop; mobile uses compact strip above grid) */}
          {spotlightItems.length > 0 && (
            <div className="hidden lg:block lg:col-span-5">
              <div className="rounded-3xl bg-surface border border-ink/10 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-myark">
                    <Sparkles className="w-3.5 h-3.5" />
                    This Week&apos;s Spotlight
                  </span>
                  <span className="text-[11px] font-medium text-ink/45">Official links</span>
                </div>

                <div className="space-y-2.5">
                  {spotlightItems.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectOpportunity && onSelectOpportunity(item)}
                      className="w-full text-left p-3.5 rounded-2xl bg-white border border-ink/8 hover:border-myark/40 hover:shadow-xs transition-all cursor-pointer group flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="text-sm font-bold text-ink group-hover:text-myark transition-colors line-clamp-2">
                          {item.shortTitle || item.title}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-ink/55">
                          <span className="font-semibold text-ink/70">{item.gradeRange}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <Calendar className="w-3 h-3 shrink-0" />
                            {item.deadline}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                        {item.feeAmount === 0 ? 'Free' : `₹${item.feeAmount}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Illustrated Category Cards Strip with Live Counts */}
        <div className="relative mt-6 sm:mt-9 pt-5 sm:pt-6 border-t border-ink/10">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll categories left"
            className="hidden lg:flex items-center justify-center w-10 h-10 rounded-full bg-white border border-ink/10 shadow-sm text-ink/70 hover:text-ink absolute left-0 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <nav
            ref={railRef}
            aria-label="Categories"
            className="animate-rise-late rail flex items-stretch gap-2.5 sm:gap-3 overflow-x-auto scrollbar-none pb-2 lg:px-12"
          >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = cat.id === 'all' ? totalCount : categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(active && cat.id !== 'all' ? 'all' : cat.id)}
                className={`group relative overflow-hidden shrink-0 w-[104px] sm:w-[136px] pt-3 pb-2.5 px-2 sm:px-2.5 rounded-2xl flex flex-col items-center justify-between gap-1 sm:gap-1.5 transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#E2EEFF] border-myark ring-2 ring-myark/20 shadow-sm -translate-y-0.5'
                    : 'bg-[#F2F7FF] border-ink/8 hover:border-myark/35 hover:bg-[#EBF3FF] hover:-translate-y-0.5'
                }`}
              >
                <div className="text-center">
                  <span className="block text-xs sm:text-[13px] font-bold text-ink leading-tight">
                    {cat.label}
                  </span>
                  {typeof count === 'number' && (
                    <span className="block text-[10px] sm:text-[11px] font-medium text-ink/45 mt-0.5">
                      {count} open
                    </span>
                  )}
                </div>
                <div className="transition-transform duration-200 group-hover:scale-105 scale-[0.82] sm:scale-100 -my-1 sm:my-0">
                  <HeroCategoryIllustration category={cat.id} />
                </div>
              </button>
            );
          })}
          </nav>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll categories right"
            className="hidden lg:flex items-center justify-center w-10 h-10 rounded-full bg-white border border-ink/10 shadow-sm text-ink/70 hover:text-ink absolute right-0 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
