import React, { useState, useMemo } from 'react';
import {
  Check,
  X,
  ExternalLink,
  Pencil,
  Bot,
  Users,
  Plus,
  CheckSquare,
} from 'lucide-react';

export default function AdminModerationView({
  mode = 'queue', // 'queue' | 'scan' | 'community'
  pending,
  onApprove,
  onReject,
  onEditBeforeApprove,
  onBulkApprove,
  onBulkReject,
  onCreateNew,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [confidenceFilter, setConfidenceFilter] = useState('all');

  const items = useMemo(() => {
    return pending.filter((p) => {
      if (mode === 'scan' && !p.fromScan) return false;
      if (mode === 'community' && p.fromScan) return false;
      if (confidenceFilter !== 'all') {
        const conf = (p.confidence || 'medium').toLowerCase();
        if (conf !== confidenceFilter) return false;
      }
      return true;
    });
  }, [pending, mode, confidenceFilter]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === items.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i.id));
    }
  };

  const pageTitle =
    mode === 'scan'
      ? 'Scan discoveries'
      : mode === 'community'
      ? 'Community submissions'
      : 'Pending queue';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
            {pageTitle}
          </h1>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#E8EFFC] text-[#1343A0] tabular-nums">
            {items.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={confidenceFilter}
            onChange={(e) => setConfidenceFilter(e.target.value)}
            className="bg-[#F4F4F8] border border-[#E5E5EE] rounded-lg px-3 py-1.5 text-xs font-medium text-[#0F1A33] focus:outline-none cursor-pointer"
          >
            <option value="all">All confidence</option>
            <option value="high">High confidence</option>
            <option value="medium">Medium confidence</option>
            <option value="low">Low confidence</option>
          </select>
        </div>
      </div>

      {/* Bulk action bar */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#F8F8FA] border border-[#EAEAEF]">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F1A33] cursor-pointer">
            <input
              type="checkbox"
              checked={items.length > 0 && selectedIds.length === items.length}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded border-[#D1D5DB] text-[#1B57C9]"
            />
            <span>
              {selectedIds.length > 0
                ? `${selectedIds.length} selected`
                : 'Select all'}
            </span>
          </label>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onBulkApprove(selectedIds);
                  setSelectedIds([]);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Approve selected
              </button>
              <button
                onClick={() => {
                  onBulkReject(selectedIds);
                  setSelectedIds([]);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reject selected
              </button>
            </div>
          )}
        </div>
      )}

      {/* Empty State matching Screenshot 2 */}
      {items.length === 0 ? (
        <div className="border border-[#EAEAEF] rounded-xl px-6 py-14 sm:py-16 text-center bg-white">
          <h2 className="text-[16px] font-bold text-[#0F1A33] font-sans">
            All caught up on moderation ✨
          </h2>
          <p className="text-[13px] text-[#6B667A] max-w-lg mx-auto mt-2.5 leading-relaxed">
            No pending submissions or automated scraper discoveries are waiting for review.
            Run a fresh discovery scan or add a verified opportunity directly to keep your
            student catalog up to date.
          </p>
          <button
            onClick={onCreateNew}
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add a new opportunity
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const isChecked = selectedIds.includes(item.id);
            const conf = (item.confidence || 'medium').toLowerCase();
            return (
              <div
                key={item.id}
                className={`border rounded-xl px-4 py-3.5 bg-white transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isChecked
                    ? 'border-[#10B981] bg-[#ECFDF5]/20'
                    : 'border-[#EAEAEF] hover:border-[#10B981]'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelect(item.id)}
                    className="mt-1 sm:mt-0 w-4 h-4 rounded border-[#D1D5DB] text-[#1B57C9] shrink-0 cursor-pointer"
                  />

                  <div className="w-10 h-10 rounded-lg bg-[#F6F8FC] flex items-center justify-center shrink-0 text-[#0F1A33]">
                    {item.fromScan ? (
                      <Bot className="w-4 h-4" />
                    ) : (
                      <Users className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[#0F1A33] truncate">
                        {item.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold capitalize ${
                          conf === 'high'
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : conf === 'low'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#E8EFFC] text-[#1343A0]'
                        }`}
                      >
                        {conf} confidence
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#6B667A] mt-0.5">
                      <span>{item.organizer || 'Unknown organizer'}</span>
                      <span>·</span>
                      <span className="capitalize">{item.category || 'general'}</span>
                      {item.deadline && (
                        <>
                          <span>·</span>
                          <span>Due {item.deadline}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>{item.fromScan ? 'Scraper discovery' : 'Community'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  {item.officialUrl && (
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-[#8C869B] hover:text-[#0F1A33] hover:bg-[#F4F4F8]"
                      title="Inspect source URL"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    onClick={() => onEditBeforeApprove(item)}
                    className="p-1.5 rounded-lg text-[#8C869B] hover:text-[#0F1A33] hover:bg-[#F4F4F8] cursor-pointer"
                    title="Edit before approving"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onReject(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E2EA] text-xs font-medium text-[#6B667A] hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                  <button
                    onClick={() => onApprove(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    Approve
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
