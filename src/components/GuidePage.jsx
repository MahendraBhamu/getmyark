import React, { useEffect, useState } from 'react';
import { ArrowLeft, CalendarCheck, ExternalLink, HelpCircle, MessageCircle, Share2 } from 'lucide-react';
import guides from '../data/guides.json';
import WhatsAppNudgeStrip, { canShowNudge } from './WhatsAppNudgeStrip';
import { loadSavedProfile } from '../utils/eligibilityQuiz';

export default function GuidePage({ guide, onBackHome, onSelectGuide }) {
  const [nudgeOpen, setNudgeOpen] = useState(false);

  useEffect(() => {
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (!isDesktop) return undefined;
    const onMouseOut = (e) => {
      if (e.clientY <= 0 && !e.relatedTarget && canShowNudge(false)) {
        setNudgeOpen(true);
      }
    };
    document.addEventListener('mouseout', onMouseOut);
    return () => document.removeEventListener('mouseout', onMouseOut);
  }, []);

  if (!guide) return null;

  const savedClass = loadSavedProfile()?.cls || null;

  const related = guides.filter((g) => g.slug !== guide.slug);
  const primaryOfficial = guide.officialLinks?.[0]?.url || 'https://getmyark.com/';
  const slugId = guide.slug.replace(/^\/|\/$/g, '').replace(/\//g, '_');
  const waUrl = `https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&utm_medium=seo_top&utm_campaign=${encodeURIComponent(slugId)}`;
  const pageUrl = `https://getmyark.com${guide.slug}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(guide.h1)}&url=${encodeURIComponent(pageUrl)}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all opportunities
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          <CalendarCheck className="h-3.5 w-3.5" />
          Last verified: {guide.lastVerified}
        </span>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 lg:items-start">
        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {guide.categoryLink?.name || 'Guide'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              Open · Official guide
            </span>
          </div>

          <h1 className="mb-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {guide.h1}
          </h1>

          <div
            id="quick-answer"
            className="mb-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-relaxed text-slate-800 sm:text-base"
          >
            <strong className="font-semibold text-blue-950">Quick answer: </strong>
            {guide.quickAnswer}
          </div>

          <div className="my-4 mb-8 flex flex-col gap-2 sm:flex-row">
            <a
              className="h-12 rounded-xl bg-[#1B57C9] hover:bg-[#1343A0] px-5 text-white font-semibold flex items-center justify-center gap-2 transition-colors"
              href={primaryOfficial}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Open official site</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              className="h-12 rounded-xl border border-[#0B7A6C] hover:bg-emerald-50 px-5 text-[#0B7A6C] font-semibold flex items-center justify-center gap-2 transition-colors"
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (window.clarity) window.clarity('event', 'wa_click_seo_top');
              }}
            >
              <MessageCircle className="h-4 w-4" />
              <span>Get deadline alerts on WhatsApp</span>
            </a>
          </div>

          <section id="schedule-details" className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              {guide.tableCaption || 'Schedule & Details'}
            </h2>
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <table className="stack w-full border-collapse text-left text-sm">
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
                          data-label={guide.tableHeaders?.[cIdx] || ''}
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
            <section id="official-sources" className="mb-8">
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
            <section id="faq">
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

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share on X</span>
            </a>
          </div>
        </article>

        <aside className="hidden lg:block sticky top-24 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                Open · Verified
              </span>
              <span className="text-xs text-slate-500">{guide.lastVerified}</span>
            </div>

            <div className="space-y-2">
              <a
                href={primaryOfficial}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-xl bg-[#1B57C9] hover:bg-[#1343A0] px-4 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open official site</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (window.clarity) window.clarity('event', 'wa_click_seo_top');
                }}
                className="w-full h-11 rounded-xl bg-[#0B7A6C] hover:bg-[#096358] px-4 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Follow on WhatsApp</span>
              </a>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                On this page
              </p>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li><a href="#quick-answer" className="hover:text-blue-700">Quick answer</a></li>
                <li><a href="#schedule-details" className="hover:text-blue-700">{guide.tableCaption || 'Schedule & Details'}</a></li>
                {guide.officialLinks?.length > 0 && (
                  <li><a href="#official-sources" className="hover:text-blue-700">Official Sources</a></li>
                )}
                {guide.faqs?.length > 0 && (
                  <li><a href="#faq" className="hover:text-blue-700">Frequently Asked Questions</a></li>
                )}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-base font-semibold text-slate-900">More 2026–27 guides</h2>
          <div className="flex gap-2.5 overflow-x-auto scrollbar-none pb-2">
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
                className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:border-blue-300 hover:text-blue-700"
              >
                {item.h1}
              </a>
            ))}
          </div>
        </section>
      )}
      <WhatsAppNudgeStrip
        visible={nudgeOpen}
        savedClass={savedClass}
        onClose={() => setNudgeOpen(false)}
      />
    </main>
  );
}
