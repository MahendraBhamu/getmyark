import React from 'react';
import { ArrowLeft, CalendarCheck, ExternalLink, HelpCircle } from 'lucide-react';
import guides from '../data/guides.json';

export default function GuidePage({ guide, onBackHome, onSelectGuide }) {
  if (!guide) return null;

  const related = guides.filter((g) => g.slug !== guide.slug).slice(0, 4);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all opportunities
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          <CalendarCheck className="h-3.5 w-3.5" />
          Last verified: {guide.lastVerified}
        </span>
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
          {guide.categoryLink?.name || 'Guide'}
        </p>
        <h1 className="mb-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {guide.h1}
        </h1>

        <div className="mb-8 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-relaxed text-slate-800 sm:text-base">
          <strong className="font-semibold text-blue-950">Quick answer: </strong>
          {guide.quickAnswer}
        </div>

        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">
            {guide.tableCaption || 'Schedule & Details'}
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  {(guide.tableHeaders || []).map((header) => (
                    <th key={header} className="border-b border-slate-200 px-4 py-3">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(guide.tableRows || []).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 ${cIdx === 0 ? 'font-medium text-slate-900' : 'text-slate-700'}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {guide.officialLinks?.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Official Sources</h2>
            <div className="flex flex-wrap gap-3">
              {guide.officialLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-800 transition hover:bg-blue-100"
                >
                  {link.label}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </section>
        )}

        {guide.faqs?.length > 0 && (
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
              <HelpCircle className="h-5 w-5 text-blue-700" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {guide.faqs.map((faq, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                  <h3 className="mb-1.5 text-sm font-semibold text-slate-900 sm:text-base">
                    {faq.q}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-base font-semibold text-slate-900">More 2026–27 Guides</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <a
                key={item.slug}
                href={item.slug}
                onClick={(e) => {
                  if (onSelectGuide) {
                    e.preventDefault();
                    onSelectGuide(item.slug);
                  }
                }}
                className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-800 transition hover:border-blue-300 hover:text-blue-700"
              >
                {item.h1}
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
