import React, { useState } from 'react';
import { classOrdinal } from '../utils/opportunityUtils';
import { 
  X, 
  Check, 
  Sparkles
} from 'lucide-react';

export default function SubmitOpportunityModal({
  onClose,
  onSubmitNewOpportunity,
  categories
}) {
  const [formData, setFormData] = useState({
    title: '',
    shortTitle: '',
    category: 'tech_science',
    organizer: '',
    organizerType: 'Private/Foundation',
    grades: [9, 10, 11, 12],
    feeAmount: 0,
    prize: '',
    deadline: '',
    format: 'Online',
    officialUrl: '',
    howToApply: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const toggleGrade = (g) => {
    if (formData.grades.includes(g)) {
      if (formData.grades.length > 1) {
        setFormData({ ...formData, grades: formData.grades.filter(x => x !== g) });
      }
    } else {
      setFormData({ ...formData, grades: [...formData.grades, g].sort((a,b) => a-b) });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.organizer || !formData.officialUrl) return;

    const newOpp = {
      id: `community-${Date.now()}`,
      title: formData.title,
      shortTitle: formData.shortTitle || formData.title.slice(0, 20),
      category: formData.category,
      subCategory: 'Community Submission',
      organizer: formData.organizer,
      organizerType: formData.organizerType,
      eligibleGrades: formData.grades,
      gradeRange: `Class ${formData.grades[0]} - ${formData.grades[formData.grades.length - 1]}`,
      minAge: 10,
      maxAge: 18,
      eligibilitySummary: [
        `Eligible for Classes: ${formData.grades.join(', ')}`,
        'Open to school students across India',
        'Direct registration online'
      ],
      registrationMode: 'Individual (Direct)',
      format: formData.format,
      location: 'Pan-India / Online',
      fee: formData.feeAmount === 0 ? 'Free' : `₹${formData.feeAmount}`,
      feeAmount: Number(formData.feeAmount),
      prize: formData.prize || 'Trophy, Certificates & Cash Awards',
      prizeSummary: 'Community submitted inter-school event',
      deadline: formData.deadline || 'Upcoming Soon',
      eventDate: 'Announced on portal',
      pipeline: [
        'Step 1: Registration on organizer website',
        'Step 2: Preliminary competition round',
        'Step 3: Grand Finale & Award announcement'
      ],
      howToApply: formData.howToApply || `Visit the official site: ${formData.officialUrl}`,
      officialUrl: formData.officialUrl.startsWith('http') ? formData.officialUrl : `https://${formData.officialUrl}`,
      syllabusUrl: formData.officialUrl,
      featured: false,
      tags: ['Community Verified', 'New Listing']
    };

    onSubmitNewOpportunity(newOpp);
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div 
        className="bg-white rounded-3xl max-w-xl w-full flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="p-6 bg-[#0D182E] text-white relative">
          <div className="flex items-start justify-between">
            <div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-blue-200 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Free for Organizers & Schools
              </div>
              <h2 className="text-xl sm:text-2xl font-black">
                List Your Event or Fest
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Reach thousands of active Indian school students, parents, and teachers for free.
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Opportunity Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Exun 2026 Tech Symposium / National Math Challenge"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {Object.entries(categories).map(([k, v]) => (
                      <option key={k} value={k}>{v.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Organizer / School Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DPS RK Puram / CBSE / IIM Alumni"
                    value={formData.organizer}
                    onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Eligible Grades */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Eligible Classes (Select all that apply)
                </label>
                <div className="flex flex-wrap gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => toggleGrade(g)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        formData.grades.includes(g)
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {classOrdinal(g)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Entry Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0 for Free"
                    value={formData.feeAmount}
                    onChange={(e) => setFormData({ ...formData, feeAmount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Deadline Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Oct 15, 2026"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Format / Mode
                  </label>
                  <select
                    value={formData.format}
                    onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Online">Online / Remote</option>
                    <option value="In-Person">In-Person (Ground)</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Prizes / Perks / Awards
                </label>
                <input
                  type="text"
                  placeholder="e.g. ₹50,000 cash pool + Trophies + National Certificates"
                  value={formData.prize}
                  onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Official Registration Website URL *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://yourfest.com/register or Google Form link"
                  value={formData.officialUrl}
                  onChange={(e) => setFormData({ ...formData, officialUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-sm font-bold text-white bg-myark hover:bg-myark-dark active:scale-95 shadow-md shadow-myark/20 transition-all cursor-pointer"
                >
                  Submit for Verification
                </button>
              </div>

            </form>
          ) : (
            <div className="text-center py-6 space-y-3 animate-fade-in">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Submitted for Moderation!
              </h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Your competition <strong>{formData.title}</strong> has been queued for admin verification before going live in the catalog.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800"
              >
                Close & View on Platform
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
