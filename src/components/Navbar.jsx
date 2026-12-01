import React from 'react';
import {
  Search,
  Bookmark,
  Plus,
  MessageCircle,
  HeartPulse,
  X,
} from 'lucide-react';

export default function Navbar({
  searchQuery,
  setSearchQuery,
  bookmarksCount,
  onOpenBookmarks,
  onOpenSubmit,
  onOpenChecker,
  onOpenWhatsApp,
  onOpenWellness,
  onOpenAbout,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/8 bg-surface/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          <a href="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/myark-logo.jpg"
              alt=""
              className="w-9 h-9 rounded-xl object-cover"
            />
            <div className="leading-none">
              <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink group-hover:text-myark-dark transition-colors">
                Myark
              </span>
              <span className="block text-[11px] font-medium text-ink/45 mt-0.5">
                Become Remarkable
              </span>
            </div>
          </a>

          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 text-ink/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, class, or prize..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 bg-white/70 hover:bg-white focus:bg-white text-sm text-ink placeholder:text-ink/35 rounded-2xl border border-ink/10 focus:outline-none focus:border-myark/40 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink/35 hover:text-ink cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {onOpenAbout && (
              <a
                href="/about/"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAbout();
                }}
                className="hidden md:inline-flex items-center px-3 py-2 text-xs font-semibold text-ink/70 hover:text-ink hover:bg-white/70 rounded-xl transition-colors"
              >
                About
              </a>
            )}

            <button
              onClick={onOpenWellness}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50/80 rounded-xl transition-colors cursor-pointer"
              title="Student Wellness Corner & Helplines"
            >
              <HeartPulse className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Wellness</span>
            </button>

            <button
              onClick={onOpenWhatsApp}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-ink/70 hover:text-ink hover:bg-white/70 rounded-xl transition-colors cursor-pointer"
              title="WhatsApp Alerts"
            >
              <MessageCircle className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Alerts</span>
            </button>

            <button
              onClick={onOpenChecker}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-ink/70 hover:text-ink hover:bg-white/70 rounded-xl transition-colors cursor-pointer"
            >
              <span>Find by class</span>
            </button>

            <button
              onClick={onOpenBookmarks}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-ink/70 hover:text-ink hover:bg-white/70 rounded-xl transition-colors cursor-pointer"
              title="Saved Opportunities"
            >
              <Bookmark className="w-4 h-4" />
              <span className="hidden sm:inline">Saved</span>
              {bookmarksCount > 0 && (
                <span className="min-w-4 h-4 px-1 bg-myark text-white rounded-md text-[10px] font-bold inline-flex items-center justify-center">
                  {bookmarksCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenSubmit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-ink hover:bg-ink/90 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List event</span>
            </button>
          </div>
        </div>

        <div className="md:hidden pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-ink/35 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search olympiads, scholarships..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white/70 text-sm text-ink placeholder:text-ink/35 rounded-2xl border border-ink/10 focus:outline-none focus:border-myark/40 focus:bg-white"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
