import fs from 'node:fs';
import path from 'node:path';
import {
  SEO_UNIT_ROUTES,
  SCHOOLS_SEO_PAGE,
  INTERNATIONAL_SEO_PAGE,
  ESCAPE_ROOMS_GALLERY_SEO,
  ESCAPE_ROOMS_CATALOG,
  RESEARCH_LABS_HUB_SEO,
  RESEARCH_LABS_SEO_PAGES,
  SITE_ORIGIN,
  getLessonSeoSlugList,
} from '../src/data/seo_routes.js';

const MAX_ASSET = 25 * 1024 * 1024; // Cloudflare Pages 25 MiB per-file limit
const MAX_JS = 500 * 1024; // 500 kB Vite JS chunk budget
const MAX_CF_FILES = 19000; // Safety buffer below Cloudflare Pages 20,000-file ceiling

const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error('❌ dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

const overAsset = [];
const overJs = [];
const seoErrors = [];
let totalFiles = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else {
      totalFiles++;
      const size = fs.statSync(fullPath).size;
      if (size > MAX_ASSET) {
        overAsset.push(`${path.relative(process.cwd(), fullPath)} (${(size / 1048576).toFixed(2)} MiB)`);
      }
      if (fullPath.includes(path.join('dist', 'assets')) && fullPath.endsWith('.js') && size > MAX_JS) {
        overJs.push(`${entry.name} (${(size / 1024).toFixed(1)} KiB)`);
      }
    }
  }
}

walk(distDir);

if (totalFiles > MAX_CF_FILES) {
  seoErrors.push(
    `dist/ file count (${totalFiles}) exceeds safe Cloudflare Pages threshold (${MAX_CF_FILES} / 20,000).`,
  );
}

const sitemapPath = path.join(distDir, 'sitemap.xml');
const headersPath = path.join(distDir, '_headers');
const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
const headersTxt = fs.existsSync(headersPath) ? fs.readFileSync(headersPath, 'utf8') : '';
const slugSet = new Set(SEO_UNIT_ROUTES.map((r) => r.slug));

if (!sitemap.includes(`<loc>${SITE_ORIGIN}/</loc>`)) {
  seoErrors.push(`Homepage missing from dist/sitemap.xml (${SITE_ORIGIN}/)`);
}
if (!fs.existsSync(path.join(distDir, 'privacy.html'))) {
  seoErrors.push('Missing legal page: dist/privacy.html');
}
if (!fs.existsSync(path.join(distDir, 'terms.html'))) {
  seoErrors.push('Missing legal page: dist/terms.html');
}
const schoolsPath = path.join(distDir, SCHOOLS_SEO_PAGE.slug, 'index.html');
const schoolsCanonical = `${SITE_ORIGIN}/${SCHOOLS_SEO_PAGE.slug}/`;
if (!fs.existsSync(schoolsPath)) {
  seoErrors.push(`Missing static SEO page: dist/${SCHOOLS_SEO_PAGE.slug}/index.html`);
} else {
  const sHtml = fs.readFileSync(schoolsPath, 'utf8');
  if (sHtml.includes('noindex')) {
    seoErrors.push('Expected dist/schools/index.html to be indexable (noindex tag found)');
  }
  if (!sHtml.includes(`rel="canonical" href="${schoolsCanonical}"`)) {
    seoErrors.push(`Canonical mismatch on dist/schools/index.html (expected ${schoolsCanonical})`);
  }
  const bannedSchoolsClaims = [
    /£0(?![.\d])/i,
    /£49\b/i,
    /£99\b/i,
    /£199\b/i,
    /History Hub Plus/i,
    /Request (?:Department |Primary )?Invoice/i,
    /\bfree forever\b/i,
    /\bZero GDPR\b/i,
  ];
  for (const pat of bannedSchoolsClaims) {
    if (pat.test(sHtml)) {
      seoErrors.push(`Prohibited commercial/pricing or GDPR claim (${pat}) found in dist/schools/index.html`);
    }
  }
}
if (!sitemap.includes(`<loc>${schoolsCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${schoolsCanonical}`);
}
if (!headersTxt.includes(`/${SCHOOLS_SEO_PAGE.slug}*`)) {
  seoErrors.push(`Missing edge cache rule in _headers for /${SCHOOLS_SEO_PAGE.slug}*`);
} else {
  const schoolsHeaderMatch = headersTxt.match(/\/schools\*[\s\S]*?(?=\n\/|$)/);
  if (schoolsHeaderMatch && /noindex/i.test(schoolsHeaderMatch[0])) {
    seoErrors.push('Remove X-Robots-Tag: noindex from /schools* block in dist/_headers');
  }
}

// Verify /international/ SEO spoke
const intlPath = path.join(distDir, INTERNATIONAL_SEO_PAGE.slug, 'index.html');
const intlCanonical = `${SITE_ORIGIN}/${INTERNATIONAL_SEO_PAGE.slug}/`;
if (!fs.existsSync(intlPath)) {
  seoErrors.push(`Missing static SEO page: dist/${INTERNATIONAL_SEO_PAGE.slug}/index.html`);
} else {
  const iHtml = fs.readFileSync(intlPath, 'utf8');
  if (iHtml.includes('noindex')) {
    seoErrors.push('Expected dist/international/index.html to be indexable (noindex tag found)');
  }
  if (!iHtml.includes(`rel="canonical" href="${intlCanonical}"`)) {
    seoErrors.push(`Canonical mismatch on dist/international/index.html (expected ${intlCanonical})`);
  }
  const bannedIntlClaims = [
    /£0(?![.\d])/i,
    /£49\b/i,
    /£99\b/i,
    /£199\b/i,
    /History Hub Plus/i,
    /Request (?:Department |Primary )?Invoice/i,
    /\bfree forever\b/i,
    /\bZero GDPR\b/i,
  ];
  for (const pat of bannedIntlClaims) {
    if (pat.test(iHtml)) {
      seoErrors.push(`Prohibited commercial/pricing or GDPR claim (${pat}) found in dist/international/index.html`);
    }
  }
}
if (!sitemap.includes(`<loc>${intlCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${intlCanonical}`);
}
if (!headersTxt.includes(`/${INTERNATIONAL_SEO_PAGE.slug}*`)) {
  seoErrors.push(`Missing edge cache rule in _headers for /${INTERNATIONAL_SEO_PAGE.slug}*`);
} else {
  const intlHeaderMatch = headersTxt.match(/\/international\*[\s\S]*?(?=\n\/|$)/);
  if (intlHeaderMatch && /noindex/i.test(intlHeaderMatch[0])) {
    seoErrors.push('Remove X-Robots-Tag: noindex from /international* block in dist/_headers');
  }
}

for (const route of SEO_UNIT_ROUTES) {
  const routeHtmlPath = path.join(distDir, route.slug, 'index.html');
  if (!fs.existsSync(routeHtmlPath)) {
    seoErrors.push(`Missing static SEO page: dist/${route.slug}/index.html`);
    continue;
  }

  const html = fs.readFileSync(routeHtmlPath, 'utf8');
  const expectedCanonical = `${SITE_ORIGIN}/${route.slug}/`;

  if (!html.includes(`rel="canonical" href="${expectedCanonical}"`)) {
    seoErrors.push(`Canonical mismatch on dist/${route.slug}/index.html (expected ${expectedCanonical})`);
  }
  if (!sitemap.includes(`<loc>${expectedCanonical}</loc>`)) {
    seoErrors.push(`Missing from dist/sitemap.xml: ${expectedCanonical}`);
  }
  if (!headersTxt.includes(`/${route.slug}*`)) {
    seoErrors.push(`Missing edge cache rule in _headers for /${route.slug}*`);
  }

  for (const targetSlug of slugSet) {
    if (html.includes(`href="/${targetSlug}"`)) {
      seoErrors.push(
        `Bare non-trailing-slash internal link href="/${targetSlug}" in dist/${route.slug}/index.html`,
      );
    }
  }
}

const dbPath = path.resolve(process.cwd(), 'database.json');
const db = fs.existsSync(dbPath) ? JSON.parse(fs.readFileSync(dbPath, 'utf8')) : {};
let verifiedLessonRoutes = 0;

for (const route of SEO_UNIT_ROUTES) {
  const unitRecord = db[route.unitId];
  const unitData = (unitRecord && (unitRecord.data || unitRecord)) || {};
  const lessons = unitData.lessons || unitData.subtopics || [];
  const lessonSlugs = getLessonSeoSlugList(lessons);
  lessonSlugs.forEach((lSlug) => {
    const lessonHtmlPath = path.join(distDir, route.slug, lSlug, 'index.html');
    const expectedLessonCanonical = `${SITE_ORIGIN}/${route.slug}/${lSlug}/`;
    if (!fs.existsSync(lessonHtmlPath)) {
      seoErrors.push(`Missing static lesson SEO page: dist/${route.slug}/${lSlug}/index.html`);
      return;
    }
    const lHtml = fs.readFileSync(lessonHtmlPath, 'utf8');
    if (!lHtml.includes(`rel="canonical" href="${expectedLessonCanonical}"`)) {
      seoErrors.push(`Canonical mismatch on dist/${route.slug}/${lSlug}/index.html`);
    }
    if (!sitemap.includes(`<loc>${expectedLessonCanonical}</loc>`)) {
      seoErrors.push(`Missing lesson URL from dist/sitemap.xml: ${expectedLessonCanonical}`);
    }
    verifiedLessonRoutes++;
  });
}

// Verify /research-labs/ hub + dedicated lab SEO pages + zero duplicate /research-labs/escape-rooms/
const researchHubHtmlPath = path.join(distDir, RESEARCH_LABS_HUB_SEO.slug, 'index.html');
const researchHubCanonical = `${SITE_ORIGIN}/${RESEARCH_LABS_HUB_SEO.slug}/`;
if (!fs.existsSync(researchHubHtmlPath)) {
  seoErrors.push(`Missing static SEO page: dist/${RESEARCH_LABS_HUB_SEO.slug}/index.html`);
} else {
  const rHubHtml = fs.readFileSync(researchHubHtmlPath, 'utf8');
  if (!rHubHtml.includes(`rel="canonical" href="${researchHubCanonical}"`)) {
    seoErrors.push(`Canonical mismatch on dist/${RESEARCH_LABS_HUB_SEO.slug}/index.html (expected ${researchHubCanonical})`);
  }
}
if (!sitemap.includes(`<loc>${researchHubCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${researchHubCanonical}`);
}
if (!headersTxt.includes(`/${RESEARCH_LABS_HUB_SEO.slug}*`)) {
  seoErrors.push(`Missing edge cache rule in _headers for /${RESEARCH_LABS_HUB_SEO.slug}*`);
}
for (const lab of RESEARCH_LABS_SEO_PAGES) {
  const labHtmlPath = path.join(distDir, RESEARCH_LABS_HUB_SEO.slug, lab.labSlug, 'index.html');
  const labCanonical = `${SITE_ORIGIN}/${RESEARCH_LABS_HUB_SEO.slug}/${lab.labSlug}/`;
  if (!fs.existsSync(labHtmlPath)) {
    seoErrors.push(`Missing static SEO page: dist/${RESEARCH_LABS_HUB_SEO.slug}/${lab.labSlug}/index.html`);
  } else {
    const labHtml = fs.readFileSync(labHtmlPath, 'utf8');
    if (!labHtml.includes(`rel="canonical" href="${labCanonical}"`)) {
      seoErrors.push(`Canonical mismatch on dist/${RESEARCH_LABS_HUB_SEO.slug}/${lab.labSlug}/index.html (expected ${labCanonical})`);
    }
  }
  if (!sitemap.includes(`<loc>${labCanonical}</loc>`)) {
    seoErrors.push(`Missing from dist/sitemap.xml: ${labCanonical}`);
  }
}
if (sitemap.includes(`<loc>${SITE_ORIGIN}/${RESEARCH_LABS_HUB_SEO.slug}/escape-rooms/</loc>`)) {
  seoErrors.push(`Duplicate Escape Rooms URL found in dist/sitemap.xml (/research-labs/escape-rooms/)`);
}

// Verify /escape-rooms/ gallery + individual mission SEO pages
const escapeGalleryHtmlPath = path.join(distDir, ESCAPE_ROOMS_GALLERY_SEO.slug, 'index.html');
const escapeGalleryCanonical = `${SITE_ORIGIN}/${ESCAPE_ROOMS_GALLERY_SEO.slug}/`;
if (!fs.existsSync(escapeGalleryHtmlPath)) {
  seoErrors.push(`Missing static SEO page: dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/index.html`);
} else {
  const eGalleryHtml = fs.readFileSync(escapeGalleryHtmlPath, 'utf8');
  if (!eGalleryHtml.includes(`rel="canonical" href="${escapeGalleryCanonical}"`)) {
    seoErrors.push(`Canonical mismatch on dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/index.html (expected ${escapeGalleryCanonical})`);
  }
}
if (!sitemap.includes(`<loc>${escapeGalleryCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${escapeGalleryCanonical}`);
}
if (!headersTxt.includes(`/${ESCAPE_ROOMS_GALLERY_SEO.slug}*`)) {
  seoErrors.push(`Missing edge cache rule in _headers for /${ESCAPE_ROOMS_GALLERY_SEO.slug}*`);
}
for (const item of ESCAPE_ROOMS_CATALOG) {
  const itemHtmlPath = path.join(distDir, ESCAPE_ROOMS_GALLERY_SEO.slug, item.slug, 'index.html');
  const itemCanonical = `${SITE_ORIGIN}/${ESCAPE_ROOMS_GALLERY_SEO.slug}/${item.slug}/`;
  if (!fs.existsSync(itemHtmlPath)) {
    seoErrors.push(`Missing static SEO page: dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/${item.slug}/index.html`);
  } else {
    const itemHtml = fs.readFileSync(itemHtmlPath, 'utf8');
    if (!itemHtml.includes(`rel="canonical" href="${itemCanonical}"`)) {
      seoErrors.push(`Canonical mismatch on dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/${item.slug}/index.html (expected ${itemCanonical})`);
    }
  }
  if (!sitemap.includes(`<loc>${itemCanonical}</loc>`)) {
    seoErrors.push(`Missing from dist/sitemap.xml: ${itemCanonical}`);
  }
}

if (overAsset.length || overJs.length || seoErrors.length) {
  if (overAsset.length) console.error('❌ Oversized Cloudflare assets (>25 MiB):', overAsset);
  if (overJs.length) console.error('❌ Oversized JS chunks (>500 kB):', overJs);
  if (seoErrors.length) console.error('❌ SEO / Cloudflare ceiling errors:', seoErrors);
  process.exit(1);
}

console.log(
  `✅ Cloudflare Edge (${totalFiles.toLocaleString()} / 20,000 files, <25 MiB assets, <500 kB JS) & ${SEO_UNIT_ROUTES.length} courses + ${verifiedLessonRoutes} lesson SEO pages + /schools/ + /international/ + privacy/terms + ${RESEARCH_LABS_SEO_PAGES.length + 1} research-labs + ${ESCAPE_ROOMS_CATALOG.length + 1} escape-rooms + sitemap.xml verified!`,
);
