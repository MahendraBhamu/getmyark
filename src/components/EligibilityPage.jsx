import React, { useMemo, useState } from 'react';
import { ArrowLeft, MessageCircle, Share2, CheckCircle2, HelpCircle, Clock } from 'lucide-react';
import {
  QUIZ_STATES,
  QUIZ_CATEGORIES,
  INCOME_BANDS,
  loadSavedProfile,
  saveProfile,
  matchEligibility,
} from '../utils/eligibilityQuiz';
import { getDaysRemaining } from '../utils/opportunityUtils';
import { statusForOpportunity } from '../utils/categoryMarks';
import OpportunityCard from './OpportunityCard';

const CHANNEL_URL =
  'https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&utm_medium=eligibility_quiz';

export default function EligibilityPage({
  opportunities,
  bookmarkedIds,
  onToggleBookmark,
  onSelectOpportunity,
  onBackHome,
}) {
  const initial = loadSavedProfile();
  const [step, setStep] = useState(initial?.cls && initial?.state && initial?.cat ? 4 : 0);
  const [answers, setAnswers] = useState(
    initial || { cls: null, state: null, cat: null, income: undefined }
  );

  const updateAnswer = (patch, advanceTo) => {
    const next = { ...answers, ...patch };
    setAnswers(next);
    if (next.cls && next.state && next.cat && next.income !== undefined) {
      saveProfile(next);
      if (advanceTo === 4 && window.clarity) {
        window.clarity('event', 'quiz_complete');
      }
    }
    if (typeof advanceTo === 'number') {
      setStep(advanceTo);
    }
  };

  const isComplete =
    Boolean(answers.cls) &&
    Boolean(answers.state) &&
    Boolean(answers.cat) &&
    answers.income !== undefined;

  const grouped = useMemo(() => {
    if (!isComplete) return { openYes: [], openMaybe: [], closedList: [] };
    const openYes = [];
    const openMaybe = [];
    const closedList = [];

    for (const item of opportunities) {
      const m = matchEligibility(item, answers);
      if (m === 'no') continue;
      const deadline = item.scannedDeadline || item.deadline;
      const daysLeft = getDaysRemaining(deadline);
      const status = statusForOpportunity(item, daysLeft);
      if (!status.open) {
        closedList.push(item);
      } else if (m === 'maybe') {
        openMaybe.push(item);
      } else {
        openYes.push(item);
      }
    }
    return { openYes, openMaybe, closedList };
  }, [opportunities, answers, isComplete]);

  const totalOpenMatches = grouped.openYes.length + grouped.openMaybe.length;

  const handleShareResults = () => {
    const text =
      `*${totalOpenMatches} opportunities for Class ${answers.cls}, ${answers.state}*\n` +
      `Check what your child is eligible for on Myark: https://getmyark.com/eligibility/\n\n` +
      `Daily deadline alerts (free): https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A`;
    if (window.clarity) window.clarity('event', 'share_wa');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 min-w-0">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to all opportunities</span>
        </button>
        {isComplete && (
          <button
            type="button"
            onClick={() => setStep(0)}
            className="lg:hidden text-xs font-semibold text-myark hover:underline cursor-pointer"
          >
            Edit answers
          </button>
        )}
      </div>

      {/* Mobile: 4-step single-tap wizard */}
      <div className="lg:hidden">
        {step < 4 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-3">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              ) : (
                <span className="text-xs font-semibold text-myark">Eligibility check</span>
              )}
              <span className="text-xs font-semibold text-slate-500">Step {step + 1} of 4</span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-myark transition-all duration-200"
                style={{ width: `${((step + 1) / 4) * 100}%` }}
              />
            </div>

            {step === 0 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-semibold text-ink">
                  Which class is the student in?
                </h1>
                <div className="grid grid-cols-3 gap-2.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => updateAnswer({ cls }, 1)}
                      className={`min-h-[56px] rounded-xl border text-base font-semibold transition-colors active:scale-[.97] cursor-pointer ${
                        answers.cls === cls
                          ? 'bg-ink text-white border-ink'
                          : 'bg-white text-ink border-slate-200 hover:border-myark'
                      }`}
                    >
                      Class {cls}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-semibold text-ink">
                  Which state or UT?
                </h1>
                <div className="grid grid-cols-2 gap-2.5">
                  {QUIZ_STATES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateAnswer({ state: st }, 2)}
                      className={`min-h-[56px] rounded-xl border px-3 text-sm font-semibold text-left transition-colors active:scale-[.97] cursor-pointer ${
                        answers.state === st
                          ? 'bg-ink text-white border-ink'
                          : 'bg-white text-ink border-slate-200 hover:border-myark'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-semibold text-ink">
                  Reservation category?
                </h1>
                <div className="grid grid-cols-1 gap-2.5">
                  {QUIZ_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => updateAnswer({ cat }, 3)}
                      className={`min-h-[56px] rounded-xl border px-4 text-base font-semibold text-left transition-colors active:scale-[.97] cursor-pointer ${
                        answers.cat === cat
                          ? 'bg-ink text-white border-ink'
                          : 'bg-white text-ink border-slate-200 hover:border-myark'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-semibold text-ink">
                  Annual family income?
                </h1>
                <div className="grid grid-cols-1 gap-2.5">
                  {INCOME_BANDS.map((band) => (
                    <button
                      key={band.label}
                      type="button"
                      onClick={() => updateAnswer({ income: band.value }, 4)}
                      className={`min-h-[56px] rounded-xl border px-4 text-base font-semibold text-left transition-colors active:scale-[.97] cursor-pointer ${
                        answers.income === band.value
                          ? 'bg-ink text-white border-ink'
                          : 'bg-white text-ink border-slate-200 hover:border-myark'
                      }`}
                    >
                      {band.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Desktop: all four questions in one card */}
      <div className="hidden lg:block rounded-2xl border border-slate-200 bg-white p-6 shadow-xs mb-8 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-myark">
              What am I eligible for?
            </p>
            <h1 className="font-display text-2xl font-semibold text-ink mt-1">
              Four quick picks — instant matched list
            </h1>
          </div>
          <p className="text-xs text-slate-500 max-w-xs text-right">
            Saved on your device only. Results are a guide; the official notice decides.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
              1. Class
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => updateAnswer({ cls })}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    answers.cls === cls
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-myark'
                  }`}
                >
                  Class {cls}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
              2. State / UT
            </label>
            <select
              value={answers.state || ''}
              onChange={(e) => updateAnswer({ state: e.target.value || null })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-ink focus:outline-none focus:border-myark"
            >
              <option value="">Select state or UT</option>
              {QUIZ_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
              3. Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUIZ_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateAnswer({ cat })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    answers.cat === cat
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-myark'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">
              4. Annual family income
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INCOME_BANDS.map((band) => (
                <button
                  key={band.label}
                  type="button"
                  onClick={() => updateAnswer({ income: band.value })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    answers.income === band.value
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-myark'
                  }`}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results (shown on mobile once step === 4, and on desktop as soon as all 4 are answered) */}
      {isComplete && (step === 4 || typeof window !== 'undefined') && (
        <div className={`${step < 4 ? 'hidden lg:block' : 'block'} space-y-6`}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                  {totalOpenMatches} {totalOpenMatches === 1 ? 'opportunity' : 'opportunities'} for Class{' '}
                  {answers.cls}, {answers.state}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Results are a guide — the official circular always decides final eligibility.
                </p>
              </div>
              <button
                type="button"
                onClick={handleShareResults}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B7A6C] hover:bg-[#096358] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                <span>Share on WhatsApp</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
              <span>Get Class {answers.cls} deadlines on WhatsApp. Free, no spam.</span>
              <a
                href={CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (window.clarity) window.clarity('event', 'wa_click_quiz');
                }}
                className="inline-flex items-center gap-1.5 font-bold text-[#0B7A6C] underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Follow on WhatsApp</span>
              </a>
            </div>
          </div>

          {grouped.openYes.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Open now for you ({grouped.openYes.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {grouped.openYes.map((item) => (
                  <OpportunityCard
                    key={item.id}
                    item={item}
                    isBookmarked={bookmarkedIds.includes(item.id)}
                    onToggleBookmark={onToggleBookmark}
                    onSelect={onSelectOpportunity}
                  />
                ))}
              </div>
            </section>
          )}

          {grouped.openMaybe.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
                <HelpCircle className="h-4 w-4 text-amber-600" />
                <span>Check income / category ({grouped.openMaybe.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {grouped.openMaybe.map((item) => (
                  <OpportunityCard
                    key={item.id}
                    item={item}
                    isBookmarked={bookmarkedIds.includes(item.id)}
                    onToggleBookmark={onToggleBookmark}
                    onSelect={onSelectOpportunity}
                  />
                ))}
              </div>
            </section>
          )}

          {grouped.closedList.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-600">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>Closed, next cycle likely ({grouped.closedList.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {grouped.closedList.map((item) => (
                  <OpportunityCard
                    key={item.id}
                    item={item}
                    isBookmarked={bookmarkedIds.includes(item.id)}
                    onToggleBookmark={onToggleBookmark}
                    onSelect={onSelectOpportunity}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
