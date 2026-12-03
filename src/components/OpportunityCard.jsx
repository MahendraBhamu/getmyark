import React from 'react';
import { feeLabel, getDaysRemaining } from '../utils/opportunityUtils';
import {
  CATEGORY_LABELS,
  CategoryMark,
  statusForOpportunity,
} from '../utils/categoryMarks';
import { opportunityUrl } from '../utils/seo';
import { trackOpportunityClick } from '../services/opportunityStore';
import { Bookmark, Share2, ExternalLink, Clock } from 'lucide-react';

const CHANNEL_URL = 'https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A';

function buildShareText(item, deadline) {
  const url = `${opportunityUrl(item.id)}?utm_source=whatsapp&utm_medium=share`;
  const fee = item.fee || (item.feeAmount === 0 ? 'Free' : `₹${item.feeAmount}`);
  return (
    `*${item.title}*\n` +
    `Class ${item.gradeRange} · ${fee}\n` +
    `Last date: ${deadline}\n` +
    `Official details: ${url}\n\n` +
    `Daily deadline alerts (free): ${CHANNEL_URL}`
  );
}

export default function OpportunityCard({
  item,
  isBookmarked,
  onToggleBookmark,
  onSelect,
}) {
  const priceLabel = feeLabel(item);
  const deadline = item.scannedDeadline || item.deadline;
  const daysLeft = getDaysRemaining(deadline);
  const status = statusForOpportunity(item, daysLeft);
  const categoryLabel = CATEGORY_LABELS[item.category] || 'Opportunity';
  const closed = !status.open;
  const isFree = priceLabel === 'Free';

  const handleShareWhatsApp = (e) => {
    e.stopPropagation();
    trackOpportunityClick(item.id, 'share');
    if (window.clarity) window.clarity('event', 'share_wa');
    window.open(
      `https://wa.me/?text=${encodeURIComponent(buildShareText(item, deadline))}`,
      '_blank',
      'noopener'
    );
  };

  const handleShareMore = (e) => {
    e.stopPropagation();
    const text = buildShareText(item, deadline);
    if (navigator.share) {
      navigator.share({ title: item.title, text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  const handleApply = (e) => {
    e.stopPropagation();
    trackOpportunityClick(item.id, 'apply');
    if (item.officialUrl) window.open(item.officialUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      onClick={() => onSelect(item)}
      className={`card group relative bg-white border rounded-2xl cursor-pointer overflow-hidden ${
        closed
          ? 'border-ink/6 opacity-75 shadow-none'
          : status.tone === 'urgent'
            ? 'border-ink/10 border-l-4 border-l-rose-500 shadow-[0_2px_8px_rgba(21,36,31,0.05)]'
            : 'border-ink/8 shadow-[0_2px_8px_rgba(21,36,31,0.04)] hover:border-myark/30'
      }`}
    >
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start gap-3">
          <CategoryMark category={item.category} size="lg" />

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {isFree && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/70">
                  Free
                </span>
              )}
              {status.text && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    status.tone === 'urgent'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                      : status.tone === 'soon'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                        : status.tone === 'fresh'
                          ? 'bg-myark-light text-myark'
                          : status.tone === 'closed'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{status.text}</span>
                </span>
              )}
            </div>

            <h3 className="font-display text-[1.06rem] sm:text-xl font-semibold text-ink leading-snug tracking-tight group-hover:text-myark-dark transition-colors line-clamp-2">
              {item.shortTitle || item.title}
            </h3>

            <p className="text-xs font-medium text-ink/50 truncate">
              {categoryLabel} · {item.organizer}
            </p>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(item.id);
            }}
            className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
              isBookmarked
                ? 'bg-myark-light text-myark'
                : 'text-ink/30 hover:text-ink/70 hover:bg-ink/5'
            }`}
            title={isBookmarked ? 'Remove saved' : 'Save for later'}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-myark' : ''}`} />
          </button>
        </div>

        <p className="text-sm text-ink/65 leading-relaxed line-clamp-2">
          {item.prizeSummary || item.prize}
        </p>

        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-paper text-ink/70 font-medium">
            {item.gradeRange}
          </span>
          {!isFree && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-paper text-ink/70 font-medium">
              {priceLabel}
            </span>
          )}
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-paper text-ink/70 font-medium truncate max-w-[200px]">
            {deadline}
          </span>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-ink/6">
          <button
            onClick={handleApply}
            disabled={closed || item.linkStatus === 'broken'}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              closed || item.linkStatus === 'broken'
                ? 'bg-ink/5 text-ink/35 cursor-not-allowed'
                : 'bg-myark text-white hover:bg-myark-dark shadow-[0_2px_8px_rgba(27,87,201,0.25)]'
            }`}
          >
            <span>Open official site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-emerald-50 text-[#0B7A6C] border border-emerald-200/80 hover:bg-emerald-100/70 transition-colors cursor-pointer active:scale-[.97]"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share on WhatsApp</span>
          </button>
          <button
            onClick={handleShareMore}
            className="inline-flex items-center px-2.5 py-2 rounded-full text-xs font-semibold text-ink/55 hover:text-ink hover:bg-ink/5 transition-colors cursor-pointer"
            title="More share options"
          >
            More
          </button>
          {item.lastScannedAt && (
            <span className="ml-auto text-[11px] text-ink/35 hidden sm:inline">
              Checked{' '}
              {new Date(item.lastScannedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              })}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
