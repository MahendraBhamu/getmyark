import React, { useState } from 'react';
import {
  Search,
  Bookmark,
  Plus,
  MessageCircle,
  HeartPulse,
  X,
  MoreHorizontal,
} from 'lucide-react';

const WA_HEADER_URL =
  'https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&utm_medium=header';

export default function Navbar({
  searchQuery,
  setSearchQuery,
  bookmarksCount,
  onOpenBookmarks,
  onOpenSubmit,
  onOpenChecker,
  onOpenWellness,
  onOpenAbout,
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/8 bg-surface/95 md:bg-surface/85 md:backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          <a href="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/myark-logo.jpg"
              alt="Myark logo"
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
                id="global-search-input"
                type="text"
                placeholder="Search by name, class, or prize... (/)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 bg-white/80 hover:bg-white focus:bg-white text-sm text-ink placeholder:text-ink/35 rounded-2xl border border-ink/10 focus:outline-none focus:border-myark/40 transition-colors"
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

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={onOpenChecker}
              className="hidden lg:inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-semibold text-ink/75 hover:text-ink hover:bg-white/80 rounded-xl transition-colors cursor-pointer"
            >
              <span>Find by class</span>
            </button>

            <button
              onClick={onOpenBookmarks}
              className="relative inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-2 text-xs font-semibold text-ink/75 hover:text-ink hover:bg-white/80 rounded-xl transition-colors cursor-pointer"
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

            <div className="relative hidden md:inline-flex group">
              <a
                href={WA_HEADER_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (window.clarity) window.clarity('event', 'wa_click_header');
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0B7A6C] hover:bg-[#096358] text-white text-xs font-semibold transition-colors active:scale-[.97]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Follow on WhatsApp</span>
              </a>
              <div className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute right-0 top-full mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg text-center z-50">
                <p className="text-[11px] font-semibold text-slate-700 mb-2">
                  Scan for daily deadline alerts
                </p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(WA_HEADER_URL)}`}
                  alt="Myark WhatsApp Channel QR"
                  className="w-32 h-32 mx-auto rounded-lg border border-slate-100"
                  loading="lazy"
                />
              </div>
            </div>

            <button
              onClick={onOpenSubmit}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 h-9 px-3.5 text-xs font-semibold text-white bg-ink hover:bg-ink/90 rounded-lg transition-colors cursor-pointer active:scale-[.97]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List event</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 p-2 text-ink/65 hover:text-ink hover:bg-white/80 rounded-xl transition-colors cursor-pointer"
                aria-label="More options"
                title="More"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {moreOpen && (
                <div
                  className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg z-50"
                  onMouseLeave={() => setMoreOpen(false)}
                >
                  {onOpenAbout && (
                    <a
                      href="/about/"
                      onClick={(e) => {
                        e.preventDefault();
                        setMoreOpen(false);
                        onOpenAbout();
                      }}
                      className="block px-3.5 py-2 text-xs font-semibold text-ink/80 hover:bg-slate-50"
                    >
                      About Myark
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      onOpenWellness();
                    }}
                    className="w-full text-left flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                  >
                    <HeartPulse className="w-3.5 h-3.5" />
                    <span>Student Wellness</span>
                  </button>
                </div>
              )}
            </div>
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
              className="w-full pl-9 pr-4 py-2.5 bg-white text-sm text-ink placeholder:text-ink/35 rounded-2xl border border-ink/10 focus:outline-none focus:border-myark/40"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
