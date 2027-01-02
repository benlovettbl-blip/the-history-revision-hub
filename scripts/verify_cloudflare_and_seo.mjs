import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  SEO_UNIT_ROUTES,
  SCHOOLS_SEO_PAGE,
  PLANNER_SEO_PAGE,
  RECAPS_SEO_PAGE,
  INTERNATIONAL_SEO_PAGE,
  LIBRARY_HUB_SEO,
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
        overAsset.push(
          `${path.relative(process.cwd(), fullPath)} (${(size / 1048576).toFixed(2)} MiB)`,
        );
      }
      if (
        fullPath.includes(path.join('dist', 'assets')) &&
        fullPath.endsWith('.js') &&
        size > MAX_JS
      ) {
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
const redirectsPath = path.join(distDir, '_redirects');
const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
const headersTxt = fs.existsSync(headersPath) ? fs.readFileSync(headersPath, 'utf8') : '';
const redirectsTxt = fs.existsSync(redirectsPath) ? fs.readFileSync(redirectsPath, 'utf8') : '';
let staticRedirectCount = 0;
let dynamicRedirectCount = 0;
let seenDynamicRedirect = false;
for (const line of redirectsTxt.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const parts = trimmed.split(/\s+/);
  const src = parts[0] || '';
  const dst = parts[1] || '';
  const status = parts[2] || '302';
  const isDynamic = seenDynamicRedirect || src.includes('*') || src.includes(':') || status === '200';
  if (isDynamic) {
    seenDynamicRedirect = true;
    dynamicRedirectCount++;
  } else {
    staticRedirectCount++;
  }
  if (
    /^\/(?:schools|international|planner)(?:\/\*|\/)?$/i.test(src) &&
    dst === '/'
  ) {
    seoErrors.push(
      `Forbidden redirect in dist/_redirects blocks free hub route: "${trimmed}"`,
    );
  }
}
if (staticRedirectCount > 2000) {
  seoErrors.push(
    `dist/_redirects has ${staticRedirectCount} static rules — exceeds Cloudflare 2,000-static-rule limit [code 100324]!`,
  );
}
if (dynamicRedirectCount > 100) {
  seoErrors.push(
    `dist/_redirects has ${dynamicRedirectCount} dynamic rules (every rule after the first * wildcard counts as dynamic) — exceeds Cloudflare 100-dynamic-rule limit [code 100324]! Move all exact-path 301s above the first wildcard.`,
  );
}
const headerPatterns = headersTxt
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line.startsWith('/'));
if (headerPatterns.length > 100) {
  seoErrors.push(
    `dist/_headers has ${headerPatterns.length} rules — exceeds Cloudflare 100-rule maximum [code 100324]!`,
  );
}
for (const requiredSecHdr of [
  'X-Content-Type-Options: nosniff',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'X-Frame-Options: SAMEORIGIN',
  'Permissions-Policy:',
]) {
  if (!headersTxt.includes(requiredSecHdr)) {
    seoErrors.push(`Missing global security header in dist/_headers: ${requiredSecHdr}`);
  }
}
const routeCachePatterns = headerPatterns.filter((p) => p !== '/*');
const hasHeaderRule = (slug) =>
  routeCachePatterns.some((pattern) => {
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    const re = new RegExp(`^${escaped}$`);
    return re.test(`/${slug}/`) || re.test(`/${slug}`);
  });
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
const rightsRegPath = path.join(distDir, 'master_rights_register.html');
if (fs.existsSync(rightsRegPath)) {
  const rrHtml = fs.readFileSync(rightsRegPath, 'utf8');
  if (!rrHtml.includes(`rel="canonical" href="${SITE_ORIGIN}/master_rights_register"`)) {
    seoErrors.push(
      `Missing canonical link on dist/master_rights_register.html (expected ${SITE_ORIGIN}/master_rights_register)`,
    );
  }
}
if (!/\/data\/\*[\s\S]*?X-Robots-Tag:\s*noindex/i.test(headersTxt)) {
  seoErrors.push('Missing X-Robots-Tag: noindex on /data/* in dist/_headers');
}
if (!fs.existsSync(path.join(distDir, 'postcards.html'))) {
  seoErrors.push('Missing Praise Postcards page: dist/postcards.html');
}
if (!sitemap.includes(`<loc>${SITE_ORIGIN}/postcards</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${SITE_ORIGIN}/postcards`);
}
const praiseLandingPath = path.join(distDir, 'praise-postcards', 'index.html');
const praiseLandingCanonical = `${SITE_ORIGIN}/praise-postcards/`;
if (!fs.existsSync(praiseLandingPath)) {
  seoErrors.push('Missing Praise Postcards landing page: dist/praise-postcards/index.html');
} else {
  const plHtml = fs.readFileSync(praiseLandingPath, 'utf8');
  if (!plHtml.includes(`rel="canonical" href="${praiseLandingCanonical}"`)) {
    seoErrors.push(
      `Canonical mismatch on dist/praise-postcards/index.html (expected ${praiseLandingCanonical})`,
    );
  }
}
if (!sitemap.includes(`<loc>${praiseLandingCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${praiseLandingCanonical}`);
}
if (!hasHeaderRule('praise-postcards')) {
  seoErrors.push('Missing edge cache rule in _headers for /praise-postcards*');
}
if (!hasHeaderRule('recaps')) {
  seoErrors.push('Missing edge cache rule in _headers for /recaps*');
}
// Verify /schools/, /international/, /planner/, and /recaps/ static SEO pages (100% free sharing)
for (const hubMeta of [SCHOOLS_SEO_PAGE, INTERNATIONAL_SEO_PAGE, PLANNER_SEO_PAGE, RECAPS_SEO_PAGE]) {
  const hubPath = path.join(distDir, hubMeta.slug, 'index.html');
  const hubCanonical = `${SITE_ORIGIN}/${hubMeta.slug}/`;
  if (!fs.existsSync(hubPath)) {
    seoErrors.push(`Missing static SEO page: dist/${hubMeta.slug}/index.html`);
  } else {
    const hHtml = fs.readFileSync(hubPath, 'utf8');
    if (!hHtml.includes(`rel="canonical" href="${hubCanonical}"`)) {
      seoErrors.push(
        `Canonical mismatch on dist/${hubMeta.slug}/index.html (expected ${hubCanonical})`,
      );
    }
  }
  if (!sitemap.includes(`<loc>${hubCanonical}</loc>`)) {
    seoErrors.push(`Missing from dist/sitemap.xml: ${hubCanonical}`);
  }
  if (!hasHeaderRule(hubMeta.slug)) {
    seoErrors.push(`Missing edge cache rule in _headers for /${hubMeta.slug}*`);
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
    seoErrors.push(
      `Canonical mismatch on dist/${route.slug}/index.html (expected ${expectedCanonical})`,
    );
  }
  if (!sitemap.includes(`<loc>${expectedCanonical}</loc>`)) {
    seoErrors.push(`Missing from dist/sitemap.xml: ${expectedCanonical}`);
  }
  if (!hasHeaderRule(route.slug)) {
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
    seoErrors.push(
      `Canonical mismatch on dist/${RESEARCH_LABS_HUB_SEO.slug}/index.html (expected ${researchHubCanonical})`,
    );
  }
}
if (!sitemap.includes(`<loc>${researchHubCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${researchHubCanonical}`);
}
if (!hasHeaderRule(RESEARCH_LABS_HUB_SEO.slug)) {
  seoErrors.push(`Missing edge cache rule in _headers for /${RESEARCH_LABS_HUB_SEO.slug}*`);
}
for (const lab of RESEARCH_LABS_SEO_PAGES) {
  const labHtmlPath = path.join(distDir, RESEARCH_LABS_HUB_SEO.slug, lab.labSlug, 'index.html');
  const labCanonical = `${SITE_ORIGIN}/${RESEARCH_LABS_HUB_SEO.slug}/${lab.labSlug}/`;
  if (!fs.existsSync(labHtmlPath)) {
    seoErrors.push(
      `Missing static SEO page: dist/${RESEARCH_LABS_HUB_SEO.slug}/${lab.labSlug}/index.html`,
    );
  } else {
    const labHtml = fs.readFileSync(labHtmlPath, 'utf8');
    if (!labHtml.includes(`rel="canonical" href="${labCanonical}"`)) {
      seoErrors.push(
        `Canonical mismatch on dist/${RESEARCH_LABS_HUB_SEO.slug}/${lab.labSlug}/index.html (expected ${labCanonical})`,
      );
    }
  }
  if (!sitemap.includes(`<loc>${labCanonical}</loc>`)) {
    seoErrors.push(`Missing from dist/sitemap.xml: ${labCanonical}`);
  }
}
if (sitemap.includes(`<loc>${SITE_ORIGIN}/${RESEARCH_LABS_HUB_SEO.slug}/escape-rooms/</loc>`)) {
  seoErrors.push(
    `Duplicate Escape Rooms URL found in dist/sitemap.xml (/research-labs/escape-rooms/)`,
  );
}

// Verify /escape-rooms/ gallery + individual mission SEO pages
const escapeGalleryHtmlPath = path.join(distDir, ESCAPE_ROOMS_GALLERY_SEO.slug, 'index.html');
const escapeGalleryCanonical = `${SITE_ORIGIN}/${ESCAPE_ROOMS_GALLERY_SEO.slug}/`;
if (!fs.existsSync(escapeGalleryHtmlPath)) {
  seoErrors.push(`Missing static SEO page: dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/index.html`);
} else {
  const eGalleryHtml = fs.readFileSync(escapeGalleryHtmlPath, 'utf8');
  if (!eGalleryHtml.includes(`rel="canonical" href="${escapeGalleryCanonical}"`)) {
    seoErrors.push(
      `Canonical mismatch on dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/index.html (expected ${escapeGalleryCanonical})`,
    );
  }
}
if (!sitemap.includes(`<loc>${escapeGalleryCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${escapeGalleryCanonical}`);
}
if (!hasHeaderRule(ESCAPE_ROOMS_GALLERY_SEO.slug)) {
  seoErrors.push(`Missing edge cache rule in _headers for /${ESCAPE_ROOMS_GALLERY_SEO.slug}*`);
}
for (const item of ESCAPE_ROOMS_CATALOG) {
  const itemHtmlPath = path.join(distDir, ESCAPE_ROOMS_GALLERY_SEO.slug, item.slug, 'index.html');
  const itemCanonical = `${SITE_ORIGIN}/${ESCAPE_ROOMS_GALLERY_SEO.slug}/${item.slug}/`;
  if (!fs.existsSync(itemHtmlPath)) {
    seoErrors.push(
      `Missing static SEO page: dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/${item.slug}/index.html`,
    );
  } else {
    const itemHtml = fs.readFileSync(itemHtmlPath, 'utf8');
    if (!itemHtml.includes(`rel="canonical" href="${itemCanonical}"`)) {
      seoErrors.push(
        `Canonical mismatch on dist/${ESCAPE_ROOMS_GALLERY_SEO.slug}/${item.slug}/index.html (expected ${itemCanonical})`,
      );
    }
  }
  if (!sitemap.includes(`<loc>${itemCanonical}</loc>`)) {
    seoErrors.push(`Missing from dist/sitemap.xml: ${itemCanonical}`);
  }
}

// Verify /library/ static SEO hub
const libraryHubHtmlPath = path.join(distDir, LIBRARY_HUB_SEO.slug, 'index.html');
const libraryHubCanonical = `${SITE_ORIGIN}/${LIBRARY_HUB_SEO.slug}/`;
if (!fs.existsSync(libraryHubHtmlPath)) {
  seoErrors.push(`Missing static SEO page: dist/${LIBRARY_HUB_SEO.slug}/index.html`);
} else {
  const libHtml = fs.readFileSync(libraryHubHtmlPath, 'utf8');
  if (!libHtml.includes(`rel="canonical" href="${libraryHubCanonical}"`)) {
    seoErrors.push(
      `Canonical mismatch on dist/${LIBRARY_HUB_SEO.slug}/index.html (expected ${libraryHubCanonical})`,
    );
  }
}
if (!sitemap.includes(`<loc>${libraryHubCanonical}</loc>`)) {
  seoErrors.push(`Missing from dist/sitemap.xml: ${libraryHubCanonical}`);
}
if (!hasHeaderRule(LIBRARY_HUB_SEO.slug)) {
  seoErrors.push(`Missing edge cache rule in _headers for /${LIBRARY_HUB_SEO.slug}*`);
}

// Permanent dist/units/ & Static-Asset Firewall Guard (strict allowlist prevents Staff-only HTML/PDF/MP3 leaks into Cloudflare Pages)
const firewallViolations = [];
const liveFlipbookRelSet = new Set();
const readerSrcPath = path.resolve(process.cwd(), 'src', 'digital_textbook_reader.js');
if (!fs.existsSync(readerSrcPath)) {
  firewallViolations.push('Missing src/digital_textbook_reader.js — cannot verify live Flipbooks.');
} else {
  try {
    const readerSrc = fs.readFileSync(readerSrcPath, 'utf8');
    const sIdx = readerSrc.indexOf('function makeKs2TwelvePageBook');
    const eIdx = readerSrc.indexOf('export function getLessonTextbookLocator');
    if (sIdx < 0 || eIdx <= sIdx) {
      firewallViolations.push('Failed to locate TEXTBOOK_CATALOG anchors in src/digital_textbook_reader.js.');
    } else {
      const snippet =
        readerSrc.slice(sIdx, eIdx).replace(/\bexport\s+(const|function)\b/g, '$1') +
        '\nmodule.exports = { TEXTBOOK_CATALOG };';
      const mod = { exports: {} };
      vm.runInNewContext(snippet, { module: mod, exports: mod.exports });
      for (const cfg of Object.values(mod.exports.TEXTBOOK_CATALOG || {})) {
        for (const kt of Object.values(cfg.keyTopics || {})) {
          if (!kt.htmlUrl) continue;
          const rel = String(kt.htmlUrl).replace(/^\/+/, '');
          liveFlipbookRelSet.add(rel);
          if (!fs.existsSync(path.join(distDir, rel))) {
            firewallViolations.push(`Missing live Flipbook HTML in dist/: ${rel}`);
          }
        }
      }
      if (liveFlipbookRelSet.size === 0) {
        firewallViolations.push('TEXTBOOK_CATALOG parsed 0 live Flipbook editions.');
      }
    }
  } catch (err) {
    firewallViolations.push(`Failed to verify TEXTBOOK_CATALOG flipbooks: ${err?.message || err}`);
  }
}

const ALLOWED_EXPLICIT_DIST_UNIT_HTMLS = new Set([
  'units/usa/revision_worksheet_civil_rights.html',
  'units/eee/eee_workbook_minimock_kt1.html',
  'units/eee/eee_workbook_minimock_kt2.html',
  'units/eee/eee_workbook_minimock_kt3.html',
  'units/crime_punishment/crime_punishment_whitechapel_answers.html',
  'units/edexcel_medicine/edexcel_medicine_western_front_answers.html',
  'units/migrants_britain/migrants_britain_notting_hill_answers.html',
  'units/warfare_british_society/warfare_british_society_london_ww2_answers.html',
]);
const ALLOWED_UNIT_MEDIA_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.avif']);

const distUnitsDir = path.join(distDir, 'units');
if (fs.existsSync(distUnitsDir)) {
  const walkFirewall = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkFirewall(full);
        continue;
      }
      const relFromUnits = path.relative(distUnitsDir, full).replace(/\\/g, '/');
      const fullRel = `units/${relFromUnits}`;
      const parts = relFromUnits.split('/');
      const sub2 = parts[1] || '';
      const base = entry.name.toLowerCase();
      const ext = path.extname(base);

      if (ext === '.pdf') {
        firewallViolations.push(`Stray PDF in dist/units/: ${relFromUnits}`);
      } else if (ext === '.mp3') {
        firewallViolations.push(`Stray MP3 in dist/units/: ${relFromUnits}`);
      } else if (ext === '.html') {
        const allowedHtml =
          (sub2 === 'visual_sheets' && parts.length === 3) ||
          (sub2 === 'worksheets' && parts.length === 3) ||
          (parts.length === 2 && base === 'retrieval_answers.html') ||
          liveFlipbookRelSet.has(fullRel) ||
          ALLOWED_EXPLICIT_DIST_UNIT_HTMLS.has(fullRel);
        if (!allowedHtml) {
          firewallViolations.push(`Non-allowlisted HTML exposed in dist/units/: ${relFromUnits}`);
        }
      } else if (sub2 === 'assets' && ALLOWED_UNIT_MEDIA_EXTS.has(ext)) {
        if (/^(?:preview_page\d+|snap_p\d+|page\d+_preview)\.png$/i.test(base)) {
          firewallViolations.push(`QA preview PNG in dist/units/: ${relFromUnits}`);
        }
      } else {
        firewallViolations.push(`Unexpected non-allowlisted file in dist/units/: ${relFromUnits}`);
      }
    }
  };
  walkFirewall(distUnitsDir);
}
// Verify 0 stray MP3s in dist/assets/, 0 exposed root SOW/QA docs, and <= 10 live portrait JPGs in dist/images/callsigns/
const distAssetsDir = path.join(distDir, 'assets');
if (fs.existsSync(distAssetsDir)) {
  const walkAssets = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkAssets(full);
      else if (entry.name.toLowerCase().endsWith('.mp3')) {
        firewallViolations.push(`Stray MP3 in dist/assets/: ${path.relative(distDir, full).replace(/\\/g, '/')}`);
      }
    }
  };
  walkAssets(distAssetsDir);
}
for (const forbiddenDistRel of [
  'scheme_of_work.html',
  'docs/History_Curriculum_QA_Checklist_and_KS3_Roadmap.pdf',
  'source_visual_verification_gallery.html',
]) {
  if (fs.existsSync(path.join(distDir, forbiddenDistRel))) {
    firewallViolations.push(`Forbidden internal/staff file exposed in dist/: ${forbiddenDistRel}`);
  }
}
const distCallsignsDir = path.join(distDir, 'images', 'callsigns');
if (fs.existsSync(distCallsignsDir)) {
  const csFiles = fs.readdirSync(distCallsignsDir);
  if (csFiles.length > 10) {
    firewallViolations.push(`Retired callsign archive leaked into dist/images/callsigns/ (${csFiles.length} files; only <=10 live portrait JPGs allowed).`);
  }
  const badCs = csFiles.filter((f) => !f.toLowerCase().endsWith('.jpg'));
  if (badCs.length > 0) {
    firewallViolations.push(`Non-JPG callsign files in dist/images/callsigns/: ${badCs.join(', ')}`);
  }
}
if (firewallViolations.length > 0) {
  seoErrors.push(
    `dist/ firewall violations (${firewallViolations.length}): ${firewallViolations.slice(0, 15).join('; ')}`,
  );
}

if (overAsset.length || overJs.length || seoErrors.length) {
  if (overAsset.length) console.error('❌ Oversized Cloudflare assets (>25 MiB):', overAsset);
  if (overJs.length) console.error('❌ Oversized JS chunks (>500 kB):', overJs);
  if (seoErrors.length) console.error('❌ SEO / Cloudflare ceiling errors:', seoErrors);
  process.exit(1);
}

console.log(
  `✅ Cloudflare Edge (${totalFiles.toLocaleString()} / 20,000 files, ${headerPatterns.length} / 100 _headers rules, ${staticRedirectCount}/2000 static & ${dynamicRedirectCount}/100 dynamic _redirects + security headers, <25 MiB assets, <500 kB JS) & ${SEO_UNIT_ROUTES.length} courses + ${verifiedLessonRoutes} lesson SEO pages + /library/ + privacy/terms + ${RESEARCH_LABS_SEO_PAGES.length + 1} research-labs + ${ESCAPE_ROOMS_CATALOG.length + 1} escape-rooms + /schools/, /international/ & /planner/ free hubs + sitemap.xml verified!`,
);
