#!/usr/bin/env node
/**
 * scripts/render_youtube_pilot.mjs <unit_id> [lesson_spec] [--thumbnail-only]
 *   Examples:
 *     node scripts/render_youtube_pilot.mjs weimar_nazi_germany 2 --thumbnail-only
 *     node scripts/render_youtube_pilot.mjs weimar_nazi_germany 3-6
 *     node scripts/render_youtube_pilot.mjs weimar_nazi_germany all
 *
 * Automated YouTube / TikTok / Reels Video Factory v3 for The History Revision Hub:
 *   - Per-lesson subfolders under exports/youtube/<unit_id>/LXX_<Topic>/
 *   - 16:9 Quick Story (Caviglioli diagrams + blurred-backdrop zero-crop archival plates + 6.5s End-Screen-ready card + -14 LUFS)
 *   - Dynamic 1280x720 Custom YouTube Thumbnail per lesson (left-zone typography, bright right hero, zero crest collision)
 *   - 9:16 Shorts v3: Unbounded dynamic-font captions (0 mid-sentence cutoffs), blurred backdrop, dynamic label pill, beat progress bar, Ken Burns zoom
 *   - Per-lesson UPLOAD_GUIDE.md (incl. Pinned Recall Question) + METRICOOL_SCHEDULE.csv
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const { renderCaviglioliSvg } = require('./sync_visual_story_sheets.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const THUMBNAIL_ONLY = args.includes('--thumbnail-only');
const positionalArgs = args.filter((a) => !a.startsWith('--'));
const UNIT_ID = positionalArgs[0] || 'weimar_nazi_germany';
const LESSON_SPEC = positionalArgs[1] || '1';

const SEO_MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'youtube_seo_map.json'), 'utf8'));
const SEO = SEO_MAP[UNIT_ID] || {
  keyStage: 'KS3',
  boardBadge: 'UK HISTORY REVISION',
  titleSuffix: 'UK History Revision',
  playlist: `UK History Revision: ${UNIT_ID}`,
  shortsPlaylist: '60-Second History Source Tours',
  unitUrl: 'https://historyrevisionhub.co.uk/',
  hashtags: '#UKHistory #HistoryRevision #TheHistoryRevisionHub',
  examCodes: 'UK National Curriculum',
};

const SHORT_TOPIC_MAP = {
  weimar_nazi_germany: 'GCSE WEIMAR GERMANY',
  aqa_germany: 'AQA GCSE GERMANY',
  edexcel_medicine: 'GCSE MEDICINE THROUGH TIME',
  eee: 'GCSE ELIZABETHAN ENGLAND',
  gcse_cold_war: 'GCSE COLD WAR',
  crime_punishment: 'GCSE CRIME & PUNISHMENT',
  usa: 'GCSE USA 1954–75',
  cme_new: 'GCSE MIDDLE EAST',
  american_west: 'GCSE AMERICAN WEST',
  anglo_saxon_norman: 'GCSE NORMAN ENGLAND',
  henry_viii_ministers: 'GCSE HENRY VIII',
  migrants_britain: 'GCSE MIGRANTS IN BRITAIN',
  ocr_alexander: 'OCR ANCIENT HISTORY',
  ocr_cleopatra: 'OCR ANCIENT HISTORY',
  ocr_foundations_of_rome: 'OCR ANCIENT HISTORY',
  ocr_persian_empire: 'OCR ANCIENT HISTORY',
};
const SHORT_TOPIC = SHORT_TOPIC_MAP[UNIT_ID] || `${SEO.keyStage} HISTORY`;

const LESSON_FOLDER_OVERRIDES = {
  'weimar_nazi_germany:1': 'L01_Origins_of_the_Republic_1918-1919',
  'weimar_nazi_germany:2': 'L02_Early_Challenges_1919-1923',
  'weimar_nazi_germany:3': 'L03_Recovery_of_the_Republic_1924-1929',
  'weimar_nazi_germany:4': 'L04_Changes_in_Society_1924-1929',
  'weimar_nazi_germany:5': 'L05_Early_Development_of_Nazi_Party_1919-1922',
  'weimar_nazi_germany:6': 'L06_Munich_Putsch_and_Lean_Years_1923-1929',
};

const THUMBNAIL_OVERRIDES = {
  'weimar_nazi_germany:2': {
    headlineTop: 'SURVIVING COUPS',
    headlineBottom: '& HYPERINFLATION',
    fontSize: 78,
  },
  'weimar_nazi_germany:3': {
    headlineTop: 'DID STRESEMANN',
    headlineBottom: 'RESCUE WEIMAR?',
    fontSize: 82,
  },
  'weimar_nazi_germany:4': {
    headlineTop: 'WEIMAR’S 1920s',
    headlineBottom: 'GOLDEN AGE?',
    fontSize: 84,
  },
  'weimar_nazi_germany:5': {
    headlineTop: 'HOW HITLER TOOK',
    headlineBottom: 'OVER THE NAZIS',
    fontSize: 80,
    thumbImg: '/images/hitler_rednerposen_oratory_1927.jpg',
  },
  'weimar_nazi_germany:6': {
    headlineTop: 'THE FAILED 1923',
    headlineBottom: 'MUNICH PUTSCH',
    fontSize: 82,
  },
};

const SHORT_HOOK_OVERRIDES = {
  wng_l03_banner: 'Why Was the 1925 Locarno Pact Called a Miracle?',
  wng_l03_cameo: 'Why Did Stresemann Say Germany Was Dancing on a Volcano?',
  wng_l03_src: 'How Did American Dollars Rescue Weimar in 1924?',
  wng_l04_banner: 'What Made 1920s Berlin Europe’s Boldest City?',
  wng_l04_cameo: 'Why Did Nationalists Hate the Bauhaus Movement?',
  wng_l04_src: 'Why Did Otto Dix Paint War Veterans Like This?',
  wng_l05_banner: 'How Did Army Spy Hitler Find the Nazi Party?',
  wng_l05_cameo: 'Why Did Hitler Dress Like a Businessman in 1921?',
  wng_l05_src: 'How Did Munich Beer Halls Build the SA?',
  wng_l06_banner: 'Why Did Hitler Gamble Everything in November 1923?',
  wng_l06_cameo: 'Why Was General Ludendorff Acquitted After a Coup?',
  wng_l06_src: 'How Did a Failed Coup Make Hitler Smarter?',
};

const UNIT_OUT_DIR = path.join(ROOT, 'exports', 'youtube', UNIT_ID);
fs.mkdirSync(UNIT_OUT_DIR, { recursive: true });

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeFileSlug(str = '', maxLen = 58) {
  return String(str)
    .replace(/[<>:"/\\|?*’']/g, '')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
    .trim();
}

function makeLessonFolderName(unitId, lessonNum, lessonTitle = '') {
  const override = LESSON_FOLDER_OVERRIDES[`${unitId}:${lessonNum}`];
  if (override) return override;
  const lPad = String(lessonNum).padStart(2, '0');
  const stripped = String(lessonTitle)
    .replace(/^(?:KT\s*[\d.]+|Enquiry\s*\d+|Lesson\s*\d+)\s*:\s*/i, '')
    .replace(/\bThe\s+/gi, '')
    .replace(/[–—]/g, '-')
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/_+-_+/g, '_')
    .slice(0, 44)
    .replace(/_+$/, '');
  return `L${lPad}_${stripped || `Lesson_${lPad}`}`;
}

function extractYearFromTour(tour, fallbackDates = '') {
  const m =
    String(tour.title || '').match(/\(([^)]*\d{4}[^)]*)\)/) ||
    String(tour.eyebrow || '').match(/(\d{4}(?:[–-]\d{2,4})?)/) ||
    String(fallbackDates || '').match(/(\d{4}(?:[–-]\d{2,4})?)/);
  return m ? m[1].trim() : '';
}

function makeShortHookTitle(tour) {
  if (SHORT_HOOK_OVERRIDES[tour.id]) return SHORT_HOOK_OVERRIDES[tour.id];
  const cleanTitle = String(tour.title || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const b1Label = String(tour.beats?.[0]?.label || '').replace(/^\d+\.\s*/, '').trim();
  if (/banknote|billion|million/i.test(cleanTitle)) return 'Why Did Germany Print a 1-Billion-Mark Note?';
  if (/barricade|newsprint/i.test(cleanTitle)) return 'Why Were They Fighting Behind NEWSPAPERS?';
  if (/armoured car|dortmund|ruhr/i.test(cleanTitle)) return 'Why Did French Troops Invade Germany in 1923?';
  if (/rathenau|assassin/i.test(cleanTitle)) return 'Why Was Germany’s Foreign Minister Assassinated?';
  if (/ebert/i.test(cleanTitle)) return 'Why Did Weimar’s First President Ditch Royal Gold?';
  if (cleanTitle.length <= 54) return cleanTitle;
  return b1Label && b1Label.length <= 48 ? `${b1Label}: ${cleanTitle.slice(0, 32)}` : cleanTitle.slice(0, 56);
}

function makeThumbnailHeadlines(unitId, lessonNum, vsTitle = '', lessonTitle = '') {
  const override = THUMBNAIL_OVERRIDES[`${unitId}:${lessonNum}`];
  if (override) {
    return {
      headlineTop: override.headlineTop,
      headlineBottom: override.headlineBottom,
      fontSize: override.fontSize || 80,
      thumbImgOverride: override.thumbImg || null,
    };
  }
  const clean = String(vsTitle).replace(/[?]+$/, '').trim();
  const shortClean = clean
    .replace(/^How Did (the )?/i, '')
    .replace(/^Why Did (the )?/i, '')
    .replace(/^What Was (the )?/i, '')
    .trim();
  const words = shortClean.toUpperCase().split(/\s+/);
  let top = '';
  let bottom = '';
  for (const w of words) {
    if (!bottom && (top + ' ' + w).trim().length <= 16) {
      top = (top + ' ' + w).trim();
    } else if ((bottom + ' ' + w).trim().length <= 16) {
      bottom = (bottom + ' ' + w).trim();
    }
  }
  if (!bottom) {
    const fallback = String(lessonTitle || '').replace(/^KT\s*[\d.]+:\s*/i, '').replace(/\s*,\s*\d{4}.*$/, '').toUpperCase();
    bottom = fallback.slice(0, 16) || 'EXPLAINED!';
  }
  return { headlineTop: top, headlineBottom: bottom, fontSize: 78, thumbImgOverride: null };
}

function wrapRichHtml(html = '', maxChars = 42, maxLines = 7) {
  const tokens = [];
  const regex = /(<strong>[\s\S]*?<\/strong>|[^<]+)/gi;
  let match;
  while ((match = regex.exec(String(html || ''))) !== null) {
    const chunk = match[1];
    const isBold = /^<strong>/i.test(chunk);
    const clean = chunk.replace(/<\/?[^>]+>/g, '').replace(/\s+/g, ' ');
    for (const w of clean.trim().split(/\s+/)) {
      if (w) tokens.push({ word: w, bold: isBold });
    }
  }
  const lines = [];
  let cur = [];
  let curLen = 0;
  for (const tok of tokens) {
    const isPunct = /^[.,;:!?)\]]+$/.test(tok.word);
    const addLen = curLen === 0 ? tok.word.length : isPunct ? tok.word.length : tok.word.length + 1;
    if (!isPunct && curLen > 0 && curLen + addLen > maxChars) {
      lines.push(cur);
      cur = [tok];
      curLen = tok.word.length;
      if (lines.length >= maxLines) break;
    } else {
      cur.push(tok);
      curLen += addLen;
    }
  }
  if (cur.length && lines.length < maxLines) lines.push(cur);
  return lines;
}

function renderRichLineTspans(lineTokens) {
  return lineTokens
    .map((tok, idx) => {
      const noSpaceBefore = /^[.,;:!?)\]]/.test(tok.word);
      const prefix = idx === 0 || noSpaceBefore ? '' : ' ';
      if (tok.bold) {
        return `${prefix}<tspan fill="#fde68a" font-weight="700">${escXml(tok.word)}</tspan>`;
      }
      return `${prefix}${escXml(tok.word)}`;
    })
    .join('');
}

function wrapLines(text, maxChars, maxLines = 6) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + ' ' + w).length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function wrapLinesUnbounded(text, maxChars) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + ' ' + w).length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return { lines, inputWords: words };
}

function getAudioDuration(mp3Path) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path],
    { encoding: 'utf8' }
  ).trim();
  return parseFloat(out) || 5.0;
}

function resolvePublicImage(relUrl) {
  if (!relUrl) return null;
  const clean = relUrl.replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', clean);
  if (fs.existsSync(full)) return full;
  const alt = path.join(ROOT, clean);
  if (fs.existsSync(alt)) return alt;
  return null;
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
}

function crestMarkup(x, y, scale) {
  return `
  <g transform="translate(${x}, ${y}) scale(${scale})">
    <circle cx="100" cy="100" r="95" fill="#0f172a" stroke="#fbbf24" stroke-width="5"/>
    <g transform="translate(22, 26) scale(0.305)">
      <path d="M256 80 L432 172 L256 264 L80 172 Z" fill="#fbbf24"/>
      <path d="M138 215 L138 305 C138 348 190 375 256 375 C322 375 374 348 374 305 L374 215 L256 274 Z" fill="#ffffff"/>
      <path d="M432 172 L432 312 C432 320 424 326 416 326 C408 326 400 320 400 312 L400 188 Z" fill="#fbbf24"/>
      <circle cx="416" cy="332" r="14" fill="#fbbf24"/>
    </g>
  </g>`;
}

/**
 * Renders a blurred, darkened cover backdrop with a sharp, 100% uncropped
 * archival source centred on top — eliminating harsh black pillarbox bars.
 */
async function buildBlurredBackdropPlate(inputBufferOrPath, width, height) {
  const blurredBg = await sharp(inputBufferOrPath)
    .resize(width, height, { fit: 'cover', position: 'centre' })
    .blur(22)
    .modulate({ brightness: 0.30, saturation: 0.65 })
    .png()
    .toBuffer();

  const sharpFg = await sharp(inputBufferOrPath)
    .resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  return sharp(blurredBg)
    .composite([{ input: sharpFg, left: 0, top: 0 }])
    .png()
    .toBuffer();
}

// ---------------------------------------------------------------------------
// 1. RENDER 16:9 QUICK STORY CARD SLIDE (1920x1080)
// ---------------------------------------------------------------------------
async function renderQuickStorySlide({ card, index, total, lessonTitle, outPath }) {
  const W = 1920;
  const H = 1080;

  const headingLines = wrapLines(card.heading || `Stage ${index + 1}`, 26, 2);
  const richBodyLines = wrapRichHtml(card.html || '', 42, 7);
  const statText = card.stat ? String(card.stat).slice(0, 62) : '';
  const connectiveText = index > 0 && card.connective ? String(card.connective).trim() : '';

  const connSvg = connectiveText
    ? `<rect x="1010" y="232" width="835" height="44" rx="8" fill="#172554" stroke="#fbbf24" stroke-width="1.2" opacity="0.95"/>
       <text x="1028" y="261" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-style="italic" font-weight="600" fill="#fde68a">→  ${escXml(connectiveText.slice(0, 66))}</text>`
    : '';

  const headingStartY = connectiveText ? 342 : 305;
  const headingSvg = headingLines
    .map(
      (line, i) =>
        `<text x="1010" y="${headingStartY + i * 58}" font-family="Georgia, 'Times New Roman', serif" font-size="48" font-weight="700" fill="#ffffff">${escXml(line)}</text>`
    )
    .join('\n');

  const statY = headingStartY + headingLines.length * 58 + 10;
  const statSvg = statText
    ? `<rect x="1010" y="${statY}" width="835" height="52" rx="10" fill="#8b1e24" stroke="#fbbf24" stroke-width="1.5"/>
       <text x="1032" y="${statY + 34}" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#fef3c7">${escXml(statText)}</text>`
    : '';

  const bodyStartY = statText ? statY + 98 : statY + 28;
  const bodySvg = richBodyLines
    .map(
      (lineTokens, i) =>
        `<text x="1010" y="${bodyStartY + i * 46}" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="500" fill="#e2e8f0">${renderRichLineTspans(lineTokens)}</text>`
    )
    .join('\n');

  const segW = Math.floor((835 - (total - 1) * 12) / total);
  const progressSvg = Array.from({ length: total })
    .map((_, i) => {
      const x = 1010 + i * (segW + 12);
      const fill = i <= index ? '#fbbf24' : '#1e293b';
      return `<rect x="${x}" y="948" width="${segW}" height="10" rx="5" fill="${fill}"/>`;
    })
    .join('\n');

  const bgSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="qsBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090e1c"/>
        <stop offset="55%" stop-color="#132452"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#qsBg)"/>

    <rect x="0" y="0" width="${W}" height="108" fill="#090e1c" opacity="0.88"/>
    <rect x="0" y="106" width="${W}" height="2" fill="#fbbf24" opacity="0.5"/>
    ${crestMarkup(42, 16, 0.38)}
    <text x="136" y="48" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="3" fill="#fbbf24">${escXml(SEO.boardBadge)}</text>
    <text x="136" y="84" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700" fill="#ffffff">${escXml(lessonTitle.slice(0, 74))}</text>

    <rect x="1570" y="30" width="295" height="48" rx="24" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5"/>
    <text x="1717" y="61" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" fill="#fbbf24">3-MIN LESSON STORY</text>

    <rect x="64" y="156" width="888" height="760" rx="18" fill="#070b14" stroke="#fbbf24" stroke-width="3" opacity="0.95"/>

    <rect x="1010" y="176" width="168" height="44" rx="22" fill="#fbbf24"/>
    <text x="1094" y="205" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" fill="#0f172a">STAGE ${index + 1} OF ${total}</text>
    ${
      card.date
        ? `<rect x="1194" y="176" width="240" height="44" rx="22" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
           <text x="1314" y="205" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" fill="#f8fafc">${escXml(card.date)}</text>`
        : ''
    }

    ${connSvg}
    ${headingSvg}
    ${statSvg}
    ${bodySvg}
    ${progressSvg}

    <text x="68" y="1028" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="600" fill="#94a3b8">The History Revision Hub  •  Interactive lessons, sources, quizzes &amp; workbooks</text>
    <text x="1845" y="1028" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#fbbf24">historyrevisionhub.co.uk</text>
  </svg>`;

  const isCaviglioli = card.mode === 'caviglioli_svg' && card.svgConfig;
  const imgFile = !isCaviglioli ? resolvePublicImage(card.img) : null;
  const composites = [];

  if (isCaviglioli) {
    const rawSvg = renderCaviglioliSvg(card.svgConfig);
    const diagBuf = await sharp(Buffer.from(rawSvg), { density: 300 })
      .resize(808, 283, { fit: 'contain', background: { r: 248, g: 250, b: 252, alpha: 1 } })
      .png()
      .toBuffer();

    const plateSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 848 720" width="848" height="720">
      <rect width="848" height="720" rx="12" fill="#f8fafc"/>
      <rect x="0" y="0" width="848" height="76" rx="12" fill="#0f172a"/>
      <rect x="0" y="60" width="848" height="16" fill="#0f172a"/>
      <text x="424" y="48" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="3.5" fill="#fbbf24">VISUAL REVISION DIAGRAM  •  STAGE ${index + 1}</text>
      <rect x="20" y="632" width="808" height="58" rx="10" fill="#e2e8f0"/>
      <text x="424" y="669" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#1e293b">${escXml((card.heading || '').slice(0, 56))}${card.date ? `  (${escXml(card.date)})` : ''}</text>
    </svg>`;

    const plateBuf = await sharp(Buffer.from(plateSvg))
      .composite([{ input: diagBuf, left: 20, top: 210 }])
      .png()
      .toBuffer();

    composites.push({ input: plateBuf, left: 84, top: 176 });
  } else if (imgFile) {
    const plateBuf = await buildBlurredBackdropPlate(imgFile, 848, 720);
    composites.push({ input: plateBuf, left: 84, top: 176 });
  }

  await sharp(Buffer.from(bgSvg)).composite(composites).png({ compressionLevel: 6 }).toFile(outPath);
  return { isCaviglioli };
}

async function renderTakeawaySlide({ takeaway, lessonTitle, outPath }) {
  const lines = wrapLines(takeaway, 54, 5);
  const textSvg = lines
    .map(
      (line, i) =>
        `<text x="960" y="${470 + i * 68}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="46" font-weight="700" fill="#ffffff">${escXml(line)}</text>`
    )
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="tkBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090e1c"/>
        <stop offset="50%" stop-color="#172e6b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#tkBg)"/>
    <rect x="110" y="110" width="1700" height="860" rx="28" fill="#0f172a" fill-opacity="0.82" stroke="#fbbf24" stroke-width="4"/>
    <rect x="740" y="210" width="440" height="58" rx="29" fill="#8b1e24" stroke="#fbbf24" stroke-width="2"/>
    <text x="960" y="248" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="3" fill="#fef3c7">KEY EXAM TAKEAWAY</text>
    <text x="960" y="330" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="600" fill="#fbbf24">${escXml(lessonTitle)}</text>
    ${textSvg}
    <text x="960" y="885" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#fbbf24">historyrevisionhub.co.uk</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderEndCard16x9(outPath) {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="ecBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090e1c"/>
        <stop offset="50%" stop-color="#1e3a8a"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#ecBg)"/>
    <rect x="120" y="90" width="1680" height="900" rx="30" fill="#0f172a" fill-opacity="0.88" stroke="#fbbf24" stroke-width="4"/>

    <!-- Top Half (y=140..520): Brand, Title & CTA -->
    ${crestMarkup(888, 136, 0.72)}
    <text x="960" y="344" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#ffffff">The History Revision Hub</text>
    <text x="960" y="402" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="600" fill="#e2e8f0">Interactive lessons, sources, quizzes &amp; workbooks</text>
    <rect x="640" y="434" width="640" height="74" rx="37" fill="#fbbf24"/>
    <text x="960" y="483" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="800" fill="#0f172a">historyrevisionhub.co.uk</text>

    <!-- Lower Half (y=560..890): YouTube End-Screen Element Safe Zones -->
    <rect x="230" y="564" width="600" height="320" rx="22" fill="#1e293b" fill-opacity="0.45" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="14 10" stroke-opacity="0.65"/>
    <text x="530" y="716" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="2" fill="#fde68a">WATCH NEXT LESSON</text>
    <text x="530" y="756" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="500" fill="#94a3b8">Continue the chronological story</text>

    <rect x="1090" y="564" width="600" height="320" rx="22" fill="#1e293b" fill-opacity="0.45" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="14 10" stroke-opacity="0.65"/>
    <text x="1390" y="716" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="2" fill="#fde68a">SUBSCRIBE &amp; REVISE</text>
    <text x="1390" y="756" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="500" fill="#94a3b8">Daily GCSE, KS3 &amp; KS2 revision</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

// ---------------------------------------------------------------------------
// 2. RENDER CUSTOM YOUTUBE THUMBNAIL (1280x720) — Left-Zone Typography
// ---------------------------------------------------------------------------
async function renderThumbnail({ thumbImgPath, headlineTop, headlineBottom, fontSize = 80, datePill, outPath }) {
  const W = 1280;
  const H = 720;
  const topSize = fontSize;
  const bottomSize = fontSize + 2;

  const baseImg = await sharp(thumbImgPath)
    .resize(W, H, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 0.78, saturation: 0.94 })
    .png()
    .toBuffer();

  const overlaySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="thGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#090e1c" stop-opacity="0.95"/>
        <stop offset="48%" stop-color="#0f172a" stop-opacity="0.80"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0.14"/>
      </linearGradient>
      <filter id="thShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.80"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#thGrad)"/>
    <rect x="20" y="20" width="1240" height="680" rx="18" fill="none" stroke="#fbbf24" stroke-width="5" opacity="0.88"/>
    ${crestMarkup(1095, 42, 0.65)}
    <rect x="64" y="68" width="540" height="58" rx="12" fill="#8b1e24" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="334" y="106" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="800" letter-spacing="2" fill="#ffffff">${escXml(SEO.boardBadge)}</text>
    <g filter="url(#thShadow)">
      <text x="64" y="268" font-family="Georgia, 'Times New Roman', serif" font-size="${topSize}" font-weight="900" fill="#ffffff">${escXml(headlineTop)}</text>
      <text x="64" y="368" font-family="Georgia, 'Times New Roman', serif" font-size="${bottomSize}" font-weight="900" fill="#fbbf24">${escXml(headlineBottom)}</text>
    </g>
    <rect x="64" y="438" width="500" height="62" rx="31" fill="#fbbf24"/>
    <text x="314" y="479" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="800" fill="#0f172a">${escXml(datePill)}</text>
    <text x="64" y="646" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#e2e8f0">THE HISTORY REVISION HUB  •  <tspan fill="#fbbf24">historyrevisionhub.co.uk</tspan></text>
  </svg>`;

  await sharp(baseImg)
    .composite([{ input: Buffer.from(overlaySvg), left: 0, top: 0 }])
    .png({ compressionLevel: 8 })
    .toFile(outPath);
}

// ---------------------------------------------------------------------------
// 3. RENDER SHORTS v3 (1080x1920):
//    - Unbounded word-wrap + dynamic font scaling (0 mid-sentence cutoffs)
//    - Blurred darkened backdrop behind zero-crop focal archival image
//    - Dynamic yellow label pill width + beat progress bar
//    - Smooth 30fps Ken Burns zoom
// ---------------------------------------------------------------------------
async function renderSourceTourShortV3({ tour, mp3Path, fallbackDates, outPath, previewOutPath, tmpDir }) {
  const W = 1080;
  const H = 1920;
  const imgFile = resolvePublicImage(tour.image);
  if (!imgFile) throw new Error(`Missing tour image: ${tour.image}`);

  const totalAudioDur = getAudioDuration(mp3Path);
  const beats = tour.beats || [];
  const totalWords = beats.reduce((sum, b) => sum + String(b.text || '').split(/\s+/).length, 0) || 1;

  const yearStr = extractYearFromTour(tour, fallbackDates);
  const topicStamp = yearStr ? `${SHORT_TOPIC}  •  ${yearStr}` : SHORT_TOPIC;
  const hookTitle = makeShortHookTitle(tour);
  const titleLines = wrapLines(hookTitle, 31, 2);

  const meta = await sharp(imgFile).metadata();
  const srcW = meta.width || 1200;
  const srcH = meta.height || 800;

  const beatMp4s = [];
  let cursor = 0;

  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    const words = String(b.text || '').split(/\s+/).filter(Boolean).length;
    const dur =
      i === beats.length - 1
        ? Math.max(0.8, totalAudioDur - cursor)
        : Math.max(1.8, (words / totalWords) * totalAudioDur);
    cursor += dur;

    const zoom = Math.min(1.6, Math.max(1.12, (b.scale || 1.55) * 0.68));
    const cropW = Math.max(320, Math.min(srcW, Math.round(srcW / zoom)));
    const cropH = Math.max(240, Math.min(srcH, Math.round(srcH / zoom)));
    const cx = Math.round(((b.originX ?? 50) / 100) * srcW);
    const cy = Math.round(((b.originY ?? 50) / 100) * srcH);
    const left = Math.max(0, Math.min(srcW - cropW, Math.round(cx - cropW / 2)));
    const top = Math.max(0, Math.min(srcH - cropH, Math.round(cy - cropH / 2)));

    const croppedBuf = await sharp(imgFile)
      .extract({ left, top, width: cropW, height: cropH })
      .png()
      .toBuffer();

    const focalBuf = await buildBlurredBackdropPlate(croppedBuf, 1120, 716);
    const focalPng = path.join(tmpDir, `${tour.id}_focal_${i + 1}.png`);
    await sharp(focalBuf).toFile(focalPng);

    const titleSvg = titleLines
      .map(
        (line, li) =>
          `<text x="540" y="${354 + li * 48}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="39" font-weight="800" fill="#ffffff">${escXml(line)}</text>`
      )
      .join('\n');

    const { lines: captionLines, inputWords } = wrapLinesUnbounded(b.text, 41);
    const renderedWordCount = captionLines.join(' ').trim().split(/\s+/).filter(Boolean).length;
    if (renderedWordCount !== inputWords.length) {
      throw new Error(`Caption word-drop detected on ${tour.id} beat ${i + 1}: ${renderedWordCount} vs ${inputWords.length}`);
    }

    let capFontSize = 30;
    let capLineH = 41;
    let capStartY = 1238;
    if (captionLines.length === 5) {
      capFontSize = 27;
      capLineH = 36;
      capStartY = 1232;
    } else if (captionLines.length >= 6) {
      capFontSize = 24;
      capLineH = 32;
      capStartY = 1226;
    }

    const capSvg = captionLines
      .map(
        (line, li) =>
          `<text x="72" y="${capStartY + li * capLineH}" font-family="Arial, Helvetica, sans-serif" font-size="${capFontSize}" font-weight="600" fill="#f8fafc">${escXml(line)}</text>`
      )
      .join('\n');

    const labelText = b.label || `Clue ${i + 1}`;
    const pillW = Math.min(680, Math.max(250, Math.round(labelText.length * 13.0 + 54)));

    const numSegs = Math.max(1, beats.length);
    const segGap = 8;
    const barTotalW = 133;
    const segW = Math.floor((barTotalW - (numSegs - 1) * segGap) / numSegs);
    const beatProgSvg = Array.from({ length: numSegs })
      .map((_, si) => {
        const sx = 772 + si * (segW + segGap);
        const fill = si <= i ? '#fbbf24' : '#1e293b';
        return `<rect x="${sx}" y="1165" width="${segW}" height="10" rx="5" fill="${fill}"/>`;
      })
      .join('\n');

    const chromeSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <defs>
        <linearGradient id="shBg2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#090e1c"/>
          <stop offset="50%" stop-color="#142657"/>
          <stop offset="100%" stop-color="#0b1120"/>
        </linearGradient>
      </defs>
      <!-- Top & bottom background panels leaving transparent window for Ken Burns video at y=456..1096 -->
      <rect x="0" y="0" width="${W}" height="456" fill="url(#shBg2)"/>
      <rect x="0" y="1096" width="${W}" height="824" fill="url(#shBg2)"/>
      <rect x="0" y="456" width="40" height="640" fill="url(#shBg2)"/>
      <rect x="1040" y="456" width="40" height="640" fill="url(#shBg2)"/>

      <!-- Frame-0 Topic + Year Stamp (strictly below TikTok 'Following | For You' bar at y=226) -->
      <rect x="165" y="228" width="750" height="58" rx="29" fill="#8b1e24" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="540" y="266" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="800" letter-spacing="2" fill="#ffffff">${escXml(topicStamp)}</text>

      <!-- Punchy Curiosity Hook Title -->
      ${titleSvg}

      <!-- Gold Rim around Archival Viewport -->
      <rect x="40" y="456" width="1000" height="640" rx="18" fill="none" stroke="#fbbf24" stroke-width="4"/>

      <!-- Safe-Zone Caption Card (y=1122..1492 -> clears YouTube/TikTok bottom 428px & right 145px icons!) -->
      <rect x="40" y="1122" width="895" height="370" rx="20" fill="#0f172a" fill-opacity="0.95" stroke="#fbbf24" stroke-width="2.5"/>
      <rect x="70" y="1148" width="${pillW}" height="44" rx="22" fill="#fbbf24"/>
      <text x="94" y="1178" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${escXml(labelText)}</text>
      ${beatProgSvg}
      ${capSvg}
      <text x="72" y="1468" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="800" fill="#fbbf24">Full lesson &amp; quizzes → historyrevisionhub.co.uk</text>
    </svg>`;

    const chromePng = path.join(tmpDir, `${tour.id}_chrome_${i + 1}.png`);
    await sharp(Buffer.from(chromeSvg)).png({ compressionLevel: 6 }).toFile(chromePng);

    if (i === 0 && previewOutPath) {
      const prevFocal = await sharp(focalPng).resize(1000, 640).png().toBuffer();
      await sharp({ create: { width: W, height: H, channels: 4, background: { r: 7, g: 11, b: 20, alpha: 1 } } })
        .composite([
          { input: prevFocal, left: 40, top: 456 },
          { input: chromePng, left: 0, top: 0 },
        ])
        .png()
        .toFile(previewOutPath);
    }

    const frames = Math.max(30, Math.round(dur * 30));
    const beatMp4 = path.join(tmpDir, `${tour.id}_beat_${i + 1}.mp4`);
    const fc = [
      `[0:v]zoompan=z='min(zoom+0.00045,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1000x640:fps=30,format=rgba[zp]`,
      `color=c=0x070b14:s=1080x1920:r=30:d=${dur.toFixed(3)}[bg]`,
      `[bg][zp]overlay=40:456:shortest=1[vid]`,
      `[vid][1:v]overlay=0:0:shortest=1,format=yuv420p[outv]`,
    ].join(';');

    runFfmpeg([
      '-i', focalPng,
      '-loop', '1', '-i', chromePng,
      '-filter_complex', fc,
      '-map', '[outv]',
      '-t', dur.toFixed(3),
      '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
      '-r', '30', '-g', '30', '-fps_mode', 'cfr',
      '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20',
      beatMp4,
    ]);
    beatMp4s.push(beatMp4);
  }

  const concatTxt = path.join(tmpDir, `${tour.id}_vconcat.txt`);
  fs.writeFileSync(concatTxt, beatMp4s.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');

  runFfmpeg([
    '-f', 'concat', '-safe', '0', '-i', concatTxt,
    '-i', mp3Path,
    '-t', totalAudioDur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
    '-r', '30', '-g', '30', '-fps_mode', 'cfr',
    '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20',
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
    '-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '192k',
    '-movflags', '+faststart',
    outPath,
  ]);
  console.log(`✅ Rendered Short v3 (Ken Burns): ${path.basename(outPath)} (${totalAudioDur.toFixed(1)}s)`);
  return { hookTitle, dur: totalAudioDur };
}

// ---------------------------------------------------------------------------
// PARSE LESSON RANGE ("2", "3-6", "all")
// ---------------------------------------------------------------------------
function parseLessonNumbers(spec, totalLessons) {
  if (spec === 'all') return Array.from({ length: totalLessons }, (_, i) => i + 1);
  if (spec.includes('-')) {
    const [a, b] = spec.split('-').map((n) => parseInt(n, 10));
    const out = [];
    for (let i = Math.max(1, a); i <= Math.min(totalLessons, b); i++) out.push(i);
    return out;
  }
  const single = Math.max(1, Math.min(totalLessons, parseInt(spec, 10) || 1));
  return [single];
}

// ---------------------------------------------------------------------------
// MAIN EXECUTION
// ---------------------------------------------------------------------------
async function main() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
  const lessonNums = parseLessonNumbers(LESSON_SPEC, unitData.lessons.length);
  const tourSpecPath = path.join(ROOT, 'data', 'source_tours_specs', `${UNIT_ID}.json`);
  const tourSpecs = fs.existsSync(tourSpecPath) ? JSON.parse(fs.readFileSync(tourSpecPath, 'utf8')) : { tours: [] };
  const audioDir = path.join(ROOT, 'public', 'audio', 'visual_sheets', UNIT_ID);

  let scheduleDayOffset = 1;

  for (const lessonNum of lessonNums) {
    const lPad = String(lessonNum).padStart(2, '0');
    const lesson = unitData.lessons[lessonNum - 1];
    if (!lesson?.visual_story_sheet) {
      console.warn(`⚠️ Skipping Lesson ${lessonNum}: no visual_story_sheet`);
      continue;
    }
    const vs = lesson.visual_story_sheet;
    const folderName = makeLessonFolderName(UNIT_ID, lessonNum, lesson.title);
    const lessonDir = path.join(UNIT_OUT_DIR, folderName);
    const previewDir = path.join(lessonDir, '_preview');
    const tmpDir = path.join(lessonDir, '_tmp');
    fs.mkdirSync(lessonDir, { recursive: true });
    fs.mkdirSync(previewDir, { recursive: true });

    const qsSlug = safeFileSlug(vs.title, 54);
    const { headlineTop, headlineBottom, fontSize, thumbImgOverride } = makeThumbnailHeadlines(
      UNIT_ID,
      lessonNum,
      vs.title,
      lesson.title
    );
    const thumbSrc = resolvePublicImage(thumbImgOverride || vs.thumbUrl || vs.cards[0]?.img);
    const thumbName = `L${lPad}_Thumbnail - ${qsSlug}.png`;
    const thumbOut = path.join(lessonDir, thumbName);

    if (THUMBNAIL_ONLY) {
      if (!thumbSrc) throw new Error(`Missing thumbnail image for Lesson ${lessonNum}`);
      await renderThumbnail({
        thumbImgPath: thumbSrc,
        headlineTop,
        headlineBottom,
        fontSize,
        datePill: `${vs.datesBadge || ''}  •  3-MIN STORY`.trim(),
        outPath: thumbOut,
      });
      console.log(`✅ Re-rendered v3 Thumbnail only: ${folderName}/${thumbName}`);
      continue;
    }

    fs.mkdirSync(tmpDir, { recursive: true });
    console.log(`\n🎬 [${UNIT_ID}] Lesson ${lessonNum} -> ${folderName}/`);

    const guideSections = [];
    const csvRows = [['Date', 'Time', 'Platform', 'File', 'Caption', 'Hashtags']];

    // --- A. 16:9 Quick Story ---
    const slideEntries = [];
    const audioWavs = [];
    const chapterMarkers = [];
    let chapterCursorSec = 0;
    let savedPhotoPreview = false;

    const formatChapterTime = (sec) => {
      const s = Math.max(0, Math.round(sec));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    };

    for (let i = 0; i < vs.cards.length; i++) {
      const mp3 = path.join(audioDir, `l${lPad}_s${i + 1}.mp3`);
      if (!fs.existsSync(mp3)) throw new Error(`Missing Quick Story MP3: ${mp3}`);
      const slidePng = path.join(tmpDir, `l${lPad}_card_${i + 1}.png`);
      const { isCaviglioli } = await renderQuickStorySlide({
        card: vs.cards[i],
        index: i,
        total: vs.cards.length,
        lessonTitle: vs.title,
        outPath: slidePng,
      });
      if (!isCaviglioli && !savedPhotoPreview) {
        fs.copyFileSync(slidePng, path.join(previewDir, `l${lPad}_qs_photo_preview.png`));
        savedPhotoPreview = true;
      }
      const dur = getAudioDuration(mp3) + 0.45;
      const wavPath = path.join(tmpDir, `l${lPad}_aud_${i + 1}.wav`);
      runFfmpeg(['-i', mp3, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad', '-t', dur.toFixed(3), '-ar', '44100', '-ac', '2', wavPath]);
      const cardDate = vs.cards[i].date ? ` (${vs.cards[i].date})` : '';
      chapterMarkers.push({ startSec: chapterCursorSec, dur, label: `Stage ${i + 1}: ${vs.cards[i].heading}${cardDate}` });
      chapterCursorSec += dur;
      slideEntries.push({ png: slidePng, dur });
      audioWavs.push(wavPath);
    }

    const takeawayMp3 = path.join(audioDir, `l${lPad}_takeaway.mp3`);
    if (fs.existsSync(takeawayMp3) && vs.takeaway) {
      const tkPng = path.join(tmpDir, `l${lPad}_takeaway.png`);
      await renderTakeawaySlide({ takeaway: vs.takeaway, lessonTitle: vs.title, outPath: tkPng });
      const dur = getAudioDuration(takeawayMp3) + 0.6;
      const tkWav = path.join(tmpDir, `l${lPad}_aud_takeaway.wav`);
      runFfmpeg(['-i', takeawayMp3, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad', '-t', dur.toFixed(3), '-ar', '44100', '-ac', '2', tkWav]);
      if (dur + 6.5 >= 10) {
        chapterMarkers.push({ startSec: chapterCursorSec, dur: dur + 6.5, label: 'Key Exam Takeaway' });
      }
      chapterCursorSec += dur;
      slideEntries.push({ png: tkPng, dur });
      audioWavs.push(tkWav);
    }

    const ecPng = path.join(tmpDir, `l${lPad}_endcard.png`);
    await renderEndCard16x9(ecPng);
    fs.copyFileSync(ecPng, path.join(previewDir, `l${lPad}_endcard_preview.png`));
    const ecWav = path.join(tmpDir, `l${lPad}_aud_endcard.wav`);
    runFfmpeg(['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-t', '6.5', ecWav]);
    slideEntries.push({ png: ecPng, dur: 6.5 });
    audioWavs.push(ecWav);

    const imgConcat = path.join(tmpDir, `l${lPad}_img_concat.txt`);
    const imgLines = [];
    for (const s of slideEntries) {
      imgLines.push(`file '${s.png.replace(/\\/g, '/')}'`);
      imgLines.push(`duration ${s.dur.toFixed(3)}`);
    }
    imgLines.push(`file '${slideEntries[slideEntries.length - 1].png.replace(/\\/g, '/')}'`);
    fs.writeFileSync(imgConcat, imgLines.join('\n'), 'utf8');

    const audConcat = path.join(tmpDir, `l${lPad}_aud_concat.txt`);
    fs.writeFileSync(audConcat, audioWavs.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');

    const totalQsDur = slideEntries.reduce((sum, s) => sum + s.dur, 0);
    const qsFileName = `L${lPad}_QuickStory - ${qsSlug} - ${safeFileSlug(SHORT_TOPIC, 24)}.mp4`;
    const qsOut = path.join(lessonDir, qsFileName);
    runFfmpeg([
      '-f', 'concat', '-safe', '0', '-i', imgConcat,
      '-f', 'concat', '-safe', '0', '-i', audConcat,
      '-t', totalQsDur.toFixed(3),
      '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
      '-r', '30', '-g', '30', '-fps_mode', 'cfr',
      '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20',
      '-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '192k',
      '-movflags', '+faststart',
      qsOut,
    ]);
    console.log(`✅ Rendered Quick Story: ${qsFileName} (${totalQsDur.toFixed(1)}s)`);

    // --- B. Dynamic Thumbnail ---
    if (thumbSrc) {
      await renderThumbnail({
        thumbImgPath: thumbSrc,
        headlineTop,
        headlineBottom,
        fontSize,
        datePill: `${vs.datesBadge || ''}  •  3-MIN STORY`.trim(),
        outPath: thumbOut,
      });
      console.log(`✅ Rendered Thumbnail: ${thumbName}`);
    }

    const q0 = lesson.quiz?.[0];
    const pinnedQuestion = q0?.question || q0?.q
      ? `${q0.question || q0.q}\n(Test yourself in the comments — full 20-question quiz at ${SEO.unitUrl})`
      : `What was the single biggest turning point in ${lesson.title}? Share your answer below!`;

    guideSections.push(`## Lesson ${lessonNum} — Main YouTube Video (16:9)
* **File:** \`${qsFileName}\` (${Math.round(totalQsDur)}s)
* **Thumbnail:** \`${thumbName}\`
* **Playlist:** \`${SEO.playlist}\`
* **Title:**
\`\`\`text
${vs.title} | ${SEO.titleSuffix}
\`\`\`
* **Description:**
\`\`\`text
Learn the complete story of ${lesson.title} in under 3 minutes — clear, chronological revision for ${SEO.examCodes}.

👉 Interactive lessons, primary sources, 20-question quizzes & workbooks:
${SEO.unitUrl}

CHAPTERS:
${chapterMarkers.map((c) => `${formatChapterTime(c.startSec)} ${c.label}`).join('\n')}

KEY EXAM TAKEAWAY:
${vs.takeaway}

Independent educational publisher — not affiliated with or endorsed by Pearson Edexcel, AQA, or OCR.

${SEO.hashtags}
\`\`\`
* **PINNED COMMENT (GCSE RECALL QUESTION):**
\`\`\`text
Quick GCSE Recall Check: ${pinnedQuestion}
\`\`\``);

    // --- C. All 3 Matching Lesson Shorts v3 (Banner + Source + Cameo) ---
    const lessonTours = (tourSpecs.tours || []).filter((t) =>
      new RegExp(`_l0?${lessonNum}_`, 'i').test(t.id)
    );
    const orderedTours = [
      ...lessonTours.filter((t) => t.mode === 'banner_intro'),
      ...lessonTours.filter((t) => t.mode === 'source_tour'),
      ...lessonTours.filter((t) => t.mode === 'cameo_intro'),
    ];

    let shortIdx = 0;
    for (const t of orderedTours) {
      const mp3 = path.join(ROOT, 'public', 'audio', 'source_tours', `${t.id}.mp3`);
      if (!fs.existsSync(mp3)) continue;
      if (/CC\s*BY-SA/i.test(String(t.credit || ''))) {
        console.warn(`⚠️  [YouTube Rights Advisory] Tour ${t.id} credits CC BY-SA imagery ("${t.credit}") — prefer PD / CC0 / CC BY / OGL v3.0 for monetised YouTube edits.`);
      }
      shortIdx++;
      const hookPreview = makeShortHookTitle(t);
      const shortFileName = `L${lPad}_Short${shortIdx} - ${safeFileSlug(hookPreview, 48)} - ${safeFileSlug(SHORT_TOPIC, 22)}.mp4`;
      const shortOut = path.join(lessonDir, shortFileName);
      const previewPng = path.join(previewDir, `l${lPad}_short${shortIdx}_${t.id}_v3.png`);

      const { hookTitle, dur } = await renderSourceTourShortV3({
        tour: t,
        mp3Path: mp3,
        fallbackDates: vs.datesBadge,
        outPath: shortOut,
        previewOutPath: previewPng,
        tmpDir,
      });

      const ytTitle = `${hookTitle} | ${SEO.titleSuffix} #Shorts`.slice(0, 100);
      const socialCaption = `${hookTitle} 🏛️ ${SEO.titleSuffix} — full lesson & quizzes at ${SEO.unitUrl} ${SEO.hashtags}`;

      const d = new Date(Date.now() + scheduleDayOffset * 86400000);
      const dateStr = d.toISOString().slice(0, 10);
      scheduleDayOffset++;
      csvRows.push([dateStr, '16:00', 'YouTube Shorts + TikTok + Instagram Reels + Facebook', shortFileName, socialCaption, SEO.hashtags]);

      guideSections.push(`### Lesson ${lessonNum} — Short #${shortIdx} (9:16 — YouTube Shorts / TikTok / Reels)
* **File:** \`${shortFileName}\` (${Math.round(dur)}s)
* **Playlist:** \`${SEO.shortsPlaylist}\`
* **Related Video:** Link to Lesson ${lessonNum} Quick Story
* **Title:**
\`\`\`text
${ytTitle}
\`\`\`
* **Caption / Description:**
\`\`\`text
${socialCaption}

Archival Source: ${t.credit}
\`\`\``);
    }

    const guideFile = path.join(lessonDir, 'UPLOAD_GUIDE.md');
    fs.writeFileSync(guideFile, `# Upload Pack — ${UNIT_ID} (Lesson ${lessonNum})\n\n${guideSections.join('\n\n---\n\n')}\n`, 'utf8');

    const csvFile = path.join(lessonDir, 'METRICOOL_SCHEDULE.csv');
    const csvText = csvRows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    fs.writeFileSync(csvFile, csvText, 'utf8');

    fs.rmSync(tmpDir, { recursive: true, force: true });
    console.log(`📁 Saved Lesson ${lessonNum} pack -> ${lessonDir}`);
  }

  console.log(`\n🎉 Batch complete for ${UNIT_ID} (${LESSON_SPEC})!`);
}

main().catch((err) => {
  console.error('❌ Render failed:', err);
  process.exit(1);
});
