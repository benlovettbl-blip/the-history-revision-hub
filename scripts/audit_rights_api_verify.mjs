#!/usr/bin/env node
/**
 * HistoryStep — Read-Only App-Wide Archival Rights & Provenance API Audit
 *
 * Strictly READ-ONLY against scripts/master_rights_database.json, data/*.json,
 * public/images/**, and public/units/**. Writes reports and API cache ONLY to:
 *   audits/rights_api_audit/
 *
 * Usage:
 *   node scripts/audit_rights_api_verify.mjs [--priority-only] [--skip-wm] [--skip-binary] [--refresh]
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const ARGS = new Set(process.argv.slice(2));
const PRIORITY_ONLY = ARGS.has('--priority-only');
const SKIP_WM = ARGS.has('--skip-wm');
const SKIP_BINARY = ARGS.has('--skip-binary');
const REFRESH_CACHE = ARGS.has('--refresh');

const RIGHTS_DB_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');
const OUT_DIR = path.join(ROOT, 'audits', 'rights_api_audit');
const CACHE_PATH = path.join(OUT_DIR, 'api_cache.json');
const REPORT_JSON_PATH = path.join(OUT_DIR, 'rights_api_audit_report.json');
const REPORT_MD_PATH = path.join(OUT_DIR, 'rights_api_audit_summary.md');

const USER_AGENT =
  'HistoryStepRightsAudit/1.0 (https://historystep.co.uk; contact@historystep.co.uk)';
const PRIORITY_UNITS = ['cme_new', 'gcse_cold_war', 'usa', 'maos_china'];
const PRIORITY_UNIT_SET = new Set(PRIORITY_UNITS);

const META_KEYS = new Set([
  'platform',
  'document_title',
  'version',
  'published_date',
  'legal_framework',
  'units',
  'total_units',
  'total_sources',
  'total_lessons',
  'total_registered_sources',
  'last_audit',
  'total_verified_assets',
  'total_sources_documented',
  'last_updated',
]);

const SCALAR_SKIP_KEYS = new Set([
  'total_verified_assets',
  'total_sources_documented',
  'last_updated',
]);

// Known AI generator signatures (metadata, captions, filenames, binary headers)
const AI_PATTERN =
  /\b(midjourney|dall[-_ ]?e|stable[-_ ]?diffusion|craiyon|novelai|ai[-_ ]?generated|generated (?:by|with|using) (?:an )?ai|synthetic[-_ ]?image|nano[-_ ]?banana|adobe firefly|google imagen|leonardo[-_ ]?ai|flux[-_ ]?(?:1|pro|dev|schnell)|comfyui|automatic1111|ideogram|trainedalgorithmicmedia|compositewithTrainedAlgorithmicMedia)\b/i;

// Binary-level AI metadata patterns (more specific to avoid false positives in random bytes)
const BINARY_AI_PATTERNS = [
  /midjourney/i,
  /dall[-_ ]?e(?:\s*[23])?/i,
  /stable[-_ ]?diffusion/i,
  /comfyui/i,
  /automatic1111/i,
  /invokeai/i,
  /novelai/i,
  /adobe firefly/i,
  /trainedalgorithmicmedia/i,
  /compositewithtrainedalgorithmicmedia/i,
  /c2pa\.ai_generated/i,
  /ai[-_ ]generated/i,
  /imagen\s*[234]/i,
  /nano[-_ ]?banana/i,
  /leonardo\.ai/i,
  /ideogram\.ai/i,
  /flux\.1/i,
  /chatgpt.*image/i,
  /openai.*image/i,
];

// Press / stock agency commercial-copyright markers
const PRESS_AGENCY_PATTERN =
  /\b(associated press|ap photo|ap images|ap archive|reuters|agence france[- ]presse|\bafp\b|united press|\bupi\b|getty images|corbis|alamy|shutterstock|istock(?:photo)?|bridgeman|bettmann|keystone[- ]france|keystone view company|sygma|sipa press|gamma press|magnum photos|black star|hulton archive|pa images|press association|solo syndication|topfoto|mary evans|akg[- ]images|time[- ]life|life magazine|popperfoto|mirrorpix|rex features|zuma press)\b/i;

// Note: pre-1929 / Library of Congress public domain photos sometimes mention Keystone View Company or Bettmann
const PRE_1930_SAFE_AGENCY_NOTE = /\b(keystone view company|bettmann)\b/i;

// Placeholder / generic creator or repository markers
const PLACEHOLDER_PATTERN =
  /\b(contemporary artist|official archival record|tbd|to be confirmed|todo|placeholder|unverified|insert credit|lorem ipsum|author unknown\s*\/\s*contemporary|unknown photographer\s*\/\s*official|archival record\s*\/\s*official)\b/i;

const US_GOV_CLAIM_PATTERN =
  /\b(pd[- ]?usgov|17\s*u\.?s\.?c\.?\s*§?\s*105|17\s*u\.?s\.?\s*code\s*§?\s*105|us federal government|u\.s\. federal government|united states federal government|work of the (?:u\.?s\.?|us|united states) (?:federal )?government|pd[- ]?usgov[- ]?(?:potus|military|cia|doe|epa|fbi|fda|nasa|dos|usda|navy|army|airforce|marines)|white house photographic office)\b/i;

const NON_US_UK_NATIONAL_PATTERN =
  /\b(israel|israeli|gpo\.gov\.il|israel government press office|idf|egypt|egyptian|lebanon|lebanese|sudan|sudanese|syria|syrian|jordan|jordanian|palestine|palestinian|unrwa|iran|iranian|iraq|iraqi|saudi|turkey|turkish|china|chinese|prc|xinhua|taiwan|russia|russian|soviet|ussr|tass|novosti|bundesarchiv|germany|german|france|french|poland|polish|vietnam|vietnamese|korea|korean|cuba|cuban|india|indian|pakistan|japan|japanese|south africa|brazil|mexico|australia|australian|canada|canadian|non[- ]aligned|yugoslav)\b/i;

const NON_EEA_SHORT_TERM_COUNTRIES =
  /\b(israel|israeli|israel government press office|gpo\.gov\.il|egypt|egyptian|lebanon|lebanese|sudan|sudanese|syria|syrian|jordan|jordanian|palestine|palestinian|iran|iranian|iraq|iraqi|saudi|turkey|turkish|china|chinese|prc|xinhua|taiwan|russia|russian|soviet|ussr|vietnam|vietnamese|korea|korean|cuba|cuban|india|indian|pakistan|japan|japanese|south africa|brazil|mexico|australia|australian|canada|canadian)\b/i;

const FAIR_DEALING_PATTERN =
  /\b(fair dealing|fair use|cdpa\s*1988\s*s\.?3[02]|s\.?32|illustration for instruction|non[- ]commercial|nc[- ]sa|nc[- ]nd|by[- ]nc|by[- ]nd)\b/i;

const HUB_IP_PATTERN =
  /\b(original hub (?:cartographic )?ip|historystep ip|natural earth|openfreemap|history revision hub.*original|original commercial vector|public domain\s*\/\s*original hub ip)\b/i;

const TEXT_EXCERPT_PATTERN =
  /\b(public domain official speech|public domain historical text|public domain medieval text|public domain tudor statute|treaty or short educational|statutory fair dealing\s*[—-]\s*criticism|criticism, review & quotation|public domain speech|parliamentary transcript|primary text excerpt)\b/i;

const NON_COMMERCIAL_LICENSE_PATTERN =
  /\b(non[- ]?commercial|by[- ]nc|cc[- ]by[- ]nc|nc[- ]sa|nc[- ]nd|-nc\b)\b/i;

const NO_DERIVATIVES_LICENSE_PATTERN = /\b(no[- ]?derivs?|by[- ]nd|cc[- ]by[- ]nd|-nd\b)\b/i;

const KNOWN_NON_FREE_LICENSE_PATTERN =
  /\b(non[- ]?free|fair use|copyrighted(?!\s*free use)|all rights reserved|permission required|unknown copyright|unfree)\b/i;

const SAFE_COMMERCIAL_WM_LICENSE_PATTERN =
  /^(public domain|pd\b|pd[-_]|cc0|cc[- ]by(?:[- ]sa)?\s*[0-9.]+|cc[- ]by(?:[- ]sa)?\b|ogl\b|attribution|creative commons attribution|zero|no restrictions|gfdl|fal\b|copyrighted free use|free art|european parliament)/i;

const UK_SCHOOL_RECOGNITION_EXCLUSION = new RegExp(`\\b${['meon', 'cross'].join('')}\\b`, 'i');

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------
function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function extractMaxYear(str) {
  const s = String(str || '');
  const years = [...s.matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)]
    .map((m) => Number(m[1]))
    .filter((y) => y <= 2026);
  if (!years.length) return null;
  return Math.max(...years);
}

function extractMinYear(str) {
  const s = String(str || '');
  const years = [...s.matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)]
    .map((m) => Number(m[1]))
    .filter((y) => y <= 2026);
  if (!years.length) return null;
  return Math.min(...years);
}

function parseWikimediaFileTitle(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const u = rawUrl.trim();
  const m = u.match(/commons\.wikimedia\.org\/wiki\/(?:File(?::|%3A)|Image(?::|%3A))([^#?]+)/i);
  if (!m) return null;
  let title = m[1];
  try {
    title = decodeURIComponent(title);
  } catch {
    // keep raw
  }
  return `File:${title.replace(/_/g, ' ').trim()}`;
}

function normalizeTitleKey(t) {
  return String(t || '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function parseUrlSafe(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const u = rawUrl.trim();
  if (!/^https?:\/\//i.test(u)) return null;
  try {
    return new URL(u);
  } catch {
    return null;
  }
}

function isBareHomepageUrl(parsed) {
  if (!parsed) return false;
  const p = parsed.pathname.replace(/\/+$/, '').toLowerCase();
  if (p === '' || p === '/en' || p === '/uk' || p === '/home' || p === '/index.html') {
    return parsed.search === '' && parsed.hash === '';
  }
  return false;
}

function extractNaraId(row) {
  const combined = `${row.accession_id || ''} ${row.catalogue_id || ''} ${row.source_url || ''} ${row.url || ''}`;
  const urlMatch = combined.match(/catalog\.archives\.gov\/id\/(\d{4,10})/i);
  if (urlMatch) return urlMatch[1];
  const naraMatch = combined.match(/\bNARA(?:\s*ID)?\s*[:#-]?\s*(\d{5,9})\b/i);
  if (naraMatch) return naraMatch[1];
  return null;
}

function tokenizeName(str) {
  const stop = new Set([
    'the',
    'and',
    'for',
    'from',
    'with',
    'official',
    'photo',
    'photograph',
    'photographer',
    'photography',
    'office',
    'archive',
    'archives',
    'national',
    'united',
    'states',
    'department',
    'library',
    'congress',
    'government',
    'press',
    'collection',
    'unknown',
    'author',
    'anonymous',
    'federal',
    'state',
    'staff',
    'public',
    'domain',
    'museum',
    'historic',
    'historical',
    'digital',
    'record',
    'via',
    'commons',
    'wikimedia',
    'file',
    'credit',
    'courtesy',
    'white',
    'house',
    'agency',
    'bureau',
    'service',
    'signal',
    'corps',
    'army',
    'navy',
    'air',
    'force',
    'defense',
    'defence',
    'ministry',
    'nara',
    'loc',
  ]);
  return new Set(
    stripHtml(str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !stop.has(t)),
  );
}

function isGenericUnknownCreator(str) {
  const s = stripHtml(str).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  return /^(unknown|unknown author|unknown author unknown author|unknown author unknown author or not provided|unknown author or not provided|unknown photographer.*|anonymous|not credited|uncredited|not provided|author unknown|n a|none)?$/.test(s);
}

function hasCreatorConflict(dbCreator, wmArtist, wmCredit) {
  const dbClean = stripHtml(dbCreator);
  const wmClean = stripHtml(`${wmArtist || ''} ${wmCredit || ''}`);
  if (!dbClean || !wmClean) return false;
  if (PLACEHOLDER_PATTERN.test(dbClean)) return true;

  // Treat "Unknown authorUnknown author" vs "Unknown author Unknown author" as formatting-only, NOT a conflict
  if (isGenericUnknownCreator(dbClean) && isGenericUnknownCreator(wmArtist)) {
    return false;
  }

  // Check surname / meaningful token overlap
  const dbTokens = tokenizeName(dbClean);
  const wmTokens = tokenizeName(wmClean);
  if (!dbTokens.size || !wmTokens.size) return false;

  let overlap = 0;
  for (const t of dbTokens) {
    if (wmTokens.has(t)) overlap++;
  }
  if (overlap > 0) return false;

  // Reduce false positives when both just name institutions
  const institutionalOnly =
    /^(iwm|imperial war museum|bundesarchiv|wellcome|british library|npg|met|rijksmuseum|un|unrwa|cia|fbi|nasa|dod|usaf|usn|usmc|gpo|israel gpo|state archives|national archives|natural earth|historystep|history revision hub|president|white house)\b/i;
  if (institutionalOnly.test(dbClean) && institutionalOnly.test(stripHtml(wmArtist))) {
    return false;
  }
  // If WM says generic "Unknown author" while DB attributes a specific creator, treat as soft verification note (handled separately)
  if (isGenericUnknownCreator(wmArtist) && !isGenericUnknownCreator(dbClean)) {
    return false;
  }
  return true;
}

function isLocalAssetPath(p) {
  return (
    typeof p === 'string' &&
    p.trim().startsWith('/') &&
    /\.(?:jpg|jpeg|png|webp|gif|svg)$/i.test(p.trim())
  );
}

function resolveLocalFile(assetPath) {
  if (!isLocalAssetPath(assetPath)) return null;
  const rel = assetPath.trim().replace(/^\/+/, '');
  const p1 = path.join(ROOT, 'public', rel);
  if (fs.existsSync(p1)) return p1;
  const p2 = path.join(ROOT, rel);
  if (fs.existsSync(p2)) return p2;
  return null;
}

function inspectLocalBinary(absPath) {
  try {
    const stat = fs.statSync(absPath);
    if (stat.size === 0) return { ok: false, error: 'EMPTY_FILE', size: 0 };
    const ext = path.extname(absPath).toLowerCase();
    const fd = fs.openSync(absPath, 'r');
    const headLen = Math.min(stat.size, 65536);
    const buf = Buffer.alloc(headLen);
    fs.readSync(fd, buf, 0, headLen, 0);
    // Also read tail for PNG/JPEG XMP/C2PA comments if file <= 12MB
    let tailBuf = Buffer.alloc(0);
    if (stat.size > headLen && stat.size <= 12 * 1024 * 1024) {
      const tailLen = Math.min(stat.size - headLen, 65536);
      tailBuf = Buffer.alloc(tailLen);
      fs.readSync(fd, tailBuf, 0, tailLen, stat.size - tailLen);
    }
    fs.closeSync(fd);

    const headText = buf.slice(0, 512).toString('utf8').trimStart();
    if (
      ext !== '.svg' &&
      (/^<!doctype\s+html/i.test(headText) ||
        /^<html/i.test(headText) ||
        /^<\?xml/i.test(headText) && !/<svg/i.test(headText) ||
        headText.startsWith('{"error') ||
        headText.includes('Just a moment...'))
    ) {
      return { ok: false, error: 'HTML_OR_ERROR_MASQUERADING_AS_IMAGE', size: stat.size };
    }

    let formatValid = true;
    let detectedFormat = null;
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) detectedFormat = '.jpg';
    else if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) detectedFormat = '.png';
    else if (buf.slice(0, 3).toString('ascii') === 'GIF') detectedFormat = '.gif';
    else if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') detectedFormat = '.webp';
    else if (ext === '.svg' && /<svg\b/i.test(buf.toString('utf8'))) detectedFormat = '.svg';

    const normExt = ext === '.jpeg' ? '.jpg' : ext;
    formatValid = detectedFormat !== null;
    const extMismatch = formatValid && detectedFormat !== normExt;

    const scanStr =
      ext === '.svg'
        ? fs.readFileSync(absPath, 'utf8')
        : buf.toString('latin1') + '\n' + tailBuf.toString('latin1');
    const aiHits = [];
    for (const pat of BINARY_AI_PATTERNS) {
      const m = scanStr.match(pat);
      if (m) aiHits.push(m[0]);
    }
    if (/created by google generative ai|synthid/i.test(scanStr)) {
      aiHits.push('GoogleGenerativeAI/SynthID');
    }
    const uniqueAiHits = [...new Set(aiHits)];
    // Distinguish camera retouch (Samsung Photo Assist reflection removal) from generative AI synthesis
    const isCameraRetouchOnly =
      uniqueAiHits.length > 0 &&
      /photo assist/i.test(scanStr) &&
      !/google generative ai|synthid|midjourney|dall[-_ ]?e|stable[-_ ]?diffusion|comfyui|automatic1111/i.test(scanStr) &&
      uniqueAiHits.every((h) => /trainedalgorithmicmedia/i.test(h));

    const hasSchoolLeak = ext === '.svg' && UK_SCHOOL_RECOGNITION_EXCLUSION.test(scanStr);

    return {
      ok: formatValid && (uniqueAiHits.length === 0 || isCameraRetouchOnly) && !extMismatch,
      formatValid,
      detectedFormat,
      extMismatch,
      size: stat.size,
      aiHits: isCameraRetouchOnly ? [] : uniqueAiHits,
      cameraRetouchNote: isCameraRetouchOnly ? 'Samsung Photo Assist (compositeWithTrainedAlgorithmicMedia)' : null,
      hasSchoolLeak,
      error: !formatValid
        ? 'CORRUPT_OR_INVALID_IMAGE_MAGIC_BYTES'
        : uniqueAiHits.length && !isCameraRetouchOnly
          ? 'BINARY_AI_SIGNATURE'
          : extMismatch
            ? `FORMAT_EXTENSION_MISMATCH(file=${ext},actual=${detectedFormat})`
            : null,
    };
  } catch (err) {
    return { ok: false, error: `READ_ERR:${err.message}`, size: 0 };
  }
}

// ---------------------------------------------------------------------------
// Load KDP, Cover, and Print Product Usage Map
// ---------------------------------------------------------------------------
function buildUsageMap() {
  const usage = new Map(); // normalized assetPath -> Set(usageLabel)
  function add(assetPath, label) {
    if (!assetPath || typeof assetPath !== 'string') return;
    const norm = assetPath.trim().replace(/^public\//, '/').replace(/^([^/])/, '/$1').toLowerCase();
    if (!usage.has(norm)) usage.set(norm, new Set());
    usage.get(norm).add(label);
  }

  // 1. data/*.json cover_image, homepage_background, workbooks[].image
  const dataDir = path.join(ROOT, 'data');
  if (fs.existsSync(dataDir)) {
    for (const file of fs.readdirSync(dataDir)) {
      if (!file.endsWith('.json')) continue;
      const unitId = file.replace(/\.json$/, '');
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
        const ud = parsed.data || parsed;
        if (isLocalAssetPath(ud.cover_image)) add(ud.cover_image, `UNIT_COVER:${unitId}`);
        if (isLocalAssetPath(ud.homepage_background))
          add(ud.homepage_background, `HERO_BG:${unitId}`);
        if (Array.isArray(ud.workbooks)) {
          ud.workbooks.forEach((w, i) => {
            if (w && isLocalAssetPath(w.image))
              add(w.image, `WORKBOOK_COVER:${unitId}#${i + 1}`);
          });
        }
      } catch {
        // skip non-unit JSON
      }
    }
  }

  // 2. KDP book scripts & TES/standalone cover packs
  const kdpFiles = [
    { rel: 'scripts/generate_kdp_rapid_revision_book.mjs', tag: 'KDP_MEDICINE_BOOK' },
    { rel: 'scripts/lib/kdp_book_weimar.mjs', tag: 'KDP_WEIMAR_BOOK' },
    { rel: 'scripts/lib/kdp_book_cme.mjs', tag: 'KDP_CME_BOOK' },
    { rel: 'scripts/generate_tes_bundle_covers.mjs', tag: 'TES_BUNDLE_COVER' },
    { rel: 'scripts/generate_all_standalone_cover_packs.cjs', tag: 'STANDALONE_COVER_PACK' },
  ];
  const pathRe = /['"`]((?:\/|public\/)(?:images|units)\/[^'"`\s?]+\.(?:jpg|jpeg|png|webp|gif|svg))['"`]/gi;
  for (const kf of kdpFiles) {
    const abs = path.join(ROOT, kf.rel);
    if (!fs.existsSync(abs)) continue;
    const text = fs.readFileSync(abs, 'utf8');
    let m;
    while ((m = pathRe.exec(text)) !== null) {
      const p = m[1].replace(/^public\//, '/');
      const isCoverLine = /cover/i.test(text.slice(Math.max(0, m.index - 80), m.index + m[0].length + 40));
      add(p, isCoverLine ? `${kf.tag}_COVER` : `${kf.tag}_INTERIOR`);
    }
  }

  // 3. Scan render_* textbook & workbook scripts for priority units
  const scriptsDir = path.join(ROOT, 'scripts');
  for (const f of fs.readdirSync(scriptsDir)) {
    if (!/^render_(?:cme|cold_war|usa|maos_china|medicine|weimar)/i.test(f)) continue;
    const abs = path.join(scriptsDir, f);
    const text = fs.readFileSync(abs, 'utf8');
    let m;
    while ((m = pathRe.exec(text)) !== null) {
      add(m[1].replace(/^public\//, '/'), `PRINT_SCRIPT:${f}`);
    }
  }

  return usage;
}

// ---------------------------------------------------------------------------
// Load & Save API Cache
// ---------------------------------------------------------------------------
function loadCache() {
  if (REFRESH_CACHE || !fs.existsSync(CACHE_PATH)) {
    return {
      meta: { created: new Date().toISOString(), wm_batches: 0 },
      wikimedia: {}, // normalizedTitleKey -> apiEntry
      locStatus: null,
      naraStatus: null,
      nara: {},
    };
  }
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
  } catch {
    return { meta: { created: new Date().toISOString(), wm_batches: 0 }, wikimedia: {}, locStatus: null, naraStatus: null, nara: {} };
  }
}

function saveCache(cache) {
  ensureDir(OUT_DIR);
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf8');
}

// ---------------------------------------------------------------------------
// Live API Verifiers
// ---------------------------------------------------------------------------
async function fetchWikimediaBatch(titles) {
  const params = new URLSearchParams({
    action: 'query',
    titles: titles.join('|'),
    prop: 'imageinfo',
    iiprop: 'extmetadata|url|size|mime|sha1',
    iiurlwidth: '400',
    redirects: '1',
    format: 'json',
    formatversion: '2',
  });
  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  let attempt = 0;
  while (attempt < 4) {
    attempt++;
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      });
      if (res.status === 429 || res.status >= 500) {
        const waitMs = 1500 * attempt;
        console.warn(`  [WM] HTTP ${res.status} on batch (attempt ${attempt}), backing off ${waitMs}ms...`);
        await sleep(waitMs);
        continue;
      }
      if (!res.ok) {
        throw new Error(`Wikimedia HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (attempt >= 4) throw err;
      await sleep(1200 * attempt);
    }
  }
  return null;
}

function simplifyWmPage(page) {
  if (page.missing) {
    return {
      status: 'MISSING',
      title: page.title,
      missing: true,
    };
  }
  const ii = Array.isArray(page.imageinfo) && page.imageinfo[0] ? page.imageinfo[0] : null;
  if (!ii) {
    return {
      status: 'NO_IMAGEINFO',
      title: page.title,
      missing: false,
    };
  }
  const em = ii.extmetadata || {};
  const val = (k) => (em[k] && em[k].value != null ? stripHtml(em[k].value) : '');
  return {
    status: 'OK',
    title: page.title,
    url: ii.descriptionurl || ii.url || '',
    mime: ii.mime || '',
    width: ii.width || null,
    height: ii.height || null,
    size: ii.size || null,
    artist: val('Artist'),
    credit: val('Credit'),
    attribution: val('Attribution'),
    attributionRequired: val('AttributionRequired'),
    licenseShortName: val('LicenseShortName'),
    usageTerms: val('UsageTerms'),
    licenseUrl: val('LicenseUrl'),
    copyrighted: val('Copyrighted'),
    nonFree: val('NonFree'),
    restrictions: val('Restrictions'),
    dateTimeOriginal: val('DateTimeOriginal'),
    objectName: val('ObjectName'),
    description: val('ImageDescription').slice(0, 400),
    categories: val('Categories'),
    permissions: val('Permissions').slice(0, 300),
    fetchedAt: new Date().toISOString(),
  };
}

async function queryAllWikimediaTitles(uniqueTitles, cache) {
  const uncached = uniqueTitles.filter((t) => !cache.wikimedia[normalizeTitleKey(t)]);
  console.log(
    `Wikimedia Commons API: ${uniqueTitles.length} unique titles (${uniqueTitles.length - uncached.length} cached, ${uncached.length} to fetch)...`,
  );
  if (SKIP_WM || uncached.length === 0) return;

  const BATCH_SIZE = 40;
  let fetched = 0;
  for (let i = 0; i < uncached.length; i += BATCH_SIZE) {
    const batch = uncached.slice(i, i + BATCH_SIZE);
    const json = await fetchWikimediaBatch(batch);
    if (json && json.query) {
      // Build normalization & redirect maps back to requested title keys
      const normMap = new Map();
      for (const n of json.query.normalized || []) {
        normMap.set(normalizeTitleKey(n.to), normalizeTitleKey(n.from));
      }
      const redirMap = new Map();
      for (const r of json.query.redirects || []) {
        redirMap.set(normalizeTitleKey(r.to), normalizeTitleKey(r.from));
      }

      const pagesByNorm = new Map();
      for (const p of json.query.pages || []) {
        const simplified = simplifyWmPage(p);
        const pKey = normalizeTitleKey(p.title);
        pagesByNorm.set(pKey, simplified);
        cache.wikimedia[pKey] = simplified;
      }

      // Map redirects and normalizations back to original requested keys
      for (const orig of batch) {
        const origKey = normalizeTitleKey(orig);
        if (cache.wikimedia[origKey]) continue;
        // Walk forward through normalized -> redirects
        let cur = origKey;
        const normByFrom = new Map((json.query.normalized || []).map((n) => [normalizeTitleKey(n.from), normalizeTitleKey(n.to)]));
        const redirByFrom = new Map((json.query.redirects || []).map((r) => [normalizeTitleKey(r.from), normalizeTitleKey(r.to)]));
        for (let step = 0; step < 5; step++) {
          if (normByFrom.has(cur)) cur = normByFrom.get(cur);
          else if (redirByFrom.has(cur)) cur = redirByFrom.get(cur);
          else break;
        }
        if (pagesByNorm.has(cur)) {
          cache.wikimedia[origKey] = {
            ...pagesByNorm.get(cur),
            redirectedFrom: orig,
          };
        }
      }
      cache.meta.wm_batches = (cache.meta.wm_batches || 0) + 1;
    }
    fetched += batch.length;
    if (fetched % 200 === 0 || fetched === uncached.length) {
      console.log(`  [WM] ${fetched}/${uncached.length} checked`);
      saveCache(cache);
    }
    await sleep(220);
  }
  saveCache(cache);
}

async function probeLocApi(cache) {
  if (cache.locStatus && !REFRESH_CACHE) return cache.locStatus;
  try {
    const res = await fetch('https://www.loc.gov/photos/?q=camp+david+1978&fo=json&c=1', {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
    const ct = res.headers.get('content-type') || '';
    const txt = await res.text();
    if (res.status === 403 || /just a moment/i.test(txt)) {
      cache.locStatus = {
        available: false,
        status: res.status,
        reason: 'HTTP 403 bot-challenge gate on direct automated fetch (respected; no bypass attempted).',
        checkedAt: new Date().toISOString(),
      };
    } else if (res.ok && ct.includes('json')) {
      cache.locStatus = { available: true, status: res.status, checkedAt: new Date().toISOString() };
    } else {
      cache.locStatus = {
        available: false,
        status: res.status,
        reason: `Unexpected content-type: ${ct}`,
        checkedAt: new Date().toISOString(),
      };
    }
  } catch (err) {
    cache.locStatus = { available: false, status: 'ERR', reason: err.message, checkedAt: new Date().toISOString() };
  }
  saveCache(cache);
  return cache.locStatus;
}

async function checkNaraApi(cache, rows) {
  const apiKey = process.env.NARA_API_KEY || '';
  if (!apiKey) {
    cache.naraStatus = {
      available: false,
      reason: 'NARA Catalog API v2 requires an x-api-key header (NARA_API_KEY env var not set).',
      checkedAt: new Date().toISOString(),
    };
    saveCache(cache);
    return cache.naraStatus;
  }
  // If key IS provided, query up to unique NAIDs
  const naids = [...new Set(rows.map((r) => extractNaraId(r)).filter(Boolean))];
  cache.naraStatus = {
    available: true,
    checkedCount: 0,
    checkedAt: new Date().toISOString(),
  };
  for (const naid of naids) {
    if (cache.nara[naid] && !REFRESH_CACHE) continue;
    try {
      const res = await fetch(
        `https://catalog.archives.gov/api/v2/records/search?naId=${encodeURIComponent(naid)}&rows=1`,
        {
          headers: {
            'User-Agent': USER_AGENT,
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
          },
        },
      );
      if (res.ok) {
        const j = await res.json();
        cache.nara[naid] = { status: 'OK', data: j };
      } else {
        cache.nara[naid] = { status: `HTTP_${res.status}` };
      }
      cache.naraStatus.checkedCount++;
      await sleep(200);
    } catch (err) {
      cache.nara[naid] = { status: 'ERR', error: err.message };
    }
  }
  saveCache(cache);
  return cache.naraStatus;
}

// ---------------------------------------------------------------------------
// Classification Engine
// ---------------------------------------------------------------------------
function classifyWmLicense(wm) {
  if (!wm || wm.status !== 'OK') return { ok: false, kind: wm?.status || 'UNKNOWN' };
  const lic = `${wm.licenseShortName || ''} ${wm.usageTerms || ''}`.trim();
  const nonFree = String(wm.nonFree || '').toLowerCase() === 'true';
  const restrictions = String(wm.restrictions || '').trim();
  const cats = String(wm.categories || '');

  const aiFlag =
    AI_PATTERN.test(wm.description || '') ||
    AI_PATTERN.test(wm.artist || '') ||
    AI_PATTERN.test(wm.credit || '') ||
    /\b(ai[-_ ]generated|created with ai|midjourney|dall[-_ ]e|stable diffusion)\b/i.test(cats);

  const isNC = NON_COMMERCIAL_LICENSE_PATTERN.test(lic) || NON_COMMERCIAL_LICENSE_PATTERN.test(wm.licenseUrl || '');
  const isND = NO_DERIVATIVES_LICENSE_PATTERN.test(lic) || NO_DERIVATIVES_LICENSE_PATTERN.test(wm.licenseUrl || '');
  const isNonFree = nonFree || KNOWN_NON_FREE_LICENSE_PATTERN.test(lic);
  const isSafe = SAFE_COMMERCIAL_WM_LICENSE_PATTERN.test(lic) && !isNC && !isND && !isNonFree;

  const isPD = /^(public domain|pd\b|pd[-_]|cc0|zero|no restrictions)/i.test(wm.licenseShortName || '');
  const isCCBY = /cc[- ]by\b/i.test(wm.licenseShortName || '') && !isNC && !isND;
  const isShareAlike = /by[- ]sa\b/i.test(wm.licenseShortName || '');

  return {
    ok: isSafe && !aiFlag,
    kind: aiFlag
      ? 'AI_MARKER'
      : isNC
        ? 'CC_NC'
        : isND
          ? 'CC_ND'
          : isNonFree
            ? 'NON_FREE'
            : isSafe
              ? isPD
                ? 'SAFE_PD_OR_CC0'
                : isShareAlike
                  ? 'SAFE_CC_BY_SA'
                  : isCCBY
                    ? 'SAFE_CC_BY'
                    : 'SAFE_OTHER'
              : 'UNKNOWN_LICENSE',
    isPD,
    isCCBY,
    isShareAlike,
    isNC,
    isND,
    isNonFree,
    aiFlag,
    restrictions,
    licenseShortName: wm.licenseShortName || '',
  };
}

function normalizeRow(raw, storage, unitKey, idx, flatPath = null) {
  const assetPath = raw.asset_path || raw.image_path || raw.local_file || flatPath || '';
  const rightsStatus = String(raw.rights_status || raw.license || raw.rights_tier || '').trim();
  const sourceUrl = String(raw.source_url || raw.url || raw.archive_url || '').trim();
  const creator = String(raw.creator || '').trim();
  const repository = String(raw.repository || raw.archive || '').trim();
  const date = String(raw.date || raw.date_created || '').trim();
  const title = String(raw.artifact_title || raw.title || '').trim();
  const accessionId = String(raw.accession_id || raw.catalogue_id || '').trim();
  const sourceId = String(raw.source_id || raw.source_letter || '').trim();
  const caption = String(raw.caption || '').trim();
  const lessonNum = raw.lesson_num ?? null;
  const lessonTitle = String(raw.lesson_title || '').trim();
  const commercialPermitted =
    typeof raw.commercial_use_permitted === 'boolean' ? raw.commercial_use_permitted : null;

  return {
    storage,
    unit: unitKey,
    rowIndex: idx,
    assetPath,
    sourceId,
    lessonNum,
    lessonTitle,
    title,
    date,
    creator,
    repository,
    accessionId,
    rightsStatus,
    commercialPermitted,
    sourceUrl,
    caption,
    hasRightsStatusField: Boolean(raw.rights_status),
    hasSourceUrlField: Boolean(raw.source_url),
  };
}

function auditRow(row, ctx) {
  const { cache, usageMap, binaryCache, duplicateMap, locStatus, naraStatus } = ctx;
  const reasonsA = [];
  const reasonsB = [];
  const reasonsC = [];
  const infoNotes = [];

  const normPath = row.assetPath.trim().replace(/^public\//, '/').toLowerCase();
  const printUses = usageMap.has(normPath) ? [...usageMap.get(normPath)] : [];
  const isKdpCover = printUses.some((u) => /KDP_.*COVER/i.test(u));
  const isKdpInterior = printUses.some((u) => /KDP_.*INTERIOR/i.test(u));
  const isUnitOrWbCover = printUses.some((u) => /(UNIT_COVER|HERO_BG|WORKBOOK_COVER|TES_BUNDLE_COVER|STANDALONE_COVER)/i.test(u));

  const rights = row.rightsStatus;
  const parsedUrl = parseUrlSafe(row.sourceUrl);
  const host = parsedUrl ? parsedUrl.hostname.toLowerCase().replace(/^www\./, '') : '';
  const isHubIp = HUB_IP_PATTERN.test(rights) || /naturalearthdata\.com|openfreemap\.org/i.test(host);
  const isTextOnly = !isLocalAssetPath(row.assetPath) && (TEXT_EXCERPT_PATTERN.test(rights) || !row.assetPath);

  const dateYear = extractMaxYear(row.date);
  const titleYear = extractMaxYear(row.title);
  const pathYear = extractMaxYear(row.assetPath);
  const effectiveMaxYear = Math.max(dateYear || 0, titleYear || 0, pathYear || 0) || null;
  const dateMinYear = extractMinYear(`${row.date} ${row.title}`);

  const isUsGovClaim = US_GOV_CLAIM_PATTERN.test(rights);
  const isPost1980UsGov = isUsGovClaim && effectiveMaxYear !== null && effectiveMaxYear >= 1980;
  const is1970sUsGov = isUsGovClaim && effectiveMaxYear !== null && effectiveMaxYear >= 1970 && effectiveMaxYear < 1980;
  const isNonUsNationalPd =
    NON_US_UK_NATIONAL_PATTERN.test(rights) &&
    /\b(public domain|pd\b|copyright.*expired|law\b|statute|act\b|gpo)\b/i.test(rights) &&
    !HUB_IP_PATTERN.test(rights);
  const isNonEeaShortTerm =
    NON_EEA_SHORT_TERM_COUNTRIES.test(`${rights} ${row.creator} ${row.repository}`) &&
    /\b(public domain|pd\b|copyright.*expired|gpo)\b/i.test(rights) &&
    !/cc[- ]by/i.test(rights);
  const isPlaceholder =
    PLACEHOLDER_PATTERN.test(`${row.creator} ${row.repository} ${row.title}`) || !row.creator;
  const isUnclassified = !rights || row.storage === 'flat' && !row.hasRightsStatusField;

  // Duplicate conflict check within same unit
  const dupKey = `${row.unit}::${normPath}`;
  const dupGroup = duplicateMap.get(dupKey) || [];
  let hasDupConflict = false;
  if (normPath && dupGroup.length > 1) {
    const creators = new Set(dupGroup.map((d) => d.creator.toLowerCase().trim()));
    const statuses = new Set(dupGroup.map((d) => d.rightsStatus.toLowerCase().trim()));
    if (creators.size > 1 || statuses.size > 1) {
      hasDupConflict = true;
    }
  }

  // Binary inspection
  let binaryResult = null;
  let localExists = null;
  if (!SKIP_BINARY && isLocalAssetPath(row.assetPath)) {
    if (!binaryCache.has(normPath)) {
      const abs = resolveLocalFile(row.assetPath);
      binaryCache.set(
        normPath,
        abs ? { exists: true, ...inspectLocalBinary(abs) } : { exists: false, ok: false, error: 'FILE_MISSING_ON_DISK' },
      );
    }
    binaryResult = binaryCache.get(normPath);
    localExists = binaryResult.exists;
    if (!binaryResult.exists) {
      reasonsC.push('LOCAL_FILE_MISSING_ON_DISK');
    } else if (binaryResult.error === 'HTML_OR_ERROR_MASQUERADING_AS_IMAGE') {
      reasonsB.push('HTML_OR_403_MASQUERADING_AS_IMAGE');
    } else if (binaryResult.error === 'CORRUPT_OR_INVALID_IMAGE_MAGIC_BYTES') {
      reasonsB.push('CORRUPT_OR_INVALID_IMAGE_MAGIC_BYTES');
    } else {
      if (binaryResult.aiHits && binaryResult.aiHits.length > 0) {
        reasonsB.push(`BINARY_AI_SIGNATURE:${binaryResult.aiHits.join(',')}`);
      }
      if (binaryResult.cameraRetouchNote) {
        infoNotes.push(`CAMERA_RETOUCH_C2PA_NOTE:${binaryResult.cameraRetouchNote}`);
      }
      if (binaryResult.extMismatch) {
        reasonsA.push(binaryResult.error);
      }
    }
    if (binaryResult.hasSchoolLeak) {
      reasonsB.push('SVG_SCHOOL_NAME_LEAK');
    }
  }

  // Text-level AI signature check
  const rowText = `${row.title} ${row.creator} ${row.repository} ${row.rightsStatus} ${row.assetPath} ${row.caption}`;
  if (AI_PATTERN.test(rowText)) {
    reasonsB.push(`TEXT_AI_SIGNATURE:${rowText.match(AI_PATTERN)[0]}`);
  }

  // DB explicit commercial flag
  if (row.commercialPermitted === false) {
    reasonsB.push('DB_COMMERCIAL_USE_FALSE');
  }

  // Fair dealing / NC / ND in DB rights_status (for images)
  if (!isTextOnly && FAIR_DEALING_PATTERN.test(rights)) {
    reasonsB.push('DB_FAIR_DEALING_OR_NC_ND_ON_IMAGE');
  }

  // Schema check for flat top-level rows
  if (row.storage === 'flat') {
    reasonsA.push('FLAT_SCHEMA_ROW_NEEDS_UNITS_MIGRATION');
  } else if (!rights) {
    reasonsC.push('EMPTY_RIGHTS_STATUS');
  }

  // Check Wikimedia Commons API result
  const wmTitle = parseWikimediaFileTitle(row.sourceUrl);
  let wmEntry = null;
  let wmLic = null;
  if (wmTitle) {
    wmEntry = cache.wikimedia[normalizeTitleKey(wmTitle)] || null;
    if (wmEntry) {
      wmLic = classifyWmLicense(wmEntry);
      if (wmEntry.status === 'MISSING') {
        reasonsB.push('COMMONS_FILE_MISSING_OR_DELETED_VERIFY_COPYVIO');
      } else if (wmEntry.status === 'NO_IMAGEINFO') {
        reasonsC.push('COMMONS_NO_IMAGEINFO');
      } else if (wmEntry.status === 'OK') {
        if (wmLic.aiFlag) {
          reasonsB.push('COMMONS_AI_GENERATED_MARKER');
        } else if (!wmLic.ok) {
          reasonsB.push(`COMMONS_LICENSE_RISK:${wmLic.kind}(${wmLic.licenseShortName || 'unknown'})`);
        }

        // Check living-person / personality / trademark restrictions
        // Note: Wikimedia applies {{Personality rights}} broadly to public figures, historical news photos,
        // and even ruined buildings — treat non-private editorial/historical/CC images as informational notes,
        // reserving Bucket B risk for modern private-individual/minor portraits.
        if (wmLic.restrictions && /personality|trademark|insignia|fop|privacy/i.test(wmLic.restrictions)) {
          infoNotes.push(`COMMONS_RESTRICTIONS:${wmLic.restrictions}`);
          const isPrivateMinorOrModern =
            /\b(baby|infant|toddler|child portrait|schoolchild)\b/i.test(`${row.title} ${row.assetPath}`) &&
            (extractMaxYear(row.date) || extractMaxYear(wmEntry.dateTimeOriginal) || 0) >= 1950;
          if (isPrivateMinorOrModern) {
            reasonsB.push(`COMMONS_PERSONALITY_RIGHTS_RISK:${wmLic.restrictions}`);
          } else {
            infoNotes.push(`COMMONS_EDITORIAL_RESTRICTION_NOTE:${wmLic.restrictions}`);
          }
        }

        // Check press agency in live WM artist/credit/description
        const wmCreditText = `${wmEntry.artist} ${wmEntry.credit} ${wmEntry.attribution}`;
        if (PRESS_AGENCY_PATTERN.test(wmCreditText)) {
          const isPre1930Safe =
            wmLic.isPD &&
            PRE_1930_SAFE_AGENCY_NOTE.test(wmCreditText) &&
            (extractMaxYear(wmEntry.dateTimeOriginal) || dateMinYear || 9999) < 1930;
          if (!isPre1930Safe) {
            if (wmLic.ok) {
              infoNotes.push(`WM_AGENCY_WITH_FREE_TAG:${wmCreditText.match(PRESS_AGENCY_PATTERN)[0]}`);
              // Post-1950 press agency even on Commons warrants human review UNLESS live wikitext/DB already confirmed PD-US-no notice / PD-US-not renewed / PD-USGov / PD-Vietnam / CC OTRS
              const wmYr = extractMaxYear(wmEntry.dateTimeOriginal) || effectiveMaxYear || 0;
              const verifiedPdTemplate =
                /pd[- ]?us[- ]?(?:no notice|not renewed|gov)|pd[- ]?vietnam|cc[- ]by|otrs|vrt|ticket/i.test(
                  `${wmEntry.licenseShortName} ${wmEntry.permissions} ${wmEntry.categories} ${rights}`,
                );
              if (wmYr >= 1950 && !verifiedPdTemplate) {
                reasonsB.push(`PRESS_AGENCY_REVIEW:${wmCreditText.match(PRESS_AGENCY_PATTERN)[0]}`);
              } else {
                reasonsA.push(`PRESS_AGENCY_ATTRIBUTION_CHECK:${wmCreditText.match(PRESS_AGENCY_PATTERN)[0]}`);
              }
            } else {
              reasonsB.push(`PRESS_AGENCY_NONFREE:${wmCreditText.match(PRESS_AGENCY_PATTERN)[0]}`);
            }
          }
        }

        // Check metadata accuracy when live WM confirms clean commercial license!
        if (wmLic.ok) {
          if (/unknown\s*authorunknown\s*author/i.test(row.creator)) {
            reasonsA.push(`DB_UNKNOWN_AUTHOR_CONCAT_TYPO ("${row.creator.slice(0, 40)}")`);
          } else if (hasCreatorConflict(row.creator, wmEntry.artist, wmEntry.credit)) {
            reasonsA.push(
              `WM_CREATOR_MISMATCH (DB: "${row.creator.slice(0, 60)}" vs WM: "${wmEntry.artist.slice(0, 60)}")`,
            );
          } else if (isGenericUnknownCreator(wmEntry.artist) && !isGenericUnknownCreator(row.creator) && !PLACEHOLDER_PATTERN.test(row.creator)) {
            infoNotes.push(`WM_ARTIST_GENERIC_DB_SPECIFIC (DB: "${row.creator.slice(0, 50)}")`);
          }

          // Check whether live WM metadata/categories/creator actually confirm USGov work
          const wmIsUsGov =
            /pd[- ]?usgov|us\s*(?:federal|government|army|navy|air\s*force|marine|dod|dia|cia|fbi|nasa|usgs|nrcs|usda|epa|fda|dos)|united states\s*(?:federal|government|army|navy|air force|marine|department|agency)|white house|potus|nara\b|dvid|dvic|national archives and records administration|library of congress.*fsa|office of war information|signal corps|presidential library|u\.s\.\s*(?:army|navy|air force|marine|defense|department|government|coast guard|gov)/i.test(
              `${wmEntry.licenseShortName} ${wmEntry.usageTerms} ${wmEntry.artist} ${wmEntry.credit} ${wmEntry.categories} ${row.creator}`,
            );

          // License string mismatch checks
          if (wmLic.isCCBY && !/cc[- ]by|creative commons attribution/i.test(rights)) {
            reasonsA.push(
              `WM_LICENSE_MISMATCH_NEEDS_CC_ATTRIBUTION (DB: "${rights.slice(0, 55)}" vs WM: "${wmLic.licenseShortName}")`,
            );
          } else if (wmLic.isShareAlike && !/sa\b|share[- ]?alike/i.test(rights)) {
            reasonsA.push(
              `WM_MISSING_SHARE_ALIKE_TAG (DB: "${rights.slice(0, 55)}" vs WM: "${wmLic.licenseShortName}")`,
            );
          } else if (isUsGovClaim && !wmIsUsGov && wmLic.isPD) {
            // Live WM says PD (e.g. PD-Israel / PD-URAA / PD-Art / PD-1923), NOT USGov — metadata mislabel!
            reasonsA.push(
              `WM_MISLABELED_AS_USGOV (DB says 17 U.S.C. § 105, WM says "${wmLic.licenseShortName}", artist="${wmEntry.artist.slice(0, 40)}")`,
            );
          } else if (
            /cc[- ]by|creative commons/i.test(rights) &&
            !/cc0/i.test(rights) &&
            wmLic.isPD
          ) {
            reasonsA.push(`WM_STRICTER_DB_THAN_WM_PD (WM: "${wmLic.licenseShortName}")`);
          }

          if (PLACEHOLDER_PATTERN.test(row.creator)) {
            reasonsA.push(`PLACEHOLDER_CREATOR_CAN_FIX_FROM_WM ("${wmEntry.artist.slice(0, 60)}")`);
          }

          // Check Israel GPO specifically (exclude British General Post Office & statutory PD-IsraelGov)
          const isIsraelGpoPhoto =
            !wmIsUsGov &&
            !/\bgeneral post office\b/i.test(`${row.title} ${row.creator} ${wmEntry.description || ''} ${wmEntry.categories || ''}`) &&
            /\b(?:israel.{0,40}(?:gpo|government press office)|government press office.{0,20}israel|gpo\.gov\.il|pd[- ]?israel(?!gov)|national photo collection|shmuel rahmani|moshe milner|david rubinger|rudi weissenstein|fritz cohen|avraham vered|sa'?ar ya'?acov|avi ohayon|gpo\s+d\d)\b/i.test(
              `${wmEntry.artist} ${wmEntry.credit} ${wmEntry.categories} ${row.creator} ${row.sourceUrl}`,
            );
          const isStatutoryIsraelGov = /\bpd[- ]?israelgov\b/i.test(
            `${wmEntry.categories || ''} ${wmEntry.usageTerms || ''} ${row.rightsStatus}`,
          );
          if (isIsraelGpoPhoto && !isStatutoryIsraelGov) {
            // Prefer historical creation year in row.date over Wikimedia upload/re-scan timestamp
            const yr = extractMaxYear(row.date) || extractMaxYear(wmEntry.dateTimeOriginal) || effectiveMaxYear || 0;
            if (yr >= 1976 && wmLic.isPD && !/cc[- ]by|otrs|vrt|ticket/i.test(`${wmEntry.licenseShortName} ${wmEntry.categories} ${wmEntry.permissions}`)) {
              reasonsB.push(`ISRAEL_GPO_POST_1976_SHORT_TERM_NOT_EXPIRED (year=${yr}, WM="${wmLic.licenseShortName}")`);
            }
          }
        }
      }
    } else if (!SKIP_WM) {
      reasonsC.push('WM_NOT_FETCHED');
    }
  } else {
    // Non-Wikimedia URL analysis
    if (!row.sourceUrl) {
      reasonsC.push('MISSING_SOURCE_URL');
    } else if (!parsedUrl) {
      reasonsC.push('INVALID_SOURCE_URL');
    } else if (/historyrevisionhub\.co\.uk/i.test(host)) {
      reasonsC.push('LEGACY_SELF_DOMAIN_URL_NEEDS_ARCHIVE_LINK');
    } else if (/historystep\.co\.uk/i.test(host) && !isHubIp) {
      reasonsC.push('SELF_DOMAIN_URL_NEEDS_ARCHIVE_LINK');
    } else if (isBareHomepageUrl(parsedUrl) && !isHubIp) {
      reasonsC.push(`BARE_HOMEPAGE_URL:${host}`);
    } else if (/loc\.gov$/i.test(host) || host.endsWith('.loc.gov')) {
      reasonsC.push(locStatus && !locStatus.available ? 'LOC_API_BLOCKED_403_MANUAL_LOOKUP' : 'LOC_UNVERIFIED');
    } else if (/archives\.gov$/i.test(host) && !/nationalarchives\.gov\.uk/i.test(host)) {
      if (/catalog\.archives\.gov/i.test(host)) {
        reasonsC.push(
          naraStatus && !naraStatus.available ? 'NARA_API_KEY_REQUIRED_MANUAL_LOOKUP' : 'NARA_UNVERIFIED',
        );
      } else {
        reasonsC.push(`NON_API_ARCHIVE:${host}`);
      }
    } else if (!isHubIp) {
      reasonsC.push(`NON_API_ARCHIVE:${host}`);
    }

    // DB-level checks when no Wikimedia API confirmation exists
    if (PRESS_AGENCY_PATTERN.test(`${row.creator} ${row.repository} ${row.sourceUrl}`)) {
      const m = `${row.creator} ${row.repository} ${row.sourceUrl}`.match(PRESS_AGENCY_PATTERN)[0];
      const pre1930 =
        PRE_1930_SAFE_AGENCY_NOTE.test(m) && (dateMinYear || 9999) < 1930;
      if (!pre1930) reasonsB.push(`PRESS_AGENCY_UNVERIFIED:${m}`);
    }

    if (isPlaceholder && !isHubIp) {
      reasonsB.push('PLACEHOLDER_CREATOR_NO_ARCHIVE_CONFIRMATION');
    }

    // Crucial legal rule: Non-US agency / Israel GPO claimed as PD-USGov!
    const isRealUsGovCreator =
      /\b(u\.?s\.?\s*(?:federal|government|army|navy|air force|marine|department|national institutes|military assistance command|military academy)|white house|cia\b|central intelligence agency|state department|nara\b|potus|president|carter|reagan|clinton|nixon|ford|bush|eisenhower|kennedy|johnson|dod\b|pentagon|nhgri|nih\b|west point|usma|macv)\b/i.test(
        `${row.creator} ${row.repository}`,
      );
    const isTreatyDoc = /\binternational treaty\b/i.test(rights);
    if (isUsGovClaim && NON_US_UK_NATIONAL_PATTERN.test(`${row.creator} ${row.repository} ${host}`)) {
      if (!isRealUsGovCreator) {
        reasonsB.push('MISLABELED_USGOV_NON_US_CREATOR');
      } else {
        reasonsC.push('USGOV_CLAIM_FOREIGN_ARCHIVE_HOST_VERIFY');
      }
    } else if (isPost1980UsGov && !isRealUsGovCreator && !/presidential library|gov\.|dvidshub\.net|cia\.gov|genome\.gov|westpoint\.edu/i.test(`${row.repository} ${host}`)) {
      reasonsB.push('POST_1980_USGOV_CREATOR_UNCONFIRMED');
    } else if (isPost1980UsGov && isBareHomepageUrl(parsedUrl) && !isRealUsGovCreator) {
      reasonsB.push('POST_1980_USGOV_BARE_HOMEPAGE_UNVERIFIED');
    } else if (isPost1980UsGov) {
      infoNotes.push('POST_1980_USGOV_PLAUSIBLE_NEEDS_DIRECT_RECORD');
    }

    if (isNonEeaShortTerm && !isHubIp && !isTextOnly && !isTreatyDoc) {
      if (effectiveMaxYear && effectiveMaxYear >= 1976) {
        reasonsB.push(`NON_EEA_PD_POST_1976_RISK (year=${effectiveMaxYear})`);
      } else {
        reasonsC.push(`NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=${effectiveMaxYear || 'unknown'})`);
      }
    }
  }

  // Cross-cutting Israel GPO / non-US PD-USGov check even when WM exists
  if (wmEntry && wmEntry.status === 'OK' && isUsGovClaim) {
    if (/\b(gpo\.gov\.il|israel government press office|shmuel rahmani|moshe milner)\b/i.test(`${row.creator} ${row.sourceUrl} ${wmEntry.artist}`)) {
      if (!wmLic.ok) {
        reasonsB.push('ISRAEL_GPO_MISLABELED_AS_USGOV_UNFREE');
      } else if (!reasonsA.some((r) => r.startsWith('WM_MISLABELED_AS_USGOV'))) {
        reasonsA.push('ISRAEL_GPO_MISLABELED_AS_USGOV_FIX_TO_WM_LICENSE');
      }
    }
  }

  // Conflicting duplicate rows in master_rights_database.json
  if (hasDupConflict) {
    reasonsA.push(`DUPLICATE_CONFLICTING_ROWS_IN_UNIT (count=${dupGroup.length})`);
  }

  // Pure Hub IP + Natural Earth verified
  if (isHubIp && reasonsB.length === 0 && reasonsC.length === 0 && !reasonsA.length) {
    infoNotes.push('VERIFIED_HUB_IP_OR_NATURAL_EARTH');
  }

  // Final Bucket assignment (strict precedence: B > A > C > OK)
  // Note: keep all reasons arrays so reports show complete evidence!
  let bucket = 'OK';
  if (reasonsB.length > 0) {
    bucket = 'B';
  } else if (reasonsA.length > 0) {
    bucket = 'A';
  } else if (reasonsC.length > 0) {
    bucket = 'C';
  }

  // Severity score for sorting
  let priority = 0;
  if (isKdpCover) priority += 100;
  if (isUnitOrWbCover) priority += 60;
  if (isKdpInterior) priority += 40;
  if (row.unit === 'cme_new') priority += 50;
  else if (PRIORITY_UNIT_SET.has(row.unit)) priority += 30;
  if (bucket === 'B') priority += 40;
  else if (bucket === 'A') priority += 20;
  else if (bucket === 'C') priority += 10;
  if (isPost1980UsGov) priority += 15;
  if (isNonUsNationalPd || isNonEeaShortTerm) priority += 12;

  return {
    unit: row.unit,
    storage: row.storage,
    rowIndex: row.rowIndex,
    assetPath: row.assetPath,
    lessonNum: row.lessonNum,
    sourceId: row.sourceId,
    title: row.title,
    date: row.date,
    effectiveMaxYear,
    creator: row.creator,
    repository: row.repository,
    accessionId: row.accessionId,
    rightsStatus: row.rightsStatus,
    commercialPermitted: row.commercialPermitted,
    sourceUrl: row.sourceUrl,
    flags: {
      isPriorityUnit: PRIORITY_UNIT_SET.has(row.unit),
      isPost1980UsGov,
      is1970sUsGov,
      isUsGovClaim,
      isNonUsNationalPd,
      isNonEeaShortTerm,
      isPlaceholder,
      isUnclassified,
      hasDupConflict,
      isHubIp,
      isTextOnly,
      localExists,
    },
    printUsage: printUses,
    wmLive: wmEntry
      ? {
          status: wmEntry.status,
          title: wmEntry.title,
          artist: wmEntry.artist || '',
          credit: wmEntry.credit || '',
          licenseShortName: wmEntry.licenseShortName || '',
          usageTerms: wmEntry.usageTerms || '',
          restrictions: wmEntry.restrictions || '',
          dateTimeOriginal: wmEntry.dateTimeOriginal || '',
          url: wmEntry.url || '',
        }
      : null,
    bucket,
    priority,
    reasonsA,
    reasonsB,
    reasonsC,
    infoNotes,
  };
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
async function main() {
  const t0 = Date.now();
  ensureDir(OUT_DIR);

  console.log('HistoryStep — App-Wide Archival Rights & Provenance API Audit (READ-ONLY)');
  const rawDb = JSON.parse(fs.readFileSync(RIGHTS_DB_PATH, 'utf8'));
  const usageMap = buildUsageMap();
  console.log(`Loaded print/cover usage map: ${usageMap.size} unique assets referenced in KDP/cover/print scripts.`);

  // Flatten all 9,731 entries
  const allRows = [];
  const unitCounts = {};
  for (const [uk, uv] of Object.entries(rawDb.units || {})) {
    const arr = Array.isArray(uv.sources) ? uv.sources : [];
    unitCounts[uk] = arr.length;
    arr.forEach((s, idx) => {
      allRows.push(normalizeRow(s, 'units', uk, idx));
    });
  }
  const flatKeys = Object.keys(rawDb).filter(
    (k) => !META_KEYS.has(k) && !SCALAR_SKIP_KEYS.has(k) && rawDb[k] && typeof rawDb[k] === 'object',
  );
  flatKeys.forEach((k, idx) => {
    const obj = rawDb[k];
    allRows.push(normalizeRow(obj, 'flat', obj.unit || 'FLAT_UNCLASSIFIED', idx, k));
  });

  console.log(`Total database entries loaded: ${allRows.length} (${allRows.length - flatKeys.length} unit.sources + ${flatKeys.length} flat top-level keys; 3 scalar metadata keys skipped).`);

  // Build duplicate map per unit + assetPath
  const duplicateMap = new Map();
  for (const r of allRows) {
    const normPath = r.assetPath.trim().replace(/^public\//, '/').toLowerCase();
    if (!normPath) continue;
    const key = `${r.unit}::${normPath}`;
    if (!duplicateMap.has(key)) duplicateMap.set(key, []);
    duplicateMap.get(key).push(r);
  }

  // Decide which rows need live Wikimedia API queries
  const wmTargetRows = PRIORITY_ONLY
    ? allRows.filter((r) => {
        const y = Math.max(extractMaxYear(r.date) || 0, extractMaxYear(r.title) || 0, extractMaxYear(r.assetPath) || 0);
        return (
          PRIORITY_UNIT_SET.has(r.unit) ||
          r.storage === 'flat' ||
          (US_GOV_CLAIM_PATTERN.test(r.rightsStatus) && y >= 1980) ||
          (NON_US_UK_NATIONAL_PATTERN.test(r.rightsStatus) && /public domain|pd\b|gpo/i.test(r.rightsStatus)) ||
          PLACEHOLDER_PATTERN.test(`${r.creator} ${r.repository} ${r.title}`)
        );
      })
    : allRows;

  const uniqueWmTitles = [
    ...new Set(wmTargetRows.map((r) => parseWikimediaFileTitle(r.sourceUrl)).filter(Boolean)),
  ];

  const cache = loadCache();
  await queryAllWikimediaTitles(uniqueWmTitles, cache);
  const locStatus = await probeLocApi(cache);
  const naraStatus = await checkNaraApi(cache, wmTargetRows);
  console.log(`LoC API status: available=${locStatus.available} (${locStatus.reason || 'OK'})`);
  console.log(`NARA API status: available=${naraStatus.available} (${naraStatus.reason || 'OK'})`);

  // Audit every single row
  const binaryCache = new Map();
  const audited = allRows.map((r) =>
    auditRow(r, { cache, usageMap, binaryCache, duplicateMap, locStatus, naraStatus }),
  );

  // Aggregate summary statistics
  const countsByBucket = { A: 0, B: 0, C: 0, OK: 0 };
  const byUnit = {};
  const reasonBCounts = {};
  const reasonACounts = {};
  const reasonCCounts = {};
  const kdpOrCoverHits = [];
  const binaryIssues = [];
  const post1980UsGovRows = [];
  const post1970sUsGovRows = [];
  const nonUsPdRows = [];
  const placeholderRows = [];
  const flatRows = [];

  for (const r of audited) {
    countsByBucket[r.bucket]++;
    if (!byUnit[r.unit]) {
      byUnit[r.unit] = { total: 0, A: 0, B: 0, C: 0, OK: 0, post1980UsGov: 0, nonUsPd: 0, placeholder: 0 };
    }
    byUnit[r.unit].total++;
    byUnit[r.unit][r.bucket]++;
    if (r.flags.isPost1980UsGov) {
      byUnit[r.unit].post1980UsGov++;
      post1980UsGovRows.push(r);
    }
    if (r.flags.is1970sUsGov) post1970sUsGovRows.push(r);
    if (r.flags.isNonUsNationalPd || r.flags.isNonEeaShortTerm) {
      byUnit[r.unit].nonUsPd++;
      nonUsPdRows.push(r);
    }
    if (r.flags.isPlaceholder) {
      byUnit[r.unit].placeholder++;
      placeholderRows.push(r);
    }
    if (r.storage === 'flat') flatRows.push(r);

    for (const x of r.reasonsB) {
      const k = x.split(/[:( ]/)[0];
      reasonBCounts[k] = (reasonBCounts[k] || 0) + 1;
    }
    for (const x of r.reasonsA) {
      const k = x.split(/[:( ]/)[0];
      reasonACounts[k] = (reasonACounts[k] || 0) + 1;
    }
    for (const x of r.reasonsC) {
      const k = x.split(/[:( ]/)[0];
      reasonCCounts[k] = (reasonCCounts[k] || 0) + 1;
    }
    if (r.printUsage.length > 0 && r.bucket !== 'OK') {
      kdpOrCoverHits.push(r);
    }
  }

  for (const [p, b] of binaryCache.entries()) {
    if (!b.ok || b.hasSchoolLeak) binaryIssues.push({ path: p, ...b });
  }

  // Sort high-priority items first
  const sortFn = (a, b) => b.priority - a.priority || a.unit.localeCompare(b.unit) || a.assetPath.localeCompare(b.assetPath);
  const priorityReport = {};
  for (const u of PRIORITY_UNITS) {
    const rows = audited.filter((r) => r.unit === u);
    priorityReport[u] = {
      total: rows.length,
      A: rows.filter((r) => r.bucket === 'A').sort(sortFn),
      B: rows.filter((r) => r.bucket === 'B').sort(sortFn),
      C: rows.filter((r) => r.bucket === 'C').sort(sortFn),
      OK: rows.filter((r) => r.bucket === 'OK').length,
    };
  }

  const report = {
    generatedAt: new Date().toISOString(),
    durationSec: Number(((Date.now() - t0) / 1000).toFixed(1)),
    readOnly: true,
    apis: {
      wikimedia: {
        uniqueTitlesInScope: uniqueWmTitles.length,
        cachedEntries: Object.keys(cache.wikimedia).length,
        batchesFetchedThisRun: cache.meta.wm_batches || 0,
      },
      loc: locStatus,
      nara: naraStatus,
    },
    totals: {
      totalEntries: audited.length,
      unitSourceRows: allRows.length - flatKeys.length,
      flatTopLevelRows: flatKeys.length,
      scalarMetadataKeysSkipped: 3,
      buckets: countsByBucket,
      post1980UsGovCount: post1980UsGovRows.length,
      post1970sUsGovCount: post1970sUsGovRows.length,
      nonUsPdOrShortTermCount: nonUsPdRows.length,
      placeholderCreatorCount: placeholderRows.length,
      binaryIssuesCount: binaryIssues.length,
      kdpOrCoverFlaggedCount: kdpOrCoverHits.length,
    },
    reasonBreakdown: {
      B: Object.entries(reasonBCounts).sort((a, b) => b[1] - a[1]),
      A: Object.entries(reasonACounts).sort((a, b) => b[1] - a[1]),
      C: Object.entries(reasonCCounts).sort((a, b) => b[1] - a[1]),
    },
    byUnit,
    binaryIssues,
    kdpOrCoverFlagged: kdpOrCoverHits.sort(sortFn).map((r) => ({
      unit: r.unit,
      bucket: r.bucket,
      assetPath: r.assetPath,
      printUsage: r.printUsage,
      creator: r.creator,
      rightsStatus: r.rightsStatus,
      sourceUrl: r.sourceUrl,
      reasonsB: r.reasonsB,
      reasonsA: r.reasonsA,
      reasonsC: r.reasonsC,
      wmLive: r.wmLive,
    })),
    priorityUnitsSummary: Object.fromEntries(
      PRIORITY_UNITS.map((u) => [
        u,
        {
          total: priorityReport[u].total,
          counts: {
            A: priorityReport[u].A.length,
            B: priorityReport[u].B.length,
            C: priorityReport[u].C.length,
            OK: priorityReport[u].OK,
          },
        },
      ]),
    ),
    // Store all flagged items (Buckets A, B, C) — compactly
    flagged: audited.filter((r) => r.bucket !== 'OK').sort(sortFn),
  };

  fs.writeFileSync(REPORT_JSON_PATH, JSON.stringify(report, null, 2), 'utf8');

  // Generate concise Markdown summary
  const md = [];
  md.push('# HistoryStep — App-Wide Archival Rights & Provenance API Audit');
  md.push(`_Generated: ${report.generatedAt} · Mode: READ-ONLY · Runtime: ${report.durationSec}s_`);
  md.push('');
  md.push('## 1. Executive Totals (All 9,731 Registered Entries)');
  md.push(`- **Total rows inspected:** **${report.totals.totalEntries}** (${report.totals.unitSourceRows} inside \`units.*.sources\` + ${report.totals.flatTopLevelRows} flat top-level asset keys; 3 scalar metadata keys skipped).`);
  md.push(`- **Wikimedia Commons API verified:** **${report.apis.wikimedia.uniqueTitlesInScope}** unique \`File:\` titles live-queried.`);
  md.push(`- **Library of Congress API:** ${locStatus.available ? 'Available' : `Blocked — ${locStatus.reason}`}`);
  md.push(`- **NARA Catalog API v2:** ${naraStatus.available ? 'Available' : `Unavailable — ${naraStatus.reason}`}`);
  md.push('');
  md.push('| Bucket | Count | Meaning |');
  md.push('| --- | ---: | --- |');
  md.push(`| **(B) Genuine License / Copyright / AI Risk** | **${countsByBucket.B}** | Needs image replacement or confirmed legal clearance before paid \`/schools/\` launch |`);
  md.push(`| **(A) Metadata Fix Only** | **${countsByBucket.A}** | Verified PD / CC0 / CC BY / CC BY-SA / Hub IP — wrong credit, license tag, duplicate row, or flat schema |`);
  md.push(`| **(C) Unverifiable / Missing Source URL** | **${countsByBucket.C}** | Needs manual archive lookup (bare homepage, legacy domain, LoC 403, NARA key, non-API archive) |`);
  md.push(`| **(OK) Verified Clean & Matched** | **${countsByBucket.OK}** | Live API or Hub IP clean with matching attribution & rights |`);
  md.push('');
  md.push(`- **Post-1980 USGov claims:** ${report.totals.post1980UsGovCount} (plus ${report.totals.post1970sUsGovCount} from 1970–1979 spot-checked)`);
  md.push(`- **Non-US/Non-UK national PD / non-EEA short-term rows:** ${report.totals.nonUsPdOrShortTermCount}`);
  md.push(`- **Placeholder/empty creator rows:** ${report.totals.placeholderCreatorCount}`);
  md.push(`- **Local binary issues (HTML 403 spoof / invalid magic / AI signature / missing file):** ${binaryIssues.length}`);
  md.push(`- **KDP / Unit Cover / Print-script flagged assets:** ${kdpOrCoverHits.length}`);
  md.push('');

  md.push('## 2. Reason Breakdown');
  md.push('### Bucket (B) — Risks');
  md.push('| Code | Rows |');
  md.push('| --- | ---: |');
  for (const [k, v] of report.reasonBreakdown.B) md.push(`| \`${k}\` | ${v} |`);
  md.push('');
  md.push('### Bucket (A) — Metadata Fixes');
  md.push('| Code | Rows |');
  md.push('| --- | ---: |');
  for (const [k, v] of report.reasonBreakdown.A) md.push(`| \`${k}\` | ${v} |`);
  md.push('');
  md.push('### Bucket (C) — Manual Archive Lookups');
  md.push('| Code | Rows |');
  md.push('| --- | ---: |');
  for (const [k, v] of report.reasonBreakdown.C) md.push(`| \`${k}\` | ${v} |`);
  md.push('');

  md.push('## 3. Priority Modern Units (Wave 1–4)');
  md.push('| Unit | Total | (B) Risk | (A) Metadata | (C) Lookup | (OK) Clean |');
  md.push('| --- | ---: | ---: | ---: | ---: | ---: |');
  for (const u of PRIORITY_UNITS) {
    const p = priorityReport[u];
    md.push(`| \`${u}\` | ${p.total} | **${p.B.length}** | ${p.A.length} | ${p.C.length} | ${p.OK} |`);
  }
  md.push('');

  md.push('## 4. Top Flagged Units App-Wide (by Bucket B count)');
  md.push('| Unit | Total | (B) Risk | (A) Metadata | (C) Lookup | Post-1980 USGov | Non-US PD | Placeholder |');
  md.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const [u, s] of Object.entries(byUnit).sort((a, b) => b[1].B - a[1].B || b[1].A - a[1].A).slice(0, 25)) {
    md.push(`| \`${u}\` | ${s.total} | ${s.B} | ${s.A} | ${s.C} | ${s.post1980UsGov} | ${s.nonUsPd} | ${s.placeholder} |`);
  }
  md.push('');

  md.push('## 5. KDP & Cover Assets Flagged');
  if (!kdpOrCoverHits.length) {
    md.push('- Zero flagged KDP or cover assets!');
  } else {
    for (const r of kdpOrCoverHits.slice(0, 60)) {
      const rs = [...r.reasonsB, ...r.reasonsA, ...r.reasonsC].join('; ');
      md.push(`- **[${r.bucket}]** \`${r.assetPath}\` (${r.unit}) — ${r.printUsage.join(', ')} — ${rs}`);
    }
  }
  md.push('');

  md.push('## 6. Pilot Wave 1: `cme_new` Detail');
  const cme = priorityReport.cme_new;
  md.push(`### \`cme_new\` Bucket (B) — ${cme.B.length} rows`);
  for (const r of cme.B) {
    md.push(`- L${r.lessonNum ?? '?'} ${r.sourceId} \`${r.assetPath}\` — ${r.reasonsB.join('; ')}${r.reasonsA.length ? ` | A: ${r.reasonsA.join('; ')}` : ''}`);
  }
  md.push('');
  md.push(`### \`cme_new\` Bucket (A) — ${cme.A.length} rows`);
  for (const r of cme.A.slice(0, 80)) {
    md.push(`- L${r.lessonNum ?? '?'} ${r.sourceId} \`${r.assetPath}\` — ${r.reasonsA.join('; ')}`);
  }
  if (cme.A.length > 80) md.push(`- _...and ${cme.A.length - 80} more in JSON report._`);
  md.push('');
  md.push(`### \`cme_new\` Bucket (C) — ${cme.C.length} rows`);
  for (const r of cme.C.slice(0, 80)) {
    md.push(`- L${r.lessonNum ?? '?'} ${r.sourceId} \`${r.assetPath}\` — ${r.reasonsC.join('; ')} (${r.sourceUrl || 'NO URL'})`);
  }
  if (cme.C.length > 80) md.push(`- _...and ${cme.C.length - 80} more in JSON report._`);
  md.push('');

  md.push('## 7. Local Binary / Magic-Byte / AI Signature Issues');
  if (!binaryIssues.length) {
    md.push('- **0** binary AI signatures, HTML-masquerading images, or missing files across scanned paths.');
  } else {
    md.push(`- Total unique local asset issues: **${binaryIssues.length}**`);
    for (const b of binaryIssues.slice(0, 50)) {
      md.push(`- \`${b.path}\` — ${b.error}${b.aiHits?.length ? ` (${b.aiHits.join(', ')})` : ''}${b.hasSchoolLeak ? ' [SCHOOL_NAME_LEAK]' : ''}`);
    }
    if (binaryIssues.length > 50) md.push(`- _...and ${binaryIssues.length - 50} more in JSON report._`);
  }

  fs.writeFileSync(REPORT_MD_PATH, md.join('\n') + '\n', 'utf8');

  console.log('\n=== AUDIT COMPLETE (READ-ONLY) ===');
  console.log(`Buckets: B=${countsByBucket.B} | A=${countsByBucket.A} | C=${countsByBucket.C} | OK=${countsByBucket.OK}`);
  console.log(`Binary issues: ${binaryIssues.length} | KDP/Cover flagged: ${kdpOrCoverHits.length}`);
  console.log(`JSON report: ${path.relative(ROOT, REPORT_JSON_PATH)}`);
  console.log(`MD summary : ${path.relative(ROOT, REPORT_MD_PATH)}`);
  console.log(`Runtime    : ${report.durationSec}s`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
