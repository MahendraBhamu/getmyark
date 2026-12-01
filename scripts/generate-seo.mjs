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

const today = new Date().toISOString().slice(0, 10);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function opportunityDescription(item) {
  const fee =
    item.feeAmount === 0 || item.fee === 'Free'
      ? 'Free entry'
      : item.fee || (item.feeAmount != null ? `Fee ₹${item.feeAmount}` : 'See official fee');
  return `${item.gradeRange}. ${item.prizeSummary || item.prize}. ${fee}. Deadline: ${item.scannedDeadline || item.deadline}. Official link on Myark.`;
}

function opportunityTitle(item) {
  const year = new Date().getFullYear();
  return `${item.shortTitle || item.title} ${year} — Eligibility, Deadline & Official Link | Myark`;
}

function opportunityJsonLd(item) {
  const url = `${SITE}/o/${item.id}/`;
  const isScholarship = item.category === 'scholarships';
  return {
    '@context': 'https://schema.org',
    '@type': isScholarship ? 'Scholarship' : 'EducationEvent',
    name: item.title,
    description: opportunityDescription(item),
    url,
    organizer: { '@type': 'Organization', name: item.organizer },
    offers: {
      '@type': 'Offer',
      price: String(item.feeAmount ?? 0),
      priceCurrency: 'INR',
      url: item.officialUrl || url,
    },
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
  const urls = [
    { loc: `${SITE}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${SITE}/about/`, priority: '0.8', changefreq: 'monthly' },
    ...Object.keys(categories).map((key) => ({
      loc: `${SITE}/c/${key}/`,
      priority: '0.85',
      changefreq: 'daily',
    })),
    ...opportunities.map((item) => ({
      loc: `${SITE}/o/${item.id}/`,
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
    <lastmod>${today}</lastmod>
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
  const bootScript = `<script>window.__Myark_BOOT__=${JSON.stringify(boot)};</script>`;
  const article = `<article id="Myark-seo-content" style="max-width:42rem;margin:1.5rem auto;padding:1rem 1.25rem;font-family:system-ui,sans-serif;line-height:1.5;color:#15241F">${articleHtml}</article>`;
  let next = html;
  if (next.includes('<div id="root"></div>')) {
    next = next.replace('<div id="root"></div>', `${article}\n    <div id="root"></div>\n    ${bootScript}`);
  } else {
    next = next.replace('</body>', `${article}\n${bootScript}\n</body>`);
  }
  return next;
}

function applyPageSeo(html, { title, description, url, type = 'website', jsonLd = [] }) {
  let out = html;
  out = upsertTitle(out, title);
  out = upsertMeta(out, 'name', 'description', description);
  out = upsertCanonical(out, url);
  out = upsertMeta(out, 'property', 'og:type', type);
  out = upsertMeta(out, 'property', 'og:url', url);
  out = upsertMeta(out, 'property', 'og:title', title);
  out = upsertMeta(out, 'property', 'og:description', description);
  out = upsertMeta(out, 'property', 'og:image', OG);
  out = upsertMeta(out, 'name', 'twitter:card', 'summary_large_image');
  out = upsertMeta(out, 'name', 'twitter:title', title);
  out = upsertMeta(out, 'name', 'twitter:description', description);
  out = upsertMeta(out, 'name', 'twitter:image', OG);
  out = upsertJsonLd(out, jsonLd);
  return out;
}

function writePublicFiles() {
  const publicDir = path.join(ROOT, 'public');
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), buildSitemap());
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), buildRobots());
  console.log(
    `[seo] Wrote public/sitemap.xml (${1 + Object.keys(categories).length + opportunities.length} URLs) and robots.txt`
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

  // Enrich home page
  const homeHtml = applyPageSeo(template, {
    title: "Myark - India's K-12 Opportunity & Olympiad Discovery Platform",
    description:
      'Find open Olympiads, government scholarships, debates, and school fests for Classes 1–12 in India. Official links only.',
    url: `${SITE}/`,
    jsonLd: [websiteJsonLd()],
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
        <p>${escapeHtml(aboutDesc)}</p>`,
    });
    const aboutDir = path.join(ROOT, 'dist/about');
    ensureDir(aboutDir);
    fs.writeFileSync(path.join(aboutDir, 'index.html'), aboutHtml);
    pages += 1;
  }

  for (const [key, meta] of Object.entries(categories)) {
    const count = opportunities.filter((o) => o.category === key).length;
    const title = `${meta.name} for Classes 1–12 in India | Myark`;
    const description =
      meta.description ||
      `Browse ${count} open ${meta.name} opportunities for Indian school students. Official apply links only.`;
    const url = `${SITE}/c/${key}/`;
    const list = opportunities
      .filter((o) => o.category === key)
      .slice(0, 40)
      .map(
        (o) =>
          `<li><a href="/o/${escapeHtml(o.id)}/">${escapeHtml(o.shortTitle || o.title)}</a> — ${escapeHtml(o.gradeRange)}</li>`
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
      ],
    });
    html = injectBootAndSeo(html, {
      boot: { category: key },
      articleHtml: `<p><a href="/">Myark</a> / ${escapeHtml(meta.name)}</p>
        <h1>${escapeHtml(meta.name)}</h1>
        <p>${escapeHtml(description)}</p>
        <p>${count} opportunities listed.</p>
        <ul>${list}</ul>`,
    });
    const dir = path.join(ROOT, 'dist/c', key);
    ensureDir(dir);
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    pages += 1;
  }

  for (const item of opportunities) {
    const title = opportunityTitle(item);
    const description = opportunityDescription(item);
    const url = `${SITE}/o/${item.id}/`;
    const catName = categories[item.category]?.name || item.category;
    let html = applyPageSeo(template, {
      title,
      description,
      url,
      type: 'article',
      jsonLd: [
        opportunityJsonLd(item),
        breadcrumbJsonLd([
          { name: 'Myark', url: `${SITE}/` },
          { name: catName, url: `${SITE}/c/${item.category}/` },
          { name: item.shortTitle || item.title, url },
        ]),
      ],
    });

    const eligibility = Array.isArray(item.eligibilitySummary)
      ? item.eligibilitySummary.map((line) => `<li>${escapeHtml(line)}</li>`).join('')
      : '';

    html = injectBootAndSeo(html, {
      boot: { opportunityId: item.id },
      articleHtml: `<p><a href="/">Myark</a> / <a href="/c/${escapeHtml(item.category)}/">${escapeHtml(catName)}</a></p>
        <h1>${escapeHtml(item.title)}</h1>
        <p><strong>Organizer:</strong> ${escapeHtml(item.organizer)}</p>
        <p><strong>Class:</strong> ${escapeHtml(item.gradeRange)} · <strong>Deadline:</strong> ${escapeHtml(item.scannedDeadline || item.deadline)} · <strong>Fee:</strong> ${escapeHtml(item.fee || (item.feeAmount === 0 ? 'Free' : `₹${item.feeAmount}`))}</p>
        <p>${escapeHtml(item.prizeSummary || item.prize)}</p>
        ${eligibility ? `<h2>Eligibility</h2><ul>${eligibility}</ul>` : ''}
        <p>${escapeHtml(item.howToApply || '')}</p>
        <p><a href="${escapeHtml(item.officialUrl)}">Open official site</a> · <a href="/o/${escapeHtml(item.id)}/">View on Myark</a></p>`,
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
