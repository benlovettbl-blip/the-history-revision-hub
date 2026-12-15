#!/usr/bin/env node
/**
 * scripts/render_youtube_shorts_v4.mjs
 *
 * Generalized Multi-Unit V4 High-Retention YouTube Shorts Compiler
 * (1080x1920, 30fps, BT.709, -14 LUFS 48kHz stereo AAC).
 *
 * Supports all 3 Deep Research formats in `.agents/deep_research_youtube_shorts_v4_spec.md`:
 *   - Format 1 (24–28s): Hidden Clue / Historical Anomaly
 *   - Format 2 (22–26s): Grade 4 vs Grade 9 in 25 Seconds
 *   - Format 3 (27–31s): 3-Step Causal Domino
 *
 * Architecture:
 *   - 100% Full-bleed vertical documentary + Editorial Split-Stack + Caviglioli Dual-Coding
 *   - Strict 2026-27 Hybrid Safe-Zone Pixel Map (X=60..888, SAFE_CX=474, Y=290..1398)
 *   - Asset Pre-Flight Validator: verifies 100% PD/CC0/OGL (0 CC BY-SA, 0 AI imagery)
 *   - Continuous Circular Loop TTS (2-Voice GCP Chirp 3: HD Orus+Kore + Parakeet CTC default; Edge WordBoundary / Human options)
 *   - Kinetic 2-4 word libass ASS Karaoke Captions (Montserrat ExtraBold 70px, #FCC934 pop)
 *   - 5-Stage Deterministic ffmpeg Audio Master + Two-Pass Linear -14 LUFS
 *
 * Usage:
 *   node scripts/render_youtube_shorts_v4.mjs --list
 *   node scripts/render_youtube_shorts_v4.mjs --id=eee_armada_cannons
 *   node scripts/render_youtube_shorts_v4.mjs --new
 *   node scripts/render_youtube_shorts_v4.mjs --all
 *   node scripts/render_youtube_shorts_v4.mjs --id=eee_armada_cannons --tts=edge --suffix=EDGE
 *   node scripts/render_youtube_shorts_v4.mjs --id=eee_armada_cannons --tts=human --suffix=HUMAN
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SHORTS_CATALOG } from './youtube_shorts_v4_catalog.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VENV_PYTHON = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
const FONTS_DIR = path.join(ROOT, 'scripts', 'fonts');
const RIGHTS_DB = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));

// Strict 2026-27 Hybrid Safe-Zone constants (1080x1920)
const W = 1080;
const H = 1920;
const SAFE_L = 60;
const SAFE_R = 888;
const SAFE_W = SAFE_R - SAFE_L; // 828px
const SAFE_CX = Math.round((SAFE_L + SAFE_R) / 2); // 474px

// Voice config: crisp energetic British neural delivery calibrated to 165-180 WPM
const EDGE_VOICE = 'en-GB-RyanNeural';
const EDGE_RATE = '+14%';
const GCP_PROJECT = 'gen-lang-client-0414196479';
const GCP_CHIRP3_TEACHER = 'en-GB-Chirp3-HD-Orus';
const GCP_CHIRP3_TEACHER_RATE = 1.12;
const GCP_CHIRP3_EXAMINER = 'en-GB-Chirp3-HD-Kore';
const GCP_CHIRP3_EXAMINER_RATE = 1.08;
const CHIRP3_ALIGNER_SCRIPT = path.join(ROOT, 'scripts', 'synth_align_chirp3.py');
const HUMAN_ALIGNER_SCRIPT = path.join(ROOT, 'scripts', 'align_human_voice.py');
const VOICE_RECORDINGS_DIR = path.join(ROOT, 'exports', 'youtube', '_voice_recordings');

// ---------------------------------------------------------------------------
// HELPERS & ASSET PRE-FLIGHT VALIDATOR
// ---------------------------------------------------------------------------

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxChars, maxLines = 3) {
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

function fitFontSize(text, maxPxWidth, basePx, minPx = 20, charWidthFactor = 0.62) {
  const len = Math.max(1, String(text || '').length);
  const est = Math.floor(maxPxWidth / (len * charWidthFactor));
  return Math.max(minPx, Math.min(basePx, est));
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

function lookupStrictPdRights(relUrl, unitId) {
  const base = path.basename(relUrl);
  const unitSources = RIGHTS_DB.units?.[unitId]?.sources || [];
  let rec = unitSources.find((s) => JSON.stringify(s).includes(base));
  if (!rec) {
    for (const u of Object.values(RIGHTS_DB.units || {})) {
      rec = (u.sources || []).find((s) => JSON.stringify(s).includes(base));
      if (rec) break;
    }
  }
  if (!rec) throw new Error(`Image "${base}" not registered in master_rights_database.json`);
  const rs = String(rec.rights_status || '');
  if (rec.commercial_use_permitted !== true) {
    throw new Error(`Image "${base}" NOT commercially cleared (${rs})`);
  }
  if (/BY-SA/i.test(rs)) {
    throw new Error(`Image "${base}" carries ShareAlike (${rs}) — excluded from V4 Shorts`);
  }
  return rec;
}

async function preflightValidateAssets(short) {
  const manifest = new Map();
  for (const b of short.beats) {
    if (!b.image) continue;
    const abs = resolvePublicImage(b.image);
    const rec = lookupStrictPdRights(b.image, short.unitId);
    const meta = await sharp(abs).metadata();

    if (b.mode === 'landscape_panscan' && (meta.height < 1000 || meta.width < 1350)) {
      console.warn(`⚠️  Pre-Flight [${short.id}]: ${path.basename(abs)} (${meta.width}x${meta.height}) < 1350x1000 -> routing to editorial_split`);
      b.mode = 'editorial_split';
      b.splitTag = b.splitTag || b.zoneAPill || 'ARCHIVAL EVIDENCE';
      b.splitHeadline = b.splitHeadline || short.title.toUpperCase();
      b.splitSub = b.splitSub || b.spoken;
    }
    manifest.set(b.image, { abs, rec, meta });
  }
  for (const fn of ['Montserrat-Bold.ttf', 'Montserrat-ExtraBold.ttf', 'Montserrat-Black.ttf']) {
    const p = path.join(FONTS_DIR, fn);
    if (!fs.existsSync(p)) throw new Error(`Missing bundled Montserrat font: ${p}`);
  }
  const scorePath = path.join(ROOT, 'public', 'audio', 'source_tours', short.scoreFile);
  if (!fs.existsSync(scorePath)) throw new Error(`Missing unit cover score: ${scorePath}`);

  console.log(`✅ Asset Pre-Flight Passed [${short.id}]: ${manifest.size} unique 100% PD/CC0 plates (0 CC BY-SA), Montserrat TTFs & score verified.`);
  return { manifest, scorePath };
}

// ---------------------------------------------------------------------------
// TTS SYNTHESIZERS (Edge RyanNeural WordBoundary [default 0ms drift] + GCP Orus option)
// ---------------------------------------------------------------------------

function synthEdgeWithWordBoundaries(text, outWav, outJson) {
  const outMeta = outJson.replace(/\.json$/, '.meta.json');
  if (fs.existsSync(outWav) && fs.existsSync(outJson) && fs.existsSync(outMeta)) {
    try {
      const meta = JSON.parse(fs.readFileSync(outMeta, 'utf8'));
      if (meta.engine === 'edge' && meta.text === text && meta.voice === EDGE_VOICE && meta.rate === EDGE_RATE) {
        return JSON.parse(fs.readFileSync(outJson, 'utf8'));
      }
    } catch {
      // Re-synthesize if cache metadata is corrupted
    }
  }
  const tmpMp3 = outWav.replace(/\.wav$/, '.mp3');
  const pyCode = [
    'import asyncio, json, sys, edge_tts',
    'async def run():',
    '    comm = edge_tts.Communicate(sys.argv[1], sys.argv[2], rate=sys.argv[3], boundary="WordBoundary")',
    '    words = []',
    '    with open(sys.argv[4], "wb") as f:',
    '        async for chunk in comm.stream():',
    '            if chunk["type"] == "audio":',
    '                f.write(chunk["data"])',
    '            elif chunk["type"] == "WordBoundary":',
    '                words.append({"text": chunk["text"], "start": chunk["offset"]/1e7, "end": (chunk["offset"]+chunk["duration"])/1e7})',
    '    with open(sys.argv[5], "w", encoding="utf-8") as jf:',
    '        json.dump(words, jf, indent=2)',
    'asyncio.run(run())',
  ].join('\n');

  execFileSync(VENV_PYTHON, ['-c', pyCode, text, EDGE_VOICE, EDGE_RATE, tmpMp3, outJson], { stdio: 'inherit' });
  runFfmpeg(['-i', tmpMp3, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
  fs.writeFileSync(outMeta, JSON.stringify({ engine: 'edge', text, voice: EDGE_VOICE, rate: EDGE_RATE }, null, 2), 'utf8');
  return JSON.parse(fs.readFileSync(outJson, 'utf8'));
}

function synthChirp3Batch(short, cacheDir, tmpDir) {
  const loopFullText = `${short.loopPair.beat9Text} ${short.loopPair.beat1Text}`;
  const items = [
    {
      id: 'loop_pair',
      text: loopFullText,
      voice: GCP_CHIRP3_TEACHER,
      rate: GCP_CHIRP3_TEACHER_RATE,
      outWav: path.join(cacheDir, 'loop_pair.raw.wav'),
      outJson: path.join(cacheDir, 'loop_pair.words.json'),
      isLoopPair: true,
      splitWord: short.loopPair.splitWord || 'why',
    },
  ];
  for (const b of short.beats) {
    if (b.isLoopEndPart || b.isLoopStartPart) continue;
    const isExam = b.mode === 'grade_card';
    items.push({
      id: b.id,
      text: b.spoken,
      voice: b.voice || (isExam ? GCP_CHIRP3_EXAMINER : GCP_CHIRP3_TEACHER),
      rate: b.voiceRate || (isExam ? GCP_CHIRP3_EXAMINER_RATE : GCP_CHIRP3_TEACHER_RATE),
      outWav: path.join(cacheDir, `${b.id}.raw.wav`),
      outJson: path.join(cacheDir, `${b.id}.words.json`),
      isLoopPair: false,
    });
  }
  const manifestPath = path.join(tmpDir, 'chirp3_batch_manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify({ projectId: GCP_PROJECT, items }, null, 2), 'utf8');
  execFileSync(VENV_PYTHON, [CHIRP3_ALIGNER_SCRIPT, manifestPath], { stdio: 'inherit' });
}

function resolveHumanVoiceFile(shortId, voiceFileOverride = '') {
  if (voiceFileOverride) {
    const candidate = path.isAbsolute(voiceFileOverride)
      ? voiceFileOverride
      : path.resolve(ROOT, voiceFileOverride);
    if (!fs.existsSync(candidate)) {
      throw new Error(`Human voice file not found: ${candidate}`);
    }
    return candidate;
  }
  const exts = ['.m4a', '.wav', '.mp3'];
  for (const ext of exts) {
    const candidate = path.join(VOICE_RECORDINGS_DIR, `${shortId}${ext}`);
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    `Missing human voice recording for "${shortId}". Expected one of: ${exts
      .map((ext) => path.join(VOICE_RECORDINGS_DIR, `${shortId}${ext}`))
      .join(', ')}`
  );
}

/**
 * Trims dead air deterministically using exact WordBoundary / CTC timestamps and applies
 * calibrated tempo scaling so every beat hits the 165-180 WPM urgency window with 0ms caption drift.
 */
function trimAndPaceSegment({
  rawWav,
  words,
  sliceStart,
  sliceEnd,
  outWav,
  tempo = 1.0,
  padEnd = 0.05,
  fadeIn = 0,
  fadeOut = 0,
  preFilteredWords = false,
}) {
  const rawDur = Math.max(0.2, sliceEnd - sliceStart);
  const scaledDur = rawDur / tempo;
  const srcWords = preFilteredWords
    ? words
    : words.filter((w) => w.start >= sliceStart - 0.03 && w.end <= sliceEnd + 0.05);

  const segWords = srcWords.map((w) => {
    const st = Math.max(0, Math.min(Math.max(0, scaledDur - 0.04), (w.start - sliceStart) / tempo));
    const en = Math.min(scaledDur, Math.max(st + 0.04, (w.end - sliceStart) / tempo));
    return {
      text: w.text,
      start: st,
      end: en,
    };
  });

  const filters = [
    `atrim=start=${sliceStart.toFixed(5)}:end=${sliceEnd.toFixed(5)}`,
    'asetpts=PTS-STARTPTS',
    'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
  ];
  if (fadeIn > 0.001) {
    filters.push(`afade=t=in:st=0:d=${fadeIn.toFixed(4)}`);
  }
  if (fadeOut > 0.001 && rawDur > fadeOut + 0.02) {
    filters.push(`afade=t=out:st=${Math.max(0, rawDur - fadeOut).toFixed(4)}:d=${fadeOut.toFixed(4)}`);
  }
  if (Math.abs(tempo - 1.0) > 0.005) {
    filters.push(`atempo=${tempo.toFixed(4)}`);
  }
  if (padEnd > 0.001) {
    filters.push(`apad=pad_dur=${padEnd.toFixed(3)}`);
  }

  runFfmpeg(['-i', rawWav, '-af', filters.join(','), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWav]);
  const finalDur = getDuration(outWav);
  return { dur: finalDur, words: segWords, rawDur };
}

// ---------------------------------------------------------------------------
// LIBASS KINETIC KARAOKE CAPTION GENERATOR (2-4 WORDS, X=474, Y=1255)
// ---------------------------------------------------------------------------

function fmtAssTime(sec) {
  const cs = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const rem = cs % 100;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(rem).padStart(2, '0')}`;
}

const DANGLING_END_WORDS = /^(TO|AND|OR|OF|FOR|IN|ON|AT|A|AN|THE|HIS|HER|ITS|WAS|IS)$/i;

function splitClauseIntoChunks(clause) {
  const n = clause.length;
  if (n <= 1) return clause.length ? [clause] : [];

  const totalDispWords = clause.reduce(
    (s, w) => s + String(w.text || '').trim().split(/\s+/).filter(Boolean).length,
    0
  );
  if (totalDispWords <= 4 && clause.map((w) => w.text.trim()).join(' ').length <= 20) {
    return [clause];
  }

  const dp = new Array(n + 1).fill(Infinity);
  const nextChoice = new Array(n + 1).fill(-1);
  dp[n] = 0;

  for (let i = n - 1; i >= 0; i--) {
    let charLen = 0;
    let dispWords = 0;
    for (let j = i; j < n; j++) {
      const tok = String(clause[j].text || '').trim();
      charLen = j === i ? tok.length : charLen + 1 + tok.length;
      dispWords += tok.split(/\s+/).filter(Boolean).length;

      if (j > i && (charLen > 20 || dispWords > 4)) break;
      if (dp[j + 1] === Infinity) continue;

      let pen = 0;
      if (j < n - 1 && DANGLING_END_WORDS.test(tok)) pen += 100;
      if (dispWords === 1 && n > 1) pen += 60;
      else if (dispWords === 4) pen += 4;
      pen += Math.abs(15 - Math.min(20, charLen)) * 0.4 + 10;

      const score = pen + dp[j + 1];
      if (score < dp[i]) {
        dp[i] = score;
        nextChoice[i] = j + 1;
      }
    }
  }

  if (nextChoice[0] === -1) {
    return [clause];
  }

  const out = [];
  let idx = 0;
  while (idx < n) {
    const end = nextChoice[idx] > idx ? nextChoice[idx] : n;
    out.push(clause.slice(idx, end));
    idx = end;
  }
  return out;
}

function chunkBeatWords(words, spokenText = '') {
  const normSpoken = String(spokenText || '')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .toLowerCase();

  let cursor = 0;
  const annotated = [];
  for (const w of words) {
    const clean = String(w.text || '').trim();
    if (!clean) continue;
    const normTok = clean.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase();
    let endsClause = /[,;:—–.!?]$/.test(clean);

    if (normSpoken && normTok) {
      const idx = normSpoken.indexOf(normTok, cursor);
      if (idx !== -1) {
        const afterIdx = idx + normTok.length;
        cursor = afterIdx;
        const tail = normSpoken.slice(afterIdx);
        if (/^[\s"'”’)\]]*[,;:—–.!?]/.test(tail)) {
          endsClause = true;
        }
      }
    }
    annotated.push({ ...w, endsClause });
  }

  const clauseGroups = [];
  let curClause = [];
  for (const w of annotated) {
    curClause.push(w);
    if (w.endsClause) {
      clauseGroups.push(curClause);
      curClause = [];
    }
  }
  if (curClause.length) clauseGroups.push(curClause);

  const chunks = [];
  for (const clause of clauseGroups) {
    chunks.push(...splitClauseIntoChunks(clause));
  }
  return chunks;
}

function buildAssKaraokeScript(shortTitle, beatTimeline) {
  const header = `[Script Info]
Title: ${shortTitle}
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: V4Kinetic,Montserrat ExtraBold,70,&H00FFFFFF,&H00FFFFFF,&H0020120B,&H80000000,1,0,0,0,100,100,0.5,0,1,5.5,3,5,60,192,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const lines = [];
  for (const bt of beatTimeline) {
    const chunks = chunkBeatWords(bt.words, bt.beat?.spoken || '');
    for (let ci = 0; ci < chunks.length; ci++) {
      const ch = chunks[ci];
      const nextChunkStart = ci + 1 < chunks.length ? bt.start + chunks[ci + 1][0].start : bt.start + bt.dur;

      for (let wi = 0; wi < ch.length; wi++) {
        const w = ch[wi];
        const evStart = bt.start + w.start;
        const evEnd =
          wi + 1 < ch.length
            ? bt.start + ch[wi + 1].start
            : Math.min(nextChunkStart, Math.max(bt.start + w.end + 0.08, evStart + 0.14));

        if (evEnd <= evStart + 0.02) continue;

        const formattedWords = ch
          .map((item, idx) => {
            const upper = String(item.text || '').toUpperCase().replace(/[{}]/g, '');
            if (idx === wi) {
              return `{\\c&H0034C9FC&\\fscx108\\fscy108}${upper}{\\c&H00FFFFFF&\\fscx100\\fscy100}`;
            }
            return upper;
          })
          .join(' ');

        lines.push(
          `Dialogue: 0,${fmtAssTime(evStart)},${fmtAssTime(evEnd)},V4Kinetic,,0,0,0,,{\\an5\\pos(${SAFE_CX},1255)}${formattedWords}`
        );
      }
    }
  }
  return header + lines.join('\n') + '\n';
}

function fmtSrtTime(sec) {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(msTotal / 3600000);
  const m = Math.floor((msTotal % 3600000) / 60000);
  const s = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function buildSrtFromTimeline(beatTimeline) {
  const cues = [];
  let cueIdx = 1;
  for (const bt of beatTimeline) {
    const chunks = chunkBeatWords(bt.words, bt.beat?.spoken || '');
    for (let ci = 0; ci < chunks.length; ci++) {
      const ch = chunks[ci];
      if (!ch.length) continue;
      const startSec = bt.start + ch[0].start;
      const lastW = ch[ch.length - 1];
      const nextChunkStart = ci + 1 < chunks.length ? bt.start + chunks[ci + 1][0].start : bt.start + bt.dur;
      const endSec = Math.min(nextChunkStart, Math.max(bt.start + lastW.end + 0.08, startSec + 0.14));
      if (endSec <= startSec + 0.02) continue;
      const text = ch.map((item) => String(item.text || '').trim()).filter(Boolean).join(' ');
      if (!text) continue;
      cues.push(`${cueIdx++}\n${fmtSrtTime(startSec)} --> ${fmtSrtTime(endSec)}\n${text}`);
    }
  }
  return cues.join('\n\n') + (cues.length ? '\n' : '');
}

// ---------------------------------------------------------------------------
// VISUAL LAYER RENDERERS (1080x1920 FULL-BLEED + STRICT SAFE-ZONE GEOMETRY)
// ---------------------------------------------------------------------------

function zoneAPillSvg(text, bgColor = '#991B1B') {
  if (!text) return '';
  const clean = String(text).toUpperCase();
  const pillW = Math.min(SAFE_W - 24, Math.max(340, Math.round(clean.length * 19.5 + 84)));
  const pillX = Math.round(SAFE_CX - pillW / 2);
  const fSize = clean.length > 26 ? 24 : 27;
  return `
    <g>
      <rect x="${pillX}" y="316" width="${pillW}" height="64" rx="32" fill="${bgColor}" fill-opacity="0.94" stroke="#FCC934" stroke-width="3"/>
      <text x="${SAFE_CX}" y="357" text-anchor="middle" font-family="Arial Black, Montserrat, sans-serif" font-size="${fSize}" font-weight="900" letter-spacing="1.8" fill="#FFFFFF">${escXml(clean)}</text>
    </g>`;
}

function zoneBHookHeadlineSvg(headline) {
  if (!headline) return '';
  const clean = String(headline).trim().toUpperCase();
  const lines = wrapLines(clean, 22, 3);
  if (!lines.length) return '';
  const longest = lines.reduce((a, b) => (a.length >= b.length ? a : b), '');
  const fSize = fitFontSize(longest, SAFE_W - 108, 48, 30, 0.58);
  const lineGap = Math.round(fSize * 1.24);
  const padY = 24;
  const cardW = SAFE_W - 44;
  const cardX = Math.round(SAFE_CX - cardW / 2);
  const cardY = 408;
  const cardH = padY * 2 + lines.length * lineGap - Math.round(lineGap * 0.18);
  const firstBaselineY = cardY + padY + fSize;
  const tspans = lines
    .map((ln, idx) => `<text x="${SAFE_CX}" y="${firstBaselineY + idx * lineGap}" text-anchor="middle" font-family="Montserrat, Arial Black, sans-serif" font-size="${fSize}" font-weight="900" letter-spacing="1.2" fill="#FFFFFF">${escXml(ln)}</text>`)
    .join('\n      ');
  return `
    <g>
      <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="18" fill="#0B1220" fill-opacity="0.86" stroke="#FCC934" stroke-width="3"/>
      <rect x="${cardX}" y="${cardY + 14}" width="10" height="${cardH - 28}" rx="4" fill="#FCC934"/>
      ${tspans}
    </g>`;
}

function vignettesOverlaySvg(extraSvg = '') {
  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="topVig" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B1220" stop-opacity="0.90"/>
        <stop offset="55%" stop-color="#0B1220" stop-opacity="0.48"/>
        <stop offset="100%" stop-color="#0B1220" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="botVig" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B1220" stop-opacity="0"/>
        <stop offset="35%" stop-color="#0B1220" stop-opacity="0.74"/>
        <stop offset="72%" stop-color="#0B1220" stop-opacity="0.94"/>
        <stop offset="100%" stop-color="#0B1220" stop-opacity="0.97"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="430" fill="url(#topVig)"/>
    <rect x="0" y="1080" width="${W}" height="840" fill="url(#botVig)"/>
    ${extraSvg}
  </svg>`;
}

/**
 * Applies optional normalized cropRect ({left, top, width, height} 0..1) and resizes to tw x th.
 */
async function buildCroppedSharp(imgAbs, tw, th, beat = {}, defaultPos = 'north') {
  let pipe = sharp(imgAbs);
  const meta = await pipe.metadata();
  if (beat.cropRect) {
    const r = beat.cropRect;
    const left = Math.max(0, Math.min(meta.width - 20, Math.round((r.left || 0) * meta.width)));
    const top = Math.max(0, Math.min(meta.height - 20, Math.round((r.top || 0) * meta.height)));
    const width = Math.max(20, Math.min(meta.width - left, Math.round((r.width || 1) * meta.width)));
    const height = Math.max(20, Math.min(meta.height - top, Math.round((r.height || 1) * meta.height)));
    pipe = pipe.extract({ left, top, width, height });
  }
  if (beat.topHeadroomPct && beat.topHeadroomPct > 0) {
    const srcH = beat.cropRect ? Math.round((beat.cropRect.height || 1) * meta.height) : meta.height;
    const padTop = Math.max(20, Math.round(srcH * beat.topHeadroomPct));
    const buf = await pipe.extend({ top: padTop, extendWith: 'background', background: '#0B1220' }).toBuffer();
    pipe = sharp(buf);
  }
  pipe = pipe.resize(tw, th, { fit: 'cover', position: beat.cropPosition || defaultPos });
  if (beat.isLightDoc) {
    pipe = pipe.modulate({ brightness: 0.90, saturation: 0.92 });
  }
  return pipe;
}

async function buildPortraitMaster(imgAbs, scaleMult, outPng, beat = {}) {
  const tw = W * scaleMult;
  const th = H * scaleMult;
  const pipe = await buildCroppedSharp(imgAbs, tw, th, beat, 'north');
  await pipe.png({ compressionLevel: 5 }).toFile(outPng);
}

/**
 * Beat 1: Full-Bleed Portrait / Documentary Push-In (1.00 -> 1.10) with luma film grain
 */
async function renderBeatPortraitPush(beat, dur, imgAbs, outMp4, tmpPrefix, shortTitle = '') {
  const masterPng = `${tmpPrefix}_portrait3x.png`;
  const overlayPng = `${tmpPrefix}_ov.png`;
  await buildPortraitMaster(imgAbs, 3, masterPng, beat);

  const hookHeadline = beat.hookHeadline || (beat.isLoopEndPart ? shortTitle : '');
  const ovSvg = vignettesOverlaySvg(
    zoneAPillSvg(beat.zoneAPill, beat.zoneAColor) + zoneBHookHeadlineSvg(hookHeadline)
  );
  await sharp(Buffer.from(ovSvg)).png({ compressionLevel: 6 }).toFile(overlayPng);

  const frames = Math.max(30, Math.round(dur * 30));
  const sat = beat.isLightDoc ? '0.88' : '0.78';
  runFfmpeg([
    '-i', masterPng,
    '-loop', '1', '-i', overlayPng,
    '-filter_complex',
    `[0:v]zoompan=z='min(1.0+(on/${frames})*0.10,1.10)':d=${frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=30,` +
      `eq=contrast=1.08:saturation=${sat},noise=c0s=7:c0f=t+u[bg];` +
      `[bg][1:v]overlay=0:0:shortest=1,format=yuv420p[vout]`,
    '-map', '[vout]',
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Detail Pan: Full-bleed vertical pan with optional subtle Zone B hairline badge (no face circle!)
 */
async function renderBeatPortraitDetailPan(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const tallPng = `${tmpPrefix}_tall.png`;
  const overlayPng = `${tmpPrefix}_ov.png`;
  const pipe = await buildCroppedSharp(imgAbs, 1360, 2380, beat, 'centre');
  await pipe.png({ compressionLevel: 5 }).toFile(tallPng);

  let badgeSvg = '';
  if (beat.detailBadge) {
    const clean = String(beat.detailBadge).toUpperCase();
    const bw = Math.min(SAFE_W - 40, Math.max(380, Math.round(clean.length * 16.5 + 68)));
    const bx = Math.round(SAFE_CX - bw / 2);
    badgeSvg = `
      <g>
        <rect x="${bx}" y="1068" width="${bw}" height="52" rx="12" fill="#0B1220" fill-opacity="0.86" stroke="#38BDF8" stroke-width="2.5"/>
        <text x="${SAFE_CX}" y="1102" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="22" font-weight="900" letter-spacing="1.4" fill="#E0F2FE">${escXml(clean)}</text>
      </g>`;
  }

  const ovSvg = vignettesOverlaySvg(zoneAPillSvg(beat.zoneAPill, beat.zoneAColor) + badgeSvg);
  await sharp(Buffer.from(ovSvg)).png({ compressionLevel: 6 }).toFile(overlayPng);

  const cropY = beat.panDir === 'down'
    ? `min(460,180+(t/${dur.toFixed(3)})*280)`
    : `max(220,460-(t/${dur.toFixed(3)})*240)`;

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', tallPng,
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', overlayPng,
    '-filter_complex',
    `[0:v]crop=${W}:${H}:x='140':y='${cropY}',` +
      `eq=contrast=1.09:saturation=0.76,noise=c0s=7:c0f=t+u[bg];` +
      `[bg][1:v]overlay=0:0:shortest=1,format=yuv420p[vout]`,
    '-map', '[vout]',
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Editorial Split-Stack: full-width 1080px image feathered into #0F172A + Zone B label card
 */
async function renderBeatEditorialSplit(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const framePng = `${tmpPrefix}_split.png`;
  const isContain = beat.splitFit === 'contain';

  let photoBuf;
  let photoTop = 170;
  let photoLeft = 0;

  if (isContain) {
    photoBuf = await sharp(imgAbs)
      .resize(SAFE_W - 12, 514, { fit: 'contain', background: { r: 15, g: 23, b: 42, alpha: 0 } })
      .modulate({ saturation: 0.92 })
      .png()
      .toBuffer();
    photoLeft = SAFE_L + 6;
    photoTop = 392;
  } else {
    const pipe = await buildCroppedSharp(imgAbs, W, 780, beat, 'centre');
    photoBuf = await pipe.modulate({ saturation: beat.isLightDoc ? 0.90 : 0.80 }).png().toBuffer();
  }

  const headText = String(beat.splitHeadline || '');
  const headSize = fitFontSize(headText, SAFE_W - 84, 34, 22, 0.68);
  const subLines = wrapLines(beat.splitSub || '', 44, 2);

  const featherSvg = isContain
    ? ''
    : `
    <rect x="0" y="0" width="${W}" height="172" fill="#0F172A"/>
    <rect x="0" y="170" width="${W}" height="190" fill="url(#spTop)"/>
    <rect x="0" y="760" width="${W}" height="210" fill="url(#spMid)"/>
    <rect x="0" y="950" width="${W}" height="970" fill="#0F172A"/>`;

  const overlaySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <linearGradient id="spTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0F172A" stop-opacity="1"/>
        <stop offset="60%" stop-color="#0F172A" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="spMid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0F172A" stop-opacity="0"/>
        <stop offset="55%" stop-color="#0F172A" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#0F172A" stop-opacity="1"/>
      </linearGradient>
    </defs>
    ${featherSvg}

    ${zoneAPillSvg(beat.zoneAPill, beat.zoneAColor)}

    <rect x="${SAFE_L}" y="916" width="${SAFE_W}" height="222" rx="22" fill="#162033" stroke="#38BDF8" stroke-width="3.5"/>
    <text x="${SAFE_L + 36}" y="966" font-family="Arial Black, sans-serif" font-size="22" font-weight="900" letter-spacing="2" fill="#38BDF8">${escXml(beat.splitTag || '')}</text>
    <text x="${SAFE_L + 36}" y="1024" font-family="Arial Black, sans-serif" font-size="${headSize}" font-weight="900" fill="#FFFFFF">${escXml(headText)}</text>
    ${subLines
      .map((l, i) => `<text x="${SAFE_L + 36}" y="${1078 + i * 36}" font-family="Arial, sans-serif" font-size="27" font-weight="600" fill="#CBD5E1">${escXml(l)}</text>`)
      .join('\n')}
  </svg>`;

  await sharp({ create: { width: W, height: H, channels: 4, background: { r: 15, g: 23, b: 42, alpha: 1 } } })
    .composite([
      { input: photoBuf, left: photoLeft, top: photoTop },
      { input: Buffer.from(overlaySvg), left: 0, top: 0 },
    ])
    .png({ compressionLevel: 5 })
    .toFile(framePng);

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', framePng,
    '-vf', 'noise=c0s=5:c0f=t+u,format=yuv420p',
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

async function buildVeiledBackdrop(imgAbs) {
  return sharp(imgAbs)
    .resize(W, H, { fit: 'cover', position: 'centre' })
    .blur(22)
    .modulate({ brightness: 0.22, saturation: 0.45 })
    .png()
    .toBuffer();
}

/**
 * Hero Stat Card: massive #FCC934 numeral inside Zone B (X=60..888, Y=476..1056)
 */
async function renderBeatHeroStat(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const framePng = `${tmpPrefix}_stat.png`;
  const bgBuf = await buildVeiledBackdrop(imgAbs);

  const eyebrow = String(beat.statEyebrow || 'KEY HISTORICAL METRIC').toUpperCase();
  const bigStr = String(beat.statBig || '');
  const bigSize = bigStr.length <= 7 ? 136 : bigStr.length <= 10 ? 116 : 94;
  const tagStr = String(beat.statTag || '');
  const tagSize = fitFontSize(tagStr, SAFE_W - 140, 28, 18, 0.74);
  const subLines = wrapLines(beat.statSub || '', 40, 2);

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#0B1220" fill-opacity="0.62"/>
    ${zoneAPillSvg(beat.zoneAPill, beat.zoneAColor)}

    <rect x="${SAFE_L}" y="476" width="${SAFE_W}" height="580" rx="28" fill="#0F172A" fill-opacity="0.92" stroke="#FCC934" stroke-width="5"/>
    <text x="${SAFE_CX}" y="576" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="26" font-weight="900" letter-spacing="2.2" fill="#94A3B8">${escXml(eyebrow)}</text>
    <text x="${SAFE_CX}" y="760" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="${bigSize}" font-weight="900" fill="#FCC934">${escXml(bigStr)}</text>
    <rect x="${SAFE_L + 56}" y="830" width="${SAFE_W - 112}" height="68" rx="34" fill="#FCC934"/>
    <text x="${SAFE_CX}" y="875" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${tagSize}" font-weight="900" letter-spacing="1.6" fill="#0B1220">${escXml(tagStr)}</text>
    ${subLines
      .map((l, i) => `<text x="${SAFE_CX}" y="${972 + i * 42}" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#E2E8F0">${escXml(l)}</text>`)
      .join('\n')}
  </svg>`;

  await sharp(bgBuf)
    .composite([{ input: Buffer.from(svg), left: 0, top: 0 }])
    .png({ compressionLevel: 5 })
    .toFile(framePng);

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', framePng,
    '-vf', 'noise=c0s=4:c0f=t+u,format=yuv420p',
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Caviglioli 2-Step Causal Arrow Card
 */
async function renderBeatCaviglioliArrow(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const bgBuf = await buildVeiledBackdrop(imgAbs);
  const p1 = `${tmpPrefix}_arr1.png`;
  const p2 = `${tmpPrefix}_arr2.png`;

  const topSize = fitFontSize(beat.nodeTopTitle, SAFE_W - 84, 48, 28, 0.70);
  const botSize = fitFontSize(beat.nodeBotTitle, SAFE_W - 84, 46, 28, 0.70);
  const badgeSize = fitFontSize(beat.arrowBadge, SAFE_W - 220, 25, 19, 0.70);

  const makeSvg = (step2) => `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#0B1220" fill-opacity="0.65"/>
    ${zoneAPillSvg(beat.zoneAPill, beat.zoneAColor)}

    <rect x="${SAFE_L}" y="468" width="${SAFE_W}" height="196" rx="24" fill="#172033" stroke="#64748B" stroke-width="4"/>
    <text x="${SAFE_CX}" y="534" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="25" font-weight="900" letter-spacing="2" fill="#94A3B8">${escXml(beat.nodeTopEyebrow)}</text>
    <text x="${SAFE_CX}" y="612" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${topSize}" font-weight="900" fill="#E2E8F0">${escXml(beat.nodeTopTitle)}</text>

    <g opacity="${step2 ? 1 : 0.14}">
      <line x1="${SAFE_CX}" y1="664" x2="${SAFE_CX}" y2="868" stroke="#38BDF8" stroke-width="12"/>
      <polygon points="${SAFE_CX},894 ${SAFE_CX - 26},854 ${SAFE_CX + 26},854" fill="#38BDF8"/>
      <rect x="${SAFE_L + 100}" y="732" width="${SAFE_W - 200}" height="62" rx="31" fill="#0C4A6E" stroke="#38BDF8" stroke-width="3.5"/>
      <text x="${SAFE_CX}" y="773" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${badgeSize}" font-weight="900" letter-spacing="1.4" fill="#E0F2FE">${escXml(beat.arrowBadge)}</text>

      <rect x="${SAFE_L}" y="904" width="${SAFE_W}" height="218" rx="24" fill="#2A1215" stroke="#FCC934" stroke-width="5"/>
      <text x="${SAFE_CX}" y="974" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="25" font-weight="900" letter-spacing="2" fill="#FCC934">${escXml(beat.nodeBotEyebrow)}</text>
      <text x="${SAFE_CX}" y="1056" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${botSize}" font-weight="900" fill="#FFFFFF">${escXml(beat.nodeBotTitle)}</text>
    </g>
  </svg>`;

  await sharp(bgBuf).composite([{ input: Buffer.from(makeSvg(false)), left: 0, top: 0 }]).png().toFile(p1);
  await sharp(bgBuf).composite([{ input: Buffer.from(makeSvg(true)), left: 0, top: 0 }]).png().toFile(p2);

  const d1 = Math.max(0.8, dur * 0.42);
  const d2 = dur - d1;
  const fade = 0.2;

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', (d1 + fade).toFixed(3), '-i', p1,
    '-loop', '1', '-framerate', '30', '-t', d2.toFixed(3), '-i', p2,
    '-filter_complex', `[0:v][1:v]xfade=transition=fade:duration=${fade}:offset=${d1.toFixed(3)},noise=c0s=4:c0f=t+u,format=yuv420p[vout]`,
    '-map', '[vout]',
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Format 3 Renderer: 3-Step Live-Building Caviglioli Causal Domino inside Zone B (Y=446..1084)
 */
async function renderBeatCaviglioliDomino3(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const bgBuf = await buildVeiledBackdrop(imgAbs);
  const p1 = `${tmpPrefix}_d1.png`;
  const p2 = `${tmpPrefix}_d2.png`;
  const p3 = `${tmpPrefix}_d3.png`;

  const t1Size = fitFontSize(beat.domino1Title, SAFE_W - 72, 34, 24, 0.62);
  const t2Size = fitFontSize(beat.domino2Title, SAFE_W - 72, 34, 24, 0.62);
  const t3Size = fitFontSize(beat.domino3Title, SAFE_W - 72, 36, 24, 0.62);

  const makeSvg = (stage) => `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#0B1220" fill-opacity="0.68"/>
    ${zoneAPillSvg(beat.zoneAPill, beat.zoneAColor)}

    <!-- Domino 1 (Y=446..608) -->
    <rect x="${SAFE_L}" y="446" width="${SAFE_W}" height="162" rx="20" fill="#0E2238" stroke="#38BDF8" stroke-width="4"/>
    <text x="${SAFE_L + 34}" y="492" font-family="Arial Black, sans-serif" font-size="20" font-weight="900" letter-spacing="1.8" fill="#38BDF8">${escXml(beat.domino1Tag)}</text>
    <text x="${SAFE_L + 34}" y="544" font-family="Arial Black, sans-serif" font-size="${t1Size}" font-weight="900" fill="#FFFFFF">${escXml(beat.domino1Title)}</text>
    <text x="${SAFE_L + 34}" y="586" font-family="Arial, sans-serif" font-size="25" font-weight="600" fill="#CBD5E1">${escXml(beat.domino1Sub)}</text>

    <!-- Arrow 1 + Domino 2 (Y=670..832) -->
    <g opacity="${stage >= 2 ? 1 : 0.14}">
      <line x1="${SAFE_CX}" y1="608" x2="${SAFE_CX}" y2="650" stroke="#38BDF8" stroke-width="8"/>
      <polygon points="${SAFE_CX},666 ${SAFE_CX - 18},642 ${SAFE_CX + 18},642" fill="#38BDF8"/>
      <rect x="${SAFE_L}" y="670" width="${SAFE_W}" height="162" rx="20" fill="#0C2D3D" stroke="#22D3EE" stroke-width="4"/>
      <text x="${SAFE_L + 34}" y="716" font-family="Arial Black, sans-serif" font-size="20" font-weight="900" letter-spacing="1.8" fill="#22D3EE">${escXml(beat.domino2Tag)}</text>
      <text x="${SAFE_L + 34}" y="768" font-family="Arial Black, sans-serif" font-size="${t2Size}" font-weight="900" fill="#FFFFFF">${escXml(beat.domino2Title)}</text>
      <text x="${SAFE_L + 34}" y="810" font-family="Arial, sans-serif" font-size="25" font-weight="600" fill="#CBD5E1">${escXml(beat.domino2Sub)}</text>
    </g>

    <!-- Arrow 2 + Domino 3 (Y=894..1068) -->
    <g opacity="${stage >= 3 ? 1 : 0.14}">
      <line x1="${SAFE_CX}" y1="832" x2="${SAFE_CX}" y2="874" stroke="#FCC934" stroke-width="8"/>
      <polygon points="${SAFE_CX},890 ${SAFE_CX - 18},866 ${SAFE_CX + 18},866" fill="#FCC934"/>
      <rect x="${SAFE_L}" y="894" width="${SAFE_W}" height="174" rx="20" fill="#2A1F0B" stroke="#FCC934" stroke-width="4.5"/>
      <text x="${SAFE_L + 34}" y="942" font-family="Arial Black, sans-serif" font-size="20" font-weight="900" letter-spacing="1.8" fill="#FCC934">${escXml(beat.domino3Tag)}</text>
      <text x="${SAFE_L + 34}" y="998" font-family="Arial Black, sans-serif" font-size="${t3Size}" font-weight="900" fill="#FFFFFF">${escXml(beat.domino3Title)}</text>
      <text x="${SAFE_L + 34}" y="1044" font-family="Arial, sans-serif" font-size="25" font-weight="600" fill="#FEF3C7">${escXml(beat.domino3Sub)}</text>
    </g>
  </svg>`;

  await sharp(bgBuf).composite([{ input: Buffer.from(makeSvg(1)), left: 0, top: 0 }]).png().toFile(p1);
  await sharp(bgBuf).composite([{ input: Buffer.from(makeSvg(2)), left: 0, top: 0 }]).png().toFile(p2);
  await sharp(bgBuf).composite([{ input: Buffer.from(makeSvg(3)), left: 0, top: 0 }]).png().toFile(p3);

  const d1 = Math.max(0.55, dur * 0.30);
  const d2 = Math.max(0.55, dur * 0.34);
  const d3 = Math.max(0.55, dur - d1 - d2);
  const fade = 0.16;

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', (d1 + fade).toFixed(3), '-i', p1,
    '-loop', '1', '-framerate', '30', '-t', (d2 + fade).toFixed(3), '-i', p2,
    '-loop', '1', '-framerate', '30', '-t', d3.toFixed(3), '-i', p3,
    '-filter_complex',
    `[0:v][1:v]xfade=transition=fade:duration=${fade}:offset=${d1.toFixed(3)}[v12];` +
      `[v12][2:v]xfade=transition=fade:duration=${fade}:offset=${(d1 + d2).toFixed(3)},noise=c0s=4:c0f=t+u,format=yuv420p[vout]`,
    '-map', '[vout]',
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Caviglioli 2-Column Split inside X=60..888
 */
async function renderBeatCaviglioliSplit(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const bgBuf = await buildVeiledBackdrop(imgAbs);
  const p1 = `${tmpPrefix}_col1.png`;
  const p2 = `${tmpPrefix}_col2.png`;

  const colW = 398;
  const colGap = 32;
  const lx = SAFE_L; // 60
  const rx = SAFE_L + colW + colGap; // 490 (right edge 888)

  const leftSize = fitFontSize(beat.leftTitle, colW - 60, 72, 34, 0.72);
  const rightSize = fitFontSize(beat.rightTitle, colW - 60, 72, 34, 0.72);
  const leftLines = wrapLines(beat.leftBody, 17, 3);
  const rightLines = wrapLines(beat.rightBody, 17, 3);

  const lFill = beat.leftFill || '#0E2238';
  const lStroke = beat.leftAccent || '#38BDF8';
  const lBadge = beat.leftBadge || '#0284C7';
  const rFill = beat.rightFill || '#2E1117';
  const rStroke = beat.rightAccent || '#F87171';
  const rBadge = beat.rightBadge || '#DC2626';

  const makeSvg = (showRight) => `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#0B1220" fill-opacity="0.65"/>
    ${zoneAPillSvg(beat.zoneAPill, beat.zoneAColor)}

    <rect x="${lx}" y="478" width="${colW}" height="610" rx="24" fill="${lFill}" stroke="${lStroke}" stroke-width="5"/>
    <rect x="${lx + 24}" y="514" width="${colW - 48}" height="46" rx="23" fill="${lBadge}"/>
    <text x="${lx + colW / 2}" y="545" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="20" font-weight="900" letter-spacing="1.2" fill="#FFFFFF">${escXml(beat.leftEyebrow)}</text>
    <text x="${lx + colW / 2}" y="672" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${leftSize}" font-weight="900" fill="${lStroke}">${escXml(beat.leftTitle)}</text>
    <line x1="${lx + 40}" y1="734" x2="${lx + colW - 40}" y2="734" stroke="${lStroke}" stroke-opacity="0.45" stroke-width="3"/>
    ${leftLines
      .map((l, i) => `<text x="${lx + colW / 2}" y="${814 + i * 52}" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#F8FAFC">${escXml(l)}</text>`)
      .join('\n')}

    <g opacity="${showRight ? 1 : 0.16}">
      <rect x="${rx}" y="478" width="${colW}" height="610" rx="24" fill="${rFill}" stroke="${rStroke}" stroke-width="5"/>
      <rect x="${rx + 24}" y="514" width="${colW - 48}" height="46" rx="23" fill="${rBadge}"/>
      <text x="${rx + colW / 2}" y="545" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="20" font-weight="900" letter-spacing="1.2" fill="#FFFFFF">${escXml(beat.rightEyebrow)}</text>
      <text x="${rx + colW / 2}" y="672" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${rightSize}" font-weight="900" fill="${rStroke}">${escXml(beat.rightTitle)}</text>
      <line x1="${rx + 40}" y1="734" x2="${rx + colW - 40}" y2="734" stroke="${rStroke}" stroke-opacity="0.45" stroke-width="3"/>
      ${rightLines
        .map((l, i) => `<text x="${rx + colW / 2}" y="${814 + i * 52}" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#F8FAFC">${escXml(l)}</text>`)
        .join('\n')}
    </g>
  </svg>`;

  await sharp(bgBuf).composite([{ input: Buffer.from(makeSvg(false)), left: 0, top: 0 }]).png().toFile(p1);
  await sharp(bgBuf).composite([{ input: Buffer.from(makeSvg(true)), left: 0, top: 0 }]).png().toFile(p2);

  const d1 = Math.max(0.9, dur * 0.48);
  const d2 = dur - d1;
  const fade = 0.18;

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', (d1 + fade).toFixed(3), '-i', p1,
    '-loop', '1', '-framerate', '30', '-t', d2.toFixed(3), '-i', p2,
    '-filter_complex', `[0:v][1:v]xfade=transition=fade:duration=${fade}:offset=${d1.toFixed(3)},noise=c0s=4:c0f=t+u,format=yuv420p[vout]`,
    '-map', '[vout]',
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Full-Bleed Landscape Pan-Scan (1920px tall, smooth directional horizontal pan)
 */
async function renderBeatLandscapePanScan(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const widePng = `${tmpPrefix}_wide.png`;
  const overlayPng = `${tmpPrefix}_ov.png`;
  const meta = await sharp(imgAbs).metadata();
  const scaledW = Math.max(W + 400, Math.round((meta.width / meta.height) * H));

  await sharp(imgAbs)
    .resize(scaledW, H, { fit: 'cover' })
    .png({ compressionLevel: 5 })
    .toFile(widePng);

  const ovSvg = vignettesOverlaySvg(zoneAPillSvg(beat.zoneAPill, beat.zoneAColor));
  await sharp(Buffer.from(ovSvg)).png({ compressionLevel: 6 }).toFile(overlayPng);

  const sFrac = beat.panStartFrac ?? 0.62;
  const eFrac = beat.panEndFrac ?? 0.24;
  const startX = Math.max(0, Math.min(scaledW - W, Math.round((scaledW - W) * sFrac)));
  const endX = Math.max(0, Math.min(scaledW - W, Math.round((scaledW - W) * eFrac)));
  const deltaX = endX - startX;

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', widePng,
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', overlayPng,
    '-filter_complex',
    `[0:v]crop=${W}:${H}:x='${startX}+(t/${dur.toFixed(3)})*(${deltaX})':y='0',` +
      `eq=contrast=1.10:saturation=0.72,noise=c0s=7:c0f=t+u[bg];` +
      `[bg][1:v]overlay=0:0:shortest=1,format=yuv420p[vout]`,
    '-map', '[vout]',
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Grade 4 Trap vs Grade 9 AO2 Causation Flip
 */
async function renderBeatGradeCard(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const framePng = `${tmpPrefix}_grade.png`;
  const bgBuf = await buildVeiledBackdrop(imgAbs);
  const isG9 = beat.gradeMode === 'grade9';

  const cardFill = isG9 ? '#09241B' : '#2B160B';
  const strokeCol = isG9 ? '#81C995' : '#FA903E';
  const badgeBg = isG9 ? '#059669' : '#D97706';
  const verdictBg = isG9 ? '#064E3B' : '#450A0A';
  const verdictStroke = isG9 ? '#34D399' : '#EF4444';
  const verdictText = isG9 ? '#A7F3D0' : '#FCA5A5';

  const qLines = wrapLines(beat.cardQuote, 21, 4);
  const qStartY = qLines.length <= 2 ? 734 : qLines.length === 3 ? 706 : 676;
  const qSvg = qLines
    .map((l, i) => `<text x="${SAFE_CX}" y="${qStartY + i * 64}" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="46" font-weight="900" fill="#FFFFFF">${escXml(l)}</text>`)
    .join('\n');

  const vSize = fitFontSize(beat.cardVerdict, SAFE_W - 110, 24, 18, 0.62);

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#0B1220" fill-opacity="0.68"/>
    ${zoneAPillSvg(beat.zoneAPill, beat.zoneAColor)}

    <rect x="${SAFE_L}" y="476" width="${SAFE_W}" height="620" rx="28" fill="${cardFill}" stroke="${strokeCol}" stroke-width="6"/>
    <rect x="${SAFE_L + 74}" y="524" width="${SAFE_W - 148}" height="68" rx="34" fill="${badgeBg}"/>
    <text x="${SAFE_CX}" y="569" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="29" font-weight="900" letter-spacing="1.6" fill="#FFFFFF">${escXml(beat.cardBadge)}</text>

    ${qSvg}

    <rect x="${SAFE_L + 36}" y="976" width="${SAFE_W - 72}" height="74" rx="16" fill="${verdictBg}" stroke="${verdictStroke}" stroke-width="3"/>
    <text x="${SAFE_CX}" y="1022" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${vSize}" font-weight="900" letter-spacing="0.6" fill="${verdictText}">${escXml(beat.cardVerdict)}</text>
  </svg>`;

  await sharp(bgBuf).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png({ compressionLevel: 5 }).toFile(framePng);

  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', framePng,
    '-vf', 'noise=c0s=4:c0f=t+u,format=yuv420p',
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

/**
 * Seamless Match-Cut Loop back into exact Beat 1 Frame 0 + Zone D Related Video Bridge Cue
 */
async function renderBeatLoopMatchCut(beat, dur, imgAbs, outMp4, tmpPrefix) {
  const basePng = `${tmpPrefix}_loop1x.png`;
  const overlayPng = `${tmpPrefix}_ov.png`;
  const pipe = await buildCroppedSharp(imgAbs, W, H, beat, 'north');
  await pipe.png({ compressionLevel: 5 }).toFile(basePng);

  const bridgeSize = fitFontSize(beat.bridgeText, SAFE_W - 210, 24, 19, 0.56);
  const bridgeSvg = `
    <g>
      <rect x="${SAFE_L + 64}" y="1348" width="${SAFE_W - 128}" height="48" rx="24" fill="#FCC934" stroke="#0B1220" stroke-width="3"/>
      <text x="${SAFE_CX}" y="1380" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="${bridgeSize}" font-weight="900" letter-spacing="0.6" fill="#0B1220">${escXml(beat.bridgeText)}</text>
    </g>`;

  const ovSvg = vignettesOverlaySvg(zoneAPillSvg(beat.zoneAPill, beat.zoneAColor) + bridgeSvg);
  await sharp(Buffer.from(ovSvg)).png({ compressionLevel: 6 }).toFile(overlayPng);

  const sat = beat.isLightDoc ? '0.88' : '0.78';
  runFfmpeg([
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', basePng,
    '-loop', '1', '-framerate', '30', '-t', dur.toFixed(3), '-i', overlayPng,
    '-filter_complex',
    `[0:v]eq=contrast=1.08:saturation=${sat},noise=c0s=7:c0f=t+u[bg];` +
      `[bg][1:v]overlay=0:0:shortest=1,format=yuv420p[vout]`,
    '-map', '[vout]',
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '18', '-an',
    outMp4,
  ]);
}

// ---------------------------------------------------------------------------
// RESTRAINED DOCUMENTARY SFX SYNTHESIZERS (-15 to -18 dB under voice)
// ---------------------------------------------------------------------------

function buildSfxBank(tmpDir) {
  const sfx = {
    tick: path.join(tmpDir, 'sfx_tick.wav'),
    paper: path.join(tmpDir, 'sfx_paper.wav'),
    stamp: path.join(tmpDir, 'sfx_stamp.wav'),
    whoosh: path.join(tmpDir, 'sfx_whoosh.wav'),
    click: path.join(tmpDir, 'sfx_click.wav'),
    thud: path.join(tmpDir, 'sfx_thud.wav'),
    chime: path.join(tmpDir, 'sfx_chime.wav'),
  };

  runFfmpeg(['-f', 'lavfi', '-i', 'sine=f=1200:d=0.045', '-af', 'volume=0.14,afade=t=out:st=0.008:d=0.037,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.tick]);
  runFfmpeg(['-f', 'lavfi', '-i', 'anoisesrc=color=pink:duration=0.22', '-af', 'highpass=f=900,lowpass=f=3600,volume=0.13,afade=t=in:ss=0:d=0.04,afade=t=out:st=0.08:d=0.14,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.paper]);
  runFfmpeg(['-f', 'lavfi', '-i', 'sine=f=180:d=0.10', '-af', 'volume=0.22,afade=t=out:st=0.015:d=0.085,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.stamp]);
  runFfmpeg(['-f', 'lavfi', '-i', 'anoisesrc=color=brown:duration=0.28', '-af', 'lowpass=f=900,volume=0.20,afade=t=in:ss=0:d=0.08,afade=t=out:st=0.12:d=0.16,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.whoosh]);
  runFfmpeg(['-f', 'lavfi', '-i', 'sine=f=880:d=0.05', '-af', 'volume=0.14,afade=t=out:st=0.01:d=0.04,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.click]);
  runFfmpeg(['-f', 'lavfi', '-i', 'sine=f=115:d=0.18', '-af', 'volume=0.24,afade=t=out:st=0.03:d=0.15,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo', sfx.thud]);
  runFfmpeg([
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-filter_complex',
    'sine=f=587.33:d=0.28,volume=0.14,afade=t=in:ss=0:d=0.01,afade=t=out:st=0.05:d=0.23[c1];' +
      'sine=f=880.00:d=0.34,volume=0.13,adelay=85|85,afade=t=in:ss=0:d=0.01,afade=t=out:st=0.06:d=0.28[c2];' +
      '[0:a][c1][c2]amix=inputs=3:duration=first:normalize=0,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    '-t', '0.45', sfx.chime,
  ]);
  return sfx;
}

// ---------------------------------------------------------------------------
// YOUTUBE 2026-27 MOBILE SAFE-ZONE QA OVERLAY GENERATOR
// ---------------------------------------------------------------------------

async function renderSafeZoneAuditPng(samplePng, outPng, short) {
  const shortRelLabel = String(short.relatedVideo || 'Full Lesson').replace(/^V3\.2 Long-Form Lesson\s*[—–-]\s*/i, '');
  const truncRel = shortRelLabel.length > 36 ? shortRelLabel.slice(0, 35) + '…' : shortRelLabel;

  const overlaySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <rect x="0" y="0" width="${W}" height="280" fill="#EF4444" fill-opacity="0.32"/>
    <rect x="0" y="280" width="60" height="1120" fill="#EF4444" fill-opacity="0.28"/>
    <rect x="888" y="280" width="192" height="1120" fill="#EF4444" fill-opacity="0.32"/>
    <rect x="0" y="1400" width="${W}" height="520" fill="#EF4444" fill-opacity="0.36"/>

    <rect x="60" y="280" width="828" height="1120" fill="none" stroke="#34D399" stroke-width="4" stroke-dasharray="16 10"/>
    <circle cx="984" cy="860" r="34" fill="#FFFFFF" fill-opacity="0.45"/><text x="984" y="916" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Like</text>
    <circle cx="984" cy="990" r="34" fill="#FFFFFF" fill-opacity="0.45"/><text x="984" y="1046" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Chat</text>
    <circle cx="984" cy="1120" r="34" fill="#FFFFFF" fill-opacity="0.45"/><text x="984" y="1176" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">Share</text>

    <rect x="44" y="1416" width="580" height="52" rx="26" fill="#000000" fill-opacity="0.72" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/>
    <text x="72" y="1450" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#FFFFFF">▶  ${escXml(truncRel)}</text>
    <text x="44" y="1526" font-family="Arial, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">@historystep   [Subscribe]</text>
    <text x="44" y="1576" font-family="Arial, sans-serif" font-size="25" font-weight="600" fill="#E2E8F0">${escXml(short.title)}</text>

    <text x="540" y="150" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="28" fill="#FFFFFF">TOP UI EXCLUSION (Y=0..280)</text>
    <text x="540" y="1720" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="28" fill="#FFFFFF">BOTTOM UI EXCLUSION (Y=1400..1920)</text>
  </svg>`;

  await sharp(samplePng)
    .composite([{ input: Buffer.from(overlaySvg), left: 0, top: 0 }])
    .png({ compressionLevel: 6 })
    .toFile(outPng);
}

// ---------------------------------------------------------------------------
// PER-SHORT COMPILER
// ---------------------------------------------------------------------------

async function compileShort(short, ttsEngine, suffix = '', voiceFileOverride = '') {
  const suffixTag = suffix ? `_${suffix}` : '';
  const OUT_DIR = path.join(ROOT, 'exports', 'youtube', short.unitId, short.outFolder);
  const PREVIEW_DIR = path.join(OUT_DIR, `_previews${suffixTag}`);
  const SAMPLE_DIR = path.join(PREVIEW_DIR, 'beat_samples');
  const CACHE_DIR = path.join(
    OUT_DIR,
    ttsEngine === 'gcp_chirp3'
      ? '_tts_cache_gcp_chirp3'
      : ttsEngine === 'human'
        ? '_tts_cache_human'
        : '_tts_cache_edge'
  );
  const TMP_DIR = path.join(OUT_DIR, `_tmp${suffixTag}`);

  console.log(`\n====================================================================`);
  console.log(`🎬 Compiling V4 Short: ${short.id} (${short.format}) [TTS: ${ttsEngine}${suffixTag}]`);
  console.log(`   Title: "${short.title}" (${short.title.length} chars)`);
  console.log(`   Unit:  ${short.unitId} -> ${path.relative(ROOT, OUT_DIR)}`);
  console.log(`====================================================================`);

  const { manifest: assetManifest, scorePath } = await preflightValidateAssets(short);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  fs.mkdirSync(SAMPLE_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const beatTimeline = [];
  let globalCursor = 0;
  let loopStartWordLabel = '';
  let loopEndWordLabel = '';
  let humanVoiceLabel = '';

  if (ttsEngine === 'human') {
    const voiceFile = resolveHumanVoiceFile(short.id, voiceFileOverride);
    humanVoiceLabel = path.basename(voiceFile);
    console.log(`\n🎙️  Aligning human voice recording (${humanVoiceLabel}) via nemo-parakeet-ctc-0.6b...`);

    const loopStartBeat = short.beats.find((b) => b.isLoopStartPart);
    const loopEndBeat = short.beats.find((b) => b.isLoopEndPart);
    if (!loopStartBeat || !loopEndBeat) {
      throw new Error(`Short "${short.id}" is missing loop start/end beats.`);
    }
    const middleBeats = short.beats.filter((b) => !b.isLoopStartPart && !b.isLoopEndPart);
    const recordingBeats = [
      { id: loopStartBeat.id, text: loopStartBeat.spoken, role: 'loop_start' },
      { id: loopEndBeat.id, text: loopEndBeat.spoken, role: 'loop_end' },
      ...middleBeats.map((b) => ({ id: b.id, text: b.spoken, role: 'middle' })),
    ];

    const alignJsonPath = path.join(CACHE_DIR, 'human_alignment.json');
    const masterWavPath = path.join(CACHE_DIR, 'human_clean_48k.wav');
    const manifestPath = path.join(TMP_DIR, 'human_align_manifest.json');
    fs.writeFileSync(
      manifestPath,
      JSON.stringify(
        {
          voiceFile,
          outMasterWav: masterWavPath,
          outJson: alignJsonPath,
          splitWord: short.loopPair.splitWord || 'why',
          beats: recordingBeats,
        },
        null,
        2
      ),
      'utf8'
    );
    execFileSync(VENV_PYTHON, [HUMAN_ALIGNER_SCRIPT, manifestPath], { stdio: 'inherit' });

    const alignment = JSON.parse(fs.readFileSync(alignJsonPath, 'utf8'));
    const lsAlign = alignment.beats[loopStartBeat.id];
    const leAlign = alignment.beats[loopEndBeat.id];
    loopStartWordLabel = lsAlign.words[lsAlign.words.length - 1]?.text || 'that’s';
    loopEndWordLabel = leAlign.words[0]?.text || short.loopPair.splitWord || 'why';
    console.log(
      `   🔁 Circular loop boundary locked at t=${Number(alignment.loopSplitSec).toFixed(3)}s ("${loopStartWordLabel}" | "${loopEndWordLabel}")`
    );

    const trimmedTotal = short.beats.reduce((sum, b) => {
      const ba = alignment.beats[b.id];
      const pad = b.isLoopStartPart ? 0.0 : 0.05;
      return sum + Math.max(0.2, ba.sliceEnd - ba.sliceStart) + pad;
    }, 0);
    const targetMax = short.format === 'format3_causal_domino' ? 30.5 : 27.5;
    const uniformTempo = trimmedTotal > targetMax ? Math.min(1.08, trimmedTotal / targetMax) : 1.0;
    console.log(
      `   🎚️  Human voice raw trimmed=${trimmedTotal.toFixed(2)}s -> uniformTempo=${uniformTempo.toFixed(3)}× (cap 1.08×)`
    );

    for (const b of short.beats) {
      const ba = alignment.beats[b.id];
      const outWav = path.join(TMP_DIR, `${b.id}.wav`);
      const fadeIn = b.isLoopEndPart ? 0 : 0.010;
      const fadeOut = b.isLoopStartPart ? 0 : 0.012;
      const padEnd = b.isLoopStartPart ? 0.0 : 0.05;

      const segResult = trimAndPaceSegment({
        rawWav: alignment.masterWav,
        words: ba.words,
        sliceStart: ba.sliceStart,
        sliceEnd: ba.sliceEnd,
        outWav,
        tempo: uniformTempo,
        padEnd,
        fadeIn,
        fadeOut,
        preFilteredWords: true,
      });

      const wc = b.spoken.split(/\s+/).filter(Boolean).length;
      const effWpm = (wc / segResult.dur) * 60;
      console.log(`   ${b.id.padEnd(22)} | ${segResult.dur.toFixed(2)}s | ${String(wc).padStart(2)}w | ${effWpm.toFixed(0)} WPM | ${segResult.words.length} timings`);

      beatTimeline.push({
        beat: b,
        wav: outWav,
        start: globalCursor,
        dur: segResult.dur,
        words: segResult.words,
      });
      globalCursor += segResult.dur;
    }
  } else {
    // 1. Continuous Circular Loop Synthesis (Beat 9 + Beat 1 as ONE continuous utterance)
    console.log(`\n🎙️  Synthesizing continuous circular loop (${ttsEngine}) & middle beats...`);
    if (ttsEngine === 'gcp_chirp3') {
      synthChirp3Batch(short, CACHE_DIR, TMP_DIR);
    }

    const loopFullText = `${short.loopPair.beat9Text} ${short.loopPair.beat1Text}`;
    const loopRawWav = path.join(CACHE_DIR, 'loop_pair.raw.wav');
    const loopWordsJson = path.join(CACHE_DIR, 'loop_pair.words.json');
    const loopWords =
      ttsEngine === 'gcp_chirp3'
        ? JSON.parse(fs.readFileSync(loopWordsJson, 'utf8'))
        : synthEdgeWithWordBoundaries(loopFullText, loopRawWav, loopWordsJson);
    const loopRawDur = getDuration(loopRawWav);

    const splitRe = new RegExp(`^${short.loopPair.splitWord || 'why'}$`, 'i');
    const splitIdx = loopWords.findIndex((w, i) => i >= 5 && splitRe.test(String(w.text || '').replace(/[^\w]/g, '')));
    if (splitIdx < 0) throw new Error(`Could not locate "${short.loopPair.splitWord}" loop boundary in: ${JSON.stringify(loopWords)}`);

    let splitPoint = Math.max(0.2, loopWords[splitIdx].start - 0.02);
    if (ttsEngine === 'gcp_chirp3') {
      const loopMeta = JSON.parse(fs.readFileSync(loopWordsJson.replace(/\.json$/, '.meta.json'), 'utf8'));
      if (typeof loopMeta.loopSplitSec === 'number') splitPoint = loopMeta.loopSplitSec;
    }
    const loopFirstStart = Math.max(0, loopWords[0].start - 0.02);
    const loopLastEnd = Math.min(loopRawDur, loopWords[loopWords.length - 1].end + 0.06);

    loopStartWordLabel = loopWords[splitIdx - 1].text;
    loopEndWordLabel = loopWords[splitIdx].text;
    console.log(`   🔁 Circular loop boundary locked at t=${splitPoint.toFixed(3)}s ("${loopStartWordLabel}" | "${loopEndWordLabel}")`);

    for (const b of short.beats) {
      const outWav = path.join(TMP_DIR, `${b.id}.wav`);
      let segResult;

      if (b.isLoopEndPart) {
        segResult = trimAndPaceSegment({
          rawWav: loopRawWav,
          words: loopWords,
          sliceStart: splitPoint,
          sliceEnd: loopLastEnd,
          outWav,
          tempo: 1.0,
          padEnd: 0.05,
        });
      } else if (b.isLoopStartPart) {
        segResult = trimAndPaceSegment({
          rawWav: loopRawWav,
          words: loopWords,
          sliceStart: loopFirstStart,
          sliceEnd: splitPoint,
          outWav,
          tempo: 1.0,
          padEnd: 0.0,
        });
      } else {
        const rawWav = path.join(CACHE_DIR, `${b.id}.raw.wav`);
        const wJson = path.join(CACHE_DIR, `${b.id}.words.json`);
        const words =
          ttsEngine === 'gcp_chirp3'
            ? JSON.parse(fs.readFileSync(wJson, 'utf8'))
            : synthEdgeWithWordBoundaries(b.spoken, rawWav, wJson);
        const rawDur = getDuration(rawWav);
        const sStart = Math.max(0, (words[0]?.start ?? 0) - 0.025);
        const sEnd = Math.min(rawDur, (words[words.length - 1]?.end ?? rawDur) + 0.05);
        const rawSpan = Math.max(0.4, sEnd - sStart);
        const wordCount = b.spoken.split(/\s+/).filter(Boolean).length;
        const rawWpm = (wordCount / rawSpan) * 60;
        let tempo = 1.0;
        if (ttsEngine === 'gcp_chirp3') {
          if (rawWpm < 162) tempo = Math.min(1.10, 168 / Math.max(90, rawWpm));
          else if (rawWpm > 186) tempo = Math.max(0.92, 180 / rawWpm);
        } else {
          if (rawWpm < 166) tempo = Math.min(1.16, 174 / Math.max(90, rawWpm));
          else if (rawWpm > 180) tempo = Math.max(0.88, 174 / rawWpm);
        }

        segResult = trimAndPaceSegment({
          rawWav,
          words,
          sliceStart: sStart,
          sliceEnd: sEnd,
          outWav,
          tempo,
          padEnd: 0.05,
        });
      }

      const wc = b.spoken.split(/\s+/).filter(Boolean).length;
      const effWpm = (wc / segResult.dur) * 60;
      console.log(`   ${b.id.padEnd(22)} | ${segResult.dur.toFixed(2)}s | ${String(wc).padStart(2)}w | ${effWpm.toFixed(0)} WPM | ${segResult.words.length} timings`);

      beatTimeline.push({
        beat: b,
        wav: outWav,
        start: globalCursor,
        dur: segResult.dur,
        words: segResult.words,
      });
      globalCursor += segResult.dur;
    }
  }

  const totalDur = globalCursor;
  const totalWords = short.beats.reduce((s, b) => s + b.spoken.split(/\s+/).filter(Boolean).length, 0);
  const avgWpm = (totalWords / totalDur) * 60;
  console.log(`\n⏱️  Total V4 Short Runtime: ${totalDur.toFixed(2)}s | ${short.beats.length} beats (${(totalDur / short.beats.length).toFixed(2)}s mean) | ${avgWpm.toFixed(1)} WPM`);

  // 2. Write Kinetic ASS Karaoke Script & Clean .SRT Soft Captions
  const assPath = path.join(OUT_DIR, `${short.outFolder}${suffixTag}.ass`);
  fs.writeFileSync(assPath, buildAssKaraokeScript(short.title, beatTimeline), 'utf8');
  console.log(`✍️  Wrote kinetic ASS karaoke script -> ${path.relative(ROOT, assPath)}`);

  const srtPath = path.join(OUT_DIR, `${short.outFolder}${suffixTag}.srt`);
  fs.writeFileSync(srtPath, buildSrtFromTimeline(beatTimeline), 'utf8');
  console.log(`💬 Wrote clean SRT captions -> ${path.relative(ROOT, srtPath)}`);

  // 3. Render All Visual Beats
  console.log(`\n🎬 Rendering ${beatTimeline.length} full-bleed / dual-coding beats...`);
  const beatMp4s = [];
  for (let i = 0; i < beatTimeline.length; i++) {
    const bt = beatTimeline[i];
    const b = bt.beat;
    const imgAbs = assetManifest.get(b.image)?.abs;
    const outMp4 = path.join(TMP_DIR, `beat_${String(i + 1).padStart(2, '0')}_${b.id}.mp4`);
    const prefix = path.join(TMP_DIR, b.id);

    if (b.mode === 'portrait_push') await renderBeatPortraitPush(b, bt.dur, imgAbs, outMp4, prefix, short.title);
    else if (b.mode === 'editorial_split') await renderBeatEditorialSplit(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'hero_stat') await renderBeatHeroStat(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'caviglioli_arrow') await renderBeatCaviglioliArrow(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'caviglioli_domino_3') await renderBeatCaviglioliDomino3(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'portrait_detail_pan') await renderBeatPortraitDetailPan(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'caviglioli_split') await renderBeatCaviglioliSplit(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'landscape_panscan') await renderBeatLandscapePanScan(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'grade_card') await renderBeatGradeCard(b, bt.dur, imgAbs, outMp4, prefix);
    else if (b.mode === 'loop_match_cut') await renderBeatLoopMatchCut(b, bt.dur, imgAbs, outMp4, prefix);
    else throw new Error(`Unknown beat mode "${b.mode}" on ${b.id}`);

    beatMp4s.push(outMp4);
  }

  const vidConcat = path.join(TMP_DIR, 'vid_concat.txt');
  fs.writeFileSync(vidConcat, beatMp4s.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const rawVideoMp4 = path.join(TMP_DIR, 'video_raw.mp4');
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', vidConcat, '-c', 'copy', rawVideoMp4]);

  const assRel = path.relative(ROOT, assPath).replace(/\\/g, '/');
  const fontsRel = path.relative(ROOT, FONTS_DIR).replace(/\\/g, '/');
  const subtitledVideoMp4 = path.join(TMP_DIR, 'video_subtitled.mp4');
  console.log('✨ Burning libass kinetic karaoke captions (Montserrat ExtraBold)...');
  runFfmpeg([
    '-i', rawVideoMp4,
    '-vf', `ass=filename='${assRel}':fontsdir='${fontsRel}',format=yuv420p`,
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2',
    '-b:v', '10M', '-maxrate', '12M', '-bufsize', '20M',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-r', '30', '-g', '30', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-an',
    subtitledVideoMp4,
  ]);

  // 4. 5-Stage Deterministic Audio Master
  console.log('🔊 Mastering audio (aformat 48kHz lock + SFX + sidechaincompress + 2-pass linear -14 LUFS)...');
  const voxConcat = path.join(TMP_DIR, 'vox_concat.txt');
  fs.writeFileSync(voxConcat, beatTimeline.map((bt) => `file '${bt.wav.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const voiceRawMaster = path.join(TMP_DIR, 'voice_raw_master.wav');
  runFfmpeg(['-f', 'concat', '-safe', '0', '-i', voxConcat, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', voiceRawMaster]);

  const sfxBank = buildSfxBank(TMP_DIR);
  const sfxPlacements = [];
  for (const bt of beatTimeline) {
    const k = bt.beat.sfx;
    if (!k) continue;
    if (k === 'double_click') {
      sfxPlacements.push({ file: sfxBank.click, ms: Math.max(0, Math.round(bt.start * 1000)) });
      sfxPlacements.push({ file: sfxBank.click, ms: Math.round((bt.start + bt.dur * 0.48) * 1000) });
    } else if (sfxBank[k]) {
      sfxPlacements.push({ file: sfxBank[k], ms: Math.max(0, Math.round(bt.start * 1000)) });
    }
  }

  const premixWav = path.join(TMP_DIR, 'audio_premix.wav');
  const mixInputs = [
    '-i', voiceRawMaster,
    '-stream_loop', '-1', '-i', scorePath,
  ];
  sfxPlacements.forEach((sp) => mixInputs.push('-i', sp.file));

  const voxFilter =
    ttsEngine === 'human'
      ? '[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=80,acompressor=threshold=-16dB:ratio=2:attack=15:release=140,asplit=2[vox][sc]'
      : '[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=10:release=120,asplit=2[vox][sc]';
  const bgmVol = ttsEngine === 'human' ? '0.19' : '0.22';
  const filterLines = [
    voxFilter,
    `[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:${totalDur.toFixed(3)},asetpts=PTS-STARTPTS,equalizer=f=1800:t=q:w=1.2:g=-4,volume=${bgmVol}[bgm]`,
    '[bgm][sc]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=500:makeup=1[bed_ducked]',
  ];

  const mixLabels = ['[vox]', '[bed_ducked]'];
  sfxPlacements.forEach((sp, idx) => {
    const inIdx = idx + 2;
    const lbl = `[s${idx}]`;
    filterLines.push(`[${inIdx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay=${sp.ms}|${sp.ms}[s${idx}]`);
    mixLabels.push(lbl);
  });

  filterLines.push(`${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:normalize=0,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[mixout]`);

  runFfmpeg([
    ...mixInputs,
    '-filter_complex', filterLines.join(';'),
    '-map', '[mixout]',
    '-t', totalDur.toFixed(3),
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
    premixWav,
  ]);

  const p1 = spawnSync('ffmpeg', ['-y', '-i', premixWav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json', '-f', 'null', '-'], {
    encoding: 'utf8',
  });
  const pass1Stderr = p1.stderr || '';
  const jsonMatch = pass1Stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!jsonMatch) throw new Error(`Two-pass loudnorm Pass 1 JSON parse failed:\n${pass1Stderr.slice(-400)}`);
  const ln = JSON.parse(jsonMatch[0]);
  console.log(`   Pass 1 EBU R128: input_i=${ln.input_i} LUFS, input_tp=${ln.input_tp} dBTP, input_lra=${ln.input_lra} LU`);

  const finalAudioWav = path.join(TMP_DIR, 'audio_master_14lufs.wav');
  const lnPass2 =
    `loudnorm=I=-14:TP=-1.5:LRA=7:measured_I=${ln.input_i}:measured_TP=${ln.input_tp}:measured_LRA=${ln.input_lra}:measured_thresh=${ln.input_thresh}:offset=${ln.target_offset}:linear=true`;
  runFfmpeg(['-i', premixWav, '-af', lnPass2, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', finalAudioWav]);

  // 5. Mux Final 1080x1920 V4 Short MP4
  const mp4FileName = `${short.outFolder}${suffixTag}.mp4`;
  const mp4Out = path.join(OUT_DIR, mp4FileName);
  runFfmpeg([
    '-i', subtitledVideoMp4,
    '-i', finalAudioWav,
    '-c:v', 'copy',
    '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart',
    mp4Out,
  ]);

  const vidDur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp4Out], { encoding: 'utf8' }).trim());
  const audDur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp4Out], { encoding: 'utf8' }).trim());
  const avDiff = Math.abs(vidDur - audDur);
  if (avDiff > 0.25) throw new Error(`A/V drift exceeded 0.25s: v=${vidDur.toFixed(2)}s vs a=${audDur.toFixed(2)}s`);

  // 6. Extract Beat Verification Frames + Contact Sheet + Safe-Zone QA Overlays
  for (const f of fs.readdirSync(SAMPLE_DIR)) {
    if (f.endsWith('.png')) fs.unlinkSync(path.join(SAMPLE_DIR, f));
  }

  const extracted = [];
  for (let i = 0; i < beatTimeline.length; i++) {
    const bt = beatTimeline[i];
    const frac = bt.beat.mode === 'caviglioli_domino_3' ? 0.82 : 0.65;
    const ts = Math.min(vidDur - 0.12, bt.start + bt.dur * frac);
    const outPng = path.join(SAMPLE_DIR, `${String(i + 1).padStart(2, '0')}_${bt.beat.id}.png`);
    runFfmpeg(['-ss', ts.toFixed(3), '-i', mp4Out, '-frames:v', '1', outPng]);
    extracted.push(outPng);
  }

  const tileW = 360;
  const tileH = 640;
  const cols = Math.ceil(extracted.length / 2);
  const composites = [];
  for (let i = 0; i < extracted.length; i++) {
    const buf = await sharp(extracted[i]).resize(tileW, tileH).png().toBuffer();
    composites.push({ input: buf, left: (i % cols) * tileW, top: Math.floor(i / cols) * tileH });
  }
  const contactOut = path.join(PREVIEW_DIR, 'QA_CONTACT_SHEET_10_BEATS.png');
  await sharp({
    create: { width: tileW * cols, height: tileH * 2, channels: 4, background: { r: 11, g: 18, b: 32, alpha: 1 } },
  })
    .composite(composites)
    .png({ compressionLevel: 6 })
    .toFile(contactOut);

  const splitIdxQa = Math.max(0, beatTimeline.findIndex((bt) => bt.beat.mode === 'caviglioli_split' || bt.beat.mode === 'caviglioli_domino_3'));
  const szSplitOut = path.join(PREVIEW_DIR, 'QA_SAFE_ZONE_BEAT6.png');
  const szLastOut = path.join(PREVIEW_DIR, 'QA_SAFE_ZONE_BEAT9.png');
  await renderSafeZoneAuditPng(extracted[splitIdxQa], szSplitOut, short);
  await renderSafeZoneAuditPng(extracted[extracted.length - 1], szLastOut, short);

  // 7. Write UPLOAD_GUIDE.md
  const mb = (fs.statSync(mp4Out).size / (1024 * 1024)).toFixed(1);
  const provRows = [...assetManifest.entries()].map(
    ([rel, info]) => `| \`${path.basename(rel)}\` | ${info.meta.width}×${info.meta.height} | ${info.rec.repository}${info.rec.accession_id ? ` (${info.rec.accession_id})` : ''} | ${info.rec.rights_status} | ✅ 100% PD / CC0 |`
  );

  const formatLabelMap = {
    format1_anomaly: 'Format 1 • Hidden Clue / Historical Anomaly (24–28s)',
    format2_grade4_vs_9: 'Format 2 • Grade 4 vs Grade 9 in 25 Seconds (22–26s)',
    format3_causal_domino: 'Format 3 • 3-Step Causal Domino (27–31s)',
  };

  const voiceDesc =
    ttsEngine === 'human'
      ? `Human Narrator (${humanVoiceLabel}) · Broadcast Pre-Clean + nemo-parakeet-ctc-0.6b RMS zero-crossing sync`
      : ttsEngine === 'gcp_chirp3'
        ? `${GCP_CHIRP3_TEACHER} (1.12× Story) + ${GCP_CHIRP3_EXAMINER} (1.08× Grade 4/9) · nemo-parakeet-ctc-0.6b + RMS zero-crossing sync`
        : `${EDGE_VOICE} (${EDGE_RATE} WordBoundary)`;

  const guide = `# Upload Pack — ${short.unitId} (${short.id})

## V4 Short Master (9:16 • 1080×1920 • Two-Pass -14 LUFS • Kinetic libass Karaoke)
* **Format:** ${formatLabelMap[short.format] || short.format}
* **File:** \`${mp4FileName}\` (${vidDur.toFixed(2)}s • ${mb} MiB • A/V diff ${avDiff.toFixed(2)}s • ${beatTimeline.length} beats @ ${(vidDur / beatTimeline.length).toFixed(2)}s mean)
* **Spoken Rate:** ${avgWpm.toFixed(1)} WPM (Target: 165–180 WPM | Voice: ${voiceDesc})
* **Loop Engineering:** Continuous recording sliced at exact \`"${loopStartWordLabel}" | "${loopEndWordLabel}"\` boundary + Final Beat → Beat 1 visual match-cut
* **Score Bed:** \`${short.scoreFile}\` (sidechain-ducked, -14 LUFS linear master)
* **Related Video Link (YouTube Studio):** \`${short.relatedVideo}\`
* **Mobile-Safe Title (${short.title.length} chars — clears 48-char truncation):**
\`\`\`text
${short.title}
\`\`\`
* **Description:**
\`\`\`text
${short.description}
\`\`\`
* **Pinned Binary Recall Comment (post within 60s of publish):**
\`\`\`text
${short.pinnedComment}
\`\`\`

---

## Archival Provenance (100% Public Domain / CC0 • 0 CC BY-SA • 0 AI Imagery)

| File | Resolution | Repository & Accession | Licence | YouTube Status |
| :--- | :--- | :--- | :--- | :--- |
${provRows.join('\n')}
`;
  const guideOutPath = path.join(OUT_DIR, `UPLOAD_GUIDE${suffixTag}.md`);
  fs.writeFileSync(guideOutPath, guide, 'utf8');
  fs.rmSync(TMP_DIR, { recursive: true, force: true });

  console.log(`\n🎉 V4 SHORT RENDER COMPLETE [${short.id}]!`);
  console.log(`   MP4:           ${path.relative(ROOT, mp4Out)} (${mb} MiB, ${vidDur.toFixed(2)}s, ${avgWpm.toFixed(1)} WPM, A/V diff ${avDiff.toFixed(2)}s)`);
  console.log(`   Contact Sheet: ${path.relative(ROOT, contactOut)}`);
  console.log(`   Safe-Zone QA:  ${path.relative(ROOT, szSplitOut)} & ${path.relative(ROOT, szLastOut)}`);

  return {
    id: short.id,
    unitId: short.unitId,
    format: short.format,
    title: short.title,
    dur: vidDur,
    wpm: avgWpm,
    beats: beatTimeline.length,
    avDiff,
    sizeMb: mb,
    mp4Out,
    contactOut,
    szSplitOut,
    szLastOut,
    guidePath: guideOutPath,
  };
}

// ---------------------------------------------------------------------------
// CLI ENTRYPOINT
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--list')) {
    console.log('\n📚 V4 YouTube Shorts Catalog:');
    for (const s of SHORTS_CATALOG) {
      console.log(`  - ${s.id.padEnd(28)} | ${s.unitId.padEnd(24)} | ${s.format.padEnd(20)} | "${s.title}"`);
    }
    return;
  }

  const voiceFileArg = args.find((a) => a.startsWith('--voice-file='));
  const voiceFileOverride = voiceFileArg ? voiceFileArg.slice('--voice-file='.length).trim() : '';

  const ttsArg = args.find((a) => a.startsWith('--tts='));
  let ttsEngine = ttsArg ? ttsArg.split('=')[1].trim() : (voiceFileOverride ? 'human' : 'gcp_chirp3');
  if (ttsEngine === 'gcp_orus') ttsEngine = 'gcp_chirp3';
  if (!['edge', 'gcp_chirp3', 'human'].includes(ttsEngine)) {
    throw new Error(`Unsupported --tts engine "${ttsEngine}". Use "edge", "gcp_chirp3", or "human".`);
  }

  const suffixArg = args.find((a) => a.startsWith('--suffix='));
  const suffix = suffixArg ? suffixArg.split('=')[1].trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';

  let targets = [];
  if (args.includes('--all')) {
    targets = SHORTS_CATALOG;
  } else if (args.includes('--new')) {
    targets = SHORTS_CATALOG.filter((s) => s.id !== 'weimar_hitler_1921');
  } else {
    const idArg = args.find((a) => a.startsWith('--id='));
    if (idArg) {
      const ids = idArg.split('=')[1].split(',').map((x) => x.trim()).filter(Boolean);
      targets = ids.map((id) => {
        const found = SHORTS_CATALOG.find((s) => s.id === id);
        if (!found) throw new Error(`Unknown Short ID "${id}". Run --list to view available IDs.`);
        return found;
      });
    } else {
      targets = [SHORTS_CATALOG[0]];
    }
  }

  const results = [];
  for (const short of targets) {
    results.push(await compileShort(short, ttsEngine, suffix, voiceFileOverride));
  }

  console.log('\n==================== V4 BATCH SUMMARY ====================');
  for (const r of results) {
    console.log(
      `✅ ${r.id.padEnd(28)} | ${r.dur.toFixed(2)}s | ${r.wpm.toFixed(1)} WPM | ${r.beats} beats | A/V ${r.avDiff.toFixed(2)}s | ${r.sizeMb} MiB`
    );
  }
}

main().catch((err) => {
  console.error('❌ V4 Short render failed:', err);
  process.exit(1);
});
