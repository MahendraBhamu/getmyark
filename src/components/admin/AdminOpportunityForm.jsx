import React, { useState } from 'react';
import categoriesMeta from '../../data/categories.json';
import { Check, ArrowLeft, Globe, Sparkles } from 'lucide-react';

const CATEGORY_LIST = Object.entries(categoriesMeta).map(([id, meta]) => ({
  id,
  label: meta.name || id,
}));

const ORGANIZER_TYPES = [
  'Government',
  'Autonomous/Academic',
  'Private/Foundation',
  'International',
];

const FORMATS = ['Online', 'Offline', 'Hybrid'];
const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const EMPTY_OPPORTUNITY_FORM = {
  id: '',
  title: '',
  shortTitle: '',
  category: 'olympiads',
  organizer: '',
  organizerType: 'Government',
  eligibleGrades: [6, 7, 8, 9, 10],
  feeAmount: 0,
  deadline: '',
  eventDate: 'Announced on portal',
  format: 'Online',
  prize: '',
  prizeSummary: '',
  officialUrl: '',
  howToApply: '',
  featured: false,
};

export default function AdminOpportunityForm({
  initialData,
  isEditing = false,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(() => ({
    ...EMPTY_OPPORTUNITY_FORM,
    ...(initialData || {}),
    eligibleGrades: Array.isArray(initialData?.eligibleGrades)
      ? initialData.eligibleGrades
      : EMPTY_OPPORTUNITY_FORM.eligibleGrades,
  }));
  const [error, setError] = useState('');

  const toggleGrade = (g) => {
    setForm((prev) => {
      const exists = prev.eligibleGrades.includes(g);
      const next = exists
        ? prev.eligibleGrades.filter((x) => x !== g)
        : [...prev.eligibleGrades, g].sort((a, b) => a - b);
      return { ...prev, eligibleGrades: next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!form.organizer.trim()) {
      setError('Organizer name is required.');
      return;
    }
    if (!form.officialUrl.trim() || !form.officialUrl.startsWith('http')) {
      setError('A valid official URL starting with http:// or https:// is required.');
      return;
    }
    if (form.eligibleGrades.length === 0) {
      setError('Select at least one eligible grade.');
      return;
    }
    setError('');
    const grades = [...form.eligibleGrades].sort((a, b) => a - b);
    const feeNum = Number(form.feeAmount || 0);
    const slug =
      form.id.trim() ||
      form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 48);

    onSave({
      ...form,
      id: slug,
      shortTitle: form.shortTitle.trim() || form.title.trim().slice(0, 32),
      eligibleGrades: grades,
      gradeRange:
        grades.length === 1
          ? `Class ${grades[0]}`
          : `Class ${grades[0]} - ${grades[grades.length - 1]}`,
      feeAmount: feeNum,
      fee: feeNum === 0 ? 'Free' : `₹${feeNum}`,
      isVerified: true,
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
            {isEditing ? 'Edit opportunity' : 'Add opportunity'}
          </h1>
          <p className="text-xs text-[#6B667A] mt-0.5">
            {isEditing
              ? `Updating ${form.title || form.id}`
              : 'Create a verified listing in the Myark catalog.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E2EA] text-xs font-medium text-[#4A4259] hover:text-[#0F1A33] hover:bg-[#F8F8FA] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Cancel
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-[#EAEAEF] rounded-xl p-6 bg-white space-y-5"
      >
        {error && (
          <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Opportunity Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., National Science Olympiad (NSO)"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Short Title
            </label>
            <input
              type="text"
              value={form.shortTitle}
              onChange={(e) => setForm({ ...form, shortTitle: e.target.value })}
              placeholder="e.g., NSO 2026"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Category *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981] bg-white"
            >
              {CATEGORY_LIST.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Organizer *
            </label>
            <input
              type="text"
              value={form.organizer}
              onChange={(e) => setForm({ ...form, organizer: e.target.value })}
              placeholder="e.g., Science Olympiad Foundation"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Organizer Type
            </label>
            <select
              value={form.organizerType}
              onChange={(e) => setForm({ ...form, organizerType: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981] bg-white"
            >
              {ORGANIZER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Eligible Grades */}
        <div>
          <label className="block text-xs font-semibold text-[#0F1A33] mb-2">
            Eligible Classes *
          </label>
          <div className="flex flex-wrap gap-1.5">
            {GRADES.map((g) => {
              const active = form.eligibleGrades.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGrade(g)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F1A33] text-white border-[#0F1A33]'
                      : 'bg-white text-[#4A4259] border-[#E2E2EA] hover:border-[#0F1A33]/40'
                  }`}
                >
                  Cl {g}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Entry Fee (₹)
            </label>
            <input
              type="number"
              min="0"
              value={form.feeAmount}
              onChange={(e) =>
                setForm({ ...form, feeAmount: Number(e.target.value || 0) })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Deadline
            </label>
            <input
              type="text"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              placeholder="e.g., 30 Nov 2026"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Format
            </label>
            <select
              value={form.format}
              onChange={(e) => setForm({ ...form, format: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981] bg-white"
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Official URL *
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-[#8C869B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={form.officialUrl}
                onChange={(e) => setForm({ ...form, officialUrl: e.target.value })}
                placeholder="https://..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
              Prize / Award Summary
            </label>
            <input
              type="text"
              value={form.prizeSummary || form.prize}
              onChange={(e) =>
                setForm({
                  ...form,
                  prizeSummary: e.target.value,
                  prize: e.target.value,
                })
              }
              placeholder="e.g., ₹50,000 scholarship & national medals"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0F1A33] mb-1.5">
            How to Apply
          </label>
          <textarea
            rows={3}
            value={form.howToApply}
            onChange={(e) => setForm({ ...form, howToApply: e.target.value })}
            placeholder="Step-by-step registration instructions..."
            className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-sm text-[#0F1A33] focus:outline-none focus:border-[#10B981]"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F0F0F5]">
          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.featured)}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="w-4 h-4 rounded border-[#D1D5DB] text-[#1B57C9] focus:ring-[#1B57C9]"
            />
            <span className="text-xs font-semibold text-[#0F1A33] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Feature on Myark homepage
            </span>
          </label>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-[#E2E2EA] text-xs font-semibold text-[#4A4259] hover:bg-[#F8F8FA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              {isEditing ? 'Save changes' : 'Publish opportunity'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
