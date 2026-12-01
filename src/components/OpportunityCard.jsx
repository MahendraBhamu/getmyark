import React from 'react';
import { feeLabel, getDaysRemaining } from '../utils/opportunityUtils';
import {
  CATEGORY_LABELS,
  CategoryMark,
  statusForOpportunity,
} from '../utils/categoryMarks';
import { opportunityUrl } from '../utils/seo';
import { trackOpportunityClick } from '../services/opportunityStore';
import { Bookmark, Share2, ExternalLink } from 'lucide-react';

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
    const shareText = `For school students: *${item.title}*\nClass: ${item.gradeRange}\nFee: ${priceLabel}\nDeadline: ${deadline}\nMyark page: ${opportunityUrl(item.id)}\nOfficial link: ${item.officialUrl}`;
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`,
      '_blank'
    );
  };

  const handleApply = (e) => {
    e.stopPropagation();
    trackOpportunityClick(item.id, 'apply');
    if (item.officialUrl) window.open(item.officialUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      onClick={() => onSelect(item)}
      className={`group relative bg-white border rounded-2xl transition-all duration-200 cursor-pointer overflow-hidden ${
        closed
          ? 'border-ink/6 opacity-75 shadow-none'
          : 'border-ink/8 shadow-[0_3px_10px_rgba(21,36,31,0.06)] hover:shadow-[0_8px_22px_rgba(21,36,31,0.1)] hover:border-ink/14'
      }`}
    >
      <div className="p-5 sm:p-5 space-y-3.5">
        <div className="flex items-start gap-3">
          <CategoryMark category={item.category} size="lg" />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-myark-light text-myark">
                {categoryLabel}
              </span>
              {item.organizerType === 'Government' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-ink/5 text-ink/60">
                  Government
                </span>
              )}
              {isFree && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-100">
                  Free
                </span>
              )}
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  status.tone === 'urgent'
                    ? 'bg-rose-50 text-rose-700 border border-rose-100'
                    : status.tone === 'open'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                      : status.tone === 'fresh'
                        ? 'bg-myark-light text-myark'
                        : 'bg-ink/5 text-ink/45'
                }`}
              >
                {status.text}
              </span>
            </div>

            <h3 className="font-display text-[1.12rem] sm:text-xl font-semibold text-ink leading-snug tracking-tight group-hover:text-myark-dark transition-colors line-clamp-2">
              {item.shortTitle || item.title}
            </h3>
            <p className="text-sm text-ink/50 truncate">{item.organizer}</p>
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-ink/55 hover:text-ink hover:bg-ink/5 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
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
