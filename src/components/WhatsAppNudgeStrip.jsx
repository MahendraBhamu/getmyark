import React from 'react';
import { MessageCircle, X } from 'lucide-react';

const NUDGE_KEY = 'myark.waNudge';
const WA_NUDGE_URL =
  'https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&utm_medium=nudge_strip';

export function readNudgeState() {
  try {
    return JSON.parse(localStorage.getItem(NUDGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function writeNudgeState(patch) {
  try {
    const next = { ...readNudgeState(), ...patch };
    localStorage.setItem(NUDGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return {};
  }
}

export function canShowNudge(requireEarned = true) {
  const s = readNudgeState();
  if (s.followed) return false;
  if (s.dismissedAt && Date.now() - s.dismissedAt < 14 * 864e5) return false;
  if (requireEarned && (s.listingsOpened || 0) < 2 && !s.savedOne) return false;
  if (document.querySelector('[data-sheet-open], .filters-open')) return false;
  return true;
}

export default function WhatsAppNudgeStrip({ visible, savedClass, onClose }) {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="WhatsApp deadline alerts"
      className="fixed inset-x-0 bottom-0 md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:max-w-xl z-40 px-3 sm:px-0 animate-rise"
    >
      <div className="h-14 rounded-2xl border border-slate-200 bg-white px-4 shadow-lg flex items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-medium text-ink truncate">
          Get {savedClass ? `Class ${savedClass}` : 'Class 1–12'} deadlines on WhatsApp. Free, no spam.
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={WA_NUDGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              writeNudgeState({ followed: true });
              if (window.clarity) window.clarity('event', 'wa_click_nudge');
              onClose();
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#0B7A6C] hover:bg-[#096358] text-white text-xs font-semibold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Follow</span>
          </a>
          <button
            type="button"
            onClick={() => {
              writeNudgeState({ dismissedAt: Date.now() });
              if (window.clarity) window.clarity('event', 'nudge_dismiss');
              onClose();
            }}
            aria-label="Dismiss WhatsApp reminder"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
