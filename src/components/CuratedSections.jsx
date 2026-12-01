import React from 'react';
import { 
  Flame, 
  Award, 
  GraduationCap, 
  ArrowRight, 
  Clock, 
  CheckCircle2,
  Users
} from 'lucide-react';

export default function CuratedSections({
  closingSoonItems,
  govtItems,
  scholarshipItems,
  onSelectOpportunity,
  onFilterCategory
}) {
  return (
    <div className="bg-slate-50/50 py-8 border-b border-slate-200 space-y-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Shelf 1: Closing Soon (Urgent Applications) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-rose-100 text-rose-600 rounded-lg">
                <Flame className="w-4 h-4 fill-rose-600" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-none">
                  Closing Soon
                </h3>
                <span className="text-xs text-slate-500">
                  Deadlines approaching in the next few weeks
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {closingSoonItems.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectOpportunity(item)}
                className="bg-white p-4 rounded-xl border border-slate-200 hover:border-rose-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60">
                      ⏳ {item.deadline}
                    </span>
                    <span className="text-[11px] font-bold text-slate-600">
                      {item.gradeRange}
                    </span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {item.title}
                  </h4>

                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {item.organizer}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600">
                    {item.feeAmount === 0 ? 'Free Entry' : `₹${item.feeAmount}`}
                  </span>
                  <span className="font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    Apply ➔
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shelf 2: National Prestige (HBCSE & Govt of India) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-myark-light text-myark rounded-lg">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-none">
                  National Prestige & Govt Pathways
                </h3>
                <span className="text-xs text-slate-500">
                  Recognized by the President, Ministry of Education & HBCSE
                </span>
              </div>
            </div>

            <button
              onClick={() => onFilterCategory('olympiads')}
              className="text-xs font-bold text-myark hover:text-myark-dark flex items-center gap-1 cursor-pointer"
            >
              View all Olympiads <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {govtItems.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectOpportunity(item)}
                className="bg-white p-4 rounded-xl border border-slate-200 hover:border-myark hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      🇮🇳 Official Pathway
                    </span>
                    <span className="text-[11px] font-bold text-slate-600">
                      {item.gradeRange}
                    </span>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-myark transition-colors line-clamp-2">
                    {item.title}
                  </h4>

                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {item.organizer}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 line-clamp-1 max-w-[70%]">
                    🏆 {item.prize}
                  </span>
                  <span className="font-bold text-myark group-hover:translate-x-0.5 transition-transform">
                    Roadmap ➔
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
