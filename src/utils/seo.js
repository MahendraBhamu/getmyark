/** Shared SEO helpers for client + build scripts (keep logic mirrored in generate-seo.mjs). */
import guides from '../data/guides.json';

const GUIDE_SLUGS = new Set(guides.map((g) => g.slug));

export const SITE_URL = 'https://getmyark.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-preview.jpg`;
export const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A';

export function whatsappChannelUrl(placement = 'site') {
  return `${WHATSAPP_CHANNEL_URL}?utm_source=getmyark&utm_medium=${encodeURIComponent(placement)}`;
}

export const HOME_SEO = {
  title: 'Myark 2026–27: K–12 Scholarships & Olympiads',
  description:
    'Find open Olympiads, government scholarships, debates, and school fests for Classes 1–12 in India. Official links only.',
};

export const ABOUT_SEO = {
  title: 'About Myark — Democratizing K–12 Opportunities in India',
  description:
    'Learn how Myark helps Indian school students in Classes 1–12 discover verified Olympiads, government scholarships, sports, and wellness resources for free.',
};

export const ELIGIBILITY_SEO = {
  title: 'What Am I Eligible For? — Class 1–12 Scholarship & Olympiad Quiz | Myark',
  description:
    'Answer 4 quick questions (class, state, category, family income) to find open Indian scholarships and school competitions you qualify for.',
};

export function eligibilityPath() {
  return '/eligibility/';
}

export function aboutPath() {
  return '/about/';
}

export function aboutUrl() {
  return `${SITE_URL}${aboutPath()}`;
}

export function opportunityPath(id) {
  return `/o/${id}/`;
}

export function opportunityUrl(id) {
  return `${SITE_URL}${opportunityPath(id)}`;
}

export function categoryPath(key) {
  return `/c/${key}/`;
}

export function categoryUrl(key) {
  return `${SITE_URL}${categoryPath(key)}`;
}

export function parseAppLocation(pathname = window.location.pathname, search = window.location.search) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (path === '/admin' || window.location.hash === '#admin') {
    return { kind: 'admin' };
  }

  if (path === '/about') {
    return { kind: 'about' };
  }

  if (path === '/eligibility') {
    return { kind: 'eligibility' };
  }

  const normalizedGuide = `${path}/`;
  if (GUIDE_SLUGS.has(normalizedGuide)) {
    return { kind: 'guide', slug: normalizedGuide };
  }

  const oppMatch = path.match(/^\/o\/([^/]+)$/);
  if (oppMatch) return { kind: 'opportunity', id: decodeURIComponent(oppMatch[1]) };

  const catMatch = path.match(/^\/c\/([^/]+)$/);
  if (catMatch) return { kind: 'category', category: decodeURIComponent(catMatch[1]) };

  const classMatch = path.match(/^\/class\/([1-9]|1[0-2])$/);
  if (classMatch) return { kind: 'class', grade: Number(classMatch[1]) };

  // Legacy query support
  const legacyId = params.get('id');
  if (legacyId) return { kind: 'opportunity', id: legacyId, legacy: true };

  const legacyCat = params.get('category');
  if (legacyCat) return { kind: 'category', category: legacyCat, legacy: true };

  const grade = params.get('grade');
  return {
    kind: 'home',
    grade: grade && Number(grade) >= 1 && Number(grade) <= 12 ? Number(grade) : null,
  };
}

function trimMeta(text, max = 155) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\-–—]+$/, '')}…`;
}

export function opportunityDescription(item) {
  const fee =
    item.feeAmount === 0 || item.fee === 'Free'
      ? 'Free entry'
      : item.fee || (item.feeAmount != null ? `Fee ₹${item.feeAmount}` : 'See official fee');
  const closed = isDeadlinePast(item.deadline);
  const datePart = closed
    ? `Closed (${item.deadline}).`
    : `Last date: ${item.scannedDeadline || item.deadline}.`;
  const full = `${item.gradeRange}. ${item.prizeSummary || item.prize}. ${fee}. ${datePart} Official link.`;
  if (full.length <= 155) return full;
  const compact = `${item.gradeRange}. ${fee}. ${datePart} Official apply link on Myark.`;
  return trimMeta(compact, 155);
}

function isDeadlinePast(deadlineStr) {
  const iso = toIsoDate(deadlineStr);
  if (!iso) return false;
  return iso < new Date().toISOString().slice(0, 10);
}

export function opportunityTitle(item) {
  const base = item.shortTitle || item.title;
  const closed = isDeadlinePast(item.deadline);
  const hasYear = /202\d/.test(base);
  const suffix = closed
    ? ' (Closed) | Myark'
    : hasYear
      ? ' | Myark'
      : ' 2026–27 | Myark';
  if ((base + suffix).length <= 60) return `${base}${suffix}`;
  if ((base + ' | Myark').length <= 60) return `${base} | Myark`;
  const maxBase = 52;
  const cut = base.slice(0, maxBase);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 24 ? cut.slice(0, lastSpace) : cut).trim()} | Myark`;
}

function toIsoDate(str) {
  if (!str || typeof str !== 'string') return null;
  const parsed = Date.parse(str);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed).toISOString().slice(0, 10);
}

export function classPath(grade) {
  return `/class/${grade}/`;
}

export function classUrl(grade) {
  return `${SITE_URL}${classPath(grade)}`;
}

export function classFaqJsonLd(grade, items) {
  const openCount = items.filter((o) => !isDeadlinePast(o.deadline)).length;
  const freeCount = items.filter((o) => o.feeAmount === 0 || o.fee === 'Free').length;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `How many opportunities are listed for Class ${grade} on Myark?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Myark lists ${items.length} verified opportunities for Class ${grade} students in India (${openCount} currently open or rolling), including ${freeCount} free-entry programs.`,
        },
      },
      {
        '@type': 'Question',
        name: `How do Class ${grade} students apply for these Olympiads and scholarships?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Every listing on Myark links directly to the official organizer or government portal. Check whether the exam requires school registration (like SOF) or allows individual online registration (like CREST or MyGov).`,
        },
      },
    ],
  };
}

export function guideFaqJsonLd(guide) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (guide.faqs || []).map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

export function categorySeo(key, meta, count) {
  const name = meta?.name || key;
  const withYear = `${name} 2026–27 | Myark`;
  const title = withYear.length <= 60 ? withYear : `${name} | Myark`;
  const rawDesc =
    meta?.description ||
    `Browse ${count ?? ''} verified ${name} opportunities for Class 1–12 students in India (2026–27). Official apply links only.`.replace(
      /\s+/g,
      ' '
    );
  return {
    title,
    description: trimMeta(rawDesc, 155),
  };
}

export function opportunityJsonLd(item) {
  const url = opportunityUrl(item.id);
  const isOnline = String(item.format || '').toLowerCase().includes('online');
  const endIso = toIsoDate(item.deadline);
  const startIso = item.lastVerified || endIso || '2026-12-01';
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationEvent',
    name: item.title,
    description: opportunityDescription(item),
    url,
    startDate: startIso,
    ...(endIso ? { endDate: endIso } : {}),
    location: isOnline
      ? { '@type': 'VirtualLocation', url: item.officialUrl || url }
      : { '@type': 'Place', name: item.location || 'India' },
    organizer: {
      '@type': 'Organization',
      name: item.organizer,
    },
    offers: {
      '@type': 'Offer',
      price: String(item.feeAmount ?? 0),
      priceCurrency: 'INR',
      url: item.officialUrl || url,
    },
    eventAttendanceMode: isOnline
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/MixedEventAttendanceMode',
    audience: {
      '@type': 'EducationalAudience',
      educationalRole: 'student',
      audienceType: item.gradeRange,
    },
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Myark',
    url: SITE_URL,
    description: HOME_SEO.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Myark India',
      url: SITE_URL,
      logo: `${SITE_URL}/myark-logo.jpg`,
    },
  };
}

function ensureMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => {
    if (v != null) el.setAttribute(k, v);
  });
  return el;
}

export function applyDocumentSeo({
  title,
  description,
  url,
  image = DEFAULT_OG_IMAGE,
  jsonLd,
  type = 'website',
  alternates = [],
}) {
  document.title = title;

  let desc = document.head.querySelector('meta[name="description"]');
  if (!desc) {
    desc = document.createElement('meta');
    desc.setAttribute('name', 'description');
    document.head.appendChild(desc);
  }
  desc.setAttribute('content', description);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  for (const alt of alternates || []) {
    if (!alt?.hreflang || !alt?.href) continue;
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', alt.hreflang);
    link.setAttribute('href', alt.href.startsWith('http') ? alt.href : `${SITE_URL}${alt.href}`);
    document.head.appendChild(link);
  }

  ensureMeta('meta[property="og:type"]', { property: 'og:type', content: type });
  ensureMeta('meta[property="og:url"]', { property: 'og:url', content: url });
  ensureMeta('meta[property="og:title"]', { property: 'og:title', content: title });
  ensureMeta('meta[property="og:description"]', {
    property: 'og:description',
    content: description,
  });
  ensureMeta('meta[property="og:image"]', { property: 'og:image', content: image });
  ensureMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  ensureMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
  ensureMeta('meta[name="twitter:description"]', {
    name: 'twitter:description',
    content: description,
  });
  ensureMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image });

  const existing = document.getElementById('Myark-jsonld-schema');
  if (existing) existing.remove();
  if (jsonLd) {
    const script = document.createElement('script');
    script.id = 'Myark-jsonld-schema';
    script.type = 'application/ld+json';
    script.text = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }

  const seoBlock = document.getElementById('Myark-seo-content');
  if (seoBlock) seoBlock.remove();
}
