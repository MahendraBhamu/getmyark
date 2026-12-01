import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  HeartPulse,
  Compass,
  CalendarCheck,
  SearchCheck,
  Send,
  Users,
  BookOpen,
  Award,
  Globe,
} from 'lucide-react';
import categoriesMeta from '../data/categories.json';

const PILLARS = [
  {
    icon: Compass,
    title: 'Discover Without Noise',
    desc: 'Every Olympiad, government scholarship, science fair, debate, arts festival, and sports trial for Classes 1–12 in one calm, searchable catalog.',
    accent: 'bg-blue-50 text-myark border-blue-100',
  },
  {
    icon: BookOpen,
    title: 'Multi-Stage Roadmaps',
    desc: 'We break down complex 20-page circulars into clear step-by-step pipelines—from school-level screening to national and international finals.',
    accent: 'bg-amber-50 text-amber-700 border-amber-100',
  },
  {
    icon: CalendarCheck,
    title: 'Track & Healthy Pace',
    desc: 'Shortlist deadlines, export .ics calendar reminders, and get gentle anti-burnout nudges when too many exams pile into one month.',
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
  {
    icon: HeartPulse,
    title: 'Student Wellness First',
    desc: 'Ambition should never cost mental health. Includes Sports & Yoga opportunities, a 1-minute breathing reset, and free Indian student helplines.',
    accent: 'bg-teal-50 text-teal-700 border-teal-100',
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    icon: SearchCheck,
    title: 'Official Discovery',
    desc: 'We track verified portals—HBCSE, NCERT, DST, NSP, MyGov, SAI, and international bodies.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Verify & Structure',
    desc: 'Eligible classes, fees, deadlines, and official apply links are checked and structured cleanly.',
  },
  {
    step: '03',
    icon: Users,
    title: 'Class-Wise Match',
    desc: 'Parents and students filter by exact Class (1–12), interest, fee, and online/in-person mode.',
  },
  {
    step: '04',
    icon: Send,
    title: 'Direct Apply',
    desc: 'Zero middlemen, zero paywalls—one click takes you straight to the official registrar link.',
  },
];

const OFFICIAL_BODIES = [
  'HBCSE-TIFR Olympiads',
  'DST INSPIRE & MANAK',
  'National Scholarship Portal',
  'NCERT & CIET',
  'Khelo India & SAI',
  'Fit India Mission',
  'MyGov India',
  'IRIS / Regeneron ISEF',
  'Sakura Science (Japan)',
  'KL-YES (USA)',
  'SGFI School Games',
  'Kala Utsav (MoE)',
];

export default function AboutPage({
  opportunities = [],
  onBackHome,
  onOpenWellness,
  onOpenChecker,
}) {
  const stats = useMemo(() => {
    const total = opportunities.length;
    const freeCount = opportunities.filter((o) => o.feeAmount === 0 || o.fee === 'Free').length;
    const categoriesCount = Object.keys(categoriesMeta).length;
    return { total, freeCount, categoriesCount };
  }, [opportunities]);

  return (
    <main className="flex-1">
      {/* Top Back Bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/60 hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to all opportunities</span>
        </button>
      </div>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-white p-7 sm:p-12 border border-white/10">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)' }}
          />
          <div className="relative max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wider uppercase text-myark-subtle">
              <Sparkles className="w-3.5 h-3.5" />
              About Myark · Become Remarkable
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
              Democratizing opportunity discovery for 250M+ Indian school students.
            </h1>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-2xl">
              Great talent exists in every district of India—from metro schools to small-town classrooms.
              Myark exists so no student in Classes 1–12 misses a life-changing Olympiad, government scholarship,
              science fair, arts festival, or sports trial simply because the circular never reached them.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onBackHome}
                className="px-5 py-3 rounded-2xl bg-myark hover:bg-myark-dark text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Explore {stats.total}+ Opportunities</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {onOpenChecker && (
                <button
                  type="button"
                  onClick={onOpenChecker}
                  className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  Find by Class (1–12)
                </button>
              )}
            </div>
          </div>

          {/* Key Stats Strip */}
          <div className="relative mt-10 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-5">
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.total}+
              </div>
              <div className="text-xs text-white/60 mt-0.5">Verified listings</div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-emerald-400">
                100% Free
              </div>
              <div className="text-xs text-white/60 mt-0.5">Zero ads or paywalls</div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-white">
                {stats.categoriesCount}
              </div>
              <div className="text-xs text-white/60 mt-0.5">Disciplines incl. Sports</div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-sky-300">
                Class 1–12
              </div>
              <div className="text-xs text-white/60 mt-0.5">
                {stats.freeCount}+ free-entry programs
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Infographic 1: Before vs After Myark */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
        <div className="mb-6 max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-myark">
            Why We Built Myark
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-1">
            Fixing India&apos;s K–12 information gap
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-3xl bg-white border border-ink/10 space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold">
              Before Myark
            </div>
            <h3 className="text-base font-bold text-ink">
              Scattered, late, and locked inside elite networks
            </h3>
            <ul className="space-y-2 text-sm text-ink/65">
              <li>• Buried inside 20-page government circular PDFs</li>
              <li>• Forwarded too late in fragmented WhatsApp groups</li>
              <li>• Unclear class eligibility, fees, and multi-stage paths</li>
              <li>• Overwhelming exam pressure with zero pacing guidance</li>
            </ul>
          </div>

          <div className="p-6 rounded-3xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
              With Myark
            </div>
            <h3 className="text-base font-bold text-ink">
              Structured, official, and built for every home
            </h3>
            <ul className="space-y-2 text-sm text-ink/75">
              <li>• Instant filtering by Class 1–12, discipline, and free entry</li>
              <li>• Direct official registrar links—never spammy aggregators</li>
              <li>• Step-by-step roadmaps + 1-click calendar deadline sync</li>
              <li>• Built-in Healthy Pace alerts &amp; Student Wellness Corner</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Infographic 2: How Myark Works Pipeline */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-white rounded-[2rem] p-6 sm:p-10 border border-ink/10">
          <div className="mb-8 max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-myark">
              Our Pipeline Infographic
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-1">
              From official circular to your family calendar
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PIPELINE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative p-5 rounded-2xl bg-surface border border-ink/8 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-myark-light text-myark flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-display text-xl font-bold text-ink/20">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                  <p className="text-xs text-ink/60 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
        <div className="mb-6 max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-myark">
            What We Stand For
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-1">
            Four pillars of a healthier, fairer student journey
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-6 rounded-3xl bg-white border border-ink/10 flex items-start gap-4"
              >
                <div
                  className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${pillar.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-ink">{pillar.title}</h3>
                  <p className="text-sm text-ink/60 leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Verified Official Bodies & Wellness CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 space-y-6">
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-ink/10 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink/50">
            <Award className="w-4 h-4 text-myark" />
            <span>Ecosystems &amp; Official Bodies Covered</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {OFFICIAL_BODIES.map((body) => (
              <span
                key={body}
                className="px-3 py-1.5 rounded-xl bg-surface border border-ink/8 text-xs font-semibold text-ink/75"
              >
                {body}
              </span>
            ))}
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-50 border border-emerald-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <Globe className="w-3.5 h-3.5" />
              <span>Built for Students, Parents &amp; Educators across Bharat</span>
            </div>
            <p className="text-sm text-emerald-950/80">
              Need a quick pre-exam breather or verified student helpline numbers?
            </p>
          </div>
          {onOpenWellness && (
            <button
              type="button"
              onClick={onOpenWellness}
              className="shrink-0 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <HeartPulse className="w-4 h-4" />
              <span>Open Wellness Corner</span>
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
