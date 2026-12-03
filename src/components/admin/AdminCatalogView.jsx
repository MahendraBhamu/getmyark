import React, { useState, useMemo } from 'react';
import categoriesMeta from '../../data/categories.json';

const CATEGORY_LIST = Object.entries(categoriesMeta).map(([id, meta]) => ({
  id,
  label: meta.name || id,
}));
import {
  isOpportunityClosingSoon,
  isOpportunityExpired,
  getSafeHostname,
} from '../../utils/opportunityUtils';
import {
  Search,
  Lightbulb,
  Pencil,
  Trash2,
  ExternalLink,
  Star,
  Plus,
  Download,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Sparkles,
} from 'lucide-react';

export default function AdminCatalogView({
  mode = 'catalog', // 'catalog' | 'links' | 'featured'
  opportunities,
  pendingCount,
  autoSync,
  onToggleAutoSync,
  onEdit,
  onCreate,
  onDelete,
  onToggleFeatured,
  onExportJson,
  onGoModeration,
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [quickFilter, setQuickFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const insights = useMemo(() => {
    const closingSoon = opportunities.filter((o) => isOpportunityClosingSoon(o)).length;
    const expired = opportunities.filter((o) => isOpportunityExpired(o)).length;
    const broken = opportunities.filter(
      (o) => o.linkStatus === 'broken' || !o.officialUrl || !o.officialUrl.startsWith('http')
    ).length;
    return { closingSoon, expired, broken };
  }, [opportunities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = opportunities.filter((o) => {
      if (mode === 'featured' && !o.featured) return false;
      if (mode === 'links') {
        const isIssue =
          o.linkStatus === 'broken' ||
          !o.officialUrl ||
          !o.officialUrl.startsWith('http') ||
          isOpportunityExpired(o);
        if (quickFilter === 'issues' && !isIssue) return false;
      }
      if (quickFilter === 'closing' && !isOpportunityClosingSoon(o)) return false;
      if (quickFilter === 'broken') {
        const bad =
          o.linkStatus === 'broken' || !o.officialUrl || !o.officialUrl.startsWith('http');
        if (!bad) return false;
      }
      if (catFilter !== 'all' && o.category !== catFilter) return false;
      if (!q) return true;
      return (
        o.title?.toLowerCase().includes(q) ||
        o.organizer?.toLowerCase().includes(q) ||
        o.id?.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'views') {
      list = [...list].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    } else if (sortBy === 'clicks') {
      list = [...list].sort((a, b) => (b.applyClickCount || 0) - (a.applyClickCount || 0));
    } else if (sortBy === 'title') {
      list = [...list].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }
    return list;
  }, [opportunities, mode, search, catFilter, sortBy, quickFilter]);

  const pageTitle =
    mode === 'links'
      ? 'Link health'
      : mode === 'featured'
      ? 'Featured picks'
      : 'Merge & match';

  return (
    <div className="space-y-6">
      {/* Top Header Row matching Screenshot 1 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
          {pageTitle}
        </h1>

        <div className="flex items-center gap-2.5">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="bg-[#F4F4F8] border border-[#E5E5EE] rounded-lg px-3 py-1.5 text-xs font-medium text-[#0F1A33] focus:outline-none focus:border-[#0F1A33]/40 cursor-pointer"
          >
            <option value="all">All categories ({opportunities.length})</option>
            {CATEGORY_LIST.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <button
            onClick={onCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add opportunity
          </button>
        </div>
      </div>

      {/* Search + Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#8C869B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, organizer, or slug..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5E5EE] text-xs text-[#0F1A33] placeholder:text-[#9A94A8] focus:outline-none focus:border-[#10B981] bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          {quickFilter !== 'all' && (
            <button
              onClick={() => setQuickFilter('all')}
              className="px-2.5 py-1.5 rounded-lg bg-[#F4F4F8] text-[11px] font-semibold text-[#1B57C9] hover:bg-[#EAEAF2] cursor-pointer"
            >
              Clear filter: {quickFilter} ×
            </button>
          )}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-[#E5E5EE] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#4A4259] focus:outline-none cursor-pointer"
          >
            <option value="default">Sort: Default</option>
            <option value="views">Sort: Most viewed</option>
            <option value="clicks">Sort: Most clicks</option>
            <option value="title">Sort: A–Z</option>
          </select>
        </div>
      </div>

      {/* Section Header + Review opportunities popover (Screenshot 1) */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#6B667A]" />
          <h2 className="text-[14px] font-semibold text-[#0F1A33] font-sans">
            Listings in catalog
          </h2>
          <span className="text-xs text-[#8C869B] tabular-nums">({filtered.length})</span>
        </div>

        <div className="relative">
          <button
            onClick={() => setReviewOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E2EA] bg-white hover:bg-[#F8F8FA] text-xs font-medium text-[#0F1A33] cursor-pointer transition-colors"
          >
            <Lightbulb className="w-3.5 h-3.5 text-[#6B667A]" />
            Review opportunities
          </button>

          {reviewOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E5E5EE] rounded-xl shadow-[0_10px_30px_rgba(37,12,59,0.12)] p-3 z-20 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C869B]">
                Catalog Diagnostics
              </p>
              <button
                onClick={() => {
                  setQuickFilter('closing');
                  setReviewOpen(false);
                }}
                className="w-full flex items-center justify-between text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F8F8FA] text-xs text-[#0F1A33] cursor-pointer"
              >
                <span>Closing soon</span>
                <span className="font-semibold text-[#1B57C9] tabular-nums">
                  {insights.closingSoon}
                </span>
              </button>
              <button
                onClick={() => {
                  setQuickFilter('broken');
                  setReviewOpen(false);
                }}
                className="w-full flex items-center justify-between text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F8F8FA] text-xs text-[#0F1A33] cursor-pointer"
              >
                <span>Broken or missing URLs</span>
                <span className="font-semibold text-amber-600 tabular-nums">
                  {insights.broken}
                </span>
              </button>
              <button
                onClick={() => {
                  setReviewOpen(false);
                  onGoModeration();
                }}
                className="w-full flex items-center justify-between text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F8F8FA] text-xs text-[#0F1A33] cursor-pointer"
              >
                <span>Pending moderation</span>
                <span className="font-semibold text-[#1343A0] tabular-nums">
                  {pendingCount}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stacked Listing Cards (Screenshot 1) */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="border border-[#EAEAEF] rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#0F1A33]">
              No matching opportunities found
            </p>
            <p className="text-xs text-[#6B667A] mt-1">
              Try clearing your search or filters, or add a new opportunity to the catalog.
            </p>
          </div>
        ) : (
          filtered.slice(0, 60).map((item) => {
            const closing = isOpportunityClosingSoon(item);
            const expired = isOpportunityExpired(item);
            const brokenUrl =
              item.linkStatus === 'broken' ||
              !item.officialUrl ||
              !item.officialUrl.startsWith('http');
            const catObj = CATEGORY_LIST.find((c) => c.id === item.category);
            const host = getSafeHostname(item.officialUrl);

            return (
              <div
                key={item.id}
                className="group border border-[#EAEAEF] hover:border-[#10B981] rounded-xl px-4 py-3 bg-white transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {/* Left thumbnail + details */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 h-11 rounded-lg bg-[#F6F8FC] border border-[#EAEAEF] flex flex-col items-center justify-center shrink-0 px-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F1A33] truncate max-w-full">
                      {(catObj?.label || item.category || 'OPP').slice(0, 5)}
                    </span>
                    <span className="text-[9px] text-[#6B667A] tabular-nums">
                      {item.feeAmount === 0 ? 'Free' : `₹${item.feeAmount}`}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onEdit(item)}
                        className="text-[13.5px] font-semibold text-[#0F1A33] hover:text-[#1B57C9] truncate text-left cursor-pointer"
                      >
                        {item.title}
                      </button>
                      {item.featured && (
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#6B667A] mt-0.5">
                      <span>{item.organizer || 'Verified Organizer'}</span>
                      <span>·</span>
                      <span>{item.gradeRange || 'All Grades'}</span>
                      {item.deadline && (
                        <>
                          <span>·</span>
                          <span>Due {item.deadline}</span>
                        </>
                      )}
                      {host && (
                        <>
                          <span>·</span>
                          <span className="text-[#8C869B]">{host}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right status pills + action icons */}
                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {brokenUrl ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/70">
                        <AlertTriangle className="w-3 h-3" />
                        Broken link
                      </span>
                    ) : expired ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                        Expired
                      </span>
                    ) : closing ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FFF1F2] text-[#E11D48]">
                        Closing soon
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#E8EFFC] text-[#1343A0]">
                        <CheckCircle2 className="w-3 h-3" />
                        Fully managed
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onToggleFeatured(item)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        item.featured
                          ? 'text-amber-500 bg-amber-50'
                          : 'text-[#8C869B] hover:text-[#0F1A33] hover:bg-[#F4F4F8]'
                      }`}
                      title={item.featured ? 'Remove from featured' : 'Mark as featured'}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    {item.officialUrl && (
                      <a
                        href={item.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-[#8C869B] hover:text-[#0F1A33] hover:bg-[#F4F4F8] transition-colors"
                        title="Open official URL"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => onEdit(item)}
                      className="p-1.5 rounded-lg text-[#8C869B] hover:text-[#0F1A33] hover:bg-[#F4F4F8] transition-colors cursor-pointer"
                      title="Edit opportunity"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === item.id ? (
                      <button
                        onClick={() => {
                          onDelete(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 rounded-md bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 rounded-lg text-[#8C869B] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete opportunity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Callout Card matching "List on Booking.com" in Screenshot 1 */}
      <div className="border border-[#EAEAEF] rounded-xl px-5 py-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#F6F8FC] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#0F1A33]" />
          </div>
          <div>
            <h3 className="text-[13.5px] font-semibold text-[#0F1A33] font-sans">
              Publish catalog snapshot
            </h3>
            <p className="text-xs text-[#6B667A] mt-0.5">
              Export your verified opportunities as JSON to commit to <code className="text-[#0F1A33]">src/data/opportunities.json</code> or sync with SEO pages.
            </p>
          </div>
        </div>
        <button
          onClick={onExportJson}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Export JSON
        </button>
      </div>

      {/* Bottom Sync Toggle Row matching Screenshot 1 */}
      <div className="pt-2 border-t border-[#F0F0F5] flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={autoSync}
          onClick={onToggleAutoSync}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
            autoSync ? 'bg-[#10B981]' : 'bg-[#D1D5DB]'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
              autoSync ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#0F1A33]">Sync</span>
          <span className="text-[#6B667A]">
            Automatically persist catalog edits to local store and sync with backend API when connected.
          </span>
        </div>
      </div>
    </div>
  );
}
