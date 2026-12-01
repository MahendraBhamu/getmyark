import React, { useState } from 'react';
import { classOrdinal } from '../utils/opportunityUtils';
import {
  X,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

const INTERESTS = [
  { id: 'olympiads', label: 'Math & science Olympiads' },
  { id: 'scholarships', label: 'Scholarships & grants' },
  { id: 'tech_science', label: 'Tech, robotics & science fairs' },
  { id: 'debate_mun', label: 'Debate, MUN & speaking' },
  { id: 'dance_arts', label: 'Dance & performing arts' },
  { id: 'music_theatre', label: 'Music & theatre' },
  { id: 'creative_writing', label: 'Art, design & writing' },
  { id: 'film_auditions', label: 'Film & media' },
  { id: 'foreign_exchanges', label: 'Foreign exchanges' },
  { id: 'sports_wellness', label: 'Sports, fitness & wellness' },
];

export default function EligibilityCheckerModal({
  onClose,
  onApplyFilters,
  totalOpportunities,
}) {
  const [grade, setGrade] = useState(8);
  const [selectedInterests, setSelectedInterests] = useState(['olympiads', 'scholarships']);
  const [feePreference, setFeePreference] = useState('all');

  const toggleInterest = (id) => {
    if (selectedInterests.includes(id)) {
      if (selectedInterests.length > 1) {
        setSelectedInterests(selectedInterests.filter((i) => i !== id));
      }
    } else {
      setSelectedInterests([...selectedInterests, id]);
    }
  };

  const matches = totalOpportunities.filter((item) => {
    const grades = Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [];
    const gradeMatch = grades.includes(Number(grade));
    const interestMatch =
      selectedInterests.length === 0 || selectedInterests.includes(item.category);
    const feeMatch =
      feePreference === 'all'
        ? true
        : feePreference === 'free'
          ? item.feeAmount === 0
          : true;
    return gradeMatch && interestMatch && feeMatch;
  });

  const handleApply = () => {
    onApplyFilters({
      grade: Number(grade),
      categories: selectedInterests,
      fee: feePreference,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-surface rounded-[1.75rem] max-w-xl w-full flex flex-col border border-ink/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-7 border-b border-ink/8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-myark mb-2">
                Quick match
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                What fits this class?
              </h2>
              <p className="text-sm text-ink/55 mt-2 leading-relaxed">
                Pick a class and a few interests. Useful for students, parents, and teachers alike.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-ink/40 hover:text-ink hover:bg-ink/5 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-6 overflow-y-auto max-h-[70vh]">
          <div>
            <label className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40 block mb-3">
              Class
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                <button
                  key={g}
                  onClick={() => setGrade(g)}
                  className={`py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    grade === g
                      ? 'bg-ink text-white'
                      : 'bg-white text-ink/70 border border-ink/10 hover:border-ink/25'
                  }`}
                >
                  {classOrdinal(g)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40 block mb-3">
              Interests
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {INTERESTS.map((int) => {
                const isSelected = selectedInterests.includes(int.id);
                return (
                  <button
                    key={int.id}
                    onClick={() => toggleInterest(int.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-sm text-left transition-colors border cursor-pointer ${
                      isSelected
                        ? 'bg-myark-light border-myark-border text-myark-dark font-semibold'
                        : 'bg-white border-ink/10 text-ink/70 hover:border-ink/25'
                    }`}
                  >
                    <span className="flex-1">{int.label}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-myark shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-semibold tracking-[0.06em] uppercase text-ink/40 block mb-3">
              Fee
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setFeePreference('all')}
                className={`flex-1 py-2.5 px-3 rounded-2xl text-sm font-semibold border transition-colors cursor-pointer ${
                  feePreference === 'all'
                    ? 'bg-ink text-white border-ink'
                    : 'bg-white text-ink/70 border-ink/10'
                }`}
              >
                Any fee
              </button>
              <button
                onClick={() => setFeePreference('free')}
                className={`flex-1 py-2.5 px-3 rounded-2xl text-sm font-semibold border transition-colors cursor-pointer ${
                  feePreference === 'free'
                    ? 'bg-myark text-white border-myark'
                    : 'bg-white text-ink/70 border-ink/10'
                }`}
              >
                Free only
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 bg-white/60 border-t border-ink/8 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-ink/45">Matching now</div>
            <div className="font-display text-xl font-semibold text-ink">
              {matches.length}
            </div>
          </div>
          <button
            onClick={handleApply}
            className="px-5 py-3 rounded-2xl text-sm font-semibold text-white bg-myark hover:bg-myark-dark flex items-center gap-2 transition-colors cursor-pointer"
          >
            Show matches
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
