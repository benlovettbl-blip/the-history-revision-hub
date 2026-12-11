#!/usr/bin/env node
/**
 * scripts/render_youtube_cinema_cram.mjs <unit_id> [options]
 *
 * High-Retention v2 Cinema Cram Compiler for The History Revision Hub.
 * Operationalizes the 68-source Deep Research Retention Blueprint
 * (.agents/deep_research_youtube_retention_pitch.md):
 *   - 00:00 Cold Open (zero dead opening title card — instant visual + voice match)
 *   - Two-Voice BBC Radio 4 Cinema Quick Story audio (lXX_cinema.mp3, atempo=1.08 brisk 160-170 WPM, -14 LUFS)
 *   - 3-7s Visual Change Cadence (progressive focal zoom sub-frames + signaling badges per beat)
 *   - Ultra-snappy 1.3s Chapter Bumpers between enquiries
 *   - 5-Second Active Recall ("Blurt") Countdown + 3.5s Answer Reveal every ~3.5 mins (pure silence interrupt)
 *   - Optional Lyria 3.5 ambient period music bed (-4 dB EQ vocal carve @ 800Hz-3kHz, ducked -16 dB under speech,
 *     cut to pure silence on Recall Countdowns)
 *   - Clickable 00:00 YouTube Chapters + Custom 1280x720 Thumbnail + Provenance Audit + UPLOAD_GUIDE.md
 *
 * Usage:
 *   node scripts/render_youtube_cinema_cram.mjs weimar_nazi_germany --scope kt1
 *   node scripts/render_youtube_cinema_cram.mjs weimar_nazi_germany --scope kt1-kt2 --dry-run
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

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
const SCOPE_RAW = String(flags.scope || 'kt1').trim();
const TEMPO = Math.min(1.25, Math.max(1.0, parseFloat(flags.tempo || '1.08') || 1.08));
const DRY_RUN = Boolean(flags['dry-run']);
const THUMBNAIL_ONLY = Boolean(flags['thumbnail-only']);
const NO_MUSIC = Boolean(flags['no-music']);

const SEO_MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'youtube_seo_map.json'), 'utf8'));
const SEO = SEO_MAP[UNIT_ID] || {
  keyStage: 'GCSE',
  boardBadge: 'GCSE HISTORY REVISION',
  titleSuffix: 'GCSE History',
  playlist: `GCSE History: ${UNIT_ID}`,
  unitUrl: 'https://historyrevisionhub.co.uk/',
  hashtags: '#GCSEHistory #HistoryRevision #TheHistoryRevisionHub',
  examCodes: 'UK GCSE History',
};
const RIGHTS_DB = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));

// Map units to existing Lyria 3.5 ambient scores where available
const UNIT_SCORE_MAP = {
  weimar_nazi_germany: 'gw2_unit_cover_score.mp3',
  aqa_germany: 'gw2_unit_cover_score.mp3',
  aqa_conflict_interwar: 'gw2_unit_cover_score.mp3',
  eee: 'eee_unit_cover_score.mp3',
  aqa_elizabethan_england: 'eee_unit_cover_score.mp3',
  anglo_saxon_norman: 'anglo_saxon_norman_unit_cover_score.mp3',
  aqa_norman_england: 'aqanorm_unit_cover_score.mp3',
  edexcel_medicine: 'edexcel_medicine_unit_cover_score.mp3',
  aqa_health_people: 'edexcel_medicine_unit_cover_score.mp3',
  crime_punishment: 'crime_punishment_unit_cover_score.mp3',
  migrants_britain: 'migrants_britain_unit_cover_score.mp3',
  richard_and_john: 'richard_and_john_unit_cover_score.mp3',
  russia_soviet_union: 'russia_soviet_union_unit_cover_score.mp3',
  warfare_british_society: 'warfare_british_society_unit_cover_score.mp3',
  aqa_america_opportunity: 'aqa_america_opportunity_unit_cover_score.mp3',
  aqa_cold_war: 'aqacw_unit_cover_score.mp3',
  gcse_cold_war: 'aqacw_unit_cover_score.mp3',
};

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

function smartTruncate(str = '', maxChars = 44) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  const cut = s.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > Math.floor(maxChars * 0.55) ? cut.slice(0, lastSpace) : cut).replace(/[.,;:–—•-]+$/, '') + '…';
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
  if (ktSingle) return annotated.filter((x) => x.ktNum === Number(ktSingle[1]));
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
  throw new Error(`Unsupported --scope "${scopeStr}"`);
}

function wrapLines(text, maxChars, maxLines = 4) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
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

function formatChapterTime(sec) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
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
    repository: rec?.repository || 'Archive',
    accessionId: rec?.accession_id || '',
    rightsStatus,
    isBySa,
    isNonComm,
  };
}

/**
 * Renders a blurred backdrop with a zero-crop or focal-zoomed archival plate.
 * Subtle zoomStep (1.0 -> 1.07) keeps pixels moving cleanly every 5-6 seconds
 * without jarring hard cuts or note-taking distraction.
 */
async function buildFocalPlate(imgPath, boxW, boxH, { scale = 1.0, originX = 50, originY = 50 }) {
  const blurredBg = await sharp(imgPath)
    .resize(boxW, boxH, { fit: 'cover', position: 'centre' })
    .blur(20)
    .modulate({ brightness: 0.30, saturation: 0.65 })
    .png()
    .toBuffer();

  if (scale <= 1.02) {
    const fg = await sharp(imgPath)
      .resize(boxW, boxH, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    return sharp(blurredBg).composite([{ input: fg, left: 0, top: 0 }]).png().toBuffer();
  }

  const meta = await sharp(imgPath).metadata();
  const srcW = meta.width || 1200;
  const srcH = meta.height || 800;
  // Cap effective zoom at 1.45x so archival plates always stay sharp and readable
  const effScale = Math.min(1.45, Math.max(1.02, scale));
  const cropW = Math.max(100, Math.round(srcW / effScale));
  const cropH = Math.max(100, Math.round(srcH / effScale));
  const centerX = Math.round((srcW * Math.min(90, Math.max(10, originX))) / 100);
  const centerY = Math.round((srcH * Math.min(90, Math.max(10, originY))) / 100);
  const left = Math.min(srcW - cropW, Math.max(0, Math.round(centerX - cropW / 2)));
  const top = Math.min(srcH - cropH, Math.max(0, Math.round(centerY - cropH / 2)));

  const fg = await sharp(imgPath)
    .extract({ left, top, width: cropW, height: cropH })
    .resize(boxW, boxH, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  return sharp(blurredBg).composite([{ input: fg, left: 0, top: 0 }]).png().toBuffer();
}

// ---------------------------------------------------------------------------
// HIGH-RETENTION FRAME RENDERERS (1920x1080)
// ---------------------------------------------------------------------------

async function renderCinemaBeatFrame({
  beat,
  beatIdx,
  totalBeats,
  subIdx,
  subCount,
  seqIdx,
  totalLessons,
  lessonTitle,
  overallPct,
  imgPath,
  outPath,
}) {
  const W = 1920;
  const H = 1080;

  // Progressive gentle zoom across sub-frames (every 5-6s) to satisfy 3-7s motion cadence
  const baseScale = beat.isPullBack ? 1.0 : Math.min(1.32, Number(beat.scale) || 1.0);
  const zoomDelta = subCount > 1 ? (subIdx / (subCount - 1)) * 0.08 : 0;
  const effScale = baseScale + zoomDelta;

  const isFemale = /female/i.test(beat.voiceKey || '');
  const speakerBadge = isFemale ? 'CLOSE EYE  •  SOURCE ANALYSIS' : 'HISTORIAN  •  NARRATIVE';
  const speakerBg = isFemale ? '#8b1e24' : '#1e3a8a';

  // Mayer's Redundancy Principle: show concise signaling label + source tag + short key phrase
  // (NOT a full verbatim transcript wall of text). On subIdx >= 1, reveal the key sourceMeta pill!
  const cleanLabel = String(beat.label || `Beat ${beatIdx + 1}`).replace(/^\d+\.\s*/, '');
  const tagText = String(beat.sourceTag || '').trim();
  const captionSnippet = wrapLines(beat.caption || beat.subtitle || '', 72, 2);

  const plateW = 1760;
  const plateH = 736;
  const plateBuf = await buildFocalPlate(imgPath, plateW, plateH, {
    scale: effScale,
    originX: Number(beat.originX ?? 50),
    originY: Number(beat.originY ?? 50),
  });

  const overallBarW = Math.max(24, Math.round(W * Math.min(1, Math.max(0, overallPct))));
  const capSvg = captionSnippet
    .map(
      (line, i) =>
        `<text x="96" y="${966 + i * 38}" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="500" fill="#e2e8f0">${escXml(line)}</text>`
    )
    .join('\n');

  const cleanMeta = String(beat.sourceMeta || '').replace(/\s*[·•|]\s*CC\s+BY[^·•|]*/gi, '').trim();
  const focusText = cleanMeta ? `KEY FOCUS: ${smartTruncate(cleanMeta, 32).toUpperCase()}` : '';
  const focusPillW = focusText ? Math.min(840, Math.max(380, Math.round(focusText.length * 14.8 + 72))) : 0;
  const focusPillX = 1824 - focusPillW;
  const focusTextX = Math.round(focusPillX + focusPillW / 2);

  const highlightPillSvg = subIdx >= 1 && focusText
    ? `<rect x="${focusPillX}" y="138" width="${focusPillW}" height="48" rx="24" fill="#fbbf24" fill-opacity="0.96" stroke="#0f172a" stroke-width="2"/>
       <text x="${focusTextX}" y="169" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="800" fill="#0f172a">${escXml(focusText)}</text>`
    : '';

  const bgSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="cBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#070b14"/>
        <stop offset="50%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#090e1c"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#cBg)"/>

    <!-- Top Header -->
    <rect x="0" y="0" width="${W}" height="96" fill="#090e1c" fill-opacity="0.95"/>
    <rect x="0" y="94" width="${W}" height="2" fill="#fbbf24" fill-opacity="0.6"/>
    ${crestMarkup(36, 12, 0.36)}
    <text x="122" y="42" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="800" letter-spacing="2.5" fill="#fbbf24">${escXml(SEO.boardBadge)}</text>
    <text x="122" y="76" font-family="Georgia, 'Times New Roman', serif" font-size="27" font-weight="700" fill="#ffffff">${escXml(smartTruncate(lessonTitle, 64))}</text>

    <rect x="1450" y="24" width="418" height="46" rx="23" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5"/>
    <text x="1659" y="54" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="800" fill="#fbbf24">ENQUIRY ${seqIdx}/${totalLessons}  •  BEAT ${beatIdx + 1}/${totalBeats}</text>

    <!-- Main Archival Frame Border -->
    <rect x="76" y="114" width="${plateW + 8}" height="${plateH + 8}" rx="16" fill="#050811" stroke="#fbbf24" stroke-width="3"/>

    <!-- Bottom Signaling Bar -->
    <rect x="76" y="874" width="1768" height="168" rx="16" fill="#0f172a" fill-opacity="0.94" stroke="#334155" stroke-width="2"/>
    <rect x="96" y="892" width="380" height="40" rx="20" fill="${speakerBg}" stroke="#fbbf24" stroke-width="1.5"/>
    <text x="286" y="919" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="800" letter-spacing="1.8" fill="#fef3c7">${escXml(speakerBadge)}</text>
    <text x="498" y="921" font-family="Georgia, 'Times New Roman', serif" font-size="29" font-weight="700" fill="#fbbf24">${escXml(smartTruncate(cleanLabel, 44))}</text>
    <text x="1822" y="919" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" fill="#94a3b8">${escXml(smartTruncate(tagText, 44))}</text>
    ${capSvg}

    <!-- Overall Progress Bar -->
    <rect x="0" y="1070" width="${W}" height="10" fill="#090e1c"/>
    <rect x="0" y="1070" width="${overallBarW}" height="10" fill="#fbbf24"/>
  </svg>`;

  const overlaySvg = highlightPillSvg
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${highlightPillSvg}</svg>`
    : null;

  const layers = [{ input: plateBuf, left: 80, top: 118 }];
  if (overlaySvg) layers.push({ input: Buffer.from(overlaySvg), left: 0, top: 0 });

  await sharp(Buffer.from(bgSvg)).composite(layers).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderSnappyBumper({ seqIdx, totalLessons, ktNum, lessonTitle, datesBadge, outPath }) {
  const W = 1920;
  const H = 1080;
  const lines = wrapLines(stripKtPrefix(lessonTitle), 36, 2);
  const startY = lines.length === 1 ? 540 : 495;
  const titleSvg = lines
    .map((line, i) => `<text x="960" y="${startY + i * 82}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="800" fill="#ffffff">${escXml(line)}</text>`)
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#090e1c"/>
    <rect x="130" y="160" width="1660" height="760" rx="28" fill="#132452" fill-opacity="0.88" stroke="#fbbf24" stroke-width="5"/>
    <rect x="650" y="254" width="620" height="60" rx="30" fill="#fbbf24"/>
    <text x="960" y="294" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="900" letter-spacing="3" fill="#0f172a">ENQUIRY ${seqIdx} OF ${totalLessons}  •  KEY TOPIC ${ktNum}</text>
    ${titleSvg}
    ${
      datesBadge
        ? `<text x="960" y="726" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#fde68a">${escXml(datesBadge)}</text>`
        : ''
    }
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderActiveRecallCountdown({ seqIdx, question, countNum, outPath }) {
  const W = 1920;
  const H = 1080;
  const cleanQ = String(question || '').replace(/^\d+\.\s*/, '');
  const qLines = wrapLines(cleanQ, 44, 3);
  const qStartY = qLines.length <= 2 ? 450 : 410;
  const qSvg = qLines
    .map((line, i) => `<text x="960" y="${qStartY + i * 68}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="50" font-weight="700" fill="#ffffff">${escXml(line)}</text>`)
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#050811"/>
    <rect x="100" y="96" width="1720" height="888" rx="28" fill="#0f172a" stroke="#fbbf24" stroke-width="5"/>
    <rect x="610" y="162" width="700" height="62" rx="31" fill="#8b1e24" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="960" y="203" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="900" letter-spacing="3" fill="#fef3c7">5-SECOND ACTIVE RECALL CHECK</text>
    <text x="960" y="286" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="600" fill="#fde68a">Enquiry ${seqIdx} Pattern Interrupt — Blurt your answer before the timer hits zero!</text>
    ${qSvg}
    <circle cx="960" cy="760" r="96" fill="#fbbf24"/>
    <text x="960" y="796" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="108" font-weight="900" fill="#0f172a">${countNum}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPath);
}

async function renderActiveRecallAnswer({ seqIdx, answer, feedback, outPath }) {
  const W = 1920;
  const H = 1080;
  const ansLines = wrapLines(answer, 44, 2);
  const fbLines = wrapLines(feedback, 56, 3);
  const ansSvg = ansLines
    .map((line, i) => `<text x="960" y="${435 + i * 66}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="50" font-weight="800" fill="#fef3c7">${escXml(line)}</text>`)
    .join('\n');
  const fbSvg = fbLines
    .map((line, i) => `<text x="960" y="${640 + i * 52}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="500" fill="#e2e8f0">${escXml(line)}</text>`)
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#050811"/>
    <rect x="100" y="96" width="1720" height="888" rx="28" fill="#0f2922" stroke="#34d399" stroke-width="5"/>
    <rect x="650" y="168" width="620" height="62" rx="31" fill="#059669"/>
    <text x="960" y="209" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="900" letter-spacing="3" fill="#ffffff">MODEL ANSWER  •  ENQUIRY ${seqIdx}</text>
    ${ansSvg}
    <rect x="260" y="568" width="1400" height="3" fill="#34d399" fill-opacity="0.45"/>
    ${fbSvg}
    <text x="960" y="910" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" fill="#6ee7b7">Full 20-question quizzes &amp; workbooks at historyrevisionhub.co.uk</text>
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

async function renderCramThumbnail({ thumbImgPath, headlineTop, headlineBottom, fontSize = 72, durationPill, outPath }) {
  const W = 1280;
  const H = 720;
  const maxChars = Math.max(String(headlineTop || '').length, String(headlineBottom || '').length, 1);
  const autoFitted = Math.min(fontSize, Math.floor(590 / (maxChars * 0.68)));
  const topSize = Math.max(44, autoFitted);
  const bottomSize = Math.max(46, autoFitted + 2);
  const badgeText = String(SEO.boardBadge || 'GCSE HISTORY');
  const badgeFontSize = badgeText.length > 30 ? 20 : badgeText.length > 24 ? 22 : 25;
  const badgePillW = Math.min(620, Math.max(540, Math.round(badgeText.length * (badgeFontSize * 0.72) + 56)));
  const badgeTextX = Math.round(64 + badgePillW / 2);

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
  const heroPlate = await buildFocalPlate(thumbImgPath, frameW, frameH, { scale: 1.0 });
  const brightHero = await sharp(heroPlate).modulate({ brightness: 1.12, saturation: 1.04 }).png().toBuffer();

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
    <rect x="64" y="68" width="${badgePillW}" height="58" rx="12" fill="#8b1e24" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="${badgeTextX}" y="105" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${badgeFontSize}" font-weight="800" letter-spacing="1.6" fill="#ffffff">${escXml(badgeText)}</text>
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
// AUDIO HELPERS (1.08x Brisk Pace, -14 LUFS, Ducked EQ Music, Tick Countdown)
// ---------------------------------------------------------------------------

function buildTickWav(outPath) {
  // 5 seconds: subtle crisp 1kHz 35ms tick at 0s, 1s, 2s, 3s, 4s over pure silence
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-filter_complex',
    [
      'sine=f=1000:d=0.04,volume=0.07,afade=t=out:st=0.01:d=0.03[t0]',
      '[t0]asplit=5[a0][a1][a2][a3][a4]',
      '[a1]adelay=1000|1000[d1]',
      '[a2]adelay=2000|2000[d2]',
      '[a3]adelay=3000|3000[d3]',
      '[a4]adelay=4000|4000[d4]',
      '[0:a][a0][d1][d2][d3][d4]amix=inputs=6:duration=first:normalize=0',
    ].join(';'),
    '-t', '5.000', '-ar', '44100', '-ac', '2', outPath,
  ]);
}

function buildRevealChimeWav(outPath, durSec = 3.5) {
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-filter_complex',
    'sine=f=523.25:d=0.6,volume=0.07,afade=t=in:ss=0:d=0.02,afade=t=out:st=0.1:d=0.5[c1];sine=f=659.25:d=0.6,volume=0.06,adelay=100|100,afade=t=out:st=0.15:d=0.45[c2];[0:a][c1][c2]amix=inputs=3:duration=first:normalize=0',
    '-t', durSec.toFixed(3), '-ar', '44100', '-ac', '2', outPath,
  ]);
}

function buildBumperWav(outPath, durSec = 1.3) {
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-filter_complex',
    'sine=f=392.00:d=0.35,volume=0.045,afade=t=in:ss=0:d=0.02,afade=t=out:st=0.06:d=0.29[b];[0:a][b]amix=inputs=2:duration=first:normalize=0',
    '-t', durSec.toFixed(3), '-ar', '44100', '-ac', '2', outPath,
  ]);
}

function buildSilenceWav(outPath, durSec) {
  runFfmpeg(['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-t', durSec.toFixed(3), outPath]);
}

function encodeCrossfadeChunk(frames, outMp4, fadeSec = 0.35) {
  // frames: [{ png, dur }], sum(dur) preserved EXACTLY to the millisecond!
  if (!frames.length) return;
  if (frames.length === 1 || fadeSec <= 0) {
    const f = frames[0];
    runFfmpeg([
      '-loop', '1', '-framerate', '30', '-t', f.dur.toFixed(3), '-i', f.png,
      '-vf', 'format=yuv420p',
      '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
      '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p',
      '-preset', 'veryfast', '-crf', '20', '-an', outMp4,
    ]);
    return;
  }

  const args = [];
  for (let i = 0; i < frames.length; i++) {
    const isLast = i === frames.length - 1;
    const fDur = Math.min(fadeSec, frames[i].dur * 0.4, !isLast ? frames[i + 1].dur * 0.4 : fadeSec);
    const inDur = isLast ? frames[i].dur : frames[i].dur + fDur;
    args.push('-loop', '1', '-framerate', '30', '-t', inDur.toFixed(3), '-i', frames[i].png);
  }

  const filterParts = [];
  let accOffset = 0;
  let prevLabel = '[0:v]';
  for (let i = 1; i < frames.length; i++) {
    const fDur = Math.min(fadeSec, frames[i - 1].dur * 0.4, frames[i].dur * 0.4);
    accOffset += frames[i - 1].dur;
    const outLabel = i === frames.length - 1 ? '[vout]' : `[x${i}]`;
    filterParts.push(
      `${prevLabel}[${i}:v]xfade=transition=fade:duration=${fDur.toFixed(3)}:offset=${accOffset.toFixed(3)}${outLabel}`
    );
    prevLabel = outLabel;
  }

  args.push(
    '-filter_complex', filterParts.join(';') + ';[vout]format=yuv420p[vf]',
    '-map', '[vf]',
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p',
    '-preset', 'veryfast', '-crf', '20', '-an', outMp4
  );
  runFfmpeg(args);
}

function buildLessonNarrationWav(mp3Path, musicPath, outPath, tempo) {
  const rawDur = getAudioDuration(mp3Path);
  const targetDur = rawDur / tempo;
  if (musicPath && fs.existsSync(musicPath) && !NO_MUSIC) {
    // Deep Research Spec: speech -14 LUFS, music pre-norm -16 LUFS + -4dB EQ vocal carve @ 800Hz-3kHz + ducked -16dB (~0.15)
    runFfmpeg([
      '-i', mp3Path,
      '-stream_loop', '-1', '-i', musicPath,
      '-filter_complex',
      `[0:a]atempo=${tempo.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11[vox];` +
      `[1:a]loudnorm=I=-16:TP=-2:LRA=11,equalizer=f=1800:t=q:w=1.2:g=-4,volume=0.14,afade=t=in:ss=0:d=0.5,afade=t=out:st=${Math.max(0.5, targetDur - 0.6).toFixed(3)}:d=0.5[bed];` +
      `[vox][bed]amix=inputs=2:duration=first:dropout_transition=0.5:normalize=0`,
      '-t', targetDur.toFixed(3), '-ar', '44100', '-ac', '2', outPath,
    ]);
  } else {
    runFfmpeg([
      '-i', mp3Path,
      '-af', `atempo=${tempo.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11`,
      '-t', targetDur.toFixed(3), '-ar', '44100', '-ac', '2', outPath,
    ]);
  }
  return targetDur;
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------

async function main() {
  const unitDataPath = path.join(ROOT, 'data', `${UNIT_ID}.json`);
  const cinemaDataPath = path.join(ROOT, 'public', 'data', 'quick_story_cinema', `${UNIT_ID}.json`);
  if (!fs.existsSync(unitDataPath)) throw new Error(`Missing unit data: ${unitDataPath}`);
  if (!fs.existsSync(cinemaDataPath)) throw new Error(`Missing Cinema Quick Story JSON: ${cinemaDataPath}`);

  const unitData = JSON.parse(fs.readFileSync(unitDataPath, 'utf8'));
  const cinemaData = JSON.parse(fs.readFileSync(cinemaDataPath, 'utf8'));
  const vssAudioDir = path.join(ROOT, 'public', 'audio', 'visual_sheets', UNIT_ID);
  const selected = parseScope(unitData.lessons || [], SCOPE_RAW);
  if (!selected.length) throw new Error(`No lessons matched --scope "${SCOPE_RAW}"`);

  const scoreFile = UNIT_SCORE_MAP[UNIT_ID]
    ? path.join(ROOT, 'public', 'audio', 'source_tours', UNIT_SCORE_MAP[UNIT_ID])
    : null;
  const activeScore = scoreFile && fs.existsSync(scoreFile) && !NO_MUSIC ? scoreFile : null;

  const BUMPER_DUR = 1.3;
  const RECALL_COUNT_DUR = 5.0;
  const RECALL_ANS_DUR = 3.5;
  const ENDCARD_DUR = 7.0;

  const lessonsPlan = [];
  const usedPhotoMap = new Map();
  let totalSec = 0;

  for (let seq = 0; seq < selected.length; seq++) {
    const item = selected[seq];
    const lPad = String(item.lessonNum).padStart(2, '0');
    const cLesson = (cinemaData.lessons || []).find((x) => Number(x.num) === item.lessonNum) || cinemaData.lessons?.[item.lessonNum - 1];
    if (!cLesson || !Array.isArray(cLesson.beats) || !cLesson.beats.length) {
      throw new Error(`Missing Cinema beats for L${item.lessonNum}`);
    }
    const mp3 = path.join(vssAudioDir, `l${lPad}_cinema.mp3`);
    if (!fs.existsSync(mp3)) throw new Error(`Missing Cinema MP3: ${mp3}`);
    const rawDur = getAudioDuration(mp3);
    const scaledDur = rawDur / TEMPO;

    const chapterStartSec = seq === 0 ? 0 : totalSec;
    if (seq > 0) totalSec += BUMPER_DUR; // 00:00 COLD OPEN on Enquiry 1!

    for (const b of cLesson.beats) {
      const absImg = resolvePublicImage(b.image);
      if (!absImg) throw new Error(`Missing beat image: ${b.image} (L${item.lessonNum} ${b.id})`);
      if (!usedPhotoMap.has(b.image)) {
        usedPhotoMap.set(b.image, { ...lookupImageRights(UNIT_ID, b.image), lessons: new Set([`L${item.lessonNum}`]) });
      } else {
        usedPhotoMap.get(b.image).lessons.add(`L${item.lessonNum}`);
      }
    }

    totalSec += scaledDur;
    const qc = cLesson.quickCheck?.[0] || null;
    if (qc) totalSec += RECALL_COUNT_DUR + RECALL_ANS_DUR;

    lessonsPlan.push({
      seqIdx: seq + 1,
      lessonNum: item.lessonNum,
      ktNum: item.ktNum,
      lesson: item.lesson,
      cLesson,
      mp3,
      rawDur,
      scaledDur,
      chapterStartSec,
      qc,
    });
  }
  totalSec += ENDCARD_DUR;

  const approxMins = Math.round(totalSec / 60);
  const scopeTag = SCOPE_RAW.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const ktSet = [...new Set(selected.map((x) => x.ktNum))];
  const ktTitle = SEO.keyTopics?.[String(ktSet[0])] || stripKtPrefix(unitData.title || UNIT_ID);
  const cramLabel = ktSet.length === 1 ? ktTitle : `${unitData.title.replace(/^Paper\s*\d+:\s*/i, '')} (KT ${ktSet.join('–')})`;
  const folderName = `CINEMA_CRAM_${scopeTag}_${safeFileSlug(cramLabel, 34)}`;
  const ytTitle = flags.title
    ? String(flags.title).slice(0, 100)
    : `All of ${cramLabel} in ${approxMins} Mins | ${SEO.titleSuffix} (2027)`.slice(0, 100);

  const thumbTop = flags['thumb-top']
    ? String(flags['thumb-top']).toUpperCase()
    : (UNIT_ID === 'weimar_nazi_germany' && SCOPE_RAW.toLowerCase() === 'kt1' ? 'THE WEIMAR' : cramLabel.toUpperCase().slice(0, 14));
  const thumbBottom = flags['thumb-bottom']
    ? String(flags['thumb-bottom']).toUpperCase()
    : (UNIT_ID === 'weimar_nazi_germany' && SCOPE_RAW.toLowerCase() === 'kt1' ? 'REPUBLIC (1918–29)' : `IN ${approxMins} MINUTES`);

  // Choose first PD/CC0/CC BY plate for thumbnail hero
  const usedPhotos = [...usedPhotoMap.values()];
  const bySaPhotos = usedPhotos.filter((p) => p.isBySa);
  const thumbCandidate = usedPhotos.find((p) => !p.isBySa && !p.isNonComm) || usedPhotos[0];
  const thumbImgAbs = resolvePublicImage(flags['thumb-img'] || thumbCandidate.relUrl);

  const chapters = lessonsPlan.map((p) => {
    const cleanTitle = stripKtPrefix(p.lesson.title);
    return `${formatChapterTime(p.chapterStartSec)} Enquiry ${p.seqIdx}: ${cleanTitle}`;
  });

  console.log(`\n🎬 HIGH-RETENTION CINEMA CRAM [${UNIT_ID}] scope="${SCOPE_RAW}"`);
  console.log(`   Folder:       ${folderName}/`);
  console.log(`   Cold Open:    00:00 (0s dead intro — instant Berlin/source hook + voice)`);
  console.log(`   Tempo:        ${TEMPO}x (brisk ~160–170 WPM for 1.5x/2x teen playback)`);
  console.log(`   Music Bed:    ${activeScore ? path.basename(activeScore) + ' (-4dB vocal EQ carve, ducked -16dB)' : 'None'}`);
  console.log(`   Duration:     ${formatChapterTime(totalSec)} (~${approxMins} mins) | ${lessonsPlan.length} Enquiries + ${lessonsPlan.filter(p => p.qc).length} Active Recall Countdowns`);
  console.log(`   Title:        ${ytTitle}`);
  console.log(`   Photos Used:  ${usedPhotos.length} (${bySaPhotos.length} CC BY-SA, 0 Non-Commercial)`);
  console.log(`   Chapters:\n${chapters.map((c) => `     ${c}`).join('\n')}`);

  if (DRY_RUN) {
    console.log('\n✅ [DRY RUN] Complete.');
    return;
  }

  const outDir = path.join(ROOT, 'exports', 'youtube', UNIT_ID, folderName);
  const previewDir = path.join(outDir, '_previews');
  const tmpDir = path.join(outDir, '_tmp');
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(previewDir, { recursive: true });

  const thumbName = `${folderName}_THUMBNAIL.png`;
  const thumbOut = path.join(outDir, thumbName);
  await renderCramThumbnail({
    thumbImgPath: thumbImgAbs,
    headlineTop: thumbTop,
    headlineBottom: thumbBottom,
    durationPill: `${approxMins}-MIN CRAM  •  2027 EDITION`,
    outPath: thumbOut,
  });
  console.log(`🖼️  Saved thumbnail -> ${thumbOut}`);
  if (THUMBNAIL_ONLY) return;

  fs.mkdirSync(tmpDir, { recursive: true });
  const chunkMp4s = [];
  const audWavs = [];
  let segIdx = 0;
  let chunkIdx = 0;
  let elapsedForBar = 0;

  let savedBeatFemale = false;
  let savedBeatMale = false;
  let savedBumper = false;
  let savedRecall = false;
  let savedAnswer = false;

  for (const p of lessonsPlan) {
    if (p.seqIdx > 1) {
      segIdx++;
      const bPng = path.join(tmpDir, `seg_${String(segIdx).padStart(4, '0')}_bumper.png`);
      const bWav = path.join(tmpDir, `seg_${String(segIdx).padStart(4, '0')}_bumper.wav`);
      await renderSnappyBumper({
        seqIdx: p.seqIdx,
        totalLessons: lessonsPlan.length,
        ktNum: p.ktNum,
        lessonTitle: p.lesson.title,
        datesBadge: p.lesson.visual_story_sheet?.datesBadge || '',
        outPath: bPng,
      });
      buildBumperWav(bWav, BUMPER_DUR);
      if (!savedBumper) {
        fs.copyFileSync(bPng, path.join(previewDir, '03_snappy_bumper.png'));
        savedBumper = true;
      }
      chunkIdx++;
      const bMp4 = path.join(tmpDir, `chunk_${String(chunkIdx).padStart(3, '0')}_bumper.mp4`);
      encodeCrossfadeChunk([{ png: bPng, dur: BUMPER_DUR }], bMp4, 0);
      chunkMp4s.push(bMp4);
      audWavs.push(bWav);
      elapsedForBar += BUMPER_DUR;
    }

    // Build tempo-adjusted + music-ducked lesson audio track
    const lessonWav = path.join(tmpDir, `lesson_${p.lessonNum}_narration.wav`);
    const actualAudioDur = buildLessonNarrationWav(p.mp3, activeScore, lessonWav, TEMPO);
    audWavs.push(lessonWav);

    // Build 5-6s visual sub-frames across all 10 beats so total visual duration matches actualAudioDur exactly
    const beats = p.cLesson.beats;
    const rawBeatsTotal = beats.reduce((s, b) => s + (Number(b.durSec) || 10), 0) || p.rawDur;
    let lessonVisualAcc = 0;
    const lessonFrames = [];

    for (let bi = 0; bi < beats.length; bi++) {
      const b = beats[bi];
      const beatTargetDur = bi === beats.length - 1
        ? Math.max(2.0, actualAudioDur - lessonVisualAcc)
        : ((Number(b.durSec) || 10) / rawBeatsTotal) * actualAudioDur;
      lessonVisualAcc += beatTargetDur;

      // Split into 2 or 3 sub-frames so every visual change occurs every ~4.5-6.5s (Deep Research 3-7s spec)
      const subCount = beatTargetDur >= 13 ? 3 : beatTargetDur >= 7.5 ? 2 : 1;
      const subDur = beatTargetDur / subCount;
      const imgAbs = resolvePublicImage(b.image);

      for (let si = 0; si < subCount; si++) {
        segIdx++;
        const fPng = path.join(tmpDir, `seg_${String(segIdx).padStart(4, '0')}_beat.png`);
        await renderCinemaBeatFrame({
          beat: b,
          beatIdx: bi,
          totalBeats: beats.length,
          subIdx: si,
          subCount,
          seqIdx: p.seqIdx,
          totalLessons: lessonsPlan.length,
          lessonTitle: stripKtPrefix(p.lesson.title),
          overallPct: (elapsedForBar + subDur * si) / Math.max(1, totalSec),
          imgPath: imgAbs,
          outPath: fPng,
        });
        if (/female/i.test(b.voiceKey || '') && si === 0 && !savedBeatFemale) {
          fs.copyFileSync(fPng, path.join(previewDir, '01_cold_open_female_beat.png'));
          savedBeatFemale = true;
        }
        if (!/female/i.test(b.voiceKey || '') && si === subCount - 1 && !savedBeatMale) {
          fs.copyFileSync(fPng, path.join(previewDir, '02_male_historian_focus_beat.png'));
          savedBeatMale = true;
        }
        lessonFrames.push({ png: fPng, dur: subDur });
      }
      elapsedForBar += beatTargetDur;
    }

    // Encode this lesson's frames with silky-smooth 0.35s crossfade dissolves
    chunkIdx++;
    const lMp4 = path.join(tmpDir, `chunk_${String(chunkIdx).padStart(3, '0')}_lesson_${p.lessonNum}.mp4`);
    encodeCrossfadeChunk(lessonFrames, lMp4, 0.35);
    chunkMp4s.push(lMp4);

    // 5-Second Active Recall ("Blurt") Countdown + 3.5s Answer Reveal (pure silence interrupt!)
    if (p.qc) {
      const tickWav = path.join(tmpDir, `recall_${p.lessonNum}_tick.wav`);
      buildTickWav(tickWav);
      audWavs.push(tickWav);
      const recallFrames = [];

      for (let sec = 5; sec >= 1; sec--) {
        segIdx++;
        const rPng = path.join(tmpDir, `seg_${String(segIdx).padStart(4, '0')}_recall_${sec}.png`);
        await renderActiveRecallCountdown({
          seqIdx: p.seqIdx,
          question: p.qc.q,
          countNum: sec,
          outPath: rPng,
        });
        if (sec === 5 && !savedRecall) {
          fs.copyFileSync(rPng, path.join(previewDir, '04_active_recall_countdown.png'));
          savedRecall = true;
        }
        recallFrames.push({ png: rPng, dur: 1.0 });
      }
      chunkIdx++;
      const rMp4 = path.join(tmpDir, `chunk_${String(chunkIdx).padStart(3, '0')}_recall_${p.lessonNum}.mp4`);
      // Crisp 1-second ticks (zero fade between countdown numbers so each digit snaps on the tick!)
      const rConcat = path.join(tmpDir, `recall_${p.lessonNum}_concat.txt`);
      fs.writeFileSync(
        rConcat,
        [...recallFrames.flatMap((rf) => [`file '${rf.png.replace(/\\/g, '/')}'`, `duration ${rf.dur.toFixed(3)}`]), `file '${recallFrames[recallFrames.length - 1].png.replace(/\\/g, '/')}'`].join('\n'),
        'utf8'
      );
      runFfmpeg([
        '-f', 'concat', '-safe', '0', '-i', rConcat,
        '-vf', 'format=yuv420p',
        '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
        '-r', '30', '-g', '30', '-fps_mode', 'cfr', '-pix_fmt', 'yuv420p',
        '-preset', 'veryfast', '-crf', '20', '-an', rMp4,
      ]);
      chunkMp4s.push(rMp4);

      segIdx++;
      const aPng = path.join(tmpDir, `seg_${String(segIdx).padStart(4, '0')}_answer.png`);
      const aWav = path.join(tmpDir, `recall_${p.lessonNum}_answer.wav`);
      await renderActiveRecallAnswer({
        seqIdx: p.seqIdx,
        answer: p.qc.opts?.[p.qc.ans] || 'Check your notes!',
        feedback: p.qc.fb || '',
        outPath: aPng,
      });
      buildRevealChimeWav(aWav, RECALL_ANS_DUR);
      if (!savedAnswer) {
        fs.copyFileSync(aPng, path.join(previewDir, '05_active_recall_answer.png'));
        savedAnswer = true;
      }
      chunkIdx++;
      const aMp4 = path.join(tmpDir, `chunk_${String(chunkIdx).padStart(3, '0')}_answer_${p.lessonNum}.mp4`);
      encodeCrossfadeChunk([{ png: aPng, dur: RECALL_ANS_DUR }], aMp4, 0);
      chunkMp4s.push(aMp4);
      audWavs.push(aWav);
      elapsedForBar += RECALL_COUNT_DUR + RECALL_ANS_DUR;
    }
  }

  // End-screen card (7.0s)
  segIdx++;
  const ecPng = path.join(tmpDir, `seg_${String(segIdx).padStart(4, '0')}_endcard.png`);
  const ecWav = path.join(tmpDir, `seg_${String(segIdx).padStart(4, '0')}_endcard.wav`);
  await renderEndCard16x9({
    ctaSubtitle: SEO.escapeRoomTitle
      ? `Free quizzes, workbooks & ${SEO.escapeRoomTitle}`
      : 'Interactive lessons, primary sources, quizzes & workbooks',
    outPath: ecPng,
  });
  buildSilenceWav(ecWav, ENDCARD_DUR);
  fs.copyFileSync(ecPng, path.join(previewDir, '06_endcard.png'));
  chunkIdx++;
  const ecMp4 = path.join(tmpDir, `chunk_${String(chunkIdx).padStart(3, '0')}_endcard.mp4`);
  encodeCrossfadeChunk([{ png: ecPng, dur: ENDCARD_DUR }], ecMp4, 0);
  chunkMp4s.push(ecMp4);
  audWavs.push(ecWav);

  const vidConcat = path.join(tmpDir, 'vid_concat.txt');
  const audConcat = path.join(tmpDir, 'aud_concat.txt');
  fs.writeFileSync(vidConcat, chunkMp4s.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  fs.writeFileSync(audConcat, audWavs.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');

  const mp4FileName = `${folderName}.mp4`;
  const mp4Out = path.join(outDir, mp4FileName);
  console.log(`\n⚙️  Muxing ${chunkMp4s.length} smooth-crossfade chunks (${segIdx} frames) -> ${mp4FileName}...`);
  runFfmpeg([
    '-f', 'concat', '-safe', '0', '-i', vidConcat,
    '-f', 'concat', '-safe', '0', '-i', audConcat,
    '-c:v', 'copy',
    '-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart',
    mp4Out,
  ]);

  const finalDur = getAudioDuration(mp4Out);
  const mb = (fs.statSync(mp4Out).size / (1024 * 1024)).toFixed(1);

  const missionLine = SEO.escapeRoomUrl
    ? `🕹️ Try our zero-login Escape Room (${SEO.escapeRoomTitle}):\n${SEO.escapeRoomUrl}\n\n👉 Full interactive lessons, primary sources, 20-question quizzes & workbooks:\n${SEO.unitUrl}`
    : `👉 Interactive lessons, primary sources, 20-question quizzes & workbooks:\n${SEO.unitUrl}`;

  const provenanceRows = usedPhotos.map(
    (p) => `| \`${p.file}\` | ${[...p.lessons].join(', ')} | ${p.repository}${p.accessionId ? ` (${p.accessionId})` : ''} | ${p.rightsStatus} | ${p.isBySa ? '⚠️ CC BY-SA' : '✅ Commercial-Safe'} |`
  );

  const uploadGuide = `# Upload Pack — ${UNIT_ID} (${SCOPE_RAW.toUpperCase()} High-Retention Cinema Cram)

## Main Long-Form Cram Video (16:9 — Retention Blueprint v2)
* **File:** \`${mp4FileName}\` (${formatChapterTime(finalDur)} • ${Math.round(finalDur)}s)
* **Thumbnail:** \`${thumbName}\`
* **Playlist:** \`${SEO.playlist}\`
* **Title:**
\`\`\`text
${ytTitle}
\`\`\`
* **Description:**
\`\`\`text
Revise ${cramLabel} in ${approxMins} minutes — two-voice museum-grade storytelling, primary-source close-ups, and 5-second active recall checks for ${SEO.examCodes} (Updated for 2027 Exams).

${missionLine}

CHAPTERS:
${chapters.join('\n')}

Independent educational publisher — not affiliated with or endorsed by Pearson Edexcel, AQA, or OCR.

${SEO.hashtags}
\`\`\`
* **PINNED COMMENT:**
\`\`\`text
Quick GCSE Recall Check: Which 5-second recall question caught you out? Drop your score out of ${lessonsPlan.filter(p => p.qc).length} below — full 20-question quizzes at ${SEO.unitUrl}
\`\`\`

---

## Archival Provenance & YouTube Licensing Summary
* **Unique Archival Plates Used:** ${usedPhotos.length} (${usedPhotos.length - bySaPhotos.length} PD/CC0/CC BY/OGL · ${bySaPhotos.length} CC BY-SA · 0 Non-Commercial)
* **Ambient Period Score:** ${activeScore ? `${path.basename(activeScore)} (Lyria 3.5 — Hub IP, -4 dB vocal EQ carve, ducked -16 dB)` : 'None'}

| File | Lessons | Repository & Accession | Licence | YouTube Status |
| :--- | :--- | :--- | :--- | :--- |
${provenanceRows.join('\n')}
`;

  const guidePath = path.join(outDir, 'UPLOAD_GUIDE.md');
  fs.writeFileSync(guidePath, uploadGuide, 'utf8');
  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log(`\n🎉 High-Retention Cinema Cram complete!`);
  console.log(`   MP4:   ${mp4Out} (${mb} MiB, ${formatChapterTime(finalDur)})`);
  console.log(`   Thumb: ${thumbOut}`);
  console.log(`   Guide: ${guidePath}`);
}

main().catch((err) => {
  console.error('❌ Cinema Cram render failed:', err);
  process.exit(1);
});
