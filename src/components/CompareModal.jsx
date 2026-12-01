import React from 'react';
import { X, ExternalLink, CheckCircle2, Scale, Trash2 } from 'lucide-react';

export default function CompareModal({ items, onClose, onRemove }) {
  if (!items || items.length === 0) return null;

  const rows = [
    { label: 'Organizer', render: (i) => i.organizer },
    { label: 'Organizer Type', render: (i) => i.organizerType },
    { label: 'Eligible Classes', render: (i) => i.gradeRange },
    {
      label: 'Entry Fee',
      render: (i) => (i.feeAmount === 0 ? 'Free Entry (₹0)' : `₹${i.feeAmount}`),
    },
    { label: 'Deadline', render: (i) => i.deadline },
    { label: 'Format / Mode', render: (i) => i.format },
    { label: 'Primary Prize / Benefit', render: (i) => i.prize },
    {
      label: 'Stages',
      render: (i) => `${i.pipeline?.length || 1} stage(s)`,
    },
    {
      label: 'Past Papers',
      render: (i) =>
        i.intelligencePack?.pastPapers?.length
          ? `${i.intelligencePack.pastPapers.length} PYQs available`
          : 'Check official portal',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-5 bg-[#0D182E] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-blue-300" />
            <div>
              <h2 className="text-base sm:text-lg font-black">
                Side-by-Side Comparison ({items.length})
              </h2>
              <p className="text-[11px] text-slate-300">
                Compare eligibility, fees, deadlines & prizes at a glance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-wider text-slate-400 w-36 align-top">
                  Criteria
                </th>
                {items.map((item) => (
                  <th key={item.id} className="py-3 px-3 align-top min-w-[180px]">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-black text-slate-900 leading-snug">
                        {item.shortTitle || item.title}
                      </span>
                      <button
                        onClick={() => onRemove(item.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                        title="Remove from comparison"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-bold text-slate-500 align-top">
                    {row.label}
                  </td>
                  {items.map((item) => (
                    <td
                      key={item.id}
                      className="py-3 px-3 text-slate-800 font-medium align-top leading-relaxed"
                    >
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="py-4 pr-4 font-bold text-slate-500">Official Link</td>
                {items.map((item) => (
                  <td key={item.id} className="py-4 px-3">
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-myark hover:bg-myark-dark text-white font-bold text-xs shadow-2xs"
                    >
                      <span>Apply</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            All listed opportunities are verified against official portals.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
