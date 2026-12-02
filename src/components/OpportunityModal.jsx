import React, { useState } from 'react';
import { feeLabel, getDaysRemaining, getSafeHostname, parseDeadlineTimestamp } from '../utils/opportunityUtils';
import { statusForOpportunity } from '../utils/categoryMarks';
import { opportunityUrl, whatsappChannelUrl } from '../utils/seo';
import { trackOpportunityClick } from '../services/opportunityStore';
import { 
  X, 
  ExternalLink, 
  Award, 
  CheckCircle2, 
  Share2, 
  Download, 
  FileText,
  Bookmark
} from 'lucide-react';

export default function OpportunityModal({
  item,
  onClose,
  isBookmarked,
  onToggleBookmark
}) {
  const [activeTab, setActiveTab] = useState('stages'); // 'stages' | 'eligibility' | 'prizes' | 'apply'

  if (!item) return null;

  const deadline = item.scannedDeadline || item.deadline;
  const daysLeft = getDaysRemaining(deadline);
  const status = statusForOpportunity(item, daysLeft);
  const closed = !status.open;

  const handleDownloadCalendar = () => {
    const deadlineText = item.scannedDeadline || item.deadline;
    const ts = parseDeadlineTimestamp(deadlineText);
    let when = '';
    if (ts !== null) {
      const start = new Date(ts);
      const stamp = start.toISOString().slice(0, 10).replace(/-/g, '');
      const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
      const endStamp = end.toISOString().slice(0, 10).replace(/-/g, '');
      when = `DTSTART;VALUE=DATE:${stamp}\nDTEND;VALUE=DATE:${endStamp}\n`;
    }
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Myark India//Opportunity Calendar//EN
BEGIN:VEVENT
SUMMARY:${item.shortTitle || item.title} Deadline
DESCRIPTION:${item.title}\\nOrganizer: ${item.organizer}\\nApply: ${item.officialUrl}
${when}STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${item.id}-deadline.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareWhatsApp = () => {
    trackOpportunityClick(item.id, 'share');
    const text = `*Opportunity for Indian School Students:*\n\n📌 *${item.title}*\n🏢 Organizer: ${item.organizer}\n🎓 Class Range: ${item.gradeRange}\n🏆 Prize/Benefit: ${item.prize}\n⏰ Deadline: ${item.deadline}\n\n👉 Myark page: ${opportunityUrl(item.id)}\n👉 Official site: ${item.officialUrl}\n\n📲 Daily Class 1–12 deadline alerts on WhatsApp: ${whatsappChannelUrl('share_text')}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-ink/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="bg-surface rounded-t-[1.75rem] sm:rounded-[1.75rem] max-w-4xl w-full h-[90vh] sm:h-auto sm:max-h-[90vh] flex flex-col border border-ink/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 p-5 sm:p-6 bg-ink text-white relative">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 max-w-[88%]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-white/50">
                <span className="capitalize">{item.category.replace('_', ' ')}</span>
                <span>·</span>
                <span>{item.gradeRange}</span>
                {item.organizerType === 'Government' && (
                  <>
                    <span>·</span>
                    <span>Government</span>
                  </>
                )}
                <span>·</span>
                <span
                  className={
                    status.tone === 'urgent'
                      ? 'text-rose-300 font-semibold'
                      : status.tone === 'open'
                        ? 'text-myark-subtle font-semibold'
                        : 'text-white/45'
                  }
                >
                  {status.text}
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight leading-snug flex items-start gap-2">
                <span className="line-clamp-2">{item.title}</span>
                {item.isVerified && item.linkStatus === 'ok' && !closed && (
                  <CheckCircle2 className="w-4 h-4 text-myark-subtle shrink-0 mt-1" />
                )}
              </h2>

              <p className="text-sm text-white/55 flex items-center gap-2 line-clamp-1">
                <span>{item.organizer}</span>
                {item.lastScannedAt && (
                  <>
                    <span>·</span>
                    <span>Checked {new Date(item.lastScannedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  </>
                )}
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer shrink-0"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1 mt-5 border-t border-white/10 pt-3 overflow-x-auto text-sm font-medium scrollbar-none">
            {[
              { id: 'stages', label: 'Stages' },
              { id: 'intelligence', label: 'Past papers' },
              { id: 'eligibility', label: 'Eligibility' },
              { id: 'prizes', label: 'Prizes' },
              { id: 'apply', label: 'How to apply' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-myark text-white'
                    : 'text-white/45 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-700 text-sm">
          
          {/* Main Tab Content */}
          <div className="md:col-span-2 space-y-6">
            
            {/* TAB 1: STAGES */}
            {activeTab === 'stages' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-0.5">
                    Competition Stages & Progression Roadmap
                  </h3>
                  <p className="text-xs text-slate-500">
                    Official milestones from school level to national/international finals.
                  </p>
                </div>

                <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
                  {item.pipeline && item.pipeline.length > 0 ? (
                    item.pipeline.map((stage, idx) => (
                      <div key={idx} className="relative flex items-start gap-4 pl-1">
                        <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs z-10">
                          {idx + 1}
                        </div>
                        <div className="flex-1 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                          <div className="font-bold text-slate-900 text-xs sm:text-sm">
                            {stage}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600">
                      Standard single-stage evaluation and national merit list announcement.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: INTELLIGENCE & PAST PAPERS */}
            {activeTab === 'intelligence' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-0.5 flex items-center gap-1.5">
                    <span>Preparation Intelligence & Benchmarks</span>
                    <span className="text-[10px] bg-myark-light text-myark font-extrabold px-2 py-0.5 rounded-full border border-myark-border">
                      Verified Data
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Past papers, historical cutoffs, syllabus breakdown, and preparation duration.
                  </p>
                </div>

                {/* Historical Cutoff Box */}
                {item.intelligencePack?.cutoff && (
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-800 flex items-center gap-1">
                      <span>📊 Qualification Cutoff Benchmark</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                      {item.intelligencePack.cutoff}
                    </div>
                  </div>
                )}

                {/* Past Year Papers (PYQs) */}
                {item.intelligencePack?.pastPapers && item.intelligencePack.pastPapers.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                      📥 Past Year Question Papers & Official Solutions
                    </h4>
                    <div className="space-y-1.5">
                      {item.intelligencePack.pastPapers.map((paper, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 transition-colors">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center shrink-0">
                              {paper.year}
                            </span>
                            <span className="text-xs font-bold text-slate-800 line-clamp-1">
                              {paper.title}
                            </span>
                          </div>
                          <a
                            href={paper.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-myark hover:text-myark-dark flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 rounded-lg shrink-0 cursor-pointer shadow-2xs"
                          >
                            <span>Download PDF</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Syllabus Breakdown */}
                {item.intelligencePack?.syllabus && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                      📚 Syllabus Topics & Exam Scope
                    </h4>
                    <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
                      {item.intelligencePack.syllabus.map((s, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Prep Duration & Recommended Reading */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {item.intelligencePack?.prepDuration && (
                    <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100">
                      <span className="text-[10px] font-bold uppercase text-blue-700 block mb-0.5">
                        ⏳ Recommended Preparation
                      </span>
                      <span className="font-bold text-slate-900">
                        {item.intelligencePack.prepDuration}
                      </span>
                    </div>
                  )}
                  {item.intelligencePack?.recommendedBooks && (
                    <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 block mb-0.5">
                        📖 Essential Reading
                      </span>
                      <span className="font-bold text-slate-900 truncate block">
                        {item.intelligencePack.recommendedBooks}
                      </span>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB 2: ELIGIBILITY */}
            {activeTab === 'eligibility' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-0.5">
                    Who Can Apply?
                  </h3>
                  <p className="text-xs text-slate-500">
                    Mandatory prerequisites set by {item.organizer}.
                  </p>
                </div>

                <div className="space-y-2">
                  {(item.eligibilitySummary || []).map((rule, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-800 font-medium">
                        {rule}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Eligible Classes</span>
                    <span className="text-xs font-bold text-slate-900">{item.gradeRange}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Application Mode</span>
                    <span className="text-xs font-bold text-slate-900">{item.registrationMode}</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PRIZES */}
            {activeTab === 'prizes' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-0.5">
                    Prizes, Scholarships & Perks
                  </h3>
                  <p className="text-xs text-slate-500">
                    Official rewards awarded to participants and winners.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/90 rounded-2xl p-4 sm:p-5 space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-black text-sm">
                    <Award className="w-5 h-5 text-amber-600" />
                    <span>Primary Award & Benefit</span>
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-slate-900">
                    {item.prize}
                  </div>
                  {item.prizeSummary && (
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {item.prizeSummary}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: HOW TO APPLY */}
            {activeTab === 'apply' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-0.5">
                    Step-by-Step Registration Guide
                  </h3>
                  <p className="text-xs text-slate-500">
                    Direct instructions for parents and students.
                  </p>
                </div>

                <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-4 text-xs sm:text-sm text-blue-950 font-medium leading-relaxed">
                  {item.howToApply}
                </div>

                {item.syllabusUrl && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        Official Syllabus & Past Papers
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Previous year question papers and topic guides.
                      </p>
                    </div>
                    <a
                      href={item.syllabusUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 flex items-center gap-1 shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      View
                    </a>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Right Sidebar Info Card */}
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Key Details
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Entry Fee:</span>
                  <span className={`font-bold ${feeLabel(item) === 'Free' ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {feeLabel(item) === 'Free' ? 'Free Entry' : feeLabel(item)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Deadline:</span>
                  <span className="font-bold text-rose-600">{item.scannedDeadline || item.deadline}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Event Date:</span>
                  <span className="font-bold text-slate-800">{item.eventDate}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Format:</span>
                  <span className="font-bold text-slate-800">{item.format}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
                <button
                  onClick={handleDownloadCalendar}
                  className="flex-1 py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Calendar (.ics)
                </button>
                <button
                  onClick={() => onToggleBookmark(item.id)}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer"
                  title="Bookmark"
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-blue-600 text-blue-600' : ''}`} />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Sticky Mobile/Desktop Bottom Action Bar (Never hidden!) */}
        <div className="shrink-0 p-3 sm:p-4 bg-white border-t border-slate-200 space-y-2 shadow-lg">
          {closed && (
            <p className="text-xs font-medium text-ink/50 text-center sm:text-left">
              This cycle looks closed. You can still open the official site to confirm next dates.
            </p>
          )}
          <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
            <span>Get daily Class 1–12 deadline alerts on our free WhatsApp Channel.</span>
            <a
              href={whatsappChannelUrl('listing_modal')}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 font-bold text-emerald-700 underline hover:text-emerald-900"
            >
              Follow Channel →
            </a>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="hidden sm:block text-xs text-slate-500">
              Official site:{' '}
              <span className="font-semibold text-slate-700">
                {getSafeHostname(item.officialUrl)}
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleShareWhatsApp}
                className="py-2.5 px-3.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                title="Share on WhatsApp"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </button>

              <a
                href={item.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOpportunityClick(item.id, 'apply')}
                className={`flex-1 sm:flex-none py-2.5 px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  closed
                    ? 'text-ink/70 bg-ink/5 hover:bg-ink/10 border border-ink/10'
                    : 'text-white bg-myark hover:bg-myark-dark active:scale-98 shadow-md shadow-myark/20'
                }`}
              >
                Open official site
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
