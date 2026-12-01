import React, { useMemo, useState } from 'react';
import { 
  X, 
  Trash2, 
  Bookmark, 
  Printer, 
  Calendar,
  HeartHandshake
} from 'lucide-react';
import { parseDeadlineTimestamp } from '../utils/opportunityUtils';

const STATUS_OPTIONS = ['Saved', 'Applying', 'Applied', 'Result'];
const STATUS_KEY = 'myark_bookmark_statuses';

function getPaceAssessment(items) {
  if (!items || items.length === 0) return null;

  const monthCounts = new Map();
  for (const item of items) {
    const ts = parseDeadlineTimestamp(item.deadline);
    if (!Number.isFinite(ts)) continue;
    const d = new Date(ts);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
    const entry = monthCounts.get(key) || { count: 0, label };
    entry.count += 1;
    monthCounts.set(key, entry);
  }

  let peakMonth = null;
  for (const entry of monthCounts.values()) {
    if (!peakMonth || entry.count > peakMonth.count) {
      peakMonth = entry;
    }
  }

  if (peakMonth && peakMonth.count >= 3) {
    return {
      level: 'warn',
      title: `Busy month ahead: ${peakMonth.count} deadlines in ${peakMonth.label}`,
      message:
        'Try prioritizing your top 2–3 goals this month and keeping time for 8 hours of sleep and outdoor play.',
    };
  }

  if (items.length >= 5) {
    return {
      level: 'warn',
      title: `${items.length} opportunities in your shortlist`,
      message:
        'A focused list prevents burnout. Pick the 2–3 that match your curiosity best.',
    };
  }

  return {
    level: 'ok',
    title: 'Healthy pace',
    message: 'Balanced shortlist — remember to keep rest days between deadlines.',
  };
}

export default function BookmarksDrawer({
  isOpen,
  onClose,
  bookmarkedItems,
  onRemoveBookmark,
  onClearAll,
  onSelect,
  onOpenWellness,
}) {
  const [statuses, setStatuses] = useState(() => {
    try {
      const saved = localStorage.getItem(STATUS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const pace = useMemo(() => getPaceAssessment(bookmarkedItems), [bookmarkedItems]);

  if (!isOpen) return null;

  const updateStatus = (id, status) => {
    const next = { ...statuses, [id]: status };
    setStatuses(next);
    try {
      localStorage.setItem(STATUS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end animate-fade-in">
      <div 
        className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl border-l border-slate-200 animate-slide-left"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-myark-light text-myark rounded-lg">
              <Bookmark className="w-5 h-5 fill-myark" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Saved Opportunities ({bookmarkedItems.length})
              </h3>
              <p className="text-xs text-slate-500">
                Your personal student application shortlist
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Healthy Pace Banner */}
        {pace && (
          <div
            className={`mx-4 mt-3 p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              pace.level === 'warn'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900'
            }`}
          >
            <HeartHandshake
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                pace.level === 'warn' ? 'text-amber-600' : 'text-emerald-600'
              }`}
            />
            <div className="flex-1 space-y-1">
              <div className="font-bold">{pace.title}</div>
              <p className="text-[11px] leading-relaxed opacity-85">{pace.message}</p>
              {onOpenWellness && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWellness();
                  }}
                  className="text-[11px] font-bold underline underline-offset-2 cursor-pointer"
                >
                  Open Wellness Corner
                </button>
              )}
            </div>
          </div>
        )}

        {/* Saved List Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {bookmarkedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
              <Bookmark className="w-12 h-12 stroke-[1.5] text-slate-300" />
              <div className="font-bold text-slate-700 text-sm">No saved opportunities yet</div>
              <p className="text-xs max-w-xs">
                Click the bookmark icon on any competition or scholarship card to build your personalized deadline tracker.
              </p>
            </div>
          ) : (
            bookmarkedItems.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="p-3.5 bg-slate-50 hover:bg-myark-light/40 rounded-xl border border-slate-200 hover:border-myark-border transition-all cursor-pointer group space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-myark bg-myark-light px-2 py-0.5 rounded">
                    {item.gradeRange}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveBookmark(item.id);
                    }}
                    className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h4 className="text-sm font-bold text-slate-900 group-hover:text-myark transition-colors line-clamp-1">
                  {item.title}
                </h4>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/60">
                  <span className="flex items-center gap-1 text-[11px]">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {item.deadline}
                  </span>
                  <span className="font-bold text-slate-700">
                    {item.feeAmount === 0 ? 'Free' : `₹${item.feeAmount}`}
                  </span>
                </div>

                {/* Application Progress Tracker */}
                <div
                  className="flex items-center gap-1 pt-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {STATUS_OPTIONS.map((st) => {
                    const current = statuses[item.id] || 'Saved';
                    const active = current === st;
                    return (
                      <button
                        key={st}
                        onClick={() => updateStatus(item.id, st)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-myark text-white'
                            : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer Actions */}
        {bookmarkedItems.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-2">
            <button
              onClick={handlePrint}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save Checklist as PDF
            </button>

            <button
              onClick={onClearAll}
              className="w-full py-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer text-center"
            >
              Clear All Saved
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
