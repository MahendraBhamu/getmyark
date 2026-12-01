import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { CategoryGlyph } from '../utils/categoryMarks';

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

export default function Hero({
  totalCount,
  selectedCategory,
  setSelectedCategory,
  selectedGrade = 'all',
  onOpenChecker,
}) {
  const remembersClass = selectedGrade !== 'all';

  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        aria-hidden="true"
      >
        <div className="absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-myark/10 blur-3xl" />
        <div className="absolute top-28 -right-16 h-56 w-56 rounded-full bg-myark-subtle/60 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 sm:pb-10">
        <div className="max-w-3xl space-y-5">
          <div className="animate-rise space-y-2">
            <p className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-myark">
              Myark
            </p>
            <p className="text-sm sm:text-base font-semibold tracking-[0.04em] text-myark/80">
              Become Remarkable
            </p>
          </div>

          <h1 className="animate-rise-delay font-display text-[2.15rem] sm:text-5xl lg:text-[3.25rem] font-semibold tracking-tight text-ink leading-[1.08]">
            Find the next olympiad, scholarship, or stage — before the deadline.
          </h1>

          <p className="animate-rise-late text-base sm:text-lg text-ink/60 leading-relaxed max-w-xl">
            {remembersClass
              ? `Showing Class ${selectedGrade} · ${totalCount} open listings with class fit and official apply links.`
              : `${totalCount} olympiads, scholarships, debates, arts, and exchanges for Classes 1–12 — class fit, real deadlines, official links.`}
          </p>

          <div className="animate-rise-late flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={onOpenChecker}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-myark hover:bg-myark-dark text-white text-sm font-semibold shadow-[0_3px_10px_rgba(27,87,201,0.28)] transition-colors cursor-pointer"
            >
              <span>{remembersClass ? 'Change class' : 'Filter by class'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#explore-section"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-semibold text-ink/70 hover:text-ink hover:bg-white/70 transition-colors"
            >
              {remembersClass ? 'See matching list' : 'Browse open now'}
            </a>
          </div>
        </div>

        <nav
          aria-label="Categories"
          className="animate-rise-late mt-10 pt-6 border-t border-ink/10 flex items-center gap-2 overflow-x-auto scrollbar-none pb-1"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(active && cat.id !== 'all' ? 'all' : cat.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 pl-2.5 pr-3.5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'bg-ink text-white border-ink shadow-[0_3px_8px_rgba(15,26,51,0.18)]'
                    : 'bg-white/90 text-ink/65 border-ink/8 hover:border-ink/18 hover:text-ink hover:bg-white'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
                    active ? 'bg-white/15 text-white' : 'bg-myark-light text-myark'
                  }`}
                >
                  {cat.id === 'all' ? (
                    <Layers className="w-3.5 h-3.5" />
                  ) : (
                    <CategoryGlyph category={cat.id} />
                  )}
                </span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
