import React from 'react';

/** Rich multi-tone SVG illustrations for the Hero category cards. */
export function HeroCategoryIllustration({ category }) {
  switch (category) {
    case 'olympiads':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <defs>
            <linearGradient id="myark-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <path d="M18 16h28v13c0 8.5-6.3 15-14 15s-14-6.5-14-15V16z" fill="url(#myark-gold)" />
          <path d="M18 19h-5c-2.2 0-4 1.8-4 4v2c0 4.4 3.6 8 8 8h2" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M46 19h5c2.2 0 4 1.8 4 4v2c0 4.4-3.6 8-8 8h-2" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="29" y="43" width="6" height="8" rx="1.5" fill="#D97706" />
          <rect x="20" y="50" width="24" height="6" rx="2.5" fill="#1E293B" />
          <path d="M24 20h6v10c0 3-2 6-4 7-1.5-2-2-4.5-2-7V20z" fill="#FEF08A" opacity="0.55" />
          <path d="M51 10l1.5 3.2 3.5.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.5-2.4 3.5-.5z" fill="#3B82F6" />
        </svg>
      );

    case 'scholarships':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <defs>
            <linearGradient id="myark-cap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <polygon points="32,12 58,23 32,34 6,23" fill="url(#myark-cap)" />
          <path d="M16 28v11c0 4.5 7.2 8 16 8s16-3.5 16-8V28L32 35 16 28z" fill="#1E40AF" />
          <path d="M52 25v14" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="52" cy="41" r="3" fill="#FBBF24" />
          <circle cx="46" cy="46" r="10" fill="#FBBF24" stroke="#FEF08A" strokeWidth="2" />
          <text x="46" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350F">₹</text>
        </svg>
      );

    case 'tech_science':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <defs>
            <linearGradient id="myark-code" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
          </defs>
          <rect x="10" y="14" width="44" height="32" rx="6" fill="url(#myark-code)" />
          <rect x="10" y="14" width="44" height="8" rx="3" fill="#818CF8" opacity="0.45" />
          <circle cx="16" cy="18" r="1.7" fill="#FCA5A5" />
          <circle cx="22" cy="18" r="1.7" fill="#FDE047" />
          <circle cx="28" cy="18" r="1.7" fill="#86EFAC" />
          <path d="M24 29l-6 5 6 5M40 29l6 5-6 5M34 27l-4 14" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="6" y="47" width="52" height="5" rx="2.5" fill="#CBD5E1" />
          <circle cx="50" cy="14" r="6" fill="#06B6D4" />
          <path d="M50 11v6M47 14h6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'debate_mun':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <path d="M10 14h28c3.3 0 6 2.7 6 6v12c0 3.3-2.7 6-6 6H22l-8 7v-7h-4c-3.3 0-6-2.7-6-6V20c0-3.3 2.7-6 6-6z" fill="#7C3AED" />
          <rect x="15" y="22" width="18" height="3" rx="1.5" fill="#DDD6FE" />
          <rect x="15" y="28" width="12" height="3" rx="1.5" fill="#DDD6FE" opacity="0.8" />
          <path d="M30 28h22c2.8 0 5 2.2 5 5v10c0 2.8-2.2 5-5 5h-3v6l-7-6H30c-2.8 0-5-2.2-5-5V33c0-2.8 2.2-5 5-5z" fill="#3B82F6" />
          <circle cx="36" cy="38" r="2" fill="#FFFFFF" />
          <circle cx="42" cy="38" r="2" fill="#FFFFFF" />
          <circle cx="48" cy="38" r="2" fill="#FFFFFF" />
        </svg>
      );

    case 'creative_writing':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <rect x="14" y="10" width="30" height="40" rx="5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="20" y="18" width="16" height="3" rx="1.5" fill="#94A3B8" />
          <rect x="20" y="25" width="18" height="3" rx="1.5" fill="#CBD5E1" />
          <rect x="20" y="32" width="12" height="3" rx="1.5" fill="#CBD5E1" />
          <path d="M32 42l17-17 6 6-17 17-8 2 2-8z" fill="#F97316" />
          <path d="M46 28l6 6" stroke="#FED7AA" strokeWidth="2.5" />
          <circle cx="15" cy="46" r="7" fill="#EC4899" />
          <circle cx="15" cy="46" r="2.5" fill="#FCE7F3" />
        </svg>
      );

    case 'film_auditions':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <rect x="10" y="24" width="44" height="28" rx="5" fill="#E11D48" />
          <path d="M10 24l42-10 2.5 9-42 10z" fill="#1E293B" />
          <path d="M18 22l5-1M29 19.5l5-1M40 17l5-1" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <polygon points="28,32 40,38.5 28,45" fill="#FFFFFF" />
        </svg>
      );

    case 'dance_arts':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <circle cx="32" cy="34" r="20" fill="#FCE7F3" />
          <path d="M22 48c4-10 10-16 22-22" stroke="#EC4899" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M18 38c6-4 14-2 26-14" stroke="#A855F7" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="18" r="5" fill="#F43F5E" />
          <path d="M47 13l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#F59E0B" />
        </svg>
      );

    case 'music_theatre':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <path d="M16 34v-4a16 16 0 0 1 32 0v4" fill="none" stroke="#4F46E5" strokeWidth="5" strokeLinecap="round" />
          <rect x="11" y="31" width="9" height="17" rx="4.5" fill="#6366F1" />
          <rect x="44" y="31" width="9" height="17" rx="4.5" fill="#6366F1" />
          <path d="M29 44V27l10-3v14" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26.5" cy="44" r="3.5" fill="#F59E0B" />
          <circle cx="36.5" cy="39" r="3.5" fill="#F59E0B" />
        </svg>
      );

    case 'foreign_exchanges':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <circle cx="30" cy="34" r="18" fill="#0EA5E9" />
          <ellipse cx="30" cy="34" rx="8" ry="18" fill="none" stroke="#BAE6FD" strokeWidth="2.2" />
          <path d="M12 34h36M15 25h30M15 43h30" stroke="#BAE6FD" strokeWidth="2" />
          <path d="M40 14l14 4-8 6 2 8-6-5-7 3 3-7-4-5 6 1z" fill="#F97316" />
        </svg>
      );

    case 'sports_wellness':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <path
            d="M32 52s-18-10.5-18-23a10.5 10.5 0 0 1 18-7.2A10.5 10.5 0 0 1 50 29c0 12.5-18 23-18 23z"
            fill="#10B981"
          />
          <path
            d="M19 32h7l3-7 5 14 3.5-7H45"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="16" r="5" fill="#FBBF24" />
        </svg>
      );

    case 'all':
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="14" width="18" height="18" rx="5" fill="#2563EB" />
          <rect x="34" y="14" width="18" height="18" rx="5" fill="#06B6D4" />
          <rect x="12" y="36" width="18" height="18" rx="5" fill="#F59E0B" />
          <rect x="34" y="36" width="18" height="18" rx="5" fill="#10B981" />
          <circle cx="21" cy="23" r="3" fill="#FFFFFF" />
          <circle cx="43" cy="23" r="3" fill="#FFFFFF" />
          <circle cx="21" cy="45" r="3" fill="#FFFFFF" />
          <circle cx="43" cy="45" r="3" fill="#FFFFFF" />
        </svg>
      );
  }
}
