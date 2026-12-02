import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  MessageCircle,
  ExternalLink
} from 'lucide-react';

const FAQS = [
  {
    q: "Is Myark free for students, parents, and teachers?",
    a: "Yes, completely and forever. There are zero subscription charges, hidden fees, or paid paywalls for browsing opportunities, checking eligibility, downloading calendars, or receiving WhatsApp alerts."
  },
  {
    q: "How does Myark ensure opportunities and scholarships are genuine?",
    a: "Every listing is manually or algorithmically cross-verified with official government gazettes (DST, NCERT, CBSE, HBCSE), accredited international bodies (IMO, Regeneron, Harvard IRC), or registered foundations (Tata, Reliance, SOF). We link directly to official registrar domains."
  },
  {
    q: "Can a student apply as an individual if the school does not participate?",
    a: "Yes. While some events require school nomination (like CBSE Kala Utsav or DST INSPIRE), many premier competitions (including IOQM, SOF Online, CREST Olympiads, Breakthrough Junior Challenge, and MyGov Quizzes) explicitly permit direct individual student registrations from home."
  },
  {
    q: "How can school clubs or student councils list their inter-school competitions?",
    a: "Click 'Post Opportunity' in the top bar. You can list your annual tech symposium, debate tournament, MUN, or dance competition for free to reach thousands of students across India."
  }
];

export default function Footer({ onSelectCategory, onOpenAdmin, onOpenWellness, onOpenAbout }) {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <footer className="bg-ink text-white/70 pt-14 pb-12 mt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="bg-white/5 rounded-[1.75rem] p-6 sm:p-8 border border-white/8">
          <div className="max-w-3xl mb-6">
            <span className="text-myark-subtle text-[12px] font-semibold tracking-[0.08em] uppercase block mb-2">
              FAQ
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              Questions people usually ask
            </h3>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div 
                  key={index} 
                  className="bg-white/5 rounded-2xl border border-white/8 overflow-hidden"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 text-sm font-semibold text-white hover:text-myark-subtle transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-white/40 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/40 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-sm text-white/60 leading-relaxed border-t border-white/8 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Middle Section: Directories & Official Pipelines */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-4">
          
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5 text-white">
              <img
                src="/myark-logo.jpg"
                alt=""
                className="w-8 h-8 rounded-xl object-cover"
              />
              <div className="flex flex-col">
                <span className="font-display text-xl font-semibold leading-tight">Myark</span>
                <span className="text-[11px] text-myark-subtle font-medium">Become Remarkable</span>
              </div>
            </div>
            <p className="text-sm text-white/50 leading-relaxed">
              A free place for students, parents, and teachers to find Olympiads, scholarships, debates, arts, and exchanges with the official link.
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <a
                href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&utm_medium=footer"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm w-fit"
              >
                <MessageCircle className="w-4 h-4" />
                Follow WhatsApp Channel
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Core Categories */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Explore by Discipline
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><button onClick={() => onSelectCategory('olympiads')} className="hover:text-white transition-colors cursor-pointer">Math & Science Olympiads</button></li>
              <li><button onClick={() => onSelectCategory('scholarships')} className="hover:text-white transition-colors cursor-pointer">PM YASASVI & CSR Scholarships</button></li>
              <li><button onClick={() => onSelectCategory('tech_science')} className="hover:text-white transition-colors cursor-pointer">Tech, Robotics & Science Fairs</button></li>
              <li><button onClick={() => onSelectCategory('debate_mun')} className="hover:text-white transition-colors cursor-pointer">National Debates & Harvard MUN</button></li>
              <li><button onClick={() => onSelectCategory('dance_arts')} className="hover:text-white transition-colors cursor-pointer">Kala Utsav & Dance World Cup</button></li>
              <li><button onClick={() => onSelectCategory('sports_wellness')} className="hover:text-white transition-colors cursor-pointer">Khelo India, Fit India & Yoga</button></li>
            </ul>
          </div>

          {/* Official Portals */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Official Indian Bodies
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="https://olympiads.hbcse.tifr.res.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">HBCSE-TIFR Olympiads <ExternalLink className="w-3 h-3 text-slate-500" /></a></li>
              <li><a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">National Scholarship Portal <ExternalLink className="w-3 h-3 text-slate-500" /></a></li>
              <li><a href="https://innovateindia.mygov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">MyGov India Contests <ExternalLink className="w-3 h-3 text-slate-500" /></a></li>
              <li><a href="https://online-inspire.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">DST INSPIRE Scheme <ExternalLink className="w-3 h-3 text-slate-500" /></a></li>
              <li><a href="https://ciet.nic.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">CIET-NCERT Digital Contests <ExternalLink className="w-3 h-3 text-slate-500" /></a></li>
            </ul>
          </div>

          {/* Builder Manifesto */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Built for Bharat
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Designed as a public-good project to eliminate the urban-rural information divide in Indian education.
            </p>
            <div className="p-3 bg-slate-800 rounded-xl border border-slate-700/80 text-slate-300 text-[11px] leading-relaxed">
              🇮🇳 <strong>Empowering Young India:</strong> Ensuring every talented school student from Class 1 to 12 gets equal access to national and global recognition.
            </div>
            {onOpenWellness && (
              <button
                type="button"
                onClick={onOpenWellness}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-2 cursor-pointer"
              >
                Student Wellness & Free Helplines (14416)
              </button>
            )}
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} Myark India. Built for students, parents, and teachers.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Free & Open Access
            </span>
            {onOpenAbout && (
              <a
                href="/about/"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAbout();
                }}
                className="text-slate-400 hover:text-white underline-offset-2 hover:underline"
              >
                About Us
              </a>
            )}
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="text-slate-500 hover:text-slate-300 underline-offset-2 hover:underline cursor-pointer"
              >
                Admin
              </button>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
}
