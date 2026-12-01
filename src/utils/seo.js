/** Shared SEO helpers for client + build scripts (keep logic mirrored in generate-seo.mjs). */

export const SITE_URL = 'https://getmyark.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-preview.jpg`;

export const HOME_SEO = {
  title: "Myark - India's K-12 Opportunity & Olympiad Discovery Platform",
  description:
    'Find open Olympiads, government scholarships, debates, and school fests for Classes 1–12 in India. Official links only.',
};

export const ABOUT_SEO = {
  title: 'About Myark — Democratizing K–12 Opportunities in India',
  description:
    'Learn how Myark helps Indian school students in Classes 1–12 discover verified Olympiads, government scholarships, sports, and wellness resources for free.',
};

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

  const oppMatch = path.match(/^\/o\/([^/]+)$/);
  if (oppMatch) return { kind: 'opportunity', id: decodeURIComponent(oppMatch[1]) };

  const catMatch = path.match(/^\/c\/([^/]+)$/);
  if (catMatch) return { kind: 'category', category: decodeURIComponent(catMatch[1]) };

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

export function opportunityDescription(item) {
  const fee =
    item.feeAmount === 0 || item.fee === 'Free'
      ? 'Free entry'
      : item.fee || (item.feeAmount != null ? `Fee ₹${item.feeAmount}` : 'See official fee');
  return `${item.gradeRange}. ${item.prizeSummary || item.prize}. ${fee}. Deadline: ${item.scannedDeadline || item.deadline}. Official link on Myark.`;
}

export function opportunityTitle(item) {
  const year = new Date().getFullYear();
  return `${item.shortTitle || item.title} ${year} — Eligibility, Deadline & Official Link | Myark`;
}

export function categorySeo(key, meta, count) {
  const name = meta?.name || key;
  return {
    title: `${name} for Classes 1–12 in India | Myark`,
    description:
      meta?.description ||
      `Browse ${count ?? ''} open ${name} opportunities for Indian school students. Official apply links only.`.replace(
        /\s+/g,
        ' '
      ),
  };
}

export function opportunityJsonLd(item) {
  const url = opportunityUrl(item.id);
  const isScholarship = item.category === 'scholarships';
  return {
    '@context': 'https://schema.org',
    '@type': isScholarship ? 'Scholarship' : 'EducationEvent',
    name: item.title,
    description: opportunityDescription(item),
    url,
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
    eventAttendanceMode: String(item.format || '')
      .toLowerCase()
      .includes('online')
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/MixedEventAttendanceMode',
    audience: {
      '@type': 'EducationalAudience',
      educationalRole: 'student',
      audienceType: item.gradeRange,
    },
    ...(item.deadline
      ? {
          endDate: item.deadline,
        }
      : {}),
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
