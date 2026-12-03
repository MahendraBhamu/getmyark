import React from 'react';
import { shortDeadlineDate } from './opportunityUtils';

/** Flat one-color marks. No 3D, no emoji. */
export const CATEGORY_LABELS = {
  olympiads: 'Olympiad',
  scholarships: 'Scholarship',
  tech_science: 'Tech & science',
  debate_mun: 'Debate & MUN',
  dance_arts: 'Dance',
  creative_writing: 'Writing & art',
  film_auditions: 'Film & media',
  music_theatre: 'Music',
  foreign_exchanges: 'Exchange',
  sports_wellness: 'Sports & health',
};

function pathsFor(category) {
  switch (category) {
    case 'scholarships':
      return (
        <>
          <path d="M12 3v18" />
          <path d="M7 8h7a3 3 0 0 1 0 6H7" />
          <path d="M7 14h8a3 3 0 0 0 0-6" />
        </>
      );
    case 'olympiads':
      return (
        <>
          <path d="M8 21h8" />
          <path d="M12 17v4" />
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
          <path d="M7 6H4a2 2 0 0 0 2 4" />
          <path d="M17 6h3a2 2 0 0 1-2 4" />
        </>
      );
    case 'tech_science':
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
        </>
      );
    case 'debate_mun':
      return (
        <path d="M12 3a7 7 0 0 0-7 7v2a3 3 0 0 0 3 3h1v4l4-4h2a3 3 0 0 0 3-3v-2a7 7 0 0 0-6-7Z" />
      );
    case 'dance_arts':
      return (
        <>
          <circle cx="12" cy="5" r="2" />
          <path d="M10 8l-2 5 3 2 1 6" />
          <path d="M14 8l2 4-2 3" />
        </>
      );
    case 'music_theatre':
      return (
        <>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </>
      );
    case 'film_auditions':
      return (
        <>
          <rect x="3" y="6" width="14" height="12" rx="2" />
          <path d="M17 10l4-2v8l-4-2" />
        </>
      );
    case 'foreign_exchanges':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </>
      );
    case 'creative_writing':
      return (
        <>
          <path d="M12 19l7-7 3 3-7 7-3-1z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.586 7.586" />
        </>
      );
    case 'sports_wellness':
      return (
        <>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h6.28" />
        </>
      );
    default:
      return (
        <>
          <path d="M4 19V5l8-2 8 2v14l-8 2-8-2Z" />
          <path d="M12 3v18" />
        </>
      );
  }
}

function MarkShell({ children, className = '', size = 'md' }) {
  const box =
    size === 'sm'
      ? 'w-6 h-6 rounded-lg'
      : size === 'lg'
        ? 'w-10 h-10 rounded-2xl'
        : 'w-8 h-8 rounded-xl';
  const icon = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <span
      className={`inline-flex items-center justify-center ${box} bg-myark-light text-myark shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className={icon}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  );
}

export function CategoryMark({ category, className, size = 'md' }) {
  return <MarkShell className={className} size={size}>{pathsFor(category)}</MarkShell>;
}

/** Bare stroke icon for dense chips (Unstop-style pills). */
export function CategoryGlyph({ category, className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {pathsFor(category)}
    </svg>
  );
}

export function statusForOpportunity(item, daysLeft) {
  const expired = daysLeft !== null && daysLeft < 0;
  if (item.linkStatus === 'broken' || item.linkStatus === 'unreachable') {
    return { text: 'Link down', tone: 'closed', open: false };
  }
  if (expired) return { text: 'Closed', tone: 'closed', open: false };
  if (daysLeft === 0) return { text: 'Closes today', tone: 'urgent', open: true };
  if (daysLeft !== null && daysLeft <= 3) {
    return { text: `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`, tone: 'urgent', open: true };
  }
  if (daysLeft !== null && daysLeft <= 7) {
    return { text: `${daysLeft} days left`, tone: 'soon', open: true };
  }
  if (daysLeft !== null && daysLeft <= 30) {
    const short = shortDeadlineDate(item.scannedDeadline || item.deadline);
    return { text: short ? `Closes ${short}` : 'Open', tone: 'calm', open: true };
  }
  if (daysLeft !== null) return { text: null, tone: 'none', open: true };
  if (item.fromScan) return { text: 'Newly found', tone: 'fresh', open: true };
  return { text: 'See deadline', tone: 'calm', open: true };
}
