#!/usr/bin/env node
/**
 * scripts/render_youtube_pilot.mjs [unit_id] [lesson_index_1based]
 *
 * Automated YouTube / TikTok / Reels Video & Thumbnail Factory for The History Revision Hub.
 * Default pilot: `node scripts/render_youtube_pilot.mjs weimar_nazi_germany 1`
 *
 * Outputs into exports/youtube/<unit_id>/:
 *   1. 01_<unit>_l01_quick_story_16x9.mp4      (1920x1080 Full Lesson Quick Story + Studio Narration)
 *   2. 01_<unit>_l01_thumbnail_1280x720.png    (Custom YouTube Thumbnail)
 *   3. 02_short_<tour1>_9x16.mp4               (1080x1920 Guided Source Tour Short / TikTok / Reel)
 *   4. 03_short_<tour2>_9x16.mp4               (1080x1920 Guided Portrait/Source Tour Short / TikTok / Reel)
 *   5. UPLOAD_GUIDE.md                         (Copy-paste Titles, Descriptions, Tags & Playlists)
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

const UNIT_ID = process.argv[2] || 'weimar_nazi_germany';
const LESSON_NUM = Math.max(1, parseInt(process.argv[3] || '1', 10));
const LESSON_PAD = String(LESSON_NUM).padStart(2, '0');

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

const OUT_DIR = path.join(ROOT, 'exports', 'youtube', UNIT_ID);
const TMP_DIR = path.join(OUT_DIR, '_tmp');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtml(html = '') {
  return String(html).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function wrapRichHtml(html = '', maxChars = 42, maxLines = 7) {
  // Parse <strong>...</strong> spans into word tokens preserving bold flag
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
    // Never wrap standalone punctuation onto a new line — attach to current line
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
  const words = String(text || '').trim().split(/\s+/);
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

// Shared mini crest SVG fragment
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

  // Progress bar segments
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

    <!-- Top Header Strip -->
    <rect x="0" y="0" width="${W}" height="108" fill="#090e1c" opacity="0.88"/>
    <rect x="0" y="106" width="${W}" height="2" fill="#fbbf24" opacity="0.5"/>
    ${crestMarkup(42, 16, 0.38)}
    <text x="136" y="48" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="3" fill="#fbbf24">${escXml(SEO.boardBadge)}</text>
    <text x="136" y="84" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700" fill="#ffffff">${escXml(lessonTitle.slice(0, 74))}</text>

    <!-- Right-top pill -->
    <rect x="1570" y="30" width="295" height="48" rx="24" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5"/>
    <text x="1717" y="61" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" fill="#fbbf24">3-MIN LESSON STORY</text>

    <!-- Left Archival Plate Frame -->
    <rect x="64" y="156" width="888" height="760" rx="18" fill="#070b14" stroke="#fbbf24" stroke-width="3" opacity="0.95"/>

    <!-- Stage & Date Pill -->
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

    <!-- Bottom Footer -->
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
    const resized = await sharp(imgFile)
      .resize(848, 720, { fit: 'contain', background: { r: 7, g: 11, b: 20, alpha: 1 } })
      .png()
      .toBuffer();
    composites.push({ input: resized, left: 84, top: 176 });
  }

  await sharp(Buffer.from(bgSvg)).composite(composites).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderTakeawaySlide({ takeaway, lessonTitle, outPath }) {
  const W = 1920;
  const H = 1080;
  const lines = wrapLines(takeaway, 54, 5);
  const textSvg = lines
    .map(
      (line, i) =>
        `<text x="960" y="${470 + i * 68}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="46" font-weight="700" fill="#ffffff">${escXml(line)}</text>`
    )
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="tkBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090e1c"/>
        <stop offset="50%" stop-color="#172e6b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#tkBg)"/>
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
    <rect x="140" y="120" width="1640" height="840" rx="30" fill="#0f172a" fill-opacity="0.88" stroke="#fbbf24" stroke-width="4"/>
    ${crestMarkup(860, 175, 1.0)}
    <text x="960" y="455" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" fill="#ffffff">The History Revision Hub</text>
    <text x="960" y="535" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="600" fill="#e2e8f0">Explore the full interactive lesson, primary sources &amp; 20-question quiz</text>
    <rect x="610" y="600" width="700" height="88" rx="44" fill="#fbbf24"/>
    <text x="960" y="657" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="700" fill="#0f172a">historyrevisionhub.co.uk</text>
    <text x="960" y="770" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="2" fill="#94a3b8">SUBSCRIBE FOR DAILY GCSE, KS3 &amp; KS2 HISTORY REVISION</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

// ---------------------------------------------------------------------------
// 2. RENDER CUSTOM YOUTUBE THUMBNAIL (1280x720)
// ---------------------------------------------------------------------------
async function renderThumbnail({ thumbImgPath, headlineTop, headlineBottom, datePill, outPath }) {
  const W = 1280;
  const H = 720;

  const baseImg = await sharp(thumbImgPath)
    .resize(W, H, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 0.72, saturation: 0.9 })
    .png()
    .toBuffer();

  const overlaySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="thGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#090e1c" stop-opacity="0.96"/>
        <stop offset="52%" stop-color="#0f172a" stop-opacity="0.86"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0.22"/>
      </linearGradient>
      <filter id="thShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.75"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#thGrad)"/>
    <rect x="20" y="20" width="1240" height="680" rx="18" fill="none" stroke="#fbbf24" stroke-width="5" opacity="0.85"/>

    ${crestMarkup(1095, 42, 0.65)}

    <!-- Top Crimson Exam-Board Badge -->
    <rect x="64" y="68" width="540" height="58" rx="12" fill="#8b1e24" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="334" y="106" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="800" letter-spacing="2" fill="#ffffff">${escXml(SEO.boardBadge)}</text>

    <!-- Huge High-Contrast Headline -->
    <g filter="url(#thShadow)">
      <text x="64" y="270" font-family="Georgia, 'Times New Roman', serif" font-size="88" font-weight="900" fill="#ffffff">${escXml(headlineTop)}</text>
      <text x="64" y="376" font-family="Georgia, 'Times New Roman', serif" font-size="92" font-weight="900" fill="#fbbf24">${escXml(headlineBottom)}</text>
    </g>

    <!-- Date & Format Pill -->
    <rect x="64" y="438" width="490" height="62" rx="31" fill="#fbbf24"/>
    <text x="309" y="479" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="29" font-weight="800" fill="#0f172a">${escXml(datePill)}</text>

    <!-- Bottom Brand Strip -->
    <text x="64" y="646" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#e2e8f0">THE HISTORY REVISION HUB  •  <tspan fill="#fbbf24">historyrevisionhub.co.uk</tspan></text>
  </svg>`;

  await sharp(baseImg)
    .composite([{ input: Buffer.from(overlaySvg), left: 0, top: 0 }])
    .png({ compressionLevel: 8 })
    .toFile(outPath);
}

// ---------------------------------------------------------------------------
// 3. RENDER 9:16 VERTICAL GUIDED SOURCE TOUR SHORT (1080x1920)
// ---------------------------------------------------------------------------
async function renderSourceTourShort({ tour, mp3Path, outPath }) {
  const W = 1080;
  const H = 1920;
  const imgFile = resolvePublicImage(tour.image);
  if (!imgFile) throw new Error(`Missing tour image: ${tour.image}`);

  const totalAudioDur = getAudioDuration(mp3Path);
  const beats = tour.beats || [];
  const totalWords = beats.reduce((sum, b) => sum + String(b.text || '').split(/\s+/).length, 0) || 1;

  // Read source image metadata for clean focal crop per beat
  const meta = await sharp(imgFile).metadata();
  const srcW = meta.width || 1200;
  const srcH = meta.height || 800;

  const beatClips = [];
  let cursor = 0;

  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    const words = String(b.text || '').split(/\s+/).length;
    const dur =
      i === beats.length - 1
        ? Math.max(0.5, totalAudioDur - cursor)
        : Math.max(1.5, (words / totalWords) * totalAudioDur);
    cursor += dur;

    // Gentle focal crop around beat's originX/originY (clamped to keep rich historical context)
    const zoom = Math.min(1.65, Math.max(1.15, (b.scale || 1.6) * 0.72));
    const cropW = Math.max(300, Math.min(srcW, Math.round(srcW / zoom)));
    const cropH = Math.max(240, Math.min(srcH, Math.round(srcH / zoom)));
    const cx = Math.round(((b.originX ?? 50) / 100) * srcW);
    const cy = Math.round(((b.originY ?? 50) / 100) * srcH);
    const left = Math.max(0, Math.min(srcW - cropW, Math.round(cx - cropW / 2)));
    const top = Math.max(0, Math.min(srcH - cropH, Math.round(cy - cropH / 2)));

    const focalBuf = await sharp(imgFile)
      .extract({ left, top, width: cropW, height: cropH })
      .resize(940, 680, { fit: 'contain', background: { r: 7, g: 11, b: 20, alpha: 1 } })
      .png()
      .toBuffer();

    const titleLines = wrapLines(tour.title.replace(/\s*\([^)]*\)\s*$/, ''), 34, 2);
    const captionLines = wrapLines(b.text, 40, 6);

    const titleSvg = titleLines
      .map(
        (line, li) =>
          `<text x="540" y="${276 + li * 48}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="700" fill="#ffffff">${escXml(line)}</text>`
      )
      .join('\n');

    const capSvg = captionLines
      .map(
        (line, li) =>
          `<text x="92" y="${1270 + li * 43}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="600" fill="#f8fafc">${escXml(line)}</text>`
      )
      .join('\n');

    const topEyebrow =
      tour.mode === 'banner_intro'
        ? 'ENTER THE SCENE • 60s DOCUMENTARY'
        : tour.mode === 'cameo_intro'
          ? 'PORTRAIT DETECTIVE CLUE'
          : '60-SECOND SOURCE TOUR';

    const frameSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <defs>
        <linearGradient id="shBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#090e1c"/>
          <stop offset="50%" stop-color="#142657"/>
          <stop offset="100%" stop-color="#0b1120"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#shBg)"/>

      <!-- Top Safe Header (below phone notch / Shorts top bar) -->
      <text x="540" y="138" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="800" letter-spacing="4" fill="#fbbf24">${escXml(topEyebrow)}</text>
      <rect x="240" y="160" width="600" height="48" rx="24" fill="#8b1e24" stroke="#fbbf24" stroke-width="2"/>
      <text x="540" y="192" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="1.5" fill="#ffffff">${escXml(SEO.boardBadge)}</text>
      ${titleSvg}

      <!-- Centre Archival Frame (x=56, width=968 -> perfectly centred) -->
      <rect x="56" y="408" width="968" height="708" rx="22" fill="#070b14" stroke="#fbbf24" stroke-width="4"/>

      <!-- Symmetrical Centred Caption Card (width=968, tight height=368, generous right text margin for Shorts icons) -->
      <rect x="56" y="1148" width="968" height="368" rx="22" fill="#0f172a" fill-opacity="0.92" stroke="#fbbf24" stroke-width="2.5"/>
      <rect x="92" y="1176" width="560" height="46" rx="23" fill="#fbbf24"/>
      <text x="118" y="1207" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="800" fill="#0f172a">${escXml(b.label || `Clue ${i + 1}`)}</text>
      ${capSvg}

      <!-- Symmetrical Centred Brand CTA Bar (width=968, comfortably above bottom mobile UI) -->
      <rect x="56" y="1546" width="968" height="68" rx="34" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
      <text x="540" y="1589" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="800" fill="#fbbf24">Full lesson &amp; quizzes → historyrevisionhub.co.uk</text>
    </svg>`;

    const framePng = path.join(TMP_DIR, `${tour.id}_beat_${i + 1}.png`);
    await sharp(Buffer.from(frameSvg))
      .composite([{ input: focalBuf, left: 70, top: 422 }])
      .png({ compressionLevel: 6 })
      .toFile(framePng);

    beatClips.push({ framePng, dur });
  }

  // Build concat list for image track synchronized strictly to MP3 duration
  const concatFile = path.join(TMP_DIR, `${tour.id}_concat.txt`);
  const lines = [];
  for (const c of beatClips) {
    lines.push(`file '${c.framePng.replace(/\\/g, '/')}'`);
    lines.push(`duration ${c.dur.toFixed(3)}`);
  }
  lines.push(`file '${beatClips[beatClips.length - 1].framePng.replace(/\\/g, '/')}'`);
  fs.writeFileSync(concatFile, lines.join('\n'), 'utf8');

  runFfmpeg([
    '-f', 'concat', '-safe', '0', '-i', concatFile,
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
  console.log(`✅ Rendered Short: ${path.basename(outPath)} (${totalAudioDur.toFixed(1)}s)`);
}

// ---------------------------------------------------------------------------
// MAIN EXECUTION
// ---------------------------------------------------------------------------
async function main() {
  console.log(`\n🎬 Rendering YouTube/Social Pilot Batch for ${UNIT_ID} (Lesson ${LESSON_NUM})...`);
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
  const lesson = unitData.lessons[LESSON_NUM - 1];
  if (!lesson?.visual_story_sheet) throw new Error(`Lesson ${LESSON_NUM} has no visual_story_sheet`);

  const vs = lesson.visual_story_sheet;
  const audioDir = path.join(ROOT, 'public', 'audio', 'visual_sheets', UNIT_ID);

  // --- A. Render 16:9 Quick Story Video (Single-Pass Smooth H.264 — zero tablet/mobile concat stutter) ---
  const slideEntries = [];
  const audioWavs = [];

  for (let i = 0; i < vs.cards.length; i++) {
    const mp3 = path.join(audioDir, `l${LESSON_PAD}_s${i + 1}.mp3`);
    if (!fs.existsSync(mp3)) throw new Error(`Missing Quick Story MP3: ${mp3}`);
    const slidePng = path.join(TMP_DIR, `qs_card_${i + 1}.png`);
    await renderQuickStorySlide({
      card: vs.cards[i],
      index: i,
      total: vs.cards.length,
      lessonTitle: vs.title,
      outPath: slidePng,
    });
    const dur = getAudioDuration(mp3) + 0.45;
    const wavPath = path.join(TMP_DIR, `qs_aud_${i + 1}.wav`);
    runFfmpeg([
      '-i', mp3,
      '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad',
      '-t', dur.toFixed(3),
      '-ar', '44100', '-ac', '2',
      wavPath,
    ]);
    slideEntries.push({ png: slidePng, dur });
    audioWavs.push(wavPath);
  }

  // Key Takeaway slide
  const takeawayMp3 = path.join(audioDir, `l${LESSON_PAD}_takeaway.mp3`);
  if (fs.existsSync(takeawayMp3) && vs.takeaway) {
    const tkPng = path.join(TMP_DIR, 'qs_takeaway.png');
    await renderTakeawaySlide({ takeaway: vs.takeaway, lessonTitle: vs.title, outPath: tkPng });
    const dur = getAudioDuration(takeawayMp3) + 0.6;
    const tkWav = path.join(TMP_DIR, 'qs_aud_takeaway.wav');
    runFfmpeg([
      '-i', takeawayMp3,
      '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad',
      '-t', dur.toFixed(3),
      '-ar', '44100', '-ac', '2',
      tkWav,
    ]);
    slideEntries.push({ png: tkPng, dur });
    audioWavs.push(tkWav);
  }

  // 4-second Branded End Card
  const ecPng = path.join(TMP_DIR, 'qs_endcard.png');
  await renderEndCard16x9(ecPng);
  const ecWav = path.join(TMP_DIR, 'qs_aud_endcard.wav');
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-t', '4.0',
    ecWav,
  ]);
  slideEntries.push({ png: ecPng, dur: 4.0 });
  audioWavs.push(ecWav);

  const imgConcat = path.join(TMP_DIR, 'qs_img_concat.txt');
  const imgLines = [];
  for (const s of slideEntries) {
    imgLines.push(`file '${s.png.replace(/\\/g, '/')}'`);
    imgLines.push(`duration ${s.dur.toFixed(3)}`);
  }
  imgLines.push(`file '${slideEntries[slideEntries.length - 1].png.replace(/\\/g, '/')}'`);
  fs.writeFileSync(imgConcat, imgLines.join('\n'), 'utf8');

  const audConcat = path.join(TMP_DIR, 'qs_aud_concat.txt');
  fs.writeFileSync(audConcat, audioWavs.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');

  const totalQsDur = slideEntries.reduce((sum, s) => sum + s.dur, 0);
  const qsOut = path.join(OUT_DIR, `01_${UNIT_ID}_l${LESSON_PAD}_quick_story_16x9.mp4`);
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
  const qsDur = getAudioDuration(qsOut);
  console.log(`✅ Rendered Quick Story 16:9: ${path.basename(qsOut)} (${qsDur.toFixed(1)}s)`);

  // --- B. Render Custom YouTube Thumbnail (1280x720) ---
  const thumbSrc = resolvePublicImage(vs.thumbUrl || vs.cards[0]?.img);
  const thumbOut = path.join(OUT_DIR, `01_${UNIT_ID}_l${LESSON_PAD}_thumbnail_1280x720.png`);
  await renderThumbnail({
    thumbImgPath: thumbSrc,
    headlineTop: 'HOW WAS WEIMAR',
    headlineBottom: 'BORN IN 1918?',
    datePill: `${vs.datesBadge || '1918–1919'}  •  3-MIN STORY`,
    outPath: thumbOut,
  });
  console.log(`✅ Rendered Thumbnail: ${path.basename(thumbOut)}`);

  // --- C. Render ALL 3 Lesson 1 Guided Documentary Shorts (Banner Scene Setter + Source Tour + Portrait Clue) ---
  const tourSpecs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'source_tours_specs', `${UNIT_ID}.json`), 'utf8'));
  const selectedTours = [
    tourSpecs.tours.find((t) => t.id === 'wng_l01_banner') || tourSpecs.tours[0],
    tourSpecs.tours.find((t) => t.id === 'wng_l01_src') || tourSpecs.tours[2],
    tourSpecs.tours.find((t) => t.id === 'wng_l01_cameo') || tourSpecs.tours[1],
  ].filter(Boolean);

  const shortOutputs = [];
  for (let i = 0; i < selectedTours.length; i++) {
    const t = selectedTours[i];
    const mp3 = path.join(ROOT, 'public', 'audio', 'source_tours', `${t.id}.mp3`);
    if (!fs.existsSync(mp3)) {
      console.warn(`⚠️ Skipping missing tour MP3: ${mp3}`);
      continue;
    }
    const shortName = `0${i + 2}_short_${t.id}_9x16.mp4`;
    const shortOut = path.join(OUT_DIR, shortName);
    await renderSourceTourShort({ tour: t, mp3Path: mp3, outPath: shortOut });
    shortOutputs.push({ tour: t, fileName: shortName, dur: getAudioDuration(shortOut) });
  }

  // --- D. Generate Copy-Paste Upload Guide ---
  const guideMd = `# YouTube, TikTok & Reels Upload Pack — ${UNIT_ID} (Pilot Batch)

Folder: \`exports/youtube/${UNIT_ID}/\`

---

## Video 1 (Main YouTube Video — 16:9)
* **Video File:** \`01_${UNIT_ID}_l${LESSON_PAD}_quick_story_16x9.mp4\` (${Math.round(qsDur)}s)
* **Custom Thumbnail:** \`01_${UNIT_ID}_l${LESSON_PAD}_thumbnail_1280x720.png\`
* **Playlist:** \`${SEO.playlist}\`
* **Title:**
\`\`\`text
${vs.title} | ${SEO.titleSuffix}
\`\`\`
* **Description:**
\`\`\`text
Learn the complete story of ${lesson.title} in under 3 minutes — clear, chronological GCSE History revision for ${SEO.examCodes}.

👉 Explore the full interactive lesson, primary sources, 20-question quiz & printable workbook:
${SEO.unitUrl}

STAGES COVERED:
${vs.cards.map((c, i) => `• Stage ${i + 1}: ${c.heading} (${c.date || ''})`).join('\n')}

KEY EXAM TAKEAWAY:
${vs.takeaway}

Independent educational publisher — not affiliated with or endorsed by Pearson Edexcel, AQA, or OCR.

${SEO.hashtags}
\`\`\`

---

${shortOutputs
  .map(
    (s, idx) => `## Video ${idx + 2} (YouTube Short / TikTok / Instagram Reel — 9:16)
* **Video File:** \`${s.fileName}\` (${Math.round(s.dur)}s)
* **YouTube Playlist:** \`${SEO.shortsPlaylist}\`
* **Title / Caption:**
\`\`\`text
${s.tour.title.replace(/\s*\([^)]*\)\s*$/, '')} | ${SEO.titleSuffix} #Shorts
\`\`\`
* **Description:**
\`\`\`text
60-Second Guided Primary Source Tour for ${SEO.examCodes}.

👉 Full interactive lesson, quizzes & printable workbooks: ${SEO.unitUrl}

Archival Source: ${s.tour.credit}

${SEO.hashtags} #Shorts
\`\`\`
`
  )
  .join('\n---\n\n')}
`;

  fs.writeFileSync(path.join(OUT_DIR, 'UPLOAD_GUIDE.md'), guideMd, 'utf8');
  console.log(`✅ Generated UPLOAD_GUIDE.md`);

  // Clean up temporary frame/segment files? Keep 2 sample frames for visual verification, clean rest
  const verifyDir = path.join(OUT_DIR, '_preview_frames');
  fs.mkdirSync(verifyDir, { recursive: true });
  if (fs.existsSync(path.join(TMP_DIR, 'qs_card_1.png'))) {
    fs.copyFileSync(path.join(TMP_DIR, 'qs_card_1.png'), path.join(verifyDir, 'qs_card_1.png'));
  }
  if (fs.existsSync(path.join(TMP_DIR, 'qs_card_2.png'))) {
    fs.copyFileSync(path.join(TMP_DIR, 'qs_card_2.png'), path.join(verifyDir, 'qs_card_2.png'));
  }
  if (selectedTours[0] && fs.existsSync(path.join(TMP_DIR, `${selectedTours[0].id}_beat_1.png`))) {
    fs.copyFileSync(
      path.join(TMP_DIR, `${selectedTours[0].id}_beat_1.png`),
      path.join(verifyDir, 'short_1_beat_1.png')
    );
  }
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log(`\n🎉 Pilot batch complete! Files in: ${OUT_DIR}`);
}

main().catch((err) => {
  console.error('❌ Render failed:', err);
  process.exit(1);
});
