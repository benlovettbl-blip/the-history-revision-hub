#!/usr/bin/env node
/**
 * scripts/render_youtube_cram.mjs <unit_id> [options]
 *
 * $0.00-TTS Whole-Unit / Key-Topic Cram Long-Form Video Compiler for The History Revision Hub.
 * Stitches existing Studio-voiced Quick Story MP3s + Caviglioli diagrams + zero-crop archival
 * plates into 10–38 minute 1080p YouTube Cram MP4s with clickable 00:00 chapters, Key Topic
 * dividers, Lesson bumpers, custom 1280x720 thumbnails, and upload_youtube_api.mjs-ready guides.
 *
 * Examples:
 *   node scripts/render_youtube_cram.mjs weimar_nazi_germany --scope kt1-kt2
 *   node scripts/render_youtube_cram.mjs weimar_nazi_germany --scope all --dry-run
 *   node scripts/render_youtube_cram.mjs aqa_elizabethan_england --scope all --dry-run
 *   node scripts/render_youtube_cram.mjs weimar_nazi_germany --scope kt1-kt2 --thumbnail-only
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

function parseCliArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

const { flags, positional } = parseCliArgs(process.argv.slice(2));
const UNIT_ID = positional[0] || 'weimar_nazi_germany';
const SCOPE_RAW = String(flags.scope || 'all').trim();
const DRY_RUN = Boolean(flags['dry-run']);
const THUMBNAIL_ONLY = Boolean(flags['thumbnail-only']);

const SEO_MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'youtube_seo_map.json'), 'utf8'));
const SEO = SEO_MAP[UNIT_ID] || {
  keyStage: 'GCSE',
  boardBadge: 'GCSE HISTORY REVISION',
  titleSuffix: 'GCSE History',
  playlist: `GCSE History: ${UNIT_ID}`,
  shortsPlaylist: '60-Second GCSE History Source Tours',
  unitUrl: 'https://historyrevisionhub.co.uk/',
  hashtags: '#GCSEHistory #HistoryRevision #TheHistoryRevisionHub',
  examCodes: 'UK GCSE History',
};

const RIGHTS_DB = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));
const SPEC_REGISTRY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json'), 'utf8'));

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
    .replace(/[<>:"/\\|?*’',]/g, '')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen)
    .replace(/_+$/g, '');
}

function stripKtPrefix(title = '') {
  return String(title)
    .replace(/^(?:KT\s*[\d.]+|Part\s*\d+|Enquiry\s*\d+|Lesson\s*\d+)\s*:\s*/i, '')
    .trim();
}

function extractKtNumber(lesson, fallbackIdx) {
  const tMatch = String(lesson.title || '').match(/^KT\s*(\d+)/i);
  if (tMatch) return Number(tMatch[1]);
  const kMatch = String(lesson.key_topic || '').match(/(?:KT\s*|Part\s*)(\d+)/i);
  if (kMatch) return Number(kMatch[1]);
  return Math.floor(fallbackIdx / 4) + 1;
}

function loadSpecSectionTitles(unitId) {
  const map = { ...(SEO.keyTopics || {}) };
  const entry = SPEC_REGISTRY.units?.[unitId];
  if (entry?.specFile) {
    const specPath = path.join(ROOT, 'public', 'data', 'specifications', entry.specFile);
    if (fs.existsSync(specPath)) {
      const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
      const sections = spec.sections || [];
      sections.forEach((sec, idx) => {
        const key = String(idx + 1);
        if (!map[key] && sec.title) {
          map[key] = String(sec.title)
            .replace(/^(?:Key\s*topic\s*\d+|Part\s*(?:one|two|three|four|five|\d+))\s*:\s*/i, '')
            .trim();
        }
      });
    }
  }
  return map;
}

function parseScope(lessons, scopeStr) {
  const s = scopeStr.toLowerCase().trim();
  const annotated = lessons.map((lesson, idx) => ({
    lesson,
    lessonNum: idx + 1,
    ktNum: extractKtNumber(lesson, idx),
  }));

  if (!s || s === 'all') return annotated;

  const ktRange = s.match(/^kt(\d+)\s*-\s*kt(\d+)$/);
  if (ktRange) {
    const a = Number(ktRange[1]);
    const b = Number(ktRange[2]);
    return annotated.filter((x) => x.ktNum >= Math.min(a, b) && x.ktNum <= Math.max(a, b));
  }

  const ktSingle = s.match(/^kt(\d+)$/);
  if (ktSingle) {
    const k = Number(ktSingle[1]);
    return annotated.filter((x) => x.ktNum === k);
  }

  const numRange = s.match(/^(\d+)\s*-\s*(\d+)$/);
  if (numRange) {
    const a = Number(numRange[1]);
    const b = Number(numRange[2]);
    return annotated.filter((x) => x.lessonNum >= Math.min(a, b) && x.lessonNum <= Math.max(a, b));
  }

  if (/^\d+(,\d+)*$/.test(s)) {
    const wanted = new Set(s.split(',').map(Number));
    return annotated.filter((x) => wanted.has(x.lessonNum));
  }

  throw new Error(`Unsupported --scope "${scopeStr}". Use all, kt1, kt1-kt2, 1-8, or 1,2,3.`);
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

function getAudioDuration(mp3Path) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path],
    { encoding: 'utf8' }
  ).trim();
  return parseFloat(out) || 5.0;
}

function formatChapterTime(sec) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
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

function runFfmpeg(ffmpegArgs) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...ffmpegArgs], { stdio: 'inherit' });
}

function buildTransitionWav(outPath, durSec, mode = 'bumper') {
  if (mode === 'silence') {
    runFfmpeg(['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-t', durSec.toFixed(3), outPath]);
    return;
  }
  const filterByMode = {
    title: 'sine=f=261.63:d=1.4,volume=0.06,afade=t=in:ss=0:d=0.04,afade=t=out:st=0.25:d=1.15[a];sine=f=392.00:d=1.4,volume=0.04,afade=t=in:ss=0:d=0.08,afade=t=out:st=0.25:d=1.15[b];[a][b]amix=inputs=2,apad',
    divider: 'sine=f=329.63:d=1.0,volume=0.05,afade=t=in:ss=0:d=0.03,afade=t=out:st=0.18:d=0.82[a];sine=f=392.00:d=1.0,volume=0.035,afade=t=in:ss=0:d=0.06,afade=t=out:st=0.18:d=0.82[b];[a][b]amix=inputs=2,apad',
    bumper: 'sine=f=440.00:d=0.45,volume=0.035,afade=t=in:ss=0:d=0.02,afade=t=out:st=0.08:d=0.37,apad',
  };
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-filter_complex', `${filterByMode[mode] || filterByMode.bumper}[tone];[0:a][tone]amix=inputs=2:duration=first:normalize=0`,
    '-t', durSec.toFixed(3),
    '-ar', '44100', '-ac', '2',
    outPath,
  ]);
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

function lookupImageRights(unitId, relUrl) {
  const base = path.basename(relUrl || '');
  const unitSources = RIGHTS_DB.units?.[unitId]?.sources || [];
  let rec = unitSources.find((s) => JSON.stringify(s).includes(base));
  if (!rec) {
    for (const u of Object.values(RIGHTS_DB.units || {})) {
      rec = (u.sources || []).find((s) => JSON.stringify(s).includes(base));
      if (rec) break;
    }
  }
  const rightsStatus = rec?.rights_status || 'Unmatched in Master Rights DB';
  const isBySa = /BY-SA/i.test(rightsStatus);
  const isNonComm = rec?.commercial_use_permitted === false || /non-commercial|\bNC\b/i.test(rightsStatus);
  return {
    file: base,
    relUrl,
    title: rec?.artifact_title || rec?.title || base,
    repository: rec?.repository || 'Archive',
    accessionId: rec?.accession_id || '',
    rightsStatus,
    isBySa,
    isNonComm,
  };
}

// ---------------------------------------------------------------------------
// SLIDE RENDERERS (1920x1080)
// ---------------------------------------------------------------------------

async function renderCramTitleCard({ cramTitle, subtitle, lessonCount, stageCount, outPath }) {
  const W = 1920;
  const H = 1080;
  const titleLines = wrapLines(cramTitle, 32, 2);
  const titleYStart = titleLines.length === 1 ? 495 : 445;
  const titleSvg = titleLines
    .map((line, i) => `<text x="960" y="${titleYStart + i * 86}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="800" fill="#ffffff">${escXml(line)}</text>`)
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="ctBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090e1c"/>
        <stop offset="50%" stop-color="#132452"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#ctBg)"/>
    <rect x="80" y="76" width="1760" height="928" rx="30" fill="#0f172a" fill-opacity="0.72" stroke="#fbbf24" stroke-width="4"/>
    ${crestMarkup(875, 102, 0.85)}
    <rect x="590" y="294" width="740" height="54" rx="27" fill="#8b1e24" stroke="#fbbf24" stroke-width="2"/>
    <text x="960" y="330" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="800" letter-spacing="2.5" fill="#fef3c7">${escXml(SEO.boardBadge)}</text>
    ${titleSvg}
    <text x="960" y="655" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="31" font-weight="600" fill="#fde68a">${escXml(subtitle)}</text>
    <rect x="440" y="716" width="1040" height="68" rx="34" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
    <text x="960" y="760" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="700" fill="#f8fafc">${lessonCount} Chronological Enquiries  •  ${stageCount} Visual Key Stages  •  2027 Exam Edition</text>
    <text x="960" y="924" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#fbbf24">The History Revision Hub  •  historyrevisionhub.co.uk</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderKeyTopicDivider({ ktNum, ktTitle, ktLessons, outPath }) {
  const W = 1920;
  const H = 1080;
  const ktLines = wrapLines(ktTitle, 40, 2);
  const titleY = ktLines.length === 1 ? 305 : 275;
  const titleSvg = ktLines
    .map((line, i) => `<text x="960" y="${titleY + i * 74}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="800" fill="#ffffff">${escXml(line)}</text>`)
    .join('\n');

  const listTop = 445;
  const rowH = Math.min(82, Math.floor(420 / Math.max(1, ktLessons.length)));
  const lessonsSvg = ktLessons
    .slice(0, 6)
    .map((item, i) => {
      const y = listTop + i * rowH;
      const cleanName = stripKtPrefix(item.lesson.title);
      const dates = item.lesson.visual_story_sheet?.datesBadge || '';
      const hasDates = /\d{4}/.test(cleanName);
      const label = `${cleanName}${!hasDates && dates ? ` (${dates})` : ''}`.slice(0, 74);
      return `
      <rect x="260" y="${y}" width="1400" height="${rowH - 14}" rx="14" fill="#172554" fill-opacity="0.88" stroke="#334155" stroke-width="1.5"/>
      <circle cx="314" cy="${y + (rowH - 14) / 2}" r="20" fill="#fbbf24"/>
      <text x="314" y="${y + (rowH - 14) / 2 + 8}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${item.lessonNum}</text>
      <text x="358" y="${y + (rowH - 14) / 2 + 9}" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="600" fill="#f8fafc">${escXml(label)}</text>`;
    })
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="ktBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090e1c"/>
        <stop offset="50%" stop-color="#172e6b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#ktBg)"/>
    <rect x="110" y="96" width="1700" height="888" rx="28" fill="#0f172a" fill-opacity="0.82" stroke="#fbbf24" stroke-width="4"/>
    <rect x="750" y="156" width="420" height="58" rx="29" fill="#fbbf24"/>
    <text x="960" y="194" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="900" letter-spacing="3" fill="#0f172a">KEY TOPIC ${ktNum}</text>
    ${titleSvg}
    ${lessonsSvg}
    <text x="960" y="932" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#94a3b8">Use YouTube Chapters in the timeline below to jump to any enquiry</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderLessonBumper({ seqIdx, totalLessons, ktNum, lessonTitle, storyQuestion, datesBadge, outPath }) {
  const W = 1920;
  const H = 1080;
  const qLines = wrapLines(storyQuestion || stripKtPrefix(lessonTitle), 34, 2);
  const qStartY = qLines.length === 1 ? 495 : 445;
  const qSvg = qLines
    .map((line, i) => `<text x="960" y="${qStartY + i * 78}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="60" font-weight="800" fill="#ffffff">${escXml(line)}</text>`)
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="lbBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#090e1c"/>
        <stop offset="55%" stop-color="#132452"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#lbBg)"/>
    <rect x="140" y="150" width="1640" height="780" rx="28" fill="#0f172a" fill-opacity="0.86" stroke="#fbbf24" stroke-width="3.5"/>
    <rect x="650" y="226" width="620" height="54" rx="27" fill="#8b1e24" stroke="#fbbf24" stroke-width="2"/>
    <text x="960" y="262" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="800" letter-spacing="2.5" fill="#fef3c7">ENQUIRY ${seqIdx} OF ${totalLessons}  •  KEY TOPIC ${ktNum}</text>
    <text x="960" y="346" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="600" fill="#94a3b8">${escXml(stripKtPrefix(lessonTitle).slice(0, 74))}</text>
    ${qSvg}
    ${
      datesBadge
        ? `<rect x="740" y="654" width="440" height="60" rx="30" fill="#fbbf24"/>
           <text x="960" y="694" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="800" fill="#0f172a">${escXml(datesBadge)}</text>`
        : ''
    }
    <text x="960" y="858" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="600" fill="#cbd5e1">The History Revision Hub  •  ${escXml(SEO.examCodes)}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderQuickStorySlide({ card, index, total, seqIdx, totalLessons, overallPct, lessonTitle, outPath }) {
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

  const overallBarW = Math.max(24, Math.round(1920 * Math.min(1, Math.max(0, overallPct))));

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
    <text x="136" y="84" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700" fill="#ffffff">${escXml(lessonTitle.slice(0, 72))}</text>

    <rect x="1506" y="30" width="358" height="48" rx="24" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5"/>
    <text x="1685" y="61" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" fill="#fbbf24">ENQUIRY ${seqIdx} OF ${totalLessons}  •  STAGE ${index + 1}/${total}</text>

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
    <rect x="0" y="1072" width="${W}" height="8" fill="#090e1c"/>
    <rect x="0" y="1072" width="${overallBarW}" height="8" fill="#fbbf24"/>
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

async function renderTakeawaySlide({ seqIdx, totalLessons, takeaway, lessonTitle, outPath }) {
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
    <rect x="650" y="210" width="620" height="58" rx="29" fill="#8b1e24" stroke="#fbbf24" stroke-width="2"/>
    <text x="960" y="248" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" letter-spacing="2.5" fill="#fef3c7">ENQUIRY ${seqIdx}/${totalLessons}  •  KEY EXAM TAKEAWAY</text>
    <text x="960" y="330" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="600" fill="#fbbf24">${escXml(lessonTitle)}</text>
    ${textSvg}
    <text x="960" y="885" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#fbbf24">historyrevisionhub.co.uk</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderEndCard16x9({ ctaSubtitle, outPath }) {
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

    ${crestMarkup(888, 136, 0.72)}
    <text x="960" y="344" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="58" font-weight="700" fill="#ffffff">The History Revision Hub</text>
    <text x="960" y="402" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="600" fill="#e2e8f0">${escXml(ctaSubtitle)}</text>
    <rect x="640" y="434" width="640" height="74" rx="37" fill="#fbbf24"/>
    <text x="960" y="483" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="800" fill="#0f172a">historyrevisionhub.co.uk</text>

    <rect x="230" y="564" width="600" height="320" rx="22" fill="#1e293b" fill-opacity="0.45" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="14 10" stroke-opacity="0.65"/>
    <text x="530" y="716" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="2" fill="#fde68a">NEXT IN THIS COURSE</text>
    <text x="530" y="756" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="500" fill="#94a3b8">Continue your 2027 GCSE revision</text>

    <rect x="1090" y="564" width="600" height="320" rx="22" fill="#1e293b" fill-opacity="0.45" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="14 10" stroke-opacity="0.65"/>
    <text x="1390" y="716" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="2" fill="#fde68a">SUBSCRIBE &amp; REVISE</text>
    <text x="1390" y="756" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="500" fill="#94a3b8">Complete exam-board playlists</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderCramThumbnail({ thumbImgPath, headlineTop, headlineBottom, fontSize = 78, durationPill, outPath }) {
  const W = 1280;
  const H = 720;
  const maxChars = Math.max(String(headlineTop || '').length, String(headlineBottom || '').length, 1);
  const autoFitted = Math.min(fontSize, Math.floor(625 / (maxChars * 0.65)));
  const topSize = Math.max(48, autoFitted);
  const bottomSize = Math.max(50, autoFitted + 2);

  const blurredBg = await sharp(thumbImgPath)
    .resize(W, H, { fit: 'cover', position: 'centre' })
    .blur(18)
    .modulate({ brightness: 0.32, saturation: 0.75 })
    .png()
    .toBuffer();

  const frameW = 490;
  const frameH = 420;
  const frameLeft = 730;
  const frameTop = 176;
  const heroPlate = await buildBlurredBackdropPlate(thumbImgPath, frameW, frameH);
  const brightHero = await sharp(heroPlate)
    .modulate({ brightness: 1.18, saturation: 1.04 })
    .png()
    .toBuffer();

  const leftOverlaySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="thGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#090e1c" stop-opacity="0.96"/>
        <stop offset="55%" stop-color="#0f172a" stop-opacity="0.84"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0.28"/>
      </linearGradient>
      <filter id="thShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.85"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#thGrad)"/>
    <rect x="20" y="20" width="1240" height="680" rx="18" fill="none" stroke="#fbbf24" stroke-width="5" opacity="0.9"/>
    ${crestMarkup(1118, 38, 0.54)}
    <rect x="64" y="68" width="540" height="58" rx="12" fill="#8b1e24" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="334" y="106" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="800" letter-spacing="2" fill="#ffffff">${escXml(SEO.boardBadge)}</text>
    <g filter="url(#thShadow)">
      <text x="64" y="274" font-family="Georgia, 'Times New Roman', serif" font-size="${topSize}" font-weight="900" fill="#ffffff">${escXml(headlineTop)}</text>
      <text x="64" y="366" font-family="Georgia, 'Times New Roman', serif" font-size="${bottomSize}" font-weight="900" fill="#fbbf24">${escXml(headlineBottom)}</text>
    </g>
    <rect x="64" y="438" width="540" height="62" rx="31" fill="#fbbf24"/>
    <text x="334" y="479" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="800" fill="#0f172a">${escXml(durationPill)}</text>
    <text x="64" y="646" font-family="Arial, Helvetica, sans-serif" font-size="29" font-weight="700" fill="#e2e8f0">THE HISTORY REVISION HUB  •  <tspan fill="#fbbf24">historyrevisionhub.co.uk</tspan></text>
    <rect x="${frameLeft - 4}" y="${frameTop - 4}" width="${frameW + 8}" height="${frameH + 8}" rx="16" fill="#070b14" stroke="#fbbf24" stroke-width="4"/>
  </svg>`;

  await sharp(blurredBg)
    .composite([
      { input: Buffer.from(leftOverlaySvg), left: 0, top: 0 },
      { input: brightHero, left: frameLeft, top: frameTop },
    ])
    .png({ compressionLevel: 8 })
    .toFile(outPath);
}

// ---------------------------------------------------------------------------
// METADATA & DEFAULTS
// ---------------------------------------------------------------------------

function buildCramMetadata(unitId, unitData, scopeRaw, selected, approxMins) {
  const scopeNorm = scopeRaw.toLowerCase().trim();
  const minLabel = `${approxMins} Min${approxMins === 1 ? '' : 's'}`;
  const ktSet = [...new Set(selected.map((x) => x.ktNum))];

  if (unitId === 'weimar_nazi_germany' && scopeNorm === 'kt1-kt2') {
    return {
      folderName: 'CRAM_KT1-KT2_Weimar_and_Rise_of_Hitler',
      cramTitle: 'Weimar Republic & Rise of Hitler (1918–33)',
      subtitle: 'Complete Key Topics 1 & 2 Revision Cram • Updated for Edexcel Issue 6',
      ytTitle: `All of Weimar Germany & Rise of Hitler (1918–33) in ${minLabel} | GCSE History (2027)`.slice(0, 100),
      thumbTop: 'WEIMAR & RISE OF',
      thumbBottom: 'HITLER (1918–33)',
      thumbFontSize: 72,
      thumbImgPreferred: '/images/hitler_rednerposen_oratory_1927.jpg',
    };
  }

  if (unitId === 'weimar_nazi_germany' && scopeNorm === 'kt3-kt4') {
    return {
      folderName: 'CRAM_KT3-KT4_Nazi_Control_and_Life_1933-39',
      cramTitle: 'Nazi Control & Life in Nazi Germany (1933–39)',
      subtitle: 'Complete Key Topics 3 & 4 Revision Cram • Updated for Edexcel Issue 6',
      ytTitle: `All of Nazi Control & Life in Germany (1933–39) in ${minLabel} | GCSE History (2027)`.slice(0, 100),
      thumbTop: 'NAZI CONTROL &',
      thumbBottom: 'GERMAN LIFE 33–39',
      thumbFontSize: 70,
      thumbImgPreferred: '/images/nuremberg_rally_1934_archives.jpg',
    };
  }

  const cleanUnitName = String(unitData.title || unitId)
    .replace(/^Paper\s*\d+\s*:\s*/i, '')
    .replace(/^AQA\s*GCSE\s*:\s*/i, '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .trim();
  const scopeTag = scopeNorm === 'all' ? 'ALL' : scopeNorm.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const folderName = `CRAM_${scopeTag}_${safeFileSlug(cleanUnitName, 36)}`;

  const scopeWords = scopeNorm === 'all'
    ? cleanUnitName
    : `${cleanUnitName} (KT ${ktSet.join('–')})`;

  const words = cleanUnitName.replace(/,\s*\d+.*$/, '').toUpperCase().split(/\s+/);
  let thumbTop = '';
  let thumbBottom = '';
  for (const w of words) {
    if (!thumbBottom && (thumbTop + ' ' + w).trim().length <= 15) {
      thumbTop = (thumbTop + ' ' + w).trim();
    } else if ((thumbBottom + ' ' + w).trim().length <= 15) {
      thumbBottom = (thumbBottom + ' ' + w).trim();
    }
  }
  if (!thumbBottom) thumbBottom = `${minLabel.toUpperCase()} CRAM`;

  return {
    folderName,
    cramTitle: scopeWords,
    subtitle: `${scopeNorm === 'all' ? 'Complete Whole-Unit' : `Key Topic ${ktSet.join('–')}`} Revision Cram • ${SEO.examCodes}`,
    ytTitle: `All of ${scopeWords} in ${minLabel} | ${SEO.titleSuffix} (2027)`.slice(0, 100),
    thumbTop,
    thumbBottom,
    thumbFontSize: 72,
    thumbImgPreferred: null,
  };
}

function chooseThumbnailImage(unitId, selected, explicitImg, preferredImg) {
  const candidates = [];
  if (explicitImg) candidates.push(explicitImg);
  if (preferredImg) candidates.push(preferredImg);

  for (const item of selected) {
    for (const c of item.lesson.visual_story_sheet?.cards || []) {
      if (c.mode !== 'caviglioli_svg' && c.img) candidates.push(c.img);
    }
    if (item.lesson.hero_image) candidates.push(item.lesson.hero_image);
    for (const b of item.lesson.narrative_blocks || []) {
      if (b.image) candidates.push(b.image);
    }
  }

  for (const rel of candidates) {
    const abs = resolvePublicImage(rel);
    if (!abs) continue;
    const rights = lookupImageRights(unitId, rel);
    if (!rights.isBySa && !rights.isNonComm) {
      return { abs, rel, rights };
    }
  }

  for (const rel of candidates) {
    const abs = resolvePublicImage(rel);
    if (abs) return { abs, rel, rights: lookupImageRights(unitId, rel) };
  }
  throw new Error(`No valid thumbnail image found for ${UNIT_ID}`);
}

// ---------------------------------------------------------------------------
// MAIN COMPILER
// ---------------------------------------------------------------------------

async function main() {
  const dataPath = path.join(ROOT, 'data', `${UNIT_ID}.json`);
  if (!fs.existsSync(dataPath)) throw new Error(`Missing unit data: ${dataPath}`);
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  const vssAudioDir = path.join(ROOT, 'public', 'audio', 'visual_sheets', UNIT_ID);
  if (!fs.existsSync(vssAudioDir)) throw new Error(`Missing Visual Story Sheet audio dir: ${vssAudioDir}`);

  const selected = parseScope(unitData.lessons || [], SCOPE_RAW);
  if (!selected.length) throw new Error(`No lessons matched scope "${SCOPE_RAW}" for ${UNIT_ID}`);

  const specSectionTitles = loadSpecSectionTitles(UNIT_ID);

  // Measure durations & validate audio/images upfront (so --dry-run is fast and exact)
  const TITLE_DUR = 4.0;
  const DIVIDER_DUR = 3.5;
  const BUMPER_DUR = 2.8;
  const ENDCARD_DUR = 8.0;

  const timeline = [];
  const usedPhotoMap = new Map();
  let cursorSec = 0;
  let lastKt = null;
  let totalStageCount = 0;

  // Compute stage count first for overall progress bar
  for (const item of selected) {
    totalStageCount += item.lesson.visual_story_sheet?.cards?.length || 0;
  }

  // Opening Title Card (spans Chapter 1 alongside KT1 divider & Lesson 1 so Ch1 >= 2 mins)
  timeline.push({ kind: 'title', dur: TITLE_DUR, startSec: cursorSec });
  cursorSec += TITLE_DUR;

  const lessonChapters = [];
  let runningStageIdx = 0;

  for (let seq = 0; seq < selected.length; seq++) {
    const item = selected[seq];
    const lPad = String(item.lessonNum).padStart(2, '0');
    const vs = item.lesson.visual_story_sheet;
    if (!vs || !Array.isArray(vs.cards) || !vs.cards.length) {
      throw new Error(`Lesson ${item.lessonNum} has no visual_story_sheet.cards`);
    }

    const chapterStartSec = seq === 0 ? 0 : cursorSec;
    const cleanTitle = stripKtPrefix(item.lesson.title);
    const hasDatesInTitle = /\([^)]*\d{4}[^)]*\)/.test(cleanTitle);
    const dateSuffix = !hasDatesInTitle && vs.datesBadge ? ` (${vs.datesBadge})` : '';
    lessonChapters.push({
      startSec: chapterStartSec,
      label: `Enquiry ${seq + 1}: ${cleanTitle}${dateSuffix}`,
      lessonNum: item.lessonNum,
    });

    if (item.ktNum !== lastKt) {
      const ktLessons = selected.filter((x) => x.ktNum === item.ktNum);
      const ktTitle = specSectionTitles[String(item.ktNum)] || `Key Topic ${item.ktNum}`;
      timeline.push({
        kind: 'divider',
        ktNum: item.ktNum,
        ktTitle,
        ktLessons,
        dur: DIVIDER_DUR,
        startSec: cursorSec,
      });
      cursorSec += DIVIDER_DUR;
      lastKt = item.ktNum;
    }

    timeline.push({
      kind: 'bumper',
      seqIdx: seq + 1,
      totalLessons: selected.length,
      ktNum: item.ktNum,
      lessonTitle: item.lesson.title,
      storyQuestion: vs.title || stripKtPrefix(item.lesson.title),
      datesBadge: vs.datesBadge || '',
      dur: BUMPER_DUR,
      startSec: cursorSec,
    });
    cursorSec += BUMPER_DUR;

    for (let c = 0; c < vs.cards.length; c++) {
      const card = vs.cards[c];
      const mp3 = path.join(vssAudioDir, `l${lPad}_s${c + 1}.mp3`);
      if (!fs.existsSync(mp3)) throw new Error(`Missing Quick Story MP3: ${mp3}`);
      const dur = getAudioDuration(mp3) + 0.45;
      runningStageIdx++;

      if (card.mode !== 'caviglioli_svg' && card.img) {
        const absImg = resolvePublicImage(card.img);
        if (!absImg) throw new Error(`Missing card image: ${card.img} (L${item.lessonNum} S${c + 1})`);
        if (!usedPhotoMap.has(card.img)) {
          usedPhotoMap.set(card.img, {
            ...lookupImageRights(UNIT_ID, card.img),
            lessons: new Set([`L${item.lessonNum}`]),
          });
        } else {
          usedPhotoMap.get(card.img).lessons.add(`L${item.lessonNum}`);
        }
      }

      timeline.push({
        kind: 'stage',
        seqIdx: seq + 1,
        totalLessons: selected.length,
        lessonNum: item.lessonNum,
        lPad,
        cardIdx: c,
        totalCards: vs.cards.length,
        overallPct: runningStageIdx / Math.max(1, totalStageCount),
        lessonTitle: vs.title || stripKtPrefix(item.lesson.title),
        card,
        mp3,
        dur,
        startSec: cursorSec,
      });
      cursorSec += dur;
    }

    const takeawayMp3 = path.join(vssAudioDir, `l${lPad}_takeaway.mp3`);
    if (fs.existsSync(takeawayMp3) && vs.takeaway) {
      const dur = getAudioDuration(takeawayMp3) + 0.6;
      timeline.push({
        kind: 'takeaway',
        seqIdx: seq + 1,
        totalLessons: selected.length,
        lessonNum: item.lessonNum,
        lPad,
        lessonTitle: vs.title || stripKtPrefix(item.lesson.title),
        takeaway: vs.takeaway,
        mp3: takeawayMp3,
        dur,
        startSec: cursorSec,
      });
      cursorSec += dur;
    }
  }

  timeline.push({ kind: 'endcard', dur: ENDCARD_DUR, startSec: cursorSec });
  cursorSec += ENDCARD_DUR;

  const approxMins = Math.round(cursorSec / 60);
  const meta = buildCramMetadata(UNIT_ID, unitData, SCOPE_RAW, selected, approxMins);
  const ytTitle = flags.title ? String(flags.title).slice(0, 100) : meta.ytTitle;
  const thumbTop = flags['thumb-top'] ? String(flags['thumb-top']).toUpperCase() : meta.thumbTop;
  const thumbBottom = flags['thumb-bottom'] ? String(flags['thumb-bottom']).toUpperCase() : meta.thumbBottom;

  const thumbPick = chooseThumbnailImage(
    UNIT_ID,
    selected,
    flags['thumb-img'] || null,
    meta.thumbImgPreferred
  );

  const usedPhotos = [...usedPhotoMap.values()];
  const bySaPhotos = usedPhotos.filter((p) => p.isBySa);
  const nonCommPhotos = usedPhotos.filter((p) => p.isNonComm);

  console.log(`\n🎞️  CRAM PLAN [${UNIT_ID}] scope="${SCOPE_RAW}"`);
  console.log(`   Folder:      ${meta.folderName}/`);
  console.log(`   Lessons:     ${selected.length} (${selected.map((x) => `L${x.lessonNum}`).join(', ')})`);
  console.log(`   Stages:      ${totalStageCount} visual stages + ${selected.length} takeaways`);
  console.log(`   Duration:    ${formatChapterTime(cursorSec)} (${cursorSec.toFixed(1)}s / ~${approxMins} mins)`);
  console.log(`   Title:       ${ytTitle}`);
  console.log(`   Thumb Hero:  ${thumbPick.rel} (${thumbPick.rights.rightsStatus})`);
  console.log(`   Photos Used: ${usedPhotos.length} unique archival plates (${bySaPhotos.length} CC BY-SA, ${nonCommPhotos.length} Non-Commercial)`);
  console.log(`   Chapters:\n${lessonChapters.map((c) => `     ${formatChapterTime(c.startSec)} ${c.label}`).join('\n')}`);

  if (DRY_RUN) {
    console.log('\n✅ [DRY RUN] Verification complete — zero files written.');
    return;
  }

  const outDir = path.join(ROOT, 'exports', 'youtube', UNIT_ID, meta.folderName);
  const previewDir = path.join(outDir, '_previews');
  const tmpDir = path.join(outDir, '_tmp');
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(previewDir, { recursive: true });

  const thumbName = `${meta.folderName}_THUMBNAIL.png`;
  const thumbOut = path.join(outDir, thumbName);
  const durationPill = `${approxMins}-MIN CRAM  •  2027 EDITION`;

  await renderCramThumbnail({
    thumbImgPath: thumbPick.abs,
    headlineTop: thumbTop,
    headlineBottom: thumbBottom,
    fontSize: meta.thumbFontSize,
    durationPill,
    outPath: thumbOut,
  });
  console.log(`🖼️  Saved thumbnail -> ${thumbOut}`);

  if (THUMBNAIL_ONLY) {
    console.log('✅ [--thumbnail-only] Done.');
    return;
  }

  fs.mkdirSync(tmpDir, { recursive: true });
  const slideEntries = [];
  const audioWavs = [];

  let savedDiag = false;
  let savedPhoto = false;
  let savedBumper = false;
  let savedDivider = false;
  let savedTakeaway = false;

  for (let idx = 0; idx < timeline.length; idx++) {
    const seg = timeline[idx];
    const tag = String(idx + 1).padStart(4, '0');
    const pngPath = path.join(tmpDir, `seg_${tag}_${seg.kind}.png`);
    const wavPath = path.join(tmpDir, `seg_${tag}_${seg.kind}.wav`);

    if (seg.kind === 'title') {
      await renderCramTitleCard({
        cramTitle: meta.cramTitle,
        subtitle: meta.subtitle,
        lessonCount: selected.length,
        stageCount: totalStageCount,
        outPath: pngPath,
      });
      buildTransitionWav(wavPath, seg.dur, 'title');
      fs.copyFileSync(pngPath, path.join(previewDir, '01_title_card.png'));
    } else if (seg.kind === 'divider') {
      await renderKeyTopicDivider({
        ktNum: seg.ktNum,
        ktTitle: seg.ktTitle,
        ktLessons: seg.ktLessons,
        outPath: pngPath,
      });
      buildTransitionWav(wavPath, seg.dur, 'divider');
      if (!savedDivider) {
        fs.copyFileSync(pngPath, path.join(previewDir, '02_kt_divider.png'));
        savedDivider = true;
      }
    } else if (seg.kind === 'bumper') {
      await renderLessonBumper({
        seqIdx: seg.seqIdx,
        totalLessons: seg.totalLessons,
        ktNum: seg.ktNum,
        lessonTitle: seg.lessonTitle,
        storyQuestion: seg.storyQuestion,
        datesBadge: seg.datesBadge,
        outPath: pngPath,
      });
      buildTransitionWav(wavPath, seg.dur, 'bumper');
      if (!savedBumper) {
        fs.copyFileSync(pngPath, path.join(previewDir, '03_lesson_bumper.png'));
        savedBumper = true;
      }
    } else if (seg.kind === 'stage') {
      const { isCaviglioli } = await renderQuickStorySlide({
        card: seg.card,
        index: seg.cardIdx,
        total: seg.totalCards,
        seqIdx: seg.seqIdx,
        totalLessons: seg.totalLessons,
        overallPct: seg.overallPct,
        lessonTitle: seg.lessonTitle,
        outPath: pngPath,
      });
      runFfmpeg(['-i', seg.mp3, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad', '-t', seg.dur.toFixed(3), '-ar', '44100', '-ac', '2', wavPath]);
      if (isCaviglioli && !savedDiag) {
        fs.copyFileSync(pngPath, path.join(previewDir, '04_stage_diagram.png'));
        savedDiag = true;
      }
      if (!isCaviglioli && !savedPhoto) {
        fs.copyFileSync(pngPath, path.join(previewDir, '05_stage_photo.png'));
        savedPhoto = true;
      }
    } else if (seg.kind === 'takeaway') {
      await renderTakeawaySlide({
        seqIdx: seg.seqIdx,
        totalLessons: seg.totalLessons,
        takeaway: seg.takeaway,
        lessonTitle: seg.lessonTitle,
        outPath: pngPath,
      });
      runFfmpeg(['-i', seg.mp3, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad', '-t', seg.dur.toFixed(3), '-ar', '44100', '-ac', '2', wavPath]);
      if (!savedTakeaway) {
        fs.copyFileSync(pngPath, path.join(previewDir, '06_takeaway.png'));
        savedTakeaway = true;
      }
    } else if (seg.kind === 'endcard') {
      const ctaSub = SEO.escapeRoomTitle
        ? `Free quizzes, workbooks & ${SEO.escapeRoomTitle}`
        : 'Interactive lessons, primary sources, quizzes & workbooks';
      await renderEndCard16x9({ ctaSubtitle: ctaSub, outPath: pngPath });
      buildTransitionWav(wavPath, seg.dur, 'silence');
      fs.copyFileSync(pngPath, path.join(previewDir, '07_endcard.png'));
    }

    slideEntries.push({ png: pngPath, dur: seg.dur });
    audioWavs.push(wavPath);
  }

  const imgConcat = path.join(tmpDir, 'img_concat.txt');
  const imgLines = [];
  for (const s of slideEntries) {
    imgLines.push(`file '${s.png.replace(/\\/g, '/')}'`);
    imgLines.push(`duration ${s.dur.toFixed(3)}`);
  }
  imgLines.push(`file '${slideEntries[slideEntries.length - 1].png.replace(/\\/g, '/')}'`);
  fs.writeFileSync(imgConcat, imgLines.join('\n'), 'utf8');

  const audConcat = path.join(tmpDir, 'aud_concat.txt');
  fs.writeFileSync(audConcat, audioWavs.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');

  const mp4FileName = `${meta.folderName}.mp4`;
  const mp4Out = path.join(outDir, mp4FileName);
  console.log(`\n⚙️  Encoding ${slideEntries.length} segments -> ${mp4FileName}...`);
  runFfmpeg([
    '-f', 'concat', '-safe', '0', '-i', imgConcat,
    '-f', 'concat', '-safe', '0', '-i', audConcat,
    '-t', cursorSec.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
    '-r', '30', '-g', '30', '-fps_mode', 'cfr',
    '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-tune', 'stillimage', '-crf', '21',
    '-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '192k',
    '-movflags', '+faststart',
    mp4Out,
  ]);

  const missionLine = SEO.escapeRoomUrl
    ? `🕹️ Try our zero-login Escape Room (${SEO.escapeRoomTitle}):\n${SEO.escapeRoomUrl}\n\n👉 Full interactive lessons, primary sources, 20-question quizzes & workbooks:\n${SEO.unitUrl}`
    : `👉 Interactive lessons, primary sources, 20-question quizzes & workbooks:\n${SEO.unitUrl}`;

  const q0 = selected[0].lesson.quiz?.[0];
  const pinnedQuestion = q0?.question || q0?.q
    ? `${q0.question || q0.q}\n(Drop your answer below — then test yourself on the full quiz at ${SEO.unitUrl})`
    : `Which turning point in ${meta.cramTitle} had the biggest long-term impact? Explain why below!`;

  const provenanceRows = usedPhotos.map(
    (p) => `| \`${p.file}\` | ${[...p.lessons].join(', ')} | ${p.repository}${p.accessionId ? ` (${p.accessionId})` : ''} | ${p.rightsStatus} | ${p.isBySa ? '⚠️ CC BY-SA (Consider swapping for PD/CC BY if monetising)' : p.isNonComm ? '❌ Non-Commercial' : '✅ Commercial-Safe'} |`
  );

  const uploadGuide = `# Upload Pack — ${UNIT_ID} (${SCOPE_RAW.toUpperCase()} Cram)

## Main Long-Form Cram Video (16:9)
* **File:** \`${mp4FileName}\` (${formatChapterTime(cursorSec)} • ${Math.round(cursorSec)}s)
* **Thumbnail:** \`${thumbName}\`
* **Playlist:** \`${SEO.playlist}\`
* **Title:**
\`\`\`text
${ytTitle}
\`\`\`
* **Description:**
\`\`\`text
Revise ${meta.cramTitle} in ${approxMins} minutes — complete chronological storytelling, visual revision diagrams, and exam takeaways for ${SEO.examCodes} (Updated for 2027 Exams).

${missionLine}

CHAPTERS:
${lessonChapters.map((c) => `${formatChapterTime(c.startSec)} ${c.label}`).join('\n')}

Independent educational publisher — not affiliated with or endorsed by Pearson Edexcel, AQA, or OCR.

${SEO.hashtags}
\`\`\`
* **PINNED COMMENT:**
\`\`\`text
Quick GCSE Recall Check: ${pinnedQuestion}
\`\`\`

---

## Archival Provenance & YouTube Licensing Summary
* **Unique Archival Plates Used:** ${usedPhotos.length} (${usedPhotos.length - bySaPhotos.length - nonCommPhotos.length} PD/CC0/CC BY/OGL · ${bySaPhotos.length} CC BY-SA · ${nonCommPhotos.length} Non-Commercial)
* **Thumbnail Hero Plate:** \`${thumbPick.rel}\` (${thumbPick.rights.rightsStatus})

| File | Lessons | Repository & Accession | Licence | YouTube Status |
| :--- | :--- | :--- | :--- | :--- |
${provenanceRows.join('\n') || '| None (diagrams only) | — | — | — | ✅ Commercial-Safe |'}
`;

  const guidePath = path.join(outDir, 'UPLOAD_GUIDE.md');
  fs.writeFileSync(guidePath, uploadGuide, 'utf8');

  fs.rmSync(tmpDir, { recursive: true, force: true });
  const mb = (fs.statSync(mp4Out).size / (1024 * 1024)).toFixed(1);
  console.log(`\n🎉 Cram render complete!`);
  console.log(`   MP4:   ${mp4Out} (${mb} MiB, ${formatChapterTime(cursorSec)})`);
  console.log(`   Thumb: ${thumbOut}`);
  console.log(`   Guide: ${guidePath}`);
}

main().catch((err) => {
  console.error('❌ Cram render failed:', err);
  process.exit(1);
});
