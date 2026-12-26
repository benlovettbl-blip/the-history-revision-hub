#!/usr/bin/env node
/**
 * scripts/render_youtube_v3_pilot.mjs
 *
 * V3.2 Gold-Standard YouTube GCSE Revision Compiler (Data-Driven: Weimar KT 1.1–1.4+).
 * Classroom-tested upgrade built on all 3 Deep Research reports + Caviglioli Dual-Coding:
 *   - 00:00 EXAM QUESTION FIRST: displays the exact 12-mark exam question + 3 note headings
 *     immediately so pupils with a pen know what they are making notes on from second 1.
 *   - Persistent Top Note-Taking Breadcrumb Bar (4 lesson-specific pills)
 *   - Diagram-Led 55% Left Visual Panel across ALL teaching slides (Zero random photo circles!)
 *   - 45% Dark-Mode (#1A1F2B) Right Telegraphic Notes Panel (60px headings, 45px progressive bullets)
 *   - 160–175 WPM British Teacher (Google Cloud Chirp 3: HD Charon) + Senior Examiner (Google Cloud Studio B) over pure silence + 5s Active Recall
 *   - 48 kHz audio master + Lyria 3.5 period score (-16 LUFS, -4 dB vocal EQ carve @ 1800 Hz, dynamic sidechaincompress)
 *   - Exact .SRT soft captions + 120px+ ultra-bold sans-serif thumbnail + 100% PD/CC0/CC-BY-4.0 plates
 *   - Optional --preview-edge flag: $0.00 local preview via British Edge Neural TTS.
 *
 * Usage:
 *   node scripts/render_youtube_v3_pilot.mjs                           # Default: kt1_1 (Production Cloud TTS)
 *   node scripts/render_youtube_v3_pilot.mjs --lesson kt1_2,kt1_3,kt1_4 # Render KT 1.2–1.4
 *   node scripts/render_youtube_v3_pilot.mjs --lesson all              # Render all Weimar KT1 lessons
 *   node scripts/render_youtube_v3_pilot.mjs --preview-edge            # $0.00 Local Edge Neural Fallback
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { WEIMAR_KT1_LESSONS } from './youtube_v3_weimar_kt1_lessons.mjs';
import { WAVE1_ANCHOR_LESSONS } from './youtube_v3_wave1_anchors.mjs';
import { WAVE2_ANCHOR_LESSONS } from './youtube_v3_wave2_anchors.mjs';

const ALL_LESSONS = { ...WEIMAR_KT1_LESSONS, ...WAVE1_ANCHOR_LESSONS, ...WAVE2_ANCHOR_LESSONS };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const PREVIEW_EDGE = process.argv.includes('--preview-edge');
const VENV_PYTHON = path.join(ROOT, '.venv', 'Scripts', 'python.exe');

function parseLessonIds(argv) {
  let raw = 'kt1_1';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--lesson' && argv[i + 1]) {
      raw = argv[i + 1];
      break;
    }
    if (argv[i].startsWith('--lesson=')) {
      raw = argv[i].slice('--lesson='.length);
      break;
    }
  }
  if (raw === 'wave1') return Object.keys(WAVE1_ANCHOR_LESSONS);
  if (raw === 'wave2') return Object.keys(WAVE2_ANCHOR_LESSONS);
  if (raw === 'kt1') return Object.keys(WEIMAR_KT1_LESSONS);
  if (raw === 'all') return Object.keys(ALL_LESSONS);
  const ids = raw.split(',').map((s) => s.trim()).filter(Boolean);
  for (const id of ids) {
    if (!ALL_LESSONS[id]) {
      throw new Error(`Unknown --lesson "${id}". Available: ${Object.keys(ALL_LESSONS).join(', ')}`);
    }
  }
  return ids;
}

const GCP_PROJECT_ID = process.env.GCP_TTS_PROJECT || 'gen-lang-client-0414196479';
const AUDIO_SAMPLE_RATE = 48000;

const CLOUD_VOICE_MAP = {
  yt_teacher_male: {
    voice: 'en-GB-Chirp3-HD-Charon',
    languageCode: 'en-GB',
    rate: 1.02,
    label: 'Lead British Teacher (Chirp 3: HD Charon)',
  },
  yt_examiner: {
    voice: 'en-GB-Studio-B',
    languageCode: 'en-GB',
    rate: 1.04,
    label: 'Senior Examiner Cut-In (Studio B)',
  },
};

const SEO_MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'youtube_seo_map.json'), 'utf8'));
const RIGHTS_DB = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));
const AMAZON_BOOKS_PATH = path.join(ROOT, 'data', 'amazon_books_catalog.json');
const AMAZON_BOOKS = fs.existsSync(AMAZON_BOOKS_PATH)
  ? (JSON.parse(fs.readFileSync(AMAZON_BOOKS_PATH, 'utf8')).books || {})
  : {};

function getAmazonBridgeLines(unitId, fallbackUnitUrl) {
  const book = AMAZON_BOOKS[unitId];
  if (!book || book.status !== 'live' || !book.url) return '';
  return [
    `📘 Matching A4 1-Min Knowledge & Blurt Revision Book (Amazon UK): ${book.url}`,
    `🎧 Free interactive audio & Blurt app: ${book.unitUrl || fallbackUnitUrl || 'https://historystep.co.uk/'}`,
    '',
  ].join('\n');
}

const PALETTE = {
  bg: '#1A1F2B',
  panel: '#111622',
  examinerBg: '#2A1215',
  examinerPanel: '#1C0C0E',
  text: '#F8F9FA',
  muted: '#94A3B8',
  gold: '#D4AF37',
  brightGold: '#FBBF24',
  crimson: '#991B1B',
  redBright: '#EF4444',
  emerald: '#059669',
  emeraldBright: '#34D399',
  emeraldBg: '#0B241D',
};

const EDGE_VOICE_MAP = {
  yt_teacher_male: { voice: 'en-GB-RyanNeural', rate: '-6%' },
  yt_examiner: { voice: 'en-GB-SoniaNeural', rate: '+4%' },
};

// ---------------------------------------------------------------------------
// HELPERS & STRICT SPEC GATES
// ---------------------------------------------------------------------------

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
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

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
}

function getDuration(mediaPath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mediaPath],
    { encoding: 'utf8' }
  ).trim();
  return parseFloat(out) || 0;
}

function resolvePublicImage(relUrl) {
  const clean = String(relUrl || '').replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) throw new Error(`Missing archival image: ${full}`);
  return full;
}

function lookupStrictPdRights(unitId, relUrl) {
  const base = path.basename(relUrl);
  const allSources = RIGHTS_DB.units?.[unitId]?.sources || [];
  let rec = allSources.find((s) => JSON.stringify(s).includes(base));
  if (!rec) {
    for (const u of Object.values(RIGHTS_DB.units || {})) {
      rec = (u.sources || []).find((s) => JSON.stringify(s).includes(base));
      if (rec) break;
    }
  }
  if (!rec) throw new Error(`Image "${base}" not registered in master_rights_database.json`);
  const rs = String(rec.rights_status || '');
  if (rec.commercial_use_permitted !== true) {
    throw new Error(`Image "${base}" is NOT cleared for commercial use (${rs})`);
  }
  if (/BY-SA/i.test(rs)) {
    throw new Error(`Image "${base}" carries ShareAlike (${rs}) — excluded from v3.2 YouTube`);
  }
  return rec;
}

function assertNoCharterDrift(label, text) {
  if (/\bcharter\b/i.test(String(text || ''))) {
    throw new Error(`Terminology drift detected ("Charter") in ${label}: "${String(text).slice(0, 120)}"`);
  }
}

function scanObjectForCharterDrift(prefix, val) {
  if (typeof val === 'string') {
    assertNoCharterDrift(prefix, val);
  } else if (Array.isArray(val)) {
    val.forEach((v, idx) => scanObjectForCharterDrift(`${prefix}[${idx}]`, v));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (k === 'image' || k === 'id' || k === 'visualMode' || k === 'voiceKey') continue;
      scanObjectForCharterDrift(`${prefix}.${k}`, v);
    }
  }
}

function collectStringFields(val, prefix, out = []) {
  if (typeof val === 'string') {
    out.push({ path: prefix, text: val });
  } else if (Array.isArray(val)) {
    val.forEach((v, idx) => collectStringFields(v, `${prefix}[${idx}]`, out));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (['image', 'id', 'visualMode', 'voiceKey', 'outFolder', 'scoreFile', 'unitId', 'boardMode', 'lockedBoard'].includes(k)) continue;
      collectStringFields(v, `${prefix}.${k}`, out);
    }
  }
  return out;
}

function validateSpecGates(lesson) {
  const boardMode = lesson.boardMode || 'shared_enquiry';
  if (!['shared_enquiry', 'single_board'].includes(boardMode)) {
    throw new Error(`Invalid boardMode "${boardMode}" on "${lesson.id}" (expected shared_enquiry or single_board)`);
  }

  assertNoCharterDrift(`${lesson.id}.examQuestion`, lesson.examQuestion);
  assertNoCharterDrift(`${lesson.id}.headerTitle`, lesson.headerTitle);
  assertNoCharterDrift(`${lesson.id}.youtubeTitle`, lesson.youtubeTitle);
  assertNoCharterDrift(`${lesson.id}.youtubeDescriptionLead`, lesson.youtubeDescriptionLead);
  assertNoCharterDrift(`${lesson.id}.pinnedComment`, lesson.pinnedComment);
  for (const b of lesson.breadcrumbs || []) {
    assertNoCharterDrift(`${lesson.id}.breadcrumb[${b.id}]`, b.label);
  }

  if (boardMode === 'shared_enquiry') {
    const sharedForbidden = [
      { name: 'bracketed mark tariff', re: /\[\s*\d+(?:\/\d+)?\s*marks?\s*\]/i },
      { name: 'hyphenated mark tariff', re: /\b(?:12|16|8)(?:\/(?:12|16|8))?-mark\b/i },
      { name: 'spelled-out mark tariff', re: /\b(?:twelve|sixteen|eight)-mark\b/i },
      { name: 'fraction score', re: /\(\s*\d+(?:[–-]\d+)?\s*\/\s*(?:8|12|16)\s*\)/i },
      { name: 'board-specific Level 1-4', re: /\bLevel\s+(?:[1-4]|One|Two|Three|Four)\b/i },
    ];
    const checkTargets = [
      { path: `${lesson.id}.examQuestion`, text: lesson.examQuestion },
      { path: `${lesson.id}.headerTitle`, text: lesson.headerTitle },
      { path: `${lesson.id}.youtubeTitle`, text: lesson.youtubeTitle },
      { path: `${lesson.id}.youtubeDescriptionLead`, text: lesson.youtubeDescriptionLead },
    ];
    for (const seg of lesson.segments || []) {
      collectStringFields(seg, `${lesson.id}.${seg.id}`, checkTargets);
    }
    for (const item of checkTargets) {
      for (const rule of sharedForbidden) {
        if (rule.re.test(String(item.text || ''))) {
          throw new Error(`Shared-enquiry gate violation (${rule.name}) in ${item.path}: "${item.text}"`);
        }
      }
    }
  } else {
    const locked = lesson.lockedBoard;
    if (!['EDEXCEL', 'AQA', 'OCR_J198'].includes(locked)) {
      throw new Error(`single_board lesson "${lesson.id}" requires lockedBoard in [EDEXCEL, AQA, OCR_J198]`);
    }
    const rivalMap = {
      EDEXCEL: /\b(AQA|OCR)\b/i,
      AQA: /\b(Edexcel|Pearson|OCR)\b/i,
      OCR_J198: /\b(Edexcel|Pearson|AQA)\b/i,
    };
    const rivalRe = rivalMap[locked];
    const singleTargets = [
      { path: `${lesson.id}.mastheadBadge`, text: lesson.mastheadBadge },
      { path: `${lesson.id}.hookBadge`, text: lesson.hookBadge },
      { path: `${lesson.id}.endcardBoard`, text: lesson.endcardBoard },
      { path: `${lesson.id}.youtubeTitle`, text: lesson.youtubeTitle },
      ...(lesson.segments || []).map((s) => ({ path: `${lesson.id}.${s.id}.tag`, text: s.tag })),
    ];
    for (const item of singleTargets) {
      if (item.text && rivalRe.test(item.text)) {
        throw new Error(`single_board (${locked}) rival-board leak in ${item.path}: "${item.text}"`);
      }
    }
  }

  const seenImages = new Map();
  for (const seg of lesson.segments) {
    scanObjectForCharterDrift(`${lesson.id}.${seg.id}`, seg);
    if (seg.image) {
      if (seenImages.has(seg.image)) {
        throw new Error(`Duplicate slide image in "${lesson.id}" (${seg.id}): ${seg.image}`);
      }
      resolvePublicImage(seg.image);
      const rec = lookupStrictPdRights(lesson.unitId, seg.image);
      seenImages.set(seg.image, rec);
    }
    if (!seg.clauses) continue;
    if (seg.clauses.length > 4) {
      throw new Error(`Slide "${lesson.id}.${seg.id}" exceeds max 4 bullets (${seg.clauses.length})`);
    }
    for (const cl of seg.clauses) {
      const wc = String(cl.bullet || '').trim().split(/\s+/).filter(Boolean).length;
      if (wc > 8) {
        throw new Error(`Bullet in "${lesson.id}.${seg.id}" exceeds 8 words (${wc}w): "${cl.bullet}"`);
      }
    }
    const hLines = wrapLines(seg.heading, 20, 2);
    const divY = 260 + hLines.length * 66 - 20;
    const bLens = seg.clauses.map((cl) => wrapLines(cl.bullet, 24, 3).length);
    const totalBLines = bLens.reduce((a, b) => a + b, 0);
    const gap = totalBLines >= 9 ? 20 : 28;
    let cursorY = divY + 60;
    for (const len of bLens) cursorY += len * 50 + gap;
    if (cursorY > 978) {
      throw new Error(`Pre-flight right-panel bullet overflow on "${lesson.id}.${seg.id}" (cursorY=${cursorY} > 978)`);
    }
  }
  if (lesson.thumb?.image) {
    resolvePublicImage(lesson.thumb.image);
    lookupStrictPdRights(lesson.unitId, lesson.thumb.image);
  }
  console.log(`✅ Spec Gates Passed [${lesson.id} | ${boardMode}]: all bullets <= 8 words, <= 4 bullets/slide, 0 "Charter" drift, ${seenImages.size} unique PD/CC-BY-4.0 plates (0 CC BY-SA).`);
  return seenImages;
}

// ---------------------------------------------------------------------------
// TTS SYNTHESIS: GOOGLE CLOUD TTS (CHIRP 3: HD + STUDIO) OR FREE EDGE FALLBACK
// ---------------------------------------------------------------------------

let cachedGcpToken = null;

function resolveGcpAccessToken(forceRefresh = false) {
  if (!forceRefresh && cachedGcpToken) return cachedGcpToken;
  if (!forceRefresh && process.env.GCP_TTS_ACCESS_TOKEN) {
    cachedGcpToken = process.env.GCP_TTS_ACCESS_TOKEN.trim();
    return cachedGcpToken;
  }
  const tok = execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim();
  if (!tok) throw new Error('gcloud auth print-access-token returned an empty token');
  cachedGcpToken = tok;
  return tok;
}

function isTtsCacheValid(rawWav, metaPath, expectedMeta) {
  if (!fs.existsSync(rawWav) || !fs.existsSync(metaPath)) return false;
  try {
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    return (
      meta.text === expectedMeta.text &&
      meta.voice === expectedMeta.voice &&
      meta.rate === expectedMeta.rate &&
      meta.sampleRateHertz === expectedMeta.sampleRateHertz
    );
  } catch {
    return false;
  }
}

async function synthesizeCloudTtsRawWav(voiceCfg, text, outWavPath) {
  let forceRefresh = false;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const token = resolveGcpAccessToken(forceRefresh);
    forceRefresh = false;
    const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Goog-User-Project': GCP_PROJECT_ID,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: { text },
        voice: {
          languageCode: voiceCfg.languageCode,
          name: voiceCfg.voice,
        },
        audioConfig: {
          audioEncoding: 'LINEAR16',
          speakingRate: voiceCfg.rate,
          sampleRateHertz: AUDIO_SAMPLE_RATE,
        },
      }),
    });

    if (res.ok) {
      const json = await res.json();
      if (!json?.audioContent) throw new Error('Empty audioContent payload from Google Cloud TTS');
      const buf = Buffer.from(json.audioContent, 'base64');
      if (buf.length < 44 || buf.subarray(0, 4).toString('ascii') !== 'RIFF') {
        throw new Error(`Invalid LINEAR16 WAV payload from Google Cloud TTS (${buf.length} bytes)`);
      }
      fs.writeFileSync(outWavPath, buf);
      return;
    }

    const errText = await res.text();
    if (res.status === 401 && attempt < 5) {
      console.warn(`  [Cloud TTS Retry ${attempt}/5] HTTP 401 — refreshing gcloud access token...`);
      forceRefresh = true;
      continue;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      const waitMs = 3000 * attempt;
      console.warn(`  [Cloud TTS Retry ${attempt}/5] HTTP ${res.status}, waiting ${waitMs / 1000}s...`);
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }
    throw new Error(`Google Cloud TTS HTTP ${res.status}: ${errText.slice(0, 400)}`);
  }
}

function synthesizeEdgeRawWav(voiceCfg, text, outWavPath) {
  if (!fs.existsSync(VENV_PYTHON)) {
    throw new Error(`Missing Python venv for Edge TTS preview: ${VENV_PYTHON}`);
  }
  const tmpMp3 = outWavPath.replace(/\.wav$/, '.edge.mp3');
  const pyCode = [
    'import asyncio, sys, edge_tts',
    'async def run():',
    '    comm = edge_tts.Communicate(sys.argv[1], sys.argv[2], rate=sys.argv[3])',
    '    await comm.save(sys.argv[4])',
    'asyncio.run(run())',
  ].join('\n');

  execFileSync(VENV_PYTHON, ['-c', pyCode, text, voiceCfg.voice, voiceCfg.rate, tmpMp3], { stdio: 'inherit' });
  runFfmpeg(['-i', tmpMp3, '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', outWavPath]);
  if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
}

function calibrateSpeechWav(rawWav, outWav, spokenText, isLastOnSlide) {
  const trimmedWav = rawWav.replace(/\.raw\.wav$/, '.trim.wav');
  runFfmpeg([
    '-i', rawWav,
    '-af', 'silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.18:stop_threshold=-42dB:stop_silence=0.06',
    '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le',
    trimmedWav,
  ]);
  let speechDur = getDuration(trimmedWav);
  if (speechDur < 0.4) {
    runFfmpeg(['-i', rawWav, '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', trimmedWav]);
    speechDur = getDuration(trimmedWav);
  }
  const words = String(spokenText).trim().split(/\s+/).filter(Boolean).length;
  const rawWpm = (words / speechDur) * 60;

  let tempo = 1.0;
  if (rawWpm < 158) {
    tempo = Math.min(1.18, 166 / Math.max(80, rawWpm));
  } else if (rawWpm > 176) {
    tempo = Math.max(0.84, 168 / rawWpm);
  }

  const padSec = isLastOnSlide ? 0.42 : 0.22;
  const filter = `aformat=sample_fmts=fltp:sample_rates=${AUDIO_SAMPLE_RATE}:channel_layouts=stereo,highpass=f=80,atempo=${tempo.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11,apad=pad_dur=${padSec}`;
  runFfmpeg(['-i', trimmedWav, '-af', filter, '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  const finalDur = getDuration(outWav);
  const effWpm = (words / Math.max(0.4, finalDur - padSec)) * 60;
  if (fs.existsSync(trimmedWav)) fs.unlinkSync(trimmedWav);
  return { words, rawWpm, tempo, finalDur, effWpm };
}

// ---------------------------------------------------------------------------
// SHARED UI CHROME: CREST & PERSISTENT TOP NOTE-TAKING BREADCRUMBS
// ---------------------------------------------------------------------------

function crestMarkup(x, y, scale) {
  return `
  <g transform="translate(${x}, ${y}) scale(${scale})">
    <circle cx="100" cy="100" r="95" fill="#0f172a" stroke="#D4AF37" stroke-width="5"/>
    <g transform="translate(22, 26) scale(0.305)">
      <path d="M256 80 L432 172 L256 264 L80 172 Z" fill="#D4AF37"/>
      <path d="M138 215 L138 305 C138 348 190 375 256 375 C322 375 374 348 374 305 L374 215 L256 274 Z" fill="#ffffff"/>
      <path d="M432 172 L432 312 C432 320 424 326 416 326 C408 326 400 320 400 312 L400 188 Z" fill="#D4AF37"/>
      <circle cx="416" cy="332" r="14" fill="#D4AF37"/>
    </g>
  </g>`;
}

function buildBreadcrumbsSvg(breadcrumbs, activeStep) {
  // Aligns cleanly above the Right Notes Panel (x=1088..1872, total 784px)
  const pillW = 188;
  const gap = 10;
  const startX = 1088;
  return breadcrumbs.map((b) => {
    const idx = b.id - 1;
    const x = startX + idx * (pillW + gap);
    const isActive = b.id === activeStep;
    const isDone = activeStep > 0 && b.id < activeStep;
    const fill = isActive ? '#FBBF24' : isDone ? '#0F2E24' : '#111827';
    const stroke = isActive ? '#FEF3C7' : isDone ? '#34D399' : '#334155';
    const textFill = isActive ? '#0F172A' : isDone ? '#6EE7B7' : '#64748B';
    const prefix = isDone ? '✓ ' : '';
    return `
      <rect x="${x}" y="28" width="${pillW}" height="42" rx="21" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <text x="${x + pillW / 2}" y="54" text-anchor="middle" font-family="Arial, sans-serif" font-size="14.5" font-weight="900" letter-spacing="0.4" fill="${textFill}">${escXml(prefix + b.label)}</text>`;
  }).join('\n');
}

async function buildPhotoInsetBuffer(relUrl, w, h, position = 'centre') {
  const abs = resolvePublicImage(relUrl);
  const meta = await sharp(abs).metadata();
  const srcAspect = (meta.width && meta.height) ? meta.width / meta.height : 1;
  const targetAspect = w / h;

  let imgBuf;
  // Prevent severe portrait/vertical cropping inside ultra-wide inset banners
  if (srcAspect < targetAspect * 0.65) {
    const bgBuf = await sharp(abs)
      .resize(w, h, { fit: 'cover', position: 'centre' })
      .blur(18)
      .modulate({ brightness: 0.38 })
      .png()
      .toBuffer();
    const fgBuf = await sharp(abs)
      .resize(w, Math.max(40, h - 10), {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toBuffer();
    imgBuf = await sharp(bgBuf)
      .composite([{ input: fgBuf, gravity: 'centre' }])
      .png()
      .toBuffer();
  } else {
    imgBuf = await sharp(abs)
      .resize(w, h, { fit: 'cover', position })
      .png()
      .toBuffer();
  }

  // Apply crisp rounded mask
  const maskSvg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${w}" height="${h}" rx="12" ry="12" fill="#ffffff"/></svg>`;
  return sharp(imgBuf)
    .composite([{ input: Buffer.from(maskSvg), blend: 'dest-in' }])
    .png()
    .toBuffer();
}

// ---------------------------------------------------------------------------
// LEFT 55% CAVIGLIOLI DUAL-CODING DIAGRAMS (ZERO RANDOM PHOTO CIRCLES!)
// All coordinates stay strictly inside Left Box (x=48..1056, y=108..944)
// ---------------------------------------------------------------------------

/**
 * 00:00 HOOK: Actual 12-Mark Exam Question FIRST + 3-Pillar Note Map + clean archival banner
 */
function buildHookExamMapSvg(lesson, seg, visibleStep) {
  const stemLines = wrapLines(lesson.examQuestion, 48, 3);
  const stemSvg = stemLines
    .map((line, i) => `<text x="104" y="${252 + i * 44}" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="700" font-style="italic" fill="#FFFFFF">${escXml(line)}</text>`)
    .join('\n');

  const showPillars = visibleStep >= 3;
  const showTrapBanner = visibleStep >= 2;
  const pillars = seg.pillars || [];

  const pillarsSvg = pillars
    .map((p, idx) => {
      const px = 80 + idx * 320;
      const op = showPillars ? 1 : 0.28;
      return `
        <g opacity="${op}">
          <rect x="${px}" y="688" width="304" height="226" rx="16" fill="${p.bg}" stroke="${p.col}" stroke-width="${showPillars ? 3.5 : 2}"/>
          <circle cx="${px + 42}" cy="734" r="22" fill="${p.col}"/>
          <text x="${px + 42}" y="742" text-anchor="middle" font-family="Arial, sans-serif" font-size="23" font-weight="900" fill="#0F172A">${p.num}</text>
          <text x="${px + 78}" y="742" font-family="Arial, sans-serif" font-size="20" font-weight="900" letter-spacing="0.8" fill="#FFFFFF">${escXml(p.title)}</text>
          <line x1="${px + 20}" y1="774" x2="${px + 284}" y2="774" stroke="${p.col}" stroke-opacity="0.4" stroke-width="2"/>
          ${wrapLines(p.sub, 20, 3)
            .map((l, li) => `<text x="${px + 22}" y="${814 + li * 34}" font-family="Arial, sans-serif" font-size="23" font-weight="600" fill="#E2E8F0">${escXml(l)}</text>`)
            .join('\n')}
        </g>`;
    })
    .join('\n');

  const mythBanner = showTrapBanner
    ? `<rect x="80" y="616" width="944" height="50" rx="12" fill="#450A0A" stroke="#EF4444" stroke-width="2"/>
       <text x="552" y="648" text-anchor="middle" font-family="Arial, sans-serif" font-size="18.5" font-weight="900" letter-spacing="0.6" fill="#FECACA">${escXml(seg.mythBannerText)}</text>`
    : `<rect x="80" y="616" width="944" height="50" rx="12" fill="#131C2E" stroke="#334155" stroke-width="2"/>
       <text x="552" y="648" text-anchor="middle" font-family="Arial, sans-serif" font-size="19.5" font-weight="700" fill="#94A3B8">${escXml(seg.preMythBannerText)}</text>`;

  const isSingleBoard = lesson.boardMode === 'single_board';
  const hookBadgeText =
    lesson.hookBadge ||
    (isSingleBoard ? `GCSE EXAM QUESTION  •  ${lesson.lockedBoard}` : 'GCSE KEY ENQUIRY  •  ALL EXAM BOARDS');
  const hookPillW = Math.min(896, Math.max(590, Math.round(hookBadgeText.length * 14 + 72)));
  const hookTextX = Math.round(104 + hookPillW / 2);

  return {
    insetSpec: { x: 80, y: 390, w: 944, h: 204, position: seg.insetPosition || 'centre' },
    svg: `
      <g>
        <rect x="48" y="108" width="1008" height="880" rx="12" fill="#0D1320"/>
        <!-- Top Exam Question / Key Enquiry Card -->
        <rect x="80" y="136" width="944" height="232" rx="18" fill="#182238" stroke="#FBBF24" stroke-width="4"/>
        <rect x="104" y="158" width="${hookPillW}" height="40" rx="20" fill="#991B1B" stroke="#FBBF24" stroke-width="2"/>
        <text x="${hookTextX}" y="185" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" font-weight="900" letter-spacing="1.6" fill="#FEF3C7">${escXml(hookBadgeText)}</text>
        ${stemSvg}

        <!-- Crisp gold frame around archival banner (composited cleanly via sharp) -->
        <rect x="78" y="388" width="948" height="208" rx="14" fill="none" stroke="#D4AF37" stroke-width="3"/>

        ${mythBanner}
        ${pillarsSvg}
      </g>`,
  };
}

/**
 * 4-Step Caviglioli Causal Domino Chain + Right Archival Inset & 12-Mark Link
 */
function buildCaviglioliDominoSvg(seg, visibleStep) {
  const steps = seg.dominoSteps || [];

  const cardX = 76;
  const cardW = 604;
  const cardH = 148;
  const gapY = 26;
  const startY = 226;

  const dominoSvg = steps
    .map((s, idx) => {
      const y = startY + idx * (cardH + gapY);
      const isLit = idx < visibleStep;
      const isCurrent = idx === visibleStep - 1;
      const stroke = isLit ? s.col : '#253145';
      const bg = isLit ? s.fill : '#111827';
      const titleCol = isLit ? '#FFFFFF' : '#64748B';
      const detailCol = isLit ? '#E2E8F0' : '#475569';

      const arrowSvg =
        idx < steps.length - 1
          ? `<line x1="${cardX + 46}" y1="${y + cardH}" x2="${cardX + 46}" y2="${y + cardH + gapY - 6}" stroke="${isLit ? s.col : '#334155'}" stroke-width="5"/>
             <polygon points="${cardX + 46},${y + cardH + gapY} ${cardX + 36},${y + cardH + gapY - 12} ${cardX + 56},${y + cardH + gapY - 12}" fill="${isLit ? s.col : '#334155'}"/>`
          : '';

      return `
        <g>
          <rect x="${cardX}" y="${y}" width="${cardW}" height="${cardH}" rx="16" fill="${bg}" stroke="${stroke}" stroke-width="${isCurrent ? 4.5 : 2.5}"/>
          <circle cx="${cardX + 46}" cy="${y + 44}" r="24" fill="${isLit ? s.col : '#1E293B'}"/>
          <text x="${cardX + 46}" y="${y + 52}" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="900" fill="${isLit ? '#0F172A' : '#64748B'}">${s.num}</text>
          <rect x="${cardX + 86}" y="${y + 24}" width="176" height="30" rx="15" fill="${isLit ? '#0F172A' : '#1E293B'}" stroke="${stroke}" stroke-width="1.5"/>
          <text x="${cardX + 174}" y="${y + 45}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14.5" font-weight="900" letter-spacing="1" fill="${isLit ? s.col : '#64748B'}">${escXml(s.badge)}</text>
          <text x="${cardX + 86}" y="${y + 88}" font-family="Arial, sans-serif" font-size="28" font-weight="800" fill="${titleCol}">${escXml(s.title)}</text>
          <text x="${cardX + 86}" y="${y + 122}" font-family="Arial, sans-serif" font-size="18.5" font-weight="600" fill="${detailCol}">${escXml(s.detail)}</text>
          ${arrowSvg}
        </g>`;
    })
    .join('\n');

  const linkLines = (seg.linkLines || []).slice(0, 4);
  const linkSvg = linkLines
    .map((line, i) => {
      const y = 738 + i * 32 + (i === 3 ? 4 : 0);
      const size = i === 3 ? 22 : 24;
      const weight = i === 3 ? 700 : 800;
      const fill = visibleStep >= 4 ? (i === 3 ? '#FDE68A' : '#FFFFFF') : i === 3 ? '#475569' : '#64748B';
      return `<text x="726" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${escXml(line)}</text>`;
    })
    .join('\n');

  return {
    insetSpec: { x: 706, y: 244, w: 320, h: 256, position: seg.insetPosition || 'centre' },
    svg: `
      <g>
        <rect x="48" y="108" width="1008" height="880" rx="12" fill="#0D1320"/>
        <line x1="48" y1="206" x2="1056" y2="206" stroke="#1E293B" stroke-width="1.5"/>
        <text x="76" y="150" font-family="Arial, sans-serif" font-size="19" font-weight="900" letter-spacing="2.2" fill="#FBBF24">${escXml(seg.diagramEyebrow)}</text>
        <text x="76" y="188" font-family="Arial, sans-serif" font-size="32" font-weight="800" fill="#FFFFFF">${escXml(seg.diagramTitle)}</text>

        ${dominoSvg}

        <!-- Right Archival Evidence Box (clean un-circled photo + caption + instability link) -->
        <rect x="704" y="242" width="324" height="260" rx="14" fill="none" stroke="#D4AF37" stroke-width="3"/>
        <rect x="704" y="514" width="324" height="114" rx="12" fill="#131B2E" stroke="#334155" stroke-width="2"/>
        <text x="722" y="544" font-family="Arial, sans-serif" font-size="15" font-weight="900" letter-spacing="1.2" fill="#FBBF24">ARCHIVE EVIDENCE</text>
        <text x="722" y="576" font-family="Arial, sans-serif" font-size="19" font-weight="700" fill="#E2E8F0">${escXml(seg.insetTitle)}</text>
        <text x="722" y="604" font-family="Arial, sans-serif" font-size="17" font-weight="500" fill="#94A3B8">${escXml(seg.insetMeta)}</text>

        <rect x="704" y="652" width="324" height="244" rx="16" fill="${visibleStep >= 4 ? '#331118' : '#111827'}" stroke="${visibleStep >= 4 ? '#EF4444' : '#334155'}" stroke-width="3"/>
        <text x="726" y="694" font-family="Arial, sans-serif" font-size="16" font-weight="900" letter-spacing="1.4" fill="${visibleStep >= 4 ? '#FCA5A5' : '#64748B'}">${escXml(seg.linkHeading || 'LINK TO KEY ENQUIRY')}</text>
        ${linkSvg}
      </g>`,
  };
}

/**
 * Caviglioli Two-Way Deal / Clash Diagram + Clean Archival Inset & 3 Top Beats
 */
function buildCaviglioliClashSvg(seg, visibleStep) {
  const showBeat1 = visibleStep >= 1;
  const showBeat2 = visibleStep >= 2;
  const showBeat3 = visibleStep >= 3;
  const showClash = visibleStep >= 4;
  const beatFlags = [showBeat1, showBeat2, showBeat3];
  const beatY = [238, 300, 362];
  const beatH = [50, 50, 58];
  const beatTextY = [270, 332, 398];

  const beatsSvg = (seg.topBeats || [])
    .slice(0, 3)
    .map((b, i) => {
      const lit = beatFlags[i];
      return `
        <rect x="456" y="${beatY[i]}" width="550" height="${beatH[i]}" rx="10" fill="${lit ? b.bg : '#0F172A'}" stroke="${lit ? b.stroke : '#1E293B'}" stroke-width="${lit && b.bold ? 3 : 2}"/>
        <text x="476" y="${beatTextY[i]}" font-family="Arial, sans-serif" font-size="21" font-weight="${b.bold ? '900' : '800'}" fill="${lit ? b.col : '#64748B'}">${escXml(b.text)}</text>`;
    })
    .join('\n');

  const lc = seg.leftCard;
  const rc = seg.rightCard;
  const centerLines = seg.centerLabel || ['SECRET', 'DEAL'];

  return {
    insetSpec: { x: 76, y: 222, w: 332, h: 214, position: seg.insetPosition || 'centre' },
    svg: `
      <g>
        <rect x="48" y="108" width="1008" height="880" rx="12" fill="#0D1320"/>
        <line x1="48" y1="206" x2="1056" y2="206" stroke="#1E293B" stroke-width="1.5"/>
        <text x="76" y="150" font-family="Arial, sans-serif" font-size="19" font-weight="900" letter-spacing="2.2" fill="#38BDF8">${escXml(seg.diagramEyebrow)}</text>
        <text x="76" y="188" font-family="Arial, sans-serif" font-size="32" font-weight="800" fill="#FFFFFF">${escXml(seg.diagramTitle)}</text>

        <!-- Top Left: Clean Archival Inset -->
        <rect x="74" y="220" width="336" height="218" rx="14" fill="none" stroke="#D4AF37" stroke-width="3"/>

        <!-- Top Right: 3-Beat Progression Box -->
        <rect x="434" y="220" width="594" height="218" rx="16" fill="#131B2E" stroke="#334155" stroke-width="2.5"/>
        ${beatsSvg}

        <!-- Bottom Half: TWO-WAY CLASH / TRADE-OFF PANEL -->
        <rect x="76" y="464" width="952" height="456" rx="18" fill="${showClash ? '#12192A' : '#0F1522'}" stroke="${showClash ? '#FBBF24' : '#253145'}" stroke-width="${showClash ? 4 : 2}"/>
        <rect x="242" y="482" width="620" height="40" rx="20" fill="${showClash ? '#D97706' : '#1E293B'}"/>
        <text x="552" y="509" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="900" letter-spacing="1.2" fill="${showClash ? '#FFFFFF' : '#64748B'}">${escXml(seg.clashBanner)}</text>

        <!-- Left Party Card -->
        <rect x="104" y="544" width="384" height="252" rx="16" fill="${showClash ? '#0E243B' : '#111827'}" stroke="${showClash ? '#38BDF8' : '#334155'}" stroke-width="3"/>
        <text x="128" y="586" font-family="Arial, sans-serif" font-size="16" font-weight="900" letter-spacing="1.4" fill="${showClash ? '#38BDF8' : '#64748B'}">${escXml(lc.eyebrow)}</text>
        <text x="128" y="624" font-family="Arial, sans-serif" font-size="29" font-weight="800" fill="${showClash ? '#FFFFFF' : '#64748B'}">${escXml(lc.title)}</text>
        <text x="128" y="668" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="${showClash ? '#BAE6FD' : '#475569'}">${escXml(lc.verb)}</text>
        ${(lc.lines || []).slice(0, 3).map((l, i) => `<text x="128" y="${704 + i * 32}" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="${showClash ? '#E2E8F0' : '#475569'}">${escXml(l)}</text>`).join('\n')}

        <!-- Center Exchange Arrows -->
        <text x="552" y="662" text-anchor="middle" font-family="Arial, sans-serif" font-size="52" font-weight="900" fill="${showClash ? '#FBBF24' : '#334155'}">⇄</text>
        <text x="552" y="700" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="900" letter-spacing="1" fill="${showClash ? '#FDE68A' : '#475569'}">${escXml(centerLines[0] || '')}</text>
        <text x="552" y="722" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="900" letter-spacing="1" fill="${showClash ? '#FDE68A' : '#475569'}">${escXml(centerLines[1] || '')}</text>

        <!-- Right Party Card -->
        <rect x="616" y="544" width="384" height="252" rx="16" fill="${showClash ? '#2E1117' : '#111827'}" stroke="${showClash ? '#F87171' : '#334155'}" stroke-width="3"/>
        <text x="640" y="586" font-family="Arial, sans-serif" font-size="16" font-weight="900" letter-spacing="1.4" fill="${showClash ? '#FCA5A5' : '#64748B'}">${escXml(rc.eyebrow)}</text>
        <text x="640" y="624" font-family="Arial, sans-serif" font-size="29" font-weight="800" fill="${showClash ? '#FFFFFF' : '#64748B'}">${escXml(rc.title)}</text>
        <text x="640" y="668" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="${showClash ? '#FECACA' : '#475569'}">${escXml(rc.verb)}</text>
        ${(rc.lines || []).slice(0, 3).map((l, i) => `<text x="640" y="${704 + i * 32}" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="${showClash ? '#E2E8F0' : '#475569'}">${escXml(l)}</text>`).join('\n')}

        <!-- Outcome Bar -->
        <rect x="104" y="822" width="896" height="72" rx="14" fill="${showClash ? '#450A0A' : '#111827'}" stroke="${showClash ? '#EF4444' : '#1E293B'}" stroke-width="2.5"/>
        <text x="552" y="866" text-anchor="middle" font-family="Arial, sans-serif" font-size="18.5" font-weight="900" letter-spacing="0.4" fill="${showClash ? '#FEF2F2' : '#475569'}">${escXml(seg.outcomeBar)}</text>
      </g>`,
  };
}

/**
 * Hero Stat + Context Callout + Clean Archival Inset + Dual Split Comparison Card
 */
function buildCaviglioliStatSplitSvg(seg, visibleStep) {
  const showStat = visibleStep >= 1;
  const showWhy = visibleStep >= 2;
  const showLeft = visibleStep >= 3;
  const showRight = visibleStep >= 4;

  const statFontSize = seg.statFontSize || 80;
  const statY = 286 + Math.round(statFontSize * 0.48);
  const ls = seg.leftSplit;
  const rs = seg.rightSplit;

  return {
    insetSpec: { x: 564, y: 224, w: 460, h: 288, position: seg.insetPosition || 'centre' },
    svg: `
      <g>
        <rect x="48" y="108" width="1008" height="880" rx="12" fill="#0D1320"/>
        <line x1="48" y1="206" x2="1056" y2="206" stroke="#1E293B" stroke-width="1.5"/>
        <text x="76" y="150" font-family="Arial, sans-serif" font-size="19" font-weight="900" letter-spacing="2.2" fill="#34D399">${escXml(seg.diagramEyebrow)}</text>
        <text x="76" y="188" font-family="Arial, sans-serif" font-size="32" font-weight="800" fill="#FFFFFF">${escXml(seg.diagramTitle)}</text>

        <!-- Top Left: Hero Stat Card (Clause 1) + Context Callout (Clause 2) -->
        <rect x="76" y="224" width="462" height="162" rx="16" fill="${showStat ? '#0B2B22' : '#111827'}" stroke="${showStat ? '#34D399' : '#334155'}" stroke-width="3.5"/>
        <text x="96" y="${statY}" font-family="Arial, sans-serif" font-size="${statFontSize}" font-weight="900" fill="${showStat ? '#34D399' : '#475569'}">${escXml(seg.statBig)}</text>
        <text x="306" y="274" font-family="Arial, sans-serif" font-size="20" font-weight="900" fill="${showStat ? '#FFFFFF' : '#64748B'}">${escXml(seg.statTitle)}</text>
        ${(seg.statLines || []).slice(0, 3).map((l, i) => `<text x="306" y="${308 + i * 28}" font-family="Arial, sans-serif" font-size="19" font-weight="600" fill="${showStat ? '#A7F3D0' : '#475569'}">${escXml(l)}</text>`).join('\n')}

        <rect x="76" y="404" width="462" height="110" rx="16" fill="${showWhy ? '#262012' : '#111827'}" stroke="${showWhy ? '#FBBF24' : '#334155'}" stroke-width="3"/>
        <text x="102" y="444" font-family="Arial, sans-serif" font-size="16.5" font-weight="900" letter-spacing="1.2" fill="${showWhy ? '#FBBF24' : '#64748B'}">${escXml(seg.whyTitle)}</text>
        <text x="102" y="482" font-family="Arial, sans-serif" font-size="19.5" font-weight="700" fill="${showWhy ? '#FFFFFF' : '#475569'}">${escXml(seg.whyBody)}</text>

        <!-- Top Right: Clean Un-Circled Archival Inset -->
        <rect x="562" y="222" width="464" height="292" rx="14" fill="none" stroke="#D4AF37" stroke-width="3"/>

        <!-- Bottom: Dual Split Card -->
        <rect x="76" y="544" width="950" height="370" rx="18" fill="#111827" stroke="#334155" stroke-width="2.5"/>
        <text x="551" y="588" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" font-weight="900" letter-spacing="1.8" fill="#FBBF24">${escXml(seg.splitBanner)}</text>

        <!-- Left Split Card -->
        <rect x="104" y="612" width="424" height="272" rx="16" fill="${showLeft ? '#172554' : '#0F172A'}" stroke="${showLeft ? '#60A5FA' : '#1E293B'}" stroke-width="${showLeft ? 4 : 2}"/>
        <rect x="128" y="636" width="248" height="34" rx="17" fill="${showLeft ? '#2563EB' : '#1E293B'}"/>
        <text x="252" y="659" text-anchor="middle" font-family="Arial, sans-serif" font-size="15.5" font-weight="900" fill="#FFFFFF">${escXml(ls.badge)}</text>
        <text x="128" y="714" font-family="Arial, sans-serif" font-size="31" font-weight="800" fill="${showLeft ? '#FFFFFF' : '#64748B'}">${escXml(ls.title)}</text>
        ${(ls.bullets || []).slice(0, 3).map((b, i) => `<text x="128" y="${758 + i * 36}" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="${showLeft ? '#DBEAFE' : '#475569'}">${escXml(b)}</text>`).join('\n')}

        <!-- Balance Icon -->
        <text x="551" y="762" text-anchor="middle" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="${showRight ? '#FBBF24' : '#334155'}">⇄</text>

        <!-- Right Split Card -->
        <rect x="574" y="612" width="424" height="272" rx="16" fill="${showRight ? '#1F2937' : '#0F172A'}" stroke="${showRight ? '#FBBF24' : '#1E293B'}" stroke-width="${showRight ? 4 : 2}"/>
        <rect x="598" y="636" width="268" height="34" rx="17" fill="${showRight ? '#D97706' : '#1E293B'}"/>
        <text x="732" y="659" text-anchor="middle" font-family="Arial, sans-serif" font-size="15.5" font-weight="900" fill="#FFFFFF">${escXml(rs.badge)}</text>
        <text x="598" y="714" font-family="Arial, sans-serif" font-size="31" font-weight="800" fill="${showRight ? '#FFFFFF' : '#64748B'}">${escXml(rs.title)}</text>
        ${(rs.bullets || []).slice(0, 3).map((b, i) => `<text x="598" y="${758 + i * 36}" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="${showRight ? '#FEF3C7' : '#475569'}">${escXml(b)}</text>`).join('\n')}
      </g>`,
  };
}

/**
 * SLIDE 4: Hub Caviglioli Dual-Coding Constitutional Pyramid (Progressive PR splinter + Article 48 bypass)
 */
function buildCaviglioliPyramidSvg(visibleStep) {
  const prActive = visibleStep >= 1;
  const fractureActive = visibleStep >= 2;
  const art48Active = visibleStep >= 3;
  const bypassActive = visibleStep >= 4;

  const topStroke = art48Active ? '#EF4444' : '#334155';
  const topFill = art48Active ? '#3B1117' : '#141B29';
  const midStroke = prActive ? '#FBBF24' : '#334155';
  const midFill = prActive ? '#262012' : '#141B29';
  const baseStroke = '#38BDF8';
  const baseFill = '#0F2238';

  const splinterSvg = fractureActive
    ? `
      <g>
        <rect x="238" y="554" width="580" height="44" rx="10" fill="#18120B" stroke="#FBBF24" stroke-width="2"/>
        <rect x="248" y="562" width="104" height="28" rx="5" fill="#DC2626"/><text x="300" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">SPD</text>
        <rect x="358" y="562" width="80" height="28" rx="5" fill="#2563EB"/><text x="398" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">ZP</text>
        <rect x="444" y="562" width="76" height="28" rx="5" fill="#7C3AED"/><text x="482" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">DDP</text>
        <rect x="526" y="562" width="70" height="28" rx="5" fill="#D97706"/><text x="561" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">DVP</text>
        <rect x="602" y="562" width="78" height="28" rx="5" fill="#475569"/><text x="641" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">DNVP</text>
        <rect x="686" y="562" width="60" height="28" rx="5" fill="#991B1B"/><text x="716" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">KPD</text>
        <rect x="752" y="562" width="56" height="28" rx="5" fill="#64748B"/><text x="780" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="800" fill="#FFFFFF">+20</text>
      </g>
      <rect x="238" y="610" width="580" height="36" rx="18" fill="#FBBF24"/>
      <text x="528" y="634" text-anchor="middle" font-family="Arial, sans-serif" font-size="16.5" font-weight="900" letter-spacing="0.8" fill="#0F172A">NO SINGLE MAJORITY → COLLAPSING COALITIONS</text>
    `
    : `<text x="528" y="576" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#CBD5E1">1 seat per 60,000 votes → dozens of rival parties</text>`;

  const bypassSvg = bypassActive
    ? `
      <g>
        <path d="M 832 330 L 952 330 L 952 762 L 906 762" fill="none" stroke="#EF4444" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="890,762 914,746 914,778" fill="#EF4444"/>
        <rect x="868" y="458" width="166" height="148" rx="14" fill="#7F1D1D" stroke="#FCA5A5" stroke-width="3"/>
        <text x="951" y="494" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="900" fill="#FEF2F2">ARTICLE 48</text>
        <text x="951" y="524" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#FDE68A">BYPASSES</text>
        <text x="951" y="552" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#FDE68A">REICHSTAG</text>
        <text x="951" y="584" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#FECACA">Rule by Decree</text>
      </g>
    `
    : '';

  return {
    insetSpec: null,
    svg: `
      <g>
        <rect x="48" y="108" width="1008" height="880" rx="12" fill="#0D1320"/>
        <line x1="48" y1="218" x2="1056" y2="218" stroke="#1E293B" stroke-width="1.5"/>

        <text x="84" y="156" font-family="Arial, sans-serif" font-size="20" font-weight="900" letter-spacing="2.4" fill="#FBBF24">CONSTITUTIONAL HIERARCHY  •  AUGUST 1919</text>
        <text x="84" y="198" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#FFFFFF">How Two Built-In Clauses Undermined Democracy</text>

        <path d="M 136 790 L 136 330 L 234 330" fill="none" stroke="#38BDF8" stroke-width="5" stroke-dasharray="10 7"/>
        <polygon points="248,330 226,318 226,342" fill="#38BDF8"/>
        <rect x="68" y="492" width="132" height="96" rx="12" fill="#0C2438" stroke="#38BDF8" stroke-width="2"/>
        <text x="134" y="528" text-anchor="middle" font-family="Arial, sans-serif" font-size="16.5" font-weight="800" fill="#BAE6FD">UNIVERSAL</text>
        <text x="134" y="552" text-anchor="middle" font-family="Arial, sans-serif" font-size="16.5" font-weight="800" fill="#BAE6FD">VOTES FLOW</text>
        <text x="134" y="576" text-anchor="middle" font-family="Arial, sans-serif" font-size="16.5" font-weight="800" fill="#38BDF8">UPWARD ↑</text>

        <rect x="256" y="248" width="568" height="162" rx="18" fill="${topFill}" stroke="${topStroke}" stroke-width="${art48Active ? 5 : 3}"/>
        <rect x="282" y="268" width="268" height="34" rx="17" fill="${art48Active ? '#DC2626' : '#334155'}"/>
        <text x="416" y="291" text-anchor="middle" font-family="Arial, sans-serif" font-size="16.5" font-weight="900" letter-spacing="1.1" fill="#FFFFFF">FLAW 2: ARTICLE 48</text>
        <text x="282" y="344" font-family="Arial, sans-serif" font-size="33" font-weight="800" fill="${art48Active ? '#FFFFFF' : '#94A3B8'}">Reich President (7-Year Term)</text>
        <text x="282" y="384" font-family="Arial, sans-serif" font-size="20" font-weight="600" fill="${art48Active ? '#FECACA' : '#64748B'}">Directly elected; emergency decree powers in crises</text>

        <line x1="528" y1="410" x2="528" y2="446" stroke="#64748B" stroke-width="4"/>

        <rect x="212" y="448" width="632" height="214" rx="18" fill="${midFill}" stroke="${midStroke}" stroke-width="${prActive ? 5 : 3}"/>
        <rect x="238" y="468" width="468" height="34" rx="17" fill="${prActive ? '#D97706' : '#334155'}"/>
        <text x="472" y="491" text-anchor="middle" font-family="Arial, sans-serif" font-size="16.5" font-weight="900" letter-spacing="1" fill="#FFFFFF">FLAW 1: PROPORTIONAL REPRESENTATION</text>
        <text x="238" y="538" font-family="Arial, sans-serif" font-size="31" font-weight="800" fill="${prActive ? '#FFFFFF' : '#94A3B8'}">Reichstag Deputies &amp; Coalitions</text>
        ${splinterSvg}

        <line x1="528" y1="662" x2="528" y2="700" stroke="#38BDF8" stroke-width="4"/>

        <rect x="170" y="702" width="716" height="148" rx="18" fill="${baseFill}" stroke="${baseStroke}" stroke-width="3"/>
        <rect x="198" y="722" width="256" height="32" rx="16" fill="#0284C7"/>
        <text x="326" y="744" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="900" letter-spacing="1.1" fill="#FFFFFF">UNIVERSAL SUFFRAGE</text>
        <text x="198" y="792" font-family="Arial, sans-serif" font-size="31" font-weight="800" fill="#FFFFFF">All German Citizens Aged 20 &amp; Over</text>
        <text x="198" y="828" font-family="Arial, sans-serif" font-size="20.5" font-weight="600" fill="#BAE6FD">Equal men &amp; women’s vote • secret ballot • guaranteed rights</text>

        ${bypassSvg}
      </g>`,
  };
}

/**
 * SLIDE 5: Full-Circle Grade 4 Trap vs Grade 9 Upgrade Mark-Scheme Diagnostic Card
 */
function buildGradeCompareSvg(lesson, seg, visibleStep) {
  const showG4 = visibleStep >= 1;
  const showG9P1 = visibleStep >= 2;
  const showG9P2 = visibleStep >= 3;
  const isSingleBoard = lesson.boardMode === 'single_board';
  const bannerLabel =
    lesson.examinerBannerLabel ||
    (isSingleBoard ? 'ANSWERING TODAY’S EXAM QUESTION' : 'ANSWERING TODAY’S KEY ENQUIRY');
  const g4PillLabel = isSingleBoard ? '✕  GRADE 4 TRAP (LEVEL 2)' : '✕  GRADE 4 TRAP (DESCRIPTION)';
  const g9PillLabel = isSingleBoard ? '✓  GRADE 9 UPGRADE (LEVEL 4)' : '✓  GRADE 9 UPGRADE (ANALYSIS)';

  const stemLines = wrapLines(seg.examStem, 54, 2);
  const stemSvg = stemLines
    .map((line, i) => `<text x="104" y="${238 + i * 38}" font-family="Georgia, 'Times New Roman', serif" font-size="29" font-weight="700" font-style="italic" fill="#FEF3C7">${escXml(line)}</text>`)
    .join('\n');

  const g4Lines = wrapLines(`“${seg.grade4Text}”`, 50, 3);
  const g4Svg = g4Lines
    .map((line, i) => `<text x="108" y="${418 + i * 38}" font-family="Arial, sans-serif" font-size="28" font-weight="600" fill="#FECACA">${escXml(line)}</text>`)
    .join('\n');

  const g9Text = showG9P2 ? `“${seg.grade9Part1} ${seg.grade9Part2}”` : `“${seg.grade9Part1} …”`;
  const g9Lines = wrapLines(g9Text, 49, 4);
  const g9Svg = g9Lines
    .map((line, i) => `<text x="108" y="${688 + i * 38}" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#ECFDF5">${escXml(line)}</text>`)
    .join('\n');

  return {
    insetSpec: null,
    svg: `
      <g>
        <rect x="48" y="108" width="1008" height="880" rx="12" fill="#160A0D"/>

        <rect x="80" y="136" width="944" height="162" rx="16" fill="#231216" stroke="#D4AF37" stroke-width="2.5"/>
        <rect x="104" y="156" width="564" height="36" rx="18" fill="#991B1B" stroke="#FBBF24" stroke-width="1.5"/>
        <text x="386" y="180" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="900" letter-spacing="1.6" fill="#FEF3C7">${escXml(bannerLabel)}</text>
        ${stemSvg}

        <g opacity="${showG4 ? 1 : 0.25}">
          <rect x="80" y="318" width="944" height="244" rx="18" fill="#2B0E14" stroke="#EF4444" stroke-width="4"/>
          <rect x="108" y="338" width="420" height="38" rx="19" fill="#DC2626"/>
          <text x="318" y="364" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" font-weight="900" letter-spacing="1.4" fill="#FFFFFF">${escXml(g4PillLabel)}</text>
          ${g4Svg}
          <rect x="108" y="506" width="888" height="40" rx="10" fill="#450A0A" stroke="#EF4444" stroke-width="1.5"/>
          <text x="552" y="533" text-anchor="middle" font-family="Arial, sans-serif" font-size="19.5" font-weight="900" letter-spacing="1" fill="#FCA5A5">✕  ${escXml(seg.grade4Verdict)}</text>
        </g>

        <g opacity="${showG9P1 ? 1 : 0.16}">
          <rect x="80" y="582" width="944" height="340" rx="18" fill="#09241B" stroke="${showG9P1 ? '#34D399' : '#1E3A32'}" stroke-width="4"/>
          <rect x="108" y="606" width="450" height="40" rx="20" fill="#059669"/>
          <text x="333" y="633" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="900" letter-spacing="1.4" fill="#FFFFFF">${escXml(g9PillLabel)}</text>
          ${showG9P1 ? g9Svg : `<text x="108" y="704" font-family="Arial, sans-serif" font-size="26" font-weight="600" fill="#6EE7B7">Watch how to turn description into Grade 9 analysis…</text>`}
          ${showG9P2
            ? `<rect x="108" y="858" width="888" height="44" rx="10" fill="#064E3B" stroke="#34D399" stroke-width="2"/>
               <text x="552" y="887" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="900" letter-spacing="1" fill="#A7F3D0">✓  ${escXml(seg.grade9Verdict)}</text>`
            : ''}
        </g>
      </g>`,
  };
}

/**
 * Renders a complete 1920x1080 V3.2 split-screen frame (Caviglioli diagram + optional clean archival inset + Right Notes Panel).
 */
async function renderSplitFramePng({ lesson, seo, seg, visibleBulletCount, progressPct, outPng }) {
  const W = 1920;
  const H = 1080;
  const isExaminer = seg.kind === 'examiner';
  const bg = isExaminer ? PALETTE.examinerBg : PALETTE.bg;
  const panelBg = isExaminer ? PALETTE.examinerPanel : PALETTE.panel;
  const accent = isExaminer ? '#FBBF24' : PALETTE.gold;
  const pillBg = isExaminer ? '#991B1B' : '#1E293B';

  const headingLines = wrapLines(seg.heading, 20, 2);
  const headingSvg = headingLines
    .map(
      (line, i) =>
        `<text x="1124" y="${260 + i * 66}" font-family="Arial, 'Segoe UI', sans-serif" font-size="60" font-weight="800" fill="${PALETTE.text}">${escXml(line)}</text>`
    )
    .join('\n');

  const divY = 260 + headingLines.length * 66 - 20;

  const bulletSpecs = [];
  let totalBulletLines = 0;
  for (let i = 0; i < Math.min(visibleBulletCount, seg.clauses.length); i++) {
    const bLines = wrapLines(seg.clauses[i].bullet, 24, 3);
    bulletSpecs.push({ idx: i, lines: bLines });
    totalBulletLines += bLines.length;
  }

  const lineStep = 50;
  const bulletGap = totalBulletLines >= 9 ? 20 : 28;
  let bulletCursorY = divY + 60;
  const bulletsSvgParts = [];

  for (const bs of bulletSpecs) {
    const isLatest = bs.idx === visibleBulletCount - 1;
    const bulletFill = isLatest ? '#FFFFFF' : '#CBD5E1';
    const dotFill = isLatest ? '#FBBF24' : '#64748B';

    bulletsSvgParts.push(`<circle cx="1138" cy="${bulletCursorY - 14}" r="9" fill="${dotFill}"/>`);
    bs.lines.forEach((line, li) => {
      bulletsSvgParts.push(
        `<text x="1166" y="${bulletCursorY + li * lineStep}" font-family="Arial, 'Segoe UI', sans-serif" font-size="45" font-weight="${isLatest ? '700' : '600'}" fill="${bulletFill}">${escXml(line)}</text>`
      );
    });
    bulletCursorY += bs.lines.length * lineStep + bulletGap;
  }

  if (bulletCursorY > 978) {
    throw new Error(`Right-panel bullet overflow on "${seg.id}" (cursorY=${bulletCursorY} > 978)`);
  }

  const barW = Math.max(24, Math.round(W * Math.min(1, Math.max(0, progressPct))));

  let leftSpec = { insetSpec: null, svg: '' };
  if (seg.visualMode === 'hook_exam_map') leftSpec = buildHookExamMapSvg(lesson, seg, visibleBulletCount);
  else if (seg.visualMode === 'caviglioli_domino') leftSpec = buildCaviglioliDominoSvg(seg, visibleBulletCount);
  else if (seg.visualMode === 'caviglioli_clash') leftSpec = buildCaviglioliClashSvg(seg, visibleBulletCount);
  else if (seg.visualMode === 'caviglioli_stat_split' || seg.visualMode === 'caviglioli_constitution') {
    leftSpec = buildCaviglioliStatSplitSvg(seg, visibleBulletCount);
  } else if (seg.visualMode === 'caviglioli_pyramid') leftSpec = buildCaviglioliPyramidSvg(visibleBulletCount);
  else if (seg.visualMode === 'grade_compare') leftSpec = buildGradeCompareSvg(lesson, seg, visibleBulletCount);

  const tagText = String(seg.tag || '');
  const tagPillW = Math.min(712, Math.max(360, Math.round(tagText.length * 15.5 + 64)));
  const tagTextX = Math.round(1124 + tagPillW / 2);

  const baseSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="${bg}"/>

    <!-- Top header + persistent 4-step note-taking breadcrumbs -->
    ${crestMarkup(36, 12, 0.36)}
    <text x="122" y="42" font-family="Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="2.4" fill="${accent}">${escXml(lesson.mastheadBadge || seo.boardBadge)}</text>
    <text x="122" y="78" font-family="Arial, sans-serif" font-size="27" font-weight="700" fill="${PALETTE.text}">${escXml(lesson.headerTitle)}</text>
    ${buildBreadcrumbsSvg(lesson.breadcrumbs, seg.crumbStep || 0)}
    <rect x="0" y="96" width="${W}" height="2" fill="${accent}" fill-opacity="0.5"/>

    <!-- Left 55% Caviglioli Diagram -->
    ${leftSpec.svg}

    <!-- Credit strip along bottom of Left Frame -->
    <rect x="48" y="944" width="1008" height="44" fill="#090D16" fill-opacity="0.9"/>
    <text x="66" y="973" font-family="Arial, sans-serif" font-size="20" font-weight="600" fill="#CBD5E1">${escXml(seg.credit || '')}</text>

    <!-- Hollow gold frame border around Left 55% Visual Window -->
    <rect x="48" y="108" width="1008" height="880" rx="12" fill="none" stroke="${accent}" stroke-width="4"/>

    <!-- 45% Right Notes Panel -->
    <rect x="1088" y="108" width="784" height="880" rx="16" fill="${panelBg}" stroke="${isExaminer ? '#FBBF24' : '#334155'}" stroke-width="3"/>

    <!-- Note Heading Tag Pill -->
    <rect x="1124" y="136" width="${tagPillW}" height="48" rx="24" fill="${pillBg}" stroke="${accent}" stroke-width="2"/>
    <text x="${tagTextX}" y="169" text-anchor="middle" font-family="Arial, sans-serif" font-size="22.5" font-weight="800" letter-spacing="1.6" fill="#FEF3C7">${escXml(tagText)}</text>

    ${headingSvg}
    <rect x="1124" y="${divY}" width="712" height="4" rx="2" fill="${accent}" fill-opacity="0.75"/>
    ${bulletsSvgParts.join('\n')}

    <!-- Bottom footer & progress bar -->
    <text x="48" y="1032" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="${PALETTE.muted}">${escXml(seg.noteSectionLabel || 'PAUSE TO COPY REVISION NOTES')}  •  historystep.co.uk</text>
    <rect x="0" y="1070" width="${W}" height="10" fill="#090E1C"/>
    <rect x="0" y="1070" width="${barW}" height="10" fill="${accent}"/>
  </svg>`;

  if (leftSpec.insetSpec && seg.image) {
    const { x, y, w, h, position } = leftSpec.insetSpec;
    const insetBuf = await buildPhotoInsetBuffer(seg.image, w, h, position || 'centre');
    await sharp(Buffer.from(baseSvg))
      .composite([{ input: insetBuf, left: x, top: y }])
      .png({ compressionLevel: 6 })
      .toFile(outPng);
  } else {
    await sharp(Buffer.from(baseSvg)).png({ compressionLevel: 6 }).toFile(outPng);
  }
}

function encodeStaticFadeSegment(frames, outMp4, fadeSec = 0.25) {
  if (!frames.length) return;
  if (frames.length === 1 || fadeSec <= 0) {
    runFfmpeg([
      '-loop', '1', '-framerate', '30', '-t', frames[0].dur.toFixed(3), '-i', frames[0].png,
      '-vf', 'format=yuv420p',
      '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
      '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '20', '-an',
      outMp4,
    ]);
    return;
  }

  const args = [];
  for (let i = 0; i < frames.length; i++) {
    const isLast = i === frames.length - 1;
    const fDur = Math.min(fadeSec, frames[i].dur * 0.35, !isLast ? frames[i + 1].dur * 0.35 : fadeSec);
    const inDur = isLast ? frames[i].dur : frames[i].dur + fDur;
    args.push('-loop', '1', '-framerate', '30', '-t', inDur.toFixed(3), '-i', frames[i].png);
  }

  const filterParts = [];
  let accOffset = 0;
  let prevLabel = '[0:v]';
  for (let i = 1; i < frames.length; i++) {
    const fDur = Math.min(fadeSec, frames[i - 1].dur * 0.35, frames[i].dur * 0.35);
    accOffset += frames[i - 1].dur;
    const outLabel = i === frames.length - 1 ? '[vout]' : `[x${i}]`;
    filterParts.push(`${prevLabel}[${i}:v]xfade=transition=fade:duration=${fDur.toFixed(3)}:offset=${accOffset.toFixed(3)}${outLabel}`);
    prevLabel = outLabel;
  }

  args.push(
    '-filter_complex', filterParts.join(';') + ';[vout]format=yuv420p[vf]',
    '-map', '[vf]',
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '20', '-an',
    outMp4
  );
  runFfmpeg(args);
}

async function renderRecallPng({ question, countNum, outPng }) {
  const W = 1920;
  const H = 1080;
  const qLines = wrapLines(question, 34, 4);
  const qStartY = 390;
  const qSvg = qLines
    .map((line, i) => `<text x="960" y="${qStartY + i * 74}" text-anchor="middle" font-family="Arial, sans-serif" font-size="60" font-weight="800" fill="${PALETTE.text}">${escXml(line)}</text>`)
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#090D16"/>
    <rect x="96" y="88" width="1728" height="904" rx="28" fill="${PALETTE.panel}" stroke="${PALETTE.brightGold}" stroke-width="5"/>
    <rect x="610" y="146" width="700" height="62" rx="31" fill="${PALETTE.crimson}" stroke="${PALETTE.brightGold}" stroke-width="2.5"/>
    <text x="960" y="187" text-anchor="middle" font-family="Arial, sans-serif" font-size="27" font-weight="900" letter-spacing="3" fill="#FEF3C7">5-SECOND ACTIVE RECALL CHECK</text>
    <text x="960" y="272" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="600" fill="#FDE68A">Blurt both answers aloud or jot them down before zero!</text>
    ${qSvg}
    <circle cx="960" cy="805" r="96" fill="${PALETTE.brightGold}"/>
    <text x="960" y="843" text-anchor="middle" font-family="Arial, sans-serif" font-size="112" font-weight="900" fill="#0F172A">${countNum}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPng);
}

async function renderAnswerPng({ answer, feedback, unitUrl, outPng }) {
  const W = 1920;
  const H = 1080;
  const displayUrl = String(unitUrl || 'https://historystep.co.uk/').replace(/^https?:\/\//, '');
  const ansLines = wrapLines(answer, 32, 2);
  const fbLines = wrapLines(feedback, 42, 3);
  const ansSvg = ansLines
    .map((line, i) => `<text x="960" y="${415 + i * 74}" text-anchor="middle" font-family="Arial, sans-serif" font-size="60" font-weight="800" fill="#FEF3C7">${escXml(line)}</text>`)
    .join('\n');
  const fbSvg = fbLines
    .map((line, i) => `<text x="960" y="${635 + i * 58}" text-anchor="middle" font-family="Arial, sans-serif" font-size="45" font-weight="600" fill="#E2E8F0">${escXml(line)}</text>`)
    .join('\n');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#090D16"/>
    <rect x="96" y="88" width="1728" height="904" rx="28" fill="${PALETTE.emeraldBg}" stroke="#34D399" stroke-width="5"/>
    <rect x="650" y="156" width="620" height="62" rx="31" fill="${PALETTE.emerald}"/>
    <text x="960" y="197" text-anchor="middle" font-family="Arial, sans-serif" font-size="27" font-weight="900" letter-spacing="3" fill="#FFFFFF">MODEL EXAM ANSWER</text>
    ${ansSvg}
    <rect x="260" y="546" width="1400" height="4" fill="#34D399" fill-opacity="0.45"/>
    ${fbSvg}
    <text x="960" y="922" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#6EE7B7">20-Question Quizzes &amp; Studio Audio at ${escXml(displayUrl)}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPng);
}

async function renderEndCardPng(lesson, seo, outPng) {
  const W = 1920;
  const H = 1080;
  const displayUrl = String(seo?.unitUrl || 'https://historystep.co.uk/').replace(/^https?:\/\//, '');
  const endcardSub = lesson.endcardSub || 'Full quizzes, primary sources & studio audio';
  const endcardBoard = lesson.endcardBoard || 'GCSE Edexcel & AQA Course';
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="${PALETTE.bg}"/>
    <rect x="110" y="84" width="1700" height="912" rx="28" fill="${PALETTE.panel}" stroke="${PALETTE.gold}" stroke-width="4"/>
    ${crestMarkup(888, 128, 0.72)}
    <text x="960" y="336" text-anchor="middle" font-family="Arial, sans-serif" font-size="56" font-weight="800" fill="#FFFFFF">HistoryStep</text>
    <text x="960" y="394" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="600" fill="#CBD5E1">${escXml(endcardSub)}</text>
    <rect x="520" y="426" width="880" height="72" rx="36" fill="${PALETTE.brightGold}"/>
    <text x="960" y="473" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="900" fill="#0F172A">${escXml(displayUrl)}</text>

    <rect x="220" y="556" width="600" height="320" rx="22" fill="#1E293B" fill-opacity="0.45" stroke="${PALETTE.gold}" stroke-width="2.5" stroke-dasharray="14 10"/>
    <text x="520" y="708" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="800" fill="#FDE68A">${escXml(lesson.nextCardTitle)}</text>
    <text x="520" y="748" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="500" fill="#94A3B8">${escXml(lesson.nextCardSub)}</text>

    <rect x="1100" y="556" width="600" height="320" rx="22" fill="#1E293B" fill-opacity="0.45" stroke="${PALETTE.gold}" stroke-width="2.5" stroke-dasharray="14 10"/>
    <text x="1400" y="708" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="800" fill="#FDE68A">SUBSCRIBE &amp; REVISE</text>
    <text x="1400" y="748" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="500" fill="#94A3B8">${escXml(endcardBoard)}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toFile(outPng);
}

async function renderV3Thumbnail(thumb, outPath, squintPath) {
  const W = 1280;
  const H = 720;
  const heroPath = resolvePublicImage(thumb.image);

  const badgeStr = String(thumb.badge || 'IN 3 MINS');
  const badgeFont = badgeStr.length >= 10 ? 96 : 122;
  const badgeY = badgeStr.length >= 10 ? 610 : 620;

  const rightHero = await sharp(heroPath)
    .resize(W, H, { fit: 'cover', position: thumb.position || 'right' })
    .modulate({ brightness: 1.06, saturation: 1.08 })
    .png()
    .toBuffer();

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="v3ThGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#0B0F19" stop-opacity="0.98"/>
        <stop offset="46%" stop-color="#111827" stop-opacity="0.92"/>
        <stop offset="72%" stop-color="#111827" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#111827" stop-opacity="0.06"/>
      </linearGradient>
      <filter id="v3Shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000000" flood-opacity="0.95"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#v3ThGrad)"/>
    <rect x="14" y="14" width="1252" height="692" rx="16" fill="none" stroke="#FBBF24" stroke-width="8"/>

    <rect x="48" y="48" width="380" height="58" rx="10" fill="#991B1B" stroke="#FBBF24" stroke-width="3"/>
    <text x="238" y="87" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="28" font-weight="900" letter-spacing="1.5" fill="#FFFFFF">GCSE HISTORY 2027</text>

    <g filter="url(#v3Shadow)">
      <text x="48" y="302" font-family="Impact, Arial Black, sans-serif" font-size="136" font-weight="900" letter-spacing="1" fill="#FFFFFF" stroke="#000000" stroke-width="5" paint-order="stroke">${escXml(thumb.line1)}</text>
      <text x="48" y="454" font-family="Impact, Arial Black, sans-serif" font-size="136" font-weight="900" letter-spacing="1" fill="#FFFFFF" stroke="#000000" stroke-width="5" paint-order="stroke">${escXml(thumb.line2)}</text>
      <rect x="48" y="502" width="486" height="148" rx="16" fill="#FBBF24" stroke="#000000" stroke-width="4"/>
      <text x="291" y="${badgeY}" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="${badgeFont}" font-weight="900" letter-spacing="2" fill="#090D16">${escXml(badgeStr)}</text>
    </g>
  </svg>`;

  await sharp(rightHero)
    .composite([{ input: Buffer.from(svg), left: 0, top: 0 }])
    .png({ compressionLevel: 8 })
    .toFile(outPath);

  await sharp(outPath)
    .resize(168, 94)
    .png()
    .toFile(squintPath);
}

// ---------------------------------------------------------------------------
// SRT & SOUND EFFECTS HELPERS
// ---------------------------------------------------------------------------

function formatSrtTime(sec) {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(msTotal / 3600000);
  const m = Math.floor((msTotal % 3600000) / 60000);
  const s = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function wrapAllLines(text, maxChars = 42) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function splitCueForSrt(cue, maxCharsPerLine = 42, maxLinesPerCue = 2) {
  const fullLines = wrapAllLines(cue.text, maxCharsPerLine);
  if (fullLines.length <= maxLinesPerCue) {
    return [{ start: cue.start, end: cue.end, text: fullLines.join('\n') }];
  }

  const words = String(cue.text || '').trim().split(/\s+/).filter(Boolean);
  const chunkCount = Math.ceil(fullLines.length / maxLinesPerCue);
  const targetChars = Math.ceil(String(cue.text || '').length / chunkCount);
  const chunks = [];
  let curWords = [];

  for (let i = 0; i < words.length; i++) {
    curWords.push(words[i]);
    const curStr = curWords.join(' ');
    const remainingChunks = chunkCount - chunks.length;
    const remainingWords = words.length - 1 - i;
    const wrappedLen = wrapAllLines(curStr, maxCharsPerLine).length;
    if (wrappedLen > maxLinesPerCue && curWords.length > 1) {
      const popped = curWords.pop();
      chunks.push(curWords.join(' '));
      curWords = [popped];
    } else if (
      remainingChunks > 1 &&
      remainingWords >= remainingChunks - 1 &&
      curStr.length >= targetChars &&
      wrappedLen <= maxLinesPerCue
    ) {
      chunks.push(curStr);
      curWords = [];
    }
  }

  if (curWords.length) {
    const tailLines = wrapAllLines(curWords.join(' '), maxCharsPerLine);
    for (let k = 0; k < tailLines.length; k += maxLinesPerCue) {
      chunks.push(tailLines.slice(k, k + maxLinesPerCue).join(' '));
    }
  }

  const totalChars = chunks.reduce((s, ch) => s + Math.max(1, ch.length), 0);
  const span = Math.max(0.4, cue.end - cue.start);
  const out = [];
  let cursor = cue.start;
  for (let idx = 0; idx < chunks.length; idx++) {
    const ch = chunks[idx];
    const dur = idx === chunks.length - 1 ? cue.end - cursor : span * (Math.max(1, ch.length) / totalChars);
    const end = idx === chunks.length - 1 ? cue.end : Math.min(cue.end - 0.05, cursor + dur);
    out.push({
      start: cursor,
      end,
      text: wrapAllLines(ch, maxCharsPerLine).join('\n'),
    });
    cursor = end + 0.02;
  }
  return out;
}

function buildSrtText(cues) {
  const expanded = cues.flatMap((c) => splitCueForSrt(c, 42, 2));
  return expanded
    .map((c, idx) => `${idx + 1}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${c.text}\n`)
    .join('\n');
}

function verifySrtVerbatim(srtText, cues) {
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const expected = norm(cues.map((c) => c.text).join(' '));
  const actual = norm(
    srtText
      .split(/\r?\n/)
      .filter((line) => line.trim() !== '' && !/^\d+$/.test(line.trim()) && !/^\d{2}:\d{2}:\d{2},\d{3}\s+-->/.test(line.trim()))
      .join(' ')
  );
  if (actual !== expected) {
    throw new Error(`SRT verbatim verification failed!\nExpected: ${expected.slice(0, 140)}...\nActual:   ${actual.slice(0, 140)}...`);
  }
}

function buildTickWav(outPath) {
  runFfmpeg([
    '-f', 'lavfi', '-i', `anullsrc=channel_layout=stereo:sample_rate=${AUDIO_SAMPLE_RATE}`,
    '-filter_complex',
    [
      'sine=f=1000:d=0.04,volume=0.08,afade=t=out:st=0.01:d=0.03[t0]',
      '[t0]asplit=5[a0][a1][a2][a3][a4]',
      '[a1]adelay=1000|1000[d1]',
      '[a2]adelay=2000|2000[d2]',
      '[a3]adelay=3000|3000[d3]',
      '[a4]adelay=4000|4000[d4]',
      '[0:a][a0][d1][d2][d3][d4]amix=inputs=6:duration=first:normalize=0',
    ].join(';'),
    '-t', '5.000', '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', outPath,
  ]);
}

function buildRevealChimeWav(outPath, durSec = 4.0) {
  runFfmpeg([
    '-f', 'lavfi', '-i', `anullsrc=channel_layout=stereo:sample_rate=${AUDIO_SAMPLE_RATE}`,
    '-filter_complex',
    'sine=f=523.25:d=0.6,volume=0.08,afade=t=in:ss=0:d=0.02,afade=t=out:st=0.1:d=0.5[c1];sine=f=659.25:d=0.6,volume=0.07,adelay=100|100,afade=t=out:st=0.15:d=0.45[c2];[0:a][c1][c2]amix=inputs=3:duration=first:normalize=0',
    '-t', durSec.toFixed(3), '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', outPath,
  ]);
}

function buildExaminerCueWav(outPath, durSec = 0.65) {
  // Subtle crisp two-tone attention cue (0.35s) followed by 0.30s clean silence before Examiner cuts in
  runFfmpeg([
    '-f', 'lavfi', '-i', `anullsrc=channel_layout=stereo:sample_rate=${AUDIO_SAMPLE_RATE}`,
    '-filter_complex',
    'sine=f=440:d=0.22,volume=0.06,afade=t=in:ss=0:d=0.015,afade=t=out:st=0.05:d=0.17[s1];sine=f=659.25:d=0.24,volume=0.055,adelay=110|110,afade=t=in:ss=0:d=0.015,afade=t=out:st=0.06:d=0.18[s2];[0:a][s1][s2]amix=inputs=3:duration=first:normalize=0',
    '-t', durSec.toFixed(3), '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', outPath,
  ]);
}

function buildSilenceWav(outPath, durSec) {
  runFfmpeg([
    '-f', 'lavfi', '-i', `anullsrc=channel_layout=stereo:sample_rate=${AUDIO_SAMPLE_RATE}`,
    '-t', durSec.toFixed(3), '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', outPath,
  ]);
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------

async function renderLesson(lesson) {
  const seo = SEO_MAP[lesson.unitId];
  const outDir = path.join(ROOT, 'exports', 'youtube', lesson.unitId, lesson.outFolder);
  const previewDir = path.join(outDir, '_previews');
  const sampleDir = path.join(previewDir, 'mp4_samples');
  const cacheDir = path.join(outDir, PREVIEW_EDGE ? '_tts_cache_edge_v32' : '_tts_cache_gcp_v32');
  const tmpDir = path.join(outDir, '_tmp');

  const seenImages = validateSpecGates(lesson);

  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(previewDir, { recursive: true });
  fs.mkdirSync(sampleDir, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  console.log(`\n==================== RENDERING V3.2: ${lesson.id} (${lesson.outFolder}) ====================`);

  // 1. Synthesize & WPM-calibrate every spoken clause
  const wpmTelemetry = [];
  let clipCounter = 0;

  for (const seg of lesson.segments) {
    if (!seg.clauses) continue;
    seg.clauseTimings = [];
    let segCursor = 0;

    for (let ci = 0; ci < seg.clauses.length; ci++) {
      clipCounter++;
      const cl = seg.clauses[ci];
      const clipId = `${seg.id}_c${ci + 1}`;
      const rawWav = path.join(cacheDir, `${clipId}.raw.wav`);
      const metaPath = path.join(cacheDir, `${clipId}.meta.json`);
      const calWav = path.join(tmpDir, `${clipId}.wav`);

      const voiceCfg = PREVIEW_EDGE
        ? (EDGE_VOICE_MAP[seg.voiceKey] || EDGE_VOICE_MAP.yt_teacher_male)
        : (CLOUD_VOICE_MAP[seg.voiceKey] || CLOUD_VOICE_MAP.yt_teacher_male);

      const expectedMeta = {
        text: cl.spoken,
        voice: voiceCfg.voice,
        rate: voiceCfg.rate,
        sampleRateHertz: AUDIO_SAMPLE_RATE,
        provider: PREVIEW_EDGE ? 'edge-tts' : 'gcp-tts',
        ...(PREVIEW_EDGE ? {} : { project: GCP_PROJECT_ID }),
      };

      if (!isTtsCacheValid(rawWav, metaPath, expectedMeta)) {
        console.log(`  [TTS Synth ${clipCounter}] ${clipId} (${voiceCfg.voice} @ ${voiceCfg.rate})...`);
        if (PREVIEW_EDGE) {
          synthesizeEdgeRawWav(voiceCfg, cl.spoken, rawWav);
        } else {
          await synthesizeCloudTtsRawWav(voiceCfg, cl.spoken, rawWav);
        }
        fs.writeFileSync(
          metaPath,
          JSON.stringify({ ...expectedMeta, synthesizedAt: new Date().toISOString() }, null, 2),
          'utf8'
        );
      } else {
        console.log(`  [TTS Cache Hit] ${clipId} (${voiceCfg.voice})`);
      }

      const isLast = ci === seg.clauses.length - 1;
      const metrics = calibrateSpeechWav(rawWav, calWav, cl.spoken, isLast);
      wpmTelemetry.push({ clipId, voice: seg.voiceKey, ...metrics });

      seg.clauseTimings.push({
        clipId,
        wav: calWav,
        bullet: cl.bullet,
        spoken: cl.spoken,
        startOffset: segCursor,
        dur: metrics.finalDur,
      });
      segCursor += metrics.finalDur;
    }
    seg.totalDur = segCursor;
  }

  console.log('\n📊 WPM & Audio Calibration Telemetry:');
  for (const m of wpmTelemetry) {
    console.log(
      `   ${m.clipId.padEnd(22)} | ${m.voice.padEnd(18)} | ${String(m.words).padStart(2)}w | raw=${m.rawWpm.toFixed(0)} WPM -> tempo=${m.tempo.toFixed(2)}x -> eff=${m.effWpm.toFixed(0)} WPM (${m.finalDur.toFixed(2)}s)`
    );
  }

  // 2. Render v3 Mobile-Proof Thumbnail + 168px Squint Test
  const thumbName = `${lesson.outFolder}_THUMBNAIL.png`;
  const thumbOut = path.join(outDir, thumbName);
  const squintOut = path.join(previewDir, 'thumb_168px_squint_test.png');
  await renderV3Thumbnail(lesson.thumb, thumbOut, squintOut);

  // 3. Compute timeline, chapters, SRT cues, and render progressive diagram segments
  const RECALL_DUR = 5.0;
  const ANSWER_DUR = 4.0;
  const ENDCARD_DUR = 6.0;

  let grandTotal = 0;
  for (const seg of lesson.segments) {
    if (seg.kind === 'split') grandTotal += seg.totalDur;
    else if (seg.kind === 'examiner') grandTotal += seg.totalDur + 0.65;
    else if (seg.kind === 'recall') grandTotal += RECALL_DUR + ANSWER_DUR;
    else if (seg.kind === 'endcard') grandTotal += ENDCARD_DUR;
  }

  const srtCues = [];
  const chapters = [];
  const segmentMp4s = [];
  const voiceWavs = [];
  const musicSegments = [];

  let globalTime = 0;
  let segSeq = 0;

  for (const seg of lesson.segments) {
    segSeq++;
    if (seg.chapter) {
      const ts = segSeq === 1 ? '00:00' : `${String(Math.floor(globalTime / 60)).padStart(2, '0')}:${String(Math.round(globalTime % 60)).padStart(2, '0')}`;
      const cleanLabel = seg.chapter.replace(/^00:00\s+/, '');
      chapters.push(`${ts} ${cleanLabel}`);
    }

    if (seg.kind === 'split' || seg.kind === 'examiner') {
      const cueDur = seg.kind === 'examiner' ? 0.65 : 0;
      const T = seg.totalDur + cueDur;

      if (cueDur > 0) {
        const cueWav = path.join(tmpDir, `examiner_cue_${segSeq}.wav`);
        buildExaminerCueWav(cueWav, cueDur);
        voiceWavs.push(cueWav);
      }

      for (const ct of seg.clauseTimings) {
        srtCues.push({
          start: globalTime + cueDur + ct.startOffset,
          end: globalTime + cueDur + ct.startOffset + Math.max(0.5, ct.dur - 0.15),
          text: ct.spoken,
        });
        voiceWavs.push(ct.wav);
      }

      const segSil = path.join(tmpDir, `mus_sil_${segSeq}.wav`);
      if (seg.pureSilence) {
        buildSilenceWav(segSil, T);
        musicSegments.push({ active: false, wav: segSil, dur: T });
      } else {
        musicSegments.push({ active: true, dur: T });
      }

      const stageFrames = [];
      for (let ci = 0; ci < seg.clauseTimings.length; ci++) {
        const ct = seg.clauseTimings[ci];
        const stagePng = path.join(tmpDir, `${seg.id}_stage_${ci + 1}.png`);
        const pct = (globalTime + cueDur + ct.startOffset + ct.dur) / grandTotal;
        await renderSplitFramePng({
          lesson,
          seo,
          seg,
          visibleBulletCount: ci + 1,
          progressPct: pct,
          outPng: stagePng,
        });
        stageFrames.push({ png: stagePng, dur: ci === 0 ? ct.dur + cueDur : ct.dur });
      }

      const segMp4 = path.join(tmpDir, `seg_${String(segSeq).padStart(2, '0')}_${seg.id}.mp4`);
      encodeStaticFadeSegment(stageFrames, segMp4, 0.25);
      segmentMp4s.push(segMp4);
      globalTime += T;
    } else if (seg.kind === 'recall') {
      const tickWav = path.join(tmpDir, 'recall_tick.wav');
      const ansWav = path.join(tmpDir, 'recall_ans.wav');
      const silWav = path.join(tmpDir, 'recall_sil.wav');
      buildTickWav(tickWav);
      buildRevealChimeWav(ansWav, ANSWER_DUR);
      buildSilenceWav(silWav, RECALL_DUR + ANSWER_DUR);
      voiceWavs.push(tickWav, ansWav);
      musicSegments.push({ active: false, wav: silWav, dur: RECALL_DUR + ANSWER_DUR });

      const recallInputs = [];
      for (let sec = 5; sec >= 1; sec--) {
        const png = path.join(tmpDir, `recall_${sec}.png`);
        await renderRecallPng({ question: seg.question, countNum: sec, outPng: png });
        recallInputs.push('-loop', '1', '-framerate', '30', '-t', '1.000', '-i', png);
      }
      const ansPng = path.join(tmpDir, 'recall_answer.png');
      await renderAnswerPng({ answer: seg.answer, feedback: seg.feedback, unitUrl: seo.unitUrl, outPng: ansPng });
      recallInputs.push('-loop', '1', '-framerate', '30', '-t', ANSWER_DUR.toFixed(3), '-i', ansPng);

      const segMp4 = path.join(tmpDir, `seg_${String(segSeq).padStart(2, '0')}_recall.mp4`);
      runFfmpeg([
        ...recallInputs,
        '-filter_complex', '[0:v][1:v][2:v][3:v][4:v][5:v]concat=n=6:v=1:a=0,format=yuv420p[v]',
        '-map', '[v]',
        '-t', (RECALL_DUR + ANSWER_DUR).toFixed(3),
        '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
        '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '20', '-an',
        segMp4,
      ]);
      segmentMp4s.push(segMp4);

      srtCues.push({
        start: globalTime,
        end: globalTime + RECALL_DUR - 0.1,
        text: `Active Recall Check: ${seg.question}`,
      });
      srtCues.push({
        start: globalTime + RECALL_DUR,
        end: globalTime + RECALL_DUR + ANSWER_DUR - 0.1,
        text: `Answer: ${seg.answer}. ${seg.feedback}`,
      });
      globalTime += RECALL_DUR + ANSWER_DUR;
    } else if (seg.kind === 'endcard') {
      const ecPng = path.join(tmpDir, 'endcard.png');
      const ecWav = path.join(tmpDir, 'endcard_sil.wav');
      const ecMus = path.join(tmpDir, 'endcard_mus.wav');
      await renderEndCardPng(lesson, seo, ecPng);
      buildSilenceWav(ecWav, ENDCARD_DUR);
      buildSilenceWav(ecMus, ENDCARD_DUR);
      voiceWavs.push(ecWav);
      musicSegments.push({ active: false, wav: ecMus, dur: ENDCARD_DUR });

      const segMp4 = path.join(tmpDir, `seg_${String(segSeq).padStart(2, '0')}_endcard.mp4`);
      runFfmpeg([
        '-loop', '1', '-i', ecPng,
        '-t', ENDCARD_DUR.toFixed(3),
        '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1',
        '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '20',
        segMp4,
      ]);
      segmentMp4s.push(segMp4);
      globalTime += ENDCARD_DUR;
    }
  }

  // 4. Concatenate Video Segments -> video_only.mp4 (and verify exact timeline duration)
  const vidConcat = path.join(tmpDir, 'vid_concat.txt');
  fs.writeFileSync(vidConcat, segmentMp4s.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const videoOnlyMp4 = path.join(tmpDir, 'video_only.mp4');
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', vidConcat, '-c', 'copy', videoOnlyMp4]);
  const videoOnlyDur = getDuration(videoOnlyMp4);
  if (Math.abs(videoOnlyDur - grandTotal) > 0.35) {
    throw new Error(`Video timeline drift: videoOnly=${videoOnlyDur.toFixed(2)}s vs expected grandTotal=${grandTotal.toFixed(2)}s`);
  }

  // 5. Build Continuous Voice Track & Dynamic Sidechain-Ducked Lyria 3.5 Music Track (48 kHz)
  const voxConcat = path.join(tmpDir, 'vox_concat.txt');
  fs.writeFileSync(voxConcat, voiceWavs.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const voiceMaster = path.join(tmpDir, 'voice_master.wav');
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', voxConcat, '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', voiceMaster]);

  const scorePath = path.join(ROOT, 'public', 'audio', 'source_tours', lesson.scoreFile || 'gw2_unit_cover_score.mp3');
  const musConcatList = [];
  let activeRunDur = 0;
  let activeRunIdx = 0;
  const flushActiveMusicRun = () => {
    if (activeRunDur <= 0.01) return;
    activeRunIdx++;
    const runWav = path.join(tmpDir, `active_music_${activeRunIdx}.wav`);
    const fadeOutStart = Math.max(0.5, activeRunDur - 0.8).toFixed(3);
    runFfmpeg([
      '-stream_loop', '-1', '-i', scorePath,
      '-t', activeRunDur.toFixed(3),
      '-af',
      `aformat=sample_fmts=fltp:sample_rates=${AUDIO_SAMPLE_RATE}:channel_layouts=stereo,` +
        `loudnorm=I=-16:TP=-2:LRA=11,equalizer=f=1800:t=q:w=1.2:g=-4,` +
        `afade=t=in:ss=0:d=0.4,afade=t=out:st=${fadeOutStart}:d=0.7`,
      '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le',
      runWav,
    ]);
    musConcatList.push(runWav);
    activeRunDur = 0;
  };
  for (const m of musicSegments) {
    if (m.active) {
      activeRunDur += m.dur;
    } else {
      flushActiveMusicRun();
      musConcatList.push(m.wav);
    }
  }
  flushActiveMusicRun();

  const musConcat = path.join(tmpDir, 'mus_concat.txt');
  fs.writeFileSync(musConcat, musConcatList.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const musicMaster = path.join(tmpDir, 'music_master.wav');
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', musConcat, '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le', musicMaster]);

  const mixedAudio = path.join(tmpDir, 'audio_master.wav');
  runFfmpeg([
    '-i', voiceMaster,
    '-i', musicMaster,
    '-filter_complex',
    '[0:a]asplit=2[vox_mix][vox_sc];' +
      '[1:a]volume=0.28[bed_pre];' +
      '[bed_pre][vox_sc]sidechaincompress=threshold=0.015:ratio=6:attack=350:release=500:makeup=1[bed_ducked];' +
      '[vox_mix][bed_ducked]amix=inputs=2:duration=first:normalize=0',
    '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-c:a', 'pcm_s16le',
    mixedAudio,
  ]);

  // 6. Mux Final 1080p MP4 (48 kHz AAC) + Write & Verify Exact .SRT Soft Captions
  const suffix = PREVIEW_EDGE ? '_V3_2_EDGE_PREVIEW' : '_V3_2';
  const mp4FileName = `${lesson.outFolder}${suffix}.mp4`;
  const mp4Out = path.join(outDir, mp4FileName);
  runFfmpeg([
    '-i', videoOnlyMp4,
    '-i', mixedAudio,
    '-c:v', 'copy',
    '-c:a', 'aac', '-ar', String(AUDIO_SAMPLE_RATE), '-ac', '2', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart',
    mp4Out,
  ]);

  const srtFileName = `${lesson.outFolder}${suffix}.srt`;
  const srtOut = path.join(outDir, srtFileName);
  const srtText = buildSrtText(srtCues);
  verifySrtVerbatim(srtText, srtCues);
  assertNoCharterDrift('SRT', srtText);
  fs.writeFileSync(srtOut, srtText, 'utf8');

  // 7. Extract 9 Key Verification Frames directly from final encoded MP4 + 3x3 QA Contact Sheet
  const segStarts = [];
  let cursor = 0;
  for (const seg of lesson.segments) {
    segStarts.push({ id: seg.id, start: cursor, seg });
    if (seg.kind === 'split') cursor += seg.totalDur;
    else if (seg.kind === 'examiner') cursor += seg.totalDur + 0.65;
    else if (seg.kind === 'recall') cursor += RECALL_DUR + ANSWER_DUR;
    else if (seg.kind === 'endcard') cursor += ENDCARD_DUR;
  }
  const byId = Object.fromEntries(segStarts.map((x) => [x.id, x]));

  const clauseMid = (id, ci) => {
    const rec = byId[id];
    const ct = rec.seg.clauseTimings[ci];
    const cueOffset = rec.seg.kind === 'examiner' ? 0.65 : 0;
    return rec.start + cueOffset + ct.startOffset + ct.dur * 0.55;
  };

  for (const f of fs.readdirSync(sampleDir)) {
    if (f.endsWith('.png')) fs.unlinkSync(path.join(sampleDir, f));
  }

  const sampleTimestamps = (lesson.samplePlan || []).map((sp) => ({
    name: sp.name,
    sec: sp.recallOffset !== undefined ? byId.recall_check.start + sp.recallOffset : clauseMid(sp.segId, sp.clauseIdx),
  }));

  const extractedPaths = [];
  for (const s of sampleTimestamps) {
    const outFrame = path.join(sampleDir, s.name);
    runFfmpeg(['-ss', s.sec.toFixed(2), '-i', mp4Out, '-frames:v', '1', outFrame]);
    extractedPaths.push(outFrame);
  }

  const tileW = 640;
  const tileH = 360;
  const composites = [];
  for (let i = 0; i < extractedPaths.length; i++) {
    const buf = await sharp(extractedPaths[i]).resize(tileW, tileH).png().toBuffer();
    composites.push({ input: buf, left: (i % 3) * tileW, top: Math.floor(i / 3) * tileH });
  }
  const contactSheetOut = path.join(previewDir, 'QA_CONTACT_SHEET_V3_2.png');
  await sharp({
    create: { width: tileW * 3, height: tileH * 3, channels: 4, background: { r: 9, g: 13, b: 22, alpha: 1 } },
  })
    .composite(composites)
    .png({ compressionLevel: 6 })
    .toFile(contactSheetOut);

  const vidDur = parseFloat(
    execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp4Out], { encoding: 'utf8' }).trim()
  );
  const audDur = parseFloat(
    execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp4Out], { encoding: 'utf8' }).trim()
  );
  const avDiff = Math.abs(vidDur - audDur);
  if (avDiff >= 0.25) {
    throw new Error(`A/V drift exceeded 0.25s on ${lesson.id}: video=${vidDur.toFixed(2)}s vs audio=${audDur.toFixed(2)}s`);
  }

  // Loudness parity check (-14/-16 LUFS target) on final encoded MP4
  const lnProbe = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-i', mp4Out, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  const lnMatch = (lnProbe.stderr || '').match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!lnMatch) throw new Error(`Loudness verification probe failed on ${lesson.id}`);
  const lnStats = JSON.parse(lnMatch[0]);
  const measuredI = parseFloat(lnStats.input_i);
  const measuredTP = parseFloat(lnStats.input_tp);
  if (measuredI < -16.5 || measuredI > -13.0) {
    throw new Error(`Loudness parity outside -14/-16 LUFS range on ${lesson.id}: ${measuredI.toFixed(2)} LUFS`);
  }
  if (measuredTP > -1.0) {
    throw new Error(`True peak clipping risk (> -1.0 dBTP) on ${lesson.id}: ${measuredTP.toFixed(2)} dBTP`);
  }

  const finalDur = getDuration(mp4Out);
  const mb = (fs.statSync(mp4Out).size / (1024 * 1024)).toFixed(1);
  const avgWpm = wpmTelemetry.reduce((s, x) => s + x.effWpm, 0) / wpmTelemetry.length;
  const voiceEngineNote = PREVIEW_EDGE
    ? 'Microsoft Edge Neural TTS (`en-GB-RyanNeural` / `en-GB-SoniaNeural`, 48 kHz) — **LOCAL PREVIEW ONLY ($0.00); re-run without `--preview-edge` for Google Cloud TTS before YouTube upload!**'
    : `Google Cloud TTS (\`${CLOUD_VOICE_MAP.yt_teacher_male.voice}\` @ \`${CLOUD_VOICE_MAP.yt_teacher_male.rate}x\` Teacher + \`${CLOUD_VOICE_MAP.yt_examiner.voice}\` @ \`${CLOUD_VOICE_MAP.yt_examiner.rate}x\` Senior Examiner, 48 kHz WAV) — Production Master`;

  const provenanceRows = [...seenImages.entries()].map(([rel, rec]) => {
    const statusLabel = /CC\s*BY\s*4\.0/i.test(rec.rights_status || '')
      ? '✅ Commercial-Cleared (CC BY 4.0)'
      : '✅ 100% PD / CC0';
    return `| \`${path.basename(rel)}\` | ${rec.repository}${rec.accession_id ? ` (${rec.accession_id})` : ''} | ${rec.rights_status} | ${statusLabel} |`;
  });

  const shortsRows = (lesson.relatedShorts || []).map((sh) => {
    const linkCol = sh.videoId ? `https://youtube.com/shorts/${sh.videoId}` : '*(To render in V4 Shorts batch)*';
    return `| ${sh.title} | \`${sh.videoId || 'TBD'}\` | ${sh.status} | ${linkCol} | \`${sh.bridgeCue}\` |`;
  });

  const boardMappingBlock = Array.isArray(lesson.examBoardMapping) && lesson.examBoardMapping.length
    ? `\n\nEXAM BOARD MAPPING:\n${lesson.examBoardMapping.join('\n')}`
    : '';

  const guide = `# Upload Pack — ${lesson.unitId} / ${lesson.id.toUpperCase()} (V3.2 Gold-Standard${PREVIEW_EDGE ? ' — LOCAL EDGE PREVIEW' : ''})

## V3.2 Long-Form Video (16:9 — Exam Question First + Caviglioli Dual-Coding Diagrams + Right Notes Panel)
* **Voice Engine:** ${voiceEngineNote}
* **File:** \`${mp4FileName}\` (${Math.floor(finalDur / 60)}:${String(Math.round(finalDur % 60)).padStart(2, '0')} • ${Math.round(finalDur)}s • A/V diff ${avDiff.toFixed(2)}s • ${measuredI.toFixed(2)} LUFS / ${measuredTP.toFixed(2)} dBTP • 48 kHz)
* **Thumbnail:** \`${thumbName}\`
* **Captions (.SRT):** \`${srtFileName}\` (100% verbatim soft captions)
* **Playlist:** \`${lesson.playlistOverride || seo.playlist}\`
* **Title:**
\`\`\`text
${lesson.youtubeTitle}
\`\`\`
* **Description:**
\`\`\`text
${getAmazonBridgeLines(lesson.unitId, seo.unitUrl)}${lesson.youtubeDescriptionLead}${boardMappingBlock}

👉 Free interactive 20-question quiz, primary sources & studio audio:
${seo.unitUrl}

CHAPTERS:
${chapters.join('\n')}

Independent educational publisher — not affiliated with or endorsed by Pearson Edexcel, AQA, or OCR.

${seo.hashtags}
\`\`\`
* **PINNED COMMENT:**
\`\`\`text
${lesson.pinnedComment}
\`\`\`

---

## Matching Shorts — 1-to-1 Native Related Video Links (YouTube Studio)
Attach this V3.2 long-form video as the clickable **Related Video** inside YouTube Studio for each Short below:

| Short Title | YouTube Video ID | Status | Shorts URL | V4 Zone D Bridge Cue |
| :--- | :--- | :--- | :--- | :--- |
${shortsRows.join('\n')}

---

## V3.2 Telemetry & Spec Verification
* **Average Spoken Rate:** ${avgWpm.toFixed(1)} WPM (Target: 160–175 WPM)
* **Visuals:** 00:00 Exam Question + Persistent Top Breadcrumb Bar + Caviglioli Dual-Coding Diagrams with clean un-circled archival insets + Grade 4 vs Grade 9 Upgrade Card + 45% Dark-Mode Progressive Notes (\`60px\` / \`45px\`)
* **Audio Mix:** \`${measuredI.toFixed(2)} LUFS\` integrated (\`${measuredTP.toFixed(2)} dBTP\`, \`48 kHz\`), \`-14 LUFS\` dialogue / \`-16 LUFS\` music bed, \`-4 dB\` EQ vocal carve (\`1800 Hz\`), dynamic \`sidechaincompress\` ducking, \`.65s\` dual-tone stinger + pure silence on Examiner Trap & Active Recall
* **Archival Rights:** ${seenImages.size} / ${seenImages.size} unique commercial-cleared plates (\`0\` \`CC BY-SA\`, \`0\` AI imagery, \`Constitution\` terminology locked)

| File | Repository & Accession | Licence | YouTube Status |
| :--- | :--- | :--- | :--- |
${provenanceRows.join('\n')}
`;
  assertNoCharterDrift(`${lesson.id}.UPLOAD_GUIDE.md`, guide);
  fs.writeFileSync(path.join(outDir, 'UPLOAD_GUIDE.md'), guide, 'utf8');

  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log(`\n🎉 V3.2 RENDER COMPLETE [${lesson.id}]! (${PREVIEW_EDGE ? 'EDGE PREVIEW' : 'CLOUD TTS PRODUCTION'})`);
  console.log(`   MP4:           ${mp4Out} (${mb} MiB, ${finalDur.toFixed(1)}s, A/V diff ${avDiff.toFixed(2)}s, ${measuredI.toFixed(2)} LUFS / ${measuredTP.toFixed(2)} dBTP @ 48 kHz)`);
  console.log(`   SRT:           ${srtOut} (100% verbatim verified)`);
  console.log(`   Thumb:         ${thumbOut}`);
  console.log(`   Contact Sheet: ${contactSheetOut}`);
  console.log(`   Samples:       ${sampleDir} (${sampleTimestamps.length} frames extracted from MP4)`);

  return {
    id: lesson.id,
    outFolder: lesson.outFolder,
    mp4FileName,
    srtFileName,
    thumbName,
    durationSec: Number(finalDur.toFixed(2)),
    sizeMiB: Number(mb),
    avDiffSec: Number(avDiff.toFixed(2)),
    lufs: Number(measuredI.toFixed(2)),
    truePeakDbtp: Number(measuredTP.toFixed(2)),
    avgWpm: Number(avgWpm.toFixed(1)),
    relatedShorts: lesson.relatedShorts || [],
  };
}

async function main() {
  const lessonIds = parseLessonIds(process.argv.slice(2));
  if (PREVIEW_EDGE) {
    console.log('🎧 MODE: $0.00 LOCAL PREVIEW (British Edge Neural TTS: en-GB-RyanNeural / en-GB-SoniaNeural @ 48 kHz)');
  } else {
    resolveGcpAccessToken(true);
    console.log(
      `🎙️  MODE: PRODUCTION GOOGLE CLOUD TTS (project=${GCP_PROJECT_ID}, 48 kHz WAV): ` +
        `Teacher=${CLOUD_VOICE_MAP.yt_teacher_male.voice} (${CLOUD_VOICE_MAP.yt_teacher_male.rate}x), ` +
        `Examiner=${CLOUD_VOICE_MAP.yt_examiner.voice} (${CLOUD_VOICE_MAP.yt_examiner.rate}x)`
    );
  }
  console.log(`📚 Target Lessons: ${lessonIds.join(', ')}`);
  for (const id of lessonIds) {
    validateSpecGates(ALL_LESSONS[id]);
  }

  const results = [];
  for (const id of lessonIds) {
    results.push(await renderLesson(ALL_LESSONS[id]));
  }

  console.log('\n✅ ALL REQUESTED V3.2 RENDERS FINISHED:');
  for (const r of results) {
    console.log(`   - ${r.id}: ${r.mp4FileName} (${r.durationSec}s, ${r.sizeMiB} MiB, A/V ${r.avDiffSec}s, ${r.lufs} LUFS, ${r.avgWpm} WPM)`);
  }
}

main().catch((err) => {
  console.error('❌ V3.2 Render failed:', err);
  process.exit(1);
});
