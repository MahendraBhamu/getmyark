/**
 * Myark SEO generator
 * - Always writes public/sitemap.xml + public/robots.txt
 * - With --dist (after vite build): prerenders dist/o/{id}/index.html and dist/c/{key}/index.html
 *   with crawlable HTML, meta, canonical, OG, and JSON-LD.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://getmyark.com';
const OG = `${SITE}/og-preview.jpg`;
const writeDist = process.argv.includes('--dist');

const opportunities = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/opportunities.json'), 'utf8')
);
const categories = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/categories.json'), 'utf8')
);
const guides = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/data/guides.json'), 'utf8')
);

const DEFAULT_LASTMOD = '2026-12-01';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function trimMeta(text, max = 155) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\-–—]+$/, '')}…`;
}

function opportunityDescription(item) {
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

function toIsoDate(str) {
  if (!str || typeof str !== 'string') return null;
  const parsed = Date.parse(str);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed).toISOString().slice(0, 10);
}

function isDeadlinePast(deadlineStr) {
  const iso = toIsoDate(deadlineStr);
  if (!iso) return false;
  return iso < new Date().toISOString().slice(0, 10);
}

function opportunityTitle(item) {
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

function faqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

function opportunityJsonLd(item) {
  const url = `${SITE}/o/${item.id}/`;
  const isOnline = String(item.format || '').toLowerCase().includes('online');
  const endIso = toIsoDate(item.deadline);
  const startIso = item.lastVerified || endIso || DEFAULT_LASTMOD;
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
    organizer: { '@type': 'Organization', name: item.organizer },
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

function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Myark',
    url: SITE,
    description:
      'Find open Olympiads, government scholarships, debates, and school fests for Classes 1–12 in India. Official links only.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Myark India',
      url: SITE,
      logo: `${SITE}/myark-logo.jpg`,
    },
  };
}

function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildSitemap() {
  const indexableOpps = opportunities.filter((item) => !item.noindex && !item.canonicalUrl);
  const urls = [
    { loc: `${SITE}/`, lastmod: '2026-12-02', priority: '1.0', changefreq: 'daily' },
    { loc: `${SITE}/about/`, lastmod: DEFAULT_LASTMOD, priority: '0.8', changefreq: 'monthly' },
    ...guides.map((g) => ({
      loc: `${SITE}${g.slug}`,
      lastmod: g.lastVerified || '2026-12-02',
      priority: '0.9',
      changefreq: 'weekly',
    })),
    ...Object.keys(categories).map((key) => ({
      loc: `${SITE}/c/${key}/`,
      lastmod: '2026-12-02',
      priority: '0.85',
      changefreq: 'daily',
    })),
    ...Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => ({
      loc: `${SITE}/class/${grade}/`,
      lastmod: '2026-12-02',
      priority: '0.85',
      changefreq: 'daily',
    })),
    ...indexableOpps.map((item) => ({
      loc: `${SITE}/o/${item.id}/`,
      lastmod: item.lastVerified || DEFAULT_LASTMOD,
      priority: item.featured ? '0.9' : '0.7',
      changefreq: 'weekly',
    })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
}

function buildRobots() {
  return `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${SITE}/sitemap.xml
`;
}

function upsertMeta(html, attr, key, content) {
  const re = new RegExp(`<meta[^>]*${attr}=["']${key}["'][^>]*>`, 'i');
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertCanonical(html, href) {
  const re = /<link[^>]*rel=["']canonical["'][^>]*>/i;
  const tag = `<link rel="canonical" href="${escapeHtml(href)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertTitle(html, title) {
  if (/<title>[\s\S]*?<\/title>/i.test(html)) {
    return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  }
  return html.replace('</head>', `    <title>${escapeHtml(title)}</title>\n  </head>`);
}

function upsertJsonLd(html, payloads) {
  const cleaned = html.replace(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
    ''
  );
  const blocks = payloads
    .map(
      (data, i) =>
        `<script id="Myark-jsonld-${i}" type="application/ld+json">${JSON.stringify(data)}</script>`
    )
    .join('\n    ');
  return cleaned.replace('</head>', `    ${blocks}\n  </head>`);
}

function injectBootAndSeo(html, { boot, articleHtml }) {
  const bootScript = `<script>window.__MYARK_BOOT__=${JSON.stringify(boot)};</script>`;
  const article = `<article id="Myark-seo-content" style="max-width:48rem;margin:1.5rem auto;padding:1rem 1.25rem;font-family:system-ui,sans-serif;line-height:1.6;color:#15241F">${articleHtml}</article>`;
  const rootRe = /<div id="root">[\s\S]*?<\/div>/;
  let next = html;
  if (rootRe.test(next)) {
    next = next.replace(rootRe, `${article}\n    <div id="root"></div>\n    ${bootScript}`);
  } else {
    next = next.replace('</body>', `${article}\n${bootScript}\n</body>`);
  }
  return next;
}

function upsertAlternates(html, alternates = []) {
  const cleaned = html.replace(/<link[^>]*rel=["']alternate["'][^>]*hreflang=[^>]*>\s*/gi, '');
  if (!alternates || !alternates.length) return cleaned;
  const tags = alternates
    .filter((a) => a?.hreflang && a?.href)
    .map((a) => {
      const href = a.href.startsWith('http') ? a.href : `${SITE}${a.href}`;
      return `<link rel="alternate" hreflang="${escapeHtml(a.hreflang)}" href="${escapeHtml(href)}" />`;
    })
    .join('\n    ');
  if (!tags) return cleaned;
  return cleaned.replace('</head>', `    ${tags}\n  </head>`);
}

function applyPageSeo(html, { title, description, url, canonicalUrl, type = 'website', jsonLd = [], alternates = [] }) {
  const safeDesc = trimMeta(description, 155);
  const canonical = canonicalUrl
    ? (canonicalUrl.startsWith('http') ? canonicalUrl : `${SITE}${canonicalUrl}`)
    : url;
  let out = html;
  out = upsertTitle(out, title);
  out = upsertMeta(out, 'name', 'description', safeDesc);
  out = upsertCanonical(out, canonical);
  out = upsertAlternates(out, alternates);
  out = upsertMeta(out, 'property', 'og:type', type);
  out = upsertMeta(out, 'property', 'og:url', url);
  out = upsertMeta(out, 'property', 'og:title', title);
  out = upsertMeta(out, 'property', 'og:description', safeDesc);
  out = upsertMeta(out, 'property', 'og:image', OG);
  out = upsertMeta(out, 'name', 'twitter:card', 'summary_large_image');
  out = upsertMeta(out, 'name', 'twitter:title', title);
  out = upsertMeta(out, 'name', 'twitter:description', safeDesc);
  out = upsertMeta(out, 'name', 'twitter:image', OG);
  out = upsertJsonLd(out, jsonLd);
  return out;
}

function writePublicFiles() {
  const publicDir = path.join(ROOT, 'public');
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), buildSitemap());
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), buildRobots());
  const indexableCount = opportunities.filter((o) => !o.noindex && !o.canonicalUrl).length;
  console.log(
    `[seo] Wrote public/sitemap.xml (${2 + guides.length + Object.keys(categories).length + 12 + indexableCount} URLs) and robots.txt`
  );
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function prerenderDist() {
  const distIndex = path.join(ROOT, 'dist/index.html');
  if (!fs.existsSync(distIndex)) {
    throw new Error('dist/index.html missing — run vite build first, then generate-seo --dist');
  }
  const template = fs.readFileSync(distIndex, 'utf8');

  // Enrich home page with static crawlable H1, summary, categories, and key guides
  let homeHtml = applyPageSeo(template, {
    title: 'Myark 2026–27: K–12 Scholarships & Olympiads',
    description:
      'Find open Olympiads, government scholarships, debates, and school fests for Classes 1–12 in India. Official links only.',
    url: `${SITE}/`,
    jsonLd: [websiteJsonLd()],
  });
  const catLinks = Object.entries(categories)
    .map(([key, meta]) => `<li><a href="/c/${escapeHtml(key)}/">${escapeHtml(meta.name)}</a></li>`)
    .join('');
  const classLinks = Array.from({ length: 12 }, (_, i) => i + 1)
    .map((g) => `<a href="/class/${g}/">Class ${g}</a>`)
    .join(' · ');
  const guideLinks = guides
    .map((g) => `<li><a href="${escapeHtml(g.slug)}">${escapeHtml(g.h1)}</a></li>`)
    .join('');
  homeHtml = injectBootAndSeo(homeHtml, {
    boot: { home: true },
    articleHtml: `<h1>India's K–12 Opportunity &amp; Olympiad Discovery Platform</h1>
      <p>Discover verified Olympiads, government scholarships, science challenges, debates, arts, and sports opportunities for Classes 1–12 in India. Official registration links only, no login required.</p>
      <h2>2026–27 Guides &amp; Schedules</h2>
      <ul>${guideLinks}</ul>
      <h2>Browse by Class</h2>
      <p>${classLinks}</p>
      <h2>Browse by Category</h2>
      <ul>${catLinks}</ul>
      <p>Follow the <a href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&amp;utm_medium=homepage_seo">Myark WhatsApp Channel</a> for daily Class 1–12 deadline alerts.</p>`,
  });
  fs.writeFileSync(distIndex, homeHtml);

  let pages = 1;

  // Prerender /about/
  {
    const aboutTitle = 'About Myark — Democratizing K–12 Opportunities in India';
    const aboutDesc =
      'Learn how Myark helps Indian school students in Classes 1–12 discover verified Olympiads, government scholarships, sports, and wellness resources for free.';
    const aboutUrl = `${SITE}/about/`;
    let aboutHtml = applyPageSeo(template, {
      title: aboutTitle,
      description: aboutDesc,
      url: aboutUrl,
      jsonLd: [
        websiteJsonLd(),
        breadcrumbJsonLd([
          { name: 'Myark', url: `${SITE}/` },
          { name: 'About', url: aboutUrl },
        ]),
      ],
    });
    aboutHtml = injectBootAndSeo(aboutHtml, {
      boot: { about: true },
      articleHtml: `<p><a href="/">Myark</a> / About</p>
        <h1>Democratizing opportunity discovery for 250M+ Indian school students</h1>
        <p>${escapeHtml(aboutDesc)}</p>
        <p>Follow the <a href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&amp;utm_medium=about_seo">Myark WhatsApp Channel</a> for daily Class 1–12 deadline alerts.</p>`,
    });
    const aboutDir = path.join(ROOT, 'dist/about');
    ensureDir(aboutDir);
    fs.writeFileSync(path.join(aboutDir, 'index.html'), aboutHtml);
    pages += 1;
  }

  {
    const eligUrl = `${SITE}/eligibility/`;
    const eligTitle = 'What Am I Eligible For? — Class 1–12 Quiz | Myark';
    const eligDesc =
      'Answer 4 quick questions (class, state, category, family income) to find open Indian scholarships and school competitions you qualify for.';
    let eligHtml = applyPageSeo(template, {
      title: eligTitle,
      description: eligDesc,
      url: eligUrl,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: eligTitle,
          description: eligDesc,
          url: eligUrl,
          isPartOf: { '@type': 'WebSite', name: 'Myark', url: SITE },
        },
        breadcrumbJsonLd([
          { name: 'Myark', url: `${SITE}/` },
          { name: 'Eligibility Quiz', url: eligUrl },
        ]),
      ],
    });
    eligHtml = injectBootAndSeo(eligHtml, {
      boot: { eligibility: true },
      articleHtml: `<p><a href="/">Myark</a> / Eligibility Quiz</p>
        <h1>What scholarships and Olympiads am I eligible for?</h1>
        <p>${escapeHtml(eligDesc)}</p>`,
    });
    const eligDir = path.join(ROOT, 'dist/eligibility');
    ensureDir(eligDir);
    fs.writeFileSync(path.join(eligDir, 'index.html'), eligHtml);
    pages += 1;
  }

  for (const [key, meta] of Object.entries(categories)) {
    const catItems = opportunities.filter((o) => o.category === key && !o.noindex && !o.canonicalUrl);
    const count = catItems.length;
    const openCount = catItems.filter((o) => !isDeadlinePast(o.deadline)).length;
    const freeCount = catItems.filter((o) => o.feeAmount === 0 || o.fee === 'Free').length;
    const withYear = `${meta.name} 2026–27 | Myark`;
    const title = withYear.length <= 60 ? withYear : `${meta.name} | Myark`;
    const description = trimMeta(
      meta.description ||
        `Browse ${count} verified ${meta.name} opportunities for Class 1–12 students in India (2026–27). ${openCount} open or rolling. Official links only.`,
      155
    );
    const url = `${SITE}/c/${key}/`;
    const list = catItems
      .slice(0, 40)
      .map(
        (o) =>
          `<li><a href="/o/${escapeHtml(o.id)}/">${escapeHtml(o.shortTitle || o.title)}</a> — ${escapeHtml(o.gradeRange)} · ${isDeadlinePast(o.deadline) ? 'Closed' : escapeHtml(o.deadline)}</li>`
      )
      .join('');

    const catFaqs = [
      {
        q: `How many ${meta.name} opportunities are currently open on Myark?`,
        a: `Myark lists ${count} verified ${meta.name} programs for Indian school students, of which ${openCount} are open or rolling and ${freeCount} have free entry.`,
      },
      {
        q: `How do I choose and apply for ${meta.name}?`,
        a: `Check your child's class eligibility, whether registration is individual online or through school, and the official deadline. Every Myark listing links directly to the official organizer portal.`,
      },
    ];

    let html = applyPageSeo(template, {
      title,
      description,
      url,
      jsonLd: [
        websiteJsonLd(),
        breadcrumbJsonLd([
          { name: 'Myark', url: `${SITE}/` },
          { name: meta.name, url },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: meta.name,
          description,
          url,
          isPartOf: { '@type': 'WebSite', name: 'Myark', url: SITE },
        },
        faqJsonLd(catFaqs),
      ],
    });
    html = injectBootAndSeo(html, {
      boot: { category: key },
      articleHtml: `<p><a href="/">Myark</a> / ${escapeHtml(meta.name)}</p>
        <h1>${escapeHtml(meta.name)}</h1>
        <p>${escapeHtml(description)}</p>
        <h2>How to choose</h2>
        <p>${count} opportunities listed (${openCount} open or rolling, ${freeCount} free entry). Filter by your class and registration mode, then apply only via the official link.</p>
        <ul>${list}</ul>
        <h2>Frequently Asked Questions</h2>
        ${catFaqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}
        <p><a href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&amp;utm_medium=category_seo">Follow Myark WhatsApp Channel for daily deadline alerts</a></p>`,
    });
    const dir = path.join(ROOT, 'dist/c', key);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    pages += 1;
  }

  const CLASS_INTROS = {
    1: 'Class 1 students (ages 6–7) can start with school-level and individual online Olympiads like SOF IGKO, IEO, ISO, IMO, and ICSO, plus national art and storytelling contests.',
    2: 'Class 2 students (ages 7–8) can participate in foundational Math, English, Science, and GK Olympiads from SOF, CREST, and SilverZone alongside creative writing and drawing competitions.',
    3: 'Class 3 students — including 8-year-olds looking for verified competitions in India — can enter SOF, CREST, SilverZone, and Indian Talent Olympiads, plus national art, quiz, and science challenges.',
    4: 'Class 4 students (ages 9–10) have access to primary-level Olympiads, MyGov national contests, and early STEM/robotics challenges with official certificates.',
    5: 'Class 5 is a peak entry year for national Olympiads (SOF, CREST, SilverZone, ITO) and Navodaya/Sainik school preparation alongside national essay and innovation contests.',
    6: 'Class 6 students (ages 11–12) unlock middle-school scholarships like Deen Dayal SPARSH Yojana, INSPIRE Manak nominations, and national science and math Olympiads.',
    7: 'Class 7 students can prepare for NMMS (which uses Class 7 marks for Class 8 eligibility), apply for philately and state pre-matric scholarships, and enter junior science Olympiads.',
    8: 'Class 8 is the flagship year for India’s NMMS scholarship (₹12,000/year for Classes 9–12), state pre-matric portals, and national-level Olympiads and STEM fairs.',
    9: 'Class 9 students qualify for state pre-matric scholarships (UP, Karnataka SSP), corporate grants like HDFC Parivartan, and NSEJS/IOQM junior science and math Olympiad pipelines.',
    10: 'Class 10 students can apply for pre-matric and corporate scholarships (HDFC Parivartan, Tata Pankh), board-prep Olympiads, and national innovation challenges.',
    11: 'Class 11 students move into post-matric and senior secondary scholarships (Tata Capital Pankh, Buddy4Study Foundation, state portals) as well as HBCSE NSEs, IOQM, and Model UN circuits.',
    12: 'Class 12 students can apply for senior secondary merit-cum-means grants, Tata Pankh, national science and math Olympiads, and pre-college leadership and debate programs.',
  };

  // Prerender Class 1-12 hub pages (/class/{grade}/) with FAQPage
  for (let grade = 1; grade <= 12; grade += 1) {
    const classItems = opportunities.filter(
      (o) => !o.noindex && !o.canonicalUrl && Array.isArray(o.eligibleGrades) && o.eligibleGrades.includes(grade)
    );
    const openItems = classItems.filter((o) => !isDeadlinePast(o.deadline));
    const freeCount = classItems.filter((o) => o.feeAmount === 0 || o.fee === 'Free').length;
    const title = `Class ${grade} Olympiads & Scholarships 2026–27 | Myark`;
    const description = trimMeta(
      `Discover ${openItems.length} open and ${classItems.length} total verified Olympiads, scholarships, and competitions for Class ${grade} students in India (2026–27).`,
      155
    );
    const url = `${SITE}/class/${grade}/`;
    const classFaqs = [
      {
        q: `How many opportunities are listed for Class ${grade} on Myark?`,
        a: `Myark lists ${classItems.length} verified opportunities for Class ${grade} students in India (${openItems.length} currently open or rolling), including ${freeCount} free-entry programs.`,
      },
      {
        q: `How do Class ${grade} students apply for these Olympiads and scholarships?`,
        a: `Every listing on Myark links directly to the official organizer or government portal. Check whether the exam requires school registration (like SOF) or allows individual online registration (like CREST or MyGov).`,
      },
    ];
    const sorted = [...openItems, ...classItems.filter((o) => isDeadlinePast(o.deadline))];
    const listHtml = sorted
      .slice(0, 50)
      .map(
        (o) =>
          `<li><a href="/o/${escapeHtml(o.id)}/">${escapeHtml(o.shortTitle || o.title)}</a> — ${escapeHtml(categories[o.category]?.name || o.category)} · ${isDeadlinePast(o.deadline) ? 'Closed' : escapeHtml(o.deadline)}</li>`
      )
      .join('');

    let html = applyPageSeo(template, {
      title,
      description,
      url,
      jsonLd: [
        websiteJsonLd(),
        breadcrumbJsonLd([
          { name: 'Myark', url: `${SITE}/` },
          { name: `Class ${grade}`, url },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `Class ${grade} Opportunities`,
          description,
          url,
          isPartOf: { '@type': 'WebSite', name: 'Myark', url: SITE },
        },
        faqJsonLd(classFaqs),
      ],
    });
    html = injectBootAndSeo(html, {
      boot: { grade },
      articleHtml: `<p><a href="/">Myark</a> / Class ${grade}</p>
        <h1>Olympiads, Scholarships &amp; Competitions for Class ${grade} (2026–27)</h1>
        <p>${escapeHtml(CLASS_INTROS[grade] || '')}</p>
        <p><strong>Quick answer:</strong> Class ${grade} students in India have ${openItems.length} open or rolling opportunities out of ${classItems.length} verified listings on Myark (${freeCount} free entry), all linking directly to official portals.</p>
        <ul>${listHtml}</ul>
        <h2>Frequently Asked Questions</h2>
        ${classFaqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}
        <p><a href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&amp;utm_medium=class_seo">Follow Myark WhatsApp Channel for daily deadline alerts</a></p>`,
    });
    const dir = path.join(ROOT, 'dist/class', String(grade));
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    pages += 1;
  }

  // Prerender Section 4 hub & guide pages with FAQPage markup
  for (const guide of guides) {
    const guideUrl = `${SITE}${guide.slug}`;
    const faqJsonLd = {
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
    const webPageJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: guide.h1,
      description: guide.description,
      url: guideUrl,
      dateModified: guide.lastVerified,
      isPartOf: { '@type': 'WebSite', name: 'Myark', url: SITE },
    };

    let guideHtml = applyPageSeo(template, {
      title: guide.title,
      description: guide.description,
      url: guideUrl,
      type: 'article',
      alternates: guide.alternates || [],
      jsonLd: [
        webPageJsonLd,
        breadcrumbJsonLd([
          { name: 'Myark', url: `${SITE}/` },
          { name: guide.categoryLink.name, url: `${SITE}${guide.categoryLink.url}` },
          { name: guide.h1, url: guideUrl },
        ]),
        faqJsonLd,
      ],
    });

    const ths = (guide.tableHeaders || [])
      .map((h) => `<th style="text-align:left;padding:0.5rem;border-bottom:2px solid #cbd5e1">${escapeHtml(h)}</th>`)
      .join('');
    const trs = (guide.tableRows || [])
      .map(
        (row) =>
          `<tr>${row
            .map((cell, cIdx) => `<td data-label="${escapeHtml(guide.tableHeaders?.[cIdx] || '')}" style="padding:0.5rem;border-bottom:1px solid #e2e8f0">${escapeHtml(cell)}</td>`)
            .join('')}</tr>`
      )
      .join('');
    const officialHtml = (guide.officialLinks || [])
      .map((l) => `<li><a href="${escapeHtml(l.url)}" rel="noopener noreferrer">${escapeHtml(l.label)}</a></li>`)
      .join('');
    const faqHtml = (guide.faqs || [])
      .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
      .join('');

    guideHtml = injectBootAndSeo(guideHtml, {
      boot: { guideSlug: guide.slug },
      articleHtml: `<p><a href="/">Myark</a> / <a href="${escapeHtml(guide.categoryLink.url)}">${escapeHtml(guide.categoryLink.name)}</a></p>
        <h1>${escapeHtml(guide.h1)}</h1>
        <p><strong>Quick answer:</strong> ${escapeHtml(guide.quickAnswer)}</p>
        <p><small>Last verified: ${escapeHtml(guide.lastVerified)}</small></p>
        <h2>${escapeHtml(guide.tableCaption || 'Schedule & Details')}</h2>
        <table class="stack" style="width:100%;border-collapse:collapse;margin:1rem 0"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
        <h2>Official Sources</h2>
        <ul>${officialHtml}</ul>
        <h2>Frequently Asked Questions</h2>
        ${faqHtml}
        <p><a href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&amp;utm_medium=guide_seo">Follow Myark WhatsApp Channel for daily Class 1–12 deadline alerts</a></p>`,
    });

    const relDir = guide.slug.replace(/^\/|\/$/g, '');
    const dir = path.join(ROOT, 'dist', relDir);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, 'index.html'), guideHtml);
    pages += 1;
  }

  for (const item of opportunities) {
    const title = opportunityTitle(item);
    const description = opportunityDescription(item);
    const url = `${SITE}/o/${item.id}/`;
    const catName = categories[item.category]?.name || item.category;
    const closed = isDeadlinePast(item.deadline);
    const feeText = item.fee || (item.feeAmount === 0 ? 'Free' : `₹${item.feeAmount}`);
    const oppFaqs = [
      {
        q: `Who is eligible for ${item.shortTitle || item.title}?`,
        a: `Students in ${item.gradeRange} can participate. ${Array.isArray(item.eligibilitySummary) && item.eligibilitySummary.length ? item.eligibilitySummary[0] : 'Check the official portal for full criteria.'}`,
      },
      {
        q: `What is the deadline and fee for ${item.shortTitle || item.title}?`,
        a: `${closed ? `The ${item.deadline} cycle has closed; check the official site for the next cycle.` : `Deadline: ${item.scannedDeadline || item.deadline}.`} Entry fee: ${feeText}.`,
      },
    ];
    const isDuplicate = Boolean(item.noindex || item.canonicalUrl);
    let html = applyPageSeo(template, {
      title,
      description,
      url,
      canonicalUrl: item.canonicalUrl,
      type: 'article',
      jsonLd: [
        opportunityJsonLd(item),
        breadcrumbJsonLd([
          { name: 'Myark', url: `${SITE}/` },
          { name: catName, url: `${SITE}/c/${item.category}/` },
          { name: item.shortTitle || item.title, url },
        ]),
        ...(isDuplicate ? [] : [faqJsonLd(oppFaqs)]),
      ],
    });

    if (isDuplicate) {
      html = upsertMeta(html, 'name', 'robots', 'noindex,follow');
      html = upsertMeta(html, 'name', 'googlebot', 'noindex,follow');
    }

    const openAlternatives = closed
      ? opportunities
          .filter((o) => o.id !== item.id && o.category === item.category && !o.noindex && !o.canonicalUrl && !isDeadlinePast(o.deadline))
          .slice(0, 3)
          .map((o) => `<li><a href="/o/${escapeHtml(o.id)}/">${escapeHtml(o.shortTitle || o.title)}</a> — ${escapeHtml(o.deadline)}</li>`)
          .join('')
      : '';

    const eligibility = Array.isArray(item.eligibilitySummary)
      ? item.eligibilitySummary.map((line) => `<li>${escapeHtml(line)}</li>`).join('')
      : '';

    html = injectBootAndSeo(html, {
      boot: { opportunityId: item.id },
      articleHtml: `<p><a href="/">Myark</a> / <a href="/c/${escapeHtml(item.category)}/">${escapeHtml(catName)}</a></p>
        <h1>${escapeHtml(item.title)}${closed ? ' (Closed for current cycle)' : ''}</h1>
        <p><strong>Quick answer:</strong> ${escapeHtml(item.title)} is organized by ${escapeHtml(item.organizer)} for ${escapeHtml(item.gradeRange)}. Entry fee: ${escapeHtml(feeText)}. ${closed ? `The ${escapeHtml(item.deadline)} deadline has passed; check the official link for the next cycle.` : `Deadline: ${escapeHtml(item.scannedDeadline || item.deadline)}.`}</p>
        <p><small>Last verified: ${escapeHtml(item.lastVerified || DEFAULT_LASTMOD)}</small></p>
        <p><strong>Class:</strong> ${escapeHtml(item.gradeRange)} · <strong>Deadline:</strong> ${escapeHtml(item.scannedDeadline || item.deadline)} · <strong>Fee:</strong> ${escapeHtml(feeText)}</p>
        <p>${escapeHtml(item.prizeSummary || item.prize)}</p>
        ${eligibility ? `<h2>Eligibility</h2><ul>${eligibility}</ul>` : ''}
        <p>${escapeHtml(item.howToApply || '')}</p>
        ${openAlternatives ? `<h2>Open Alternatives</h2><ul>${openAlternatives}</ul>` : ''}
        <h2>Frequently Asked Questions</h2>
        ${oppFaqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}
        <p><a href="${escapeHtml(item.officialUrl)}">Open official site</a> · <a href="/o/${escapeHtml(item.id)}/">View on Myark</a> · <a href="https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A?utm_source=getmyark&amp;utm_medium=listing_seo">Follow WhatsApp Channel for deadline alerts</a></p>`,
    });

    const dir = path.join(ROOT, 'dist/o', item.id);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    pages += 1;
  }

  fs.writeFileSync(path.join(ROOT, 'dist/sitemap.xml'), buildSitemap());
  fs.writeFileSync(path.join(ROOT, 'dist/robots.txt'), buildRobots());
  console.log(`[seo] Prerendered ${pages} HTML pages into dist/ (home + categories + opportunities)`);
}

writePublicFiles();
if (writeDist) prerenderDist();
