import React, { useEffect, useState } from 'react';
import {
  X,
  HeartPulse,
  PhoneCall,
  Play,
  Pause,
  RotateCcw,
  Eye,
  Moon,
  Footprints,
  ArrowRight,
} from 'lucide-react';

const BREATH_PHASES = [
  { label: 'Inhale slowly', seconds: 4, hint: 'Breathe in through your nose' },
  { label: 'Hold gently', seconds: 4, hint: 'Keep shoulders relaxed' },
  { label: 'Exhale slowly', seconds: 4, hint: 'Let tension drop' },
  { label: 'Rest', seconds: 4, hint: 'Pause before the next breath' },
];

const HELPLINES = [
  {
    name: 'Tele-MANAS (Govt of India)',
    number: '14416',
    altNumber: '1800-891-4416',
    note: '24/7 free & confidential mental health support in 20+ languages',
  },
  {
    name: 'NCERT Manodarpan',
    number: '8448440632',
    note: 'Free psychosocial counselling for school students, parents & teachers',
  },
  {
    name: 'Childline India',
    number: '1098',
    note: '24/7 emergency & care helpline for children and adolescents',
  },
];

export default function WellnessModal({ onClose, onExploreSports }) {
  const [isRunning, setIsRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(BREATH_PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((curr) => {
          const next = (curr + 1) % BREATH_PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          return next;
        });
        return BREATH_PHASES[(phaseIdx + 1) % BREATH_PHASES.length].seconds;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, phaseIdx]);

  const resetTimer = () => {
    setIsRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(BREATH_PHASES[0].seconds);
    setCycles(0);
  };

  const currentPhase = BREATH_PHASES[phaseIdx];

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-scale-in my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Student Wellness Corner
              </h2>
              <p className="text-xs text-slate-600">
                Calm focus, healthy study habits & free Indian student helplines
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl transition-colors cursor-pointer"
            aria-label="Close wellness corner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Box Breathing Widget */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Pre-exam reset · 4-4-4-4
                </span>
                <h3 className="text-sm font-bold text-slate-900">
                  1-Minute Box Breathing
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {cycles} {cycles === 1 ? 'cycle' : 'cycles'} done
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
              <div>
                <div className="text-base font-bold text-slate-900">
                  {currentPhase.label}
                </div>
                <div className="text-xs text-slate-500">{currentPhase.hint}</div>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <span className="font-display text-2xl font-bold text-emerald-700">
                  {secondsLeft}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Start breathing
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="py-2.5 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* Daily Health Micro-Habits */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1">
              <Eye className="w-4 h-4 text-cyan-600" />
              <div className="text-xs font-bold text-slate-900">20-20-20 Eye Rule</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Every 20 mins on a screen, look 20 ft away for 20 seconds.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1">
              <Moon className="w-4 h-4 text-indigo-600" />
              <div className="text-xs font-bold text-slate-900">8–9 Hours Sleep</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Memory consolidation happens during deep sleep, not late-night cramming.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1">
              <Footprints className="w-4 h-4 text-amber-600" />
              <div className="text-xs font-bold text-slate-900">60 Mins Play</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Daily outdoor movement lowers exam stress and boosts focus.
              </p>
            </div>
          </div>

          {/* Verified Indian Helplines */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Free & Confidential Student Helplines (India)
            </h3>
            <div className="space-y-2">
              {HELPLINES.map((h) => (
                <div
                  key={h.name}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">{h.name}</div>
                    <div className="text-[11px] text-slate-500">{h.note}</div>
                  </div>
                  <a
                    href={`tel:${h.number}`}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 text-xs font-bold text-emerald-700 transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    {h.number}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {onExploreSports && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onExploreSports();
              }}
              className="w-full py-3 px-4 rounded-2xl bg-ink hover:bg-ink/90 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Explore Sports, Yoga & Fitness Opportunities</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
