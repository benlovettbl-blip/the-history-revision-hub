#!/usr/bin/env node
/**
 * HistoryStep Real-Motion Anti-AI Video Suite Compiler
 *
 * Produces:
 *   1. public/video/schools_showcase/historystep_schools_tour_v2.mp4 (1280x720 web master)
 *   2. exports/youtube/historystep_channel_trailer_1080p.mp4 (1920x1080 YouTube trailer)
 *   3. public/video/schools_showcase/demo_lesson_to_print_v2.mp4 (~22s)
 *   4. public/video/schools_showcase/demo_send_eal_audio_v2.mp4 (~20s)
 *   5. public/video/schools_showcase/demo_museum_gallery_stepinto_v2.mp4 (~24s)
 *   6. public/captions/schools_showcase/*.vtt (same-origin WebVTT captions)
 *   7. public/images/schools_showcase/poster_*_v2.webp (ZERO fake painted play button!)
 *   8. public/images/schools_showcase/sample_ks1_great_fire_storybook.webp
 *   9. public/images/schools_showcase/sample_igcse_cie_20c_spread.webp
 *
 * Options:
 *   --voice-key=yt_teacher_male | rev_male_northern_gb   (default: yt_teacher_male)
 *   --voice=/path/to/human_recording.wav                 (optional human VO override for flagship tour)
 *   --skip-tts                                           (reuse cached WAVs)
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { resolveGeminiApiKey } from './studio_voice_registry.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const UNITS_DIR = path.join(ROOT, 'units');
const IMG_OUT_DIR = path.join(PUBLIC_DIR, 'images', 'schools_showcase');
const VID_OUT_DIR = path.join(PUBLIC_DIR, 'video', 'schools_showcase');
const CAP_OUT_DIR = path.join(PUBLIC_DIR, 'captions', 'schools_showcase');
const YT_OUT_DIR = path.join(ROOT, 'exports', 'youtube');
const VO_CACHE_DIR = path.join(ROOT, 'temp_backups', 'schools_showcase_vo_v2');
const LYRIA_BED_PATH = path.join(ROOT, 'temp_backups', 'schools_showcase_vo', 'lyria_bed.mp3');
const TMP_DIR = path.join(ROOT, 'temp_backups', 'schools_showcase_tmp_v2');
const LEGACY_DIR = path.join(ROOT, 'temp_backups', 'schools_showcase_legacy');
const QA_DIR = path.join(ROOT, 'temp_backups', 'schools_showcase_qa');

const FPS = 24;
const VIEW_W = 1280;
const VIEW_H = 672; // Leaves clean 48px top safe bar inside 1280x720 frame!
const BAR_H = 48;
const OUT_W = 1280;
const OUT_H = 720;

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8',
};

const PEER_STYLE =
  'warm, grounded, unhurried British secondary history teacher talking peer-to-peer over coffee, natural conversational rhythm, soft downward sentence endings, never corporate announcer-like';

const EQ_CHAIN =
  'highpass=f=80,equalizer=f=185:t=q:w=1.2:g=1.8,equalizer=f=520:t=q:w=1.4:g=-2.0,equalizer=f=3200:t=q:w=1.2:g=1.4,acompressor=threshold=-18dB:ratio=2.5:attack=12:release=140:makeup=2';

// Conversational staffroom English scripts (132-142 WPM, contractions, short breath bursts)
const TOUR_VO = {
  vo1_library:
    "Right — here's HistoryStep. Seventy-five complete history courses, from Year 1 right through to GCSE and International GCSE. <short pause> Zero student logins, zero AI art, and one link you can share straight to Google Classroom or Teams.",
  vo2_print:
    "Every digital lesson pairs straight up with illustrated primary books and crisp, photocopy-ready secondary booklets. <short pause> Print them off tonight — or put your own department name right on the cover.",
  vo3_audio_intro:
    "And weaker readers or EAL classes don't get handed a separate sheet. They listen to the exact same text, read aloud in a real British voice.",
  vo4_teacher:
    "For ECTs, cover, and busy heads of department — every lesson includes a plain-English subject primer, a page-matched Teacher Copy, and real Grade 9 essay models ready to project.",
  vo5_moat_intro:
    "Then there's what really keeps classes hooked — two-voice museum painting tours, narrated field trips, and claim-checking labs. Just listen to this.",
  vo6_outro:
    "Explore any sample booklet or live lesson today at historystep dot co dot uk slash schools.",
};

const DEMO_PRINT_VO = {
  p1: "Here's how a lesson moves from screen to paper in seconds. Open the live enquiry, project it, and share one zero-login link.",
  p2: "Then print the matching double-page booklet — clean monochrome layout, real handwriting space, and a page-matched Teacher Copy with Grade 9 models.",
};

const DEMO_SEND_VO = {
  s1: "Supporting mixed-ability and EAL classes shouldn't take an extra hour of prep. Flip on Calm Read, choose a gentle page tint, or play real British studio narration right inside the lesson.",
};

const DEMO_MUSEUM_VO = {
  m1: "Every source is museum-verified — zero AI art. Explore curated artefact close-looks, Step Into field trips like Wartime London, and source-checking Catch the AI trials.",
  m2: "And here's a quick taste of our two-voice Armada Portrait tour.",
};

function parseArgs(argv) {
  const opts = { voiceKey: 'yt_teacher_male', humanVoicePath: '', skipTts: false, useBatch: false };
  for (const a of argv) {
    if (a.startsWith('--voice-key=')) opts.voiceKey = a.slice('--voice-key='.length).trim();
    else if (a.startsWith('--voice=')) opts.humanVoicePath = a.slice('--voice='.length).trim();
    else if (a === '--skip-tts') opts.skipTts = true;
    else if (a === '--batch') opts.useBatch = true;
  }
  return opts;
}

function resolveChromePath() {
  const found = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!found) throw new Error('Chrome/Edge executable not found');
  return found;
}

function getDurationSec(filePath) {
  return Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8' },
    ).trim(),
  );
}

function escapeXml(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatVttTime(sec) {
  const totalMs = Math.max(0, Math.round(sec * 1000));
  const hrs = Math.floor(totalMs / 3600000);
  const mins = Math.floor((totalMs % 3600000) / 60000);
  const secs = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

function writeVtt(outPath, cues) {
  const lines = ['WEBVTT', ''];
  cues.forEach((c, idx) => {
    lines.push(String(idx + 1));
    lines.push(`${formatVttTime(c.start)} --> ${formatVttTime(c.end)}`);
    lines.push(c.text);
    lines.push('');
  });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`📝 Wrote captions: ${path.relative(ROOT, outPath)} (${cues.length} cues)`);
}

function resolveStaticFile(urlPath) {
  const clean = decodeURIComponent((urlPath || '/').split('?')[0]);
  const rel = clean.replace(/^\/+/, '');
  const candidates = [];
  if (rel.startsWith('units/')) {
    candidates.push(path.join(PUBLIC_DIR, rel), path.join(ROOT, rel), path.join(DIST_DIR, rel));
  } else if (rel.startsWith('raw_units/')) {
    const sub = rel.slice('raw_units/'.length);
    candidates.push(path.join(PUBLIC_DIR, 'units', sub), path.join(UNITS_DIR, sub));
  } else {
    candidates.push(path.join(DIST_DIR, rel || 'index.html'), path.join(PUBLIC_DIR, rel), path.join(ROOT, rel));
  }
  for (const cand of candidates) {
    if (!fs.existsSync(cand)) continue;
    const st = fs.statSync(cand);
    if (st.isDirectory()) {
      const idx = path.join(cand, 'index.html');
      if (fs.existsSync(idx)) return idx;
    } else if (st.isFile()) return cand;
  }
  return path.join(DIST_DIR, 'index.html');
}

function startLocalServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const filePath = resolveStaticFile(req.url);
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function ensureRiffWav(buf) {
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF') return buf;
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + buf.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(24000, 24);
  h.writeUInt32LE(48000, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(buf.length, 40);
  return Buffer.concat([h, buf]);
}

async function synthClip(apiKey, voiceId, clipId, spokenText, skipTts) {
  const normWav = path.join(VO_CACHE_DIR, `${clipId}.wav`);
  if ((skipTts || fs.existsSync(normWav)) && fs.existsSync(normWav) && fs.statSync(normWav).size > 8000) {
    console.log(`🔊 Cached VO: ${clipId}.wav (${getDurationSec(normWav).toFixed(2)}s)`);
    return normWav;
  }
  if (!apiKey || !voiceId) throw new Error(`Missing Gemini API key or voice ID for ${clipId}`);

  const rawWav = path.join(TMP_DIR, `${clipId}_raw.wav`);
  let lastErr = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent',
      {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: spokenText, speech_metadata: { style: PEER_STYLE } }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } },
          },
        }),
      },
    );
    if (res.ok) {
      const json = await res.json();
      const b64 = json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData?.data;
      if (!b64) throw new Error(`Empty audio response for ${clipId}`);
      fs.writeFileSync(rawWav, ensureRiffWav(Buffer.from(b64, 'base64')));
      // Trim only leading silence + apply broadcast warmth EQ & compression
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          rawWav,
          '-af',
          `silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,${EQ_CHAIN}`,
          '-ar',
          '48000',
          '-ac',
          '2',
          normWav,
        ],
        { stdio: 'pipe' },
      );
      console.log(`🎙️ Synthesized ${clipId}.wav (${getDurationSec(normWav).toFixed(2)}s)`);
      return normWav;
    }
    lastErr = `HTTP ${res.status}: ${(await res.text()).slice(0, 220)}`;
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 2000));
  }
  throw new Error(`Gemini TTS failed for ${clipId}: ${lastErr}`);
}

async function runBatchClips(apiKey, voiceId, entries) {
  const inlineRequests = entries.map(([, spokenText]) => ({
    request: {
      contents: [{ role: 'user', parts: [{ text: spokenText, speech_metadata: { style: PEER_STYLE } }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } },
      },
    },
  }));
  const createRes = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:batchGenerateContent',
    {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: {
          display_name: `hrh-schools-showcase-${Date.now()}`,
          input_config: { requests: { requests: inlineRequests } },
        },
      }),
    },
  );
  if (!createRes.ok) {
    throw new Error(`Batch create failed (${createRes.status}): ${(await createRes.text()).slice(0, 240)}`);
  }
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`📦 Submitted Batch ${batchName} (${entries.length} clips · 50% Batch discount)...`);
  for (let poll = 1; poll <= 180; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
    const pollJson = await pollRes.json();
    const state = pollJson.metadata?.state || '';
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const responses =
        pollJson.response?.inlinedResponses?.inlinedResponses ||
        pollJson.response?.inlinedResponses ||
        [];
      responses.forEach((entry, idx) => {
        const [clipId] = entries[idx] || [];
        if (!clipId) return;
        const b64 = entry?.response?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
          ?.inlineData?.data;
        if (!b64) throw new Error(`Empty batch audio response for ${clipId}`);
        const rawWav = path.join(TMP_DIR, `${clipId}_raw.wav`);
        const normWav = path.join(VO_CACHE_DIR, `${clipId}.wav`);
        fs.writeFileSync(rawWav, ensureRiffWav(Buffer.from(b64, 'base64')));
        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-i',
            rawWav,
            '-af',
            `silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,${EQ_CHAIN}`,
            '-ar',
            '48000',
            '-ac',
            '2',
            normWav,
          ],
          { stdio: 'pipe' },
        );
        console.log(`🎙️ [batch] Synthesized ${clipId}.wav (${getDurationSec(normWav).toFixed(2)}s)`);
      });
      return;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Timed out polling Batch ${batchName}`);
}

function makeSilenceWav(durSec, outPath) {
  execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(durSec), outPath], {
    stdio: 'pipe',
  });
  return outPath;
}

function trimAudioToWav(srcPath, startSec, durSec, outPath) {
  const fadeOutSt = Math.max(0.5, durSec - 0.3).toFixed(2);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-ss',
      String(startSec),
      '-t',
      String(durSec),
      '-i',
      srcPath,
      '-af',
      `afade=t=in:st=0:d=0.18,afade=t=out:st=${fadeOutSt}:d=0.30`,
      '-ar',
      '48000',
      '-ac',
      '2',
      outPath,
    ],
    { stdio: 'pipe' },
  );
  return outPath;
}

function ensureMusicBedWav(durSec, outWav) {
  if (fs.existsSync(LYRIA_BED_PATH) && fs.statSync(LYRIA_BED_PATH).size > 50000) {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-stream_loop',
        '-1',
        '-i',
        LYRIA_BED_PATH,
        '-t',
        String(durSec + 2),
        '-af',
        `lowpass=f=4500,volume=0.22,afade=t=in:st=0:d=1.2,afade=t=out:st=${Math.max(1, durSec - 2.0).toFixed(2)}:d=2.2`,
        '-ar',
        '48000',
        '-ac',
        '2',
        outWav,
      ],
      { stdio: 'pipe' },
    );
    return outWav;
  }
  // Gentle ambient felt-pad fallback if Lyria file ever absent
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f',
      'lavfi',
      '-i',
      `sine=frequency=130.81:duration=${durSec + 2}`,
      '-f',
      'lavfi',
      '-i',
      `sine=frequency=196.00:duration=${durSec + 2}`,
      '-filter_complex',
      `[0:a][1:a]amix=inputs=2,lowpass=f=600,volume=0.04,afade=t=in:st=0:d=1.5,afade=t=out:st=${Math.max(1, durSec - 2).toFixed(2)}:d=2`,
      '-ar',
      '48000',
      '-ac',
      '2',
      outWav,
    ],
    { stdio: 'pipe' },
  );
  return outWav;
}

function mixVoiceAndBed(voiceParts, bedWav, totalDur, outM4a) {
  const voiceMaster = path.join(TMP_DIR, `${path.basename(outM4a, '.m4a')}_voice.wav`);
  const inputs = [];
  const refs = [];
  voiceParts.forEach((p, idx) => {
    inputs.push('-i', p);
    refs.push(`[${idx}:a]`);
  });
  execFileSync(
    'ffmpeg',
    [
      '-y',
      ...inputs,
      '-filter_complex',
      `${refs.join('')}concat=n=${voiceParts.length}:v=0:a=1[vout]`,
      '-map',
      '[vout]',
      '-ar',
      '48000',
      '-ac',
      '2',
      voiceMaster,
    ],
    { stdio: 'pipe' },
  );

  // Sidechain duck Lyria bed cleanly underneath narration & normalize final master to -16 LUFS
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      voiceMaster,
      '-i',
      bedWav,
      '-filter_complex',
      `[0:a]asplit=2[vo_sc][vo_mix];` +
        `[1:a][vo_sc]sidechaincompress=threshold=0.018:ratio=4.5:attack=18:release=420:makeup=1.0[bed_duck];` +
        `[vo_mix][bed_duck]amix=inputs=2:duration=first:dropout_transition=2:normalize=0,` +
        `atrim=0:${totalDur.toFixed(3)},asetpts=PTS-STARTPTS,` +
        `loudnorm=I=-16:TP=-1.5:LRA=9[aout]`,
      '-map',
      '[aout]',
      '-c:a',
      'aac',
      '-b:a',
      '144k',
      '-ar',
      '48000',
      outM4a,
    ],
    { stdio: 'pipe' },
  );
  return outM4a;
}

async function waitForAppSettle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
          setTimeout(r, 3500);
        });
      }),
    );
  });
  await new Promise((r) => setTimeout(r, 450));
}

// Inject a subtle, smooth synthetic cursor dot into any live page for real-motion feel
async function injectCursor(page) {
  await page.evaluate(() => {
    if (document.getElementById('hh-vid-cursor')) return;
    const c = document.createElement('div');
    c.id = 'hh-vid-cursor';
    c.style.cssText =
      'position:fixed;left:640px;top:336px;width:22px;height:22px;border-radius:999px;' +
      'background:rgba(56,189,248,0.38);border:2.5px solid #0284c7;' +
      'box-shadow:0 0 0 4px rgba(255,255,255,0.65),0 6px 18px rgba(2,6,23,0.35);' +
      'pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%);' +
      'transition:transform 0.14s ease,background 0.14s ease;';
    document.body.appendChild(c);
  });
}

async function moveCursor(page, x, y) {
  await page.evaluate(
    ([cx, cy]) => {
      const c = document.getElementById('hh-vid-cursor');
      if (c) {
        c.style.left = `${cx}px`;
        c.style.top = `${cy}px`;
      }
    },
    [x, y],
  );
}

async function pulseCursor(page) {
  await page.evaluate(() => {
    const c = document.getElementById('hh-vid-cursor');
    if (!c) return;
    c.style.transform = 'translate(-50%,-50%) scale(1.65)';
    c.style.background = 'rgba(251,191,36,0.55)';
    setTimeout(() => {
      c.style.transform = 'translate(-50%,-50%) scale(1)';
      c.style.background = 'rgba(56,189,248,0.38)';
    }, 180);
  });
}

/**
 * Render an exact-frame-count motion segment directly from a live Chromium page
 * into an MP4 clip (zero dropped frames, guaranteed crisp 24fps H.264!).
 */
function formatDurationMmSs(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

class FrameSegmentRecorder {
  constructor(dir) {
    this.dir = dir;
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    this.idx = 0;
  }

  async captureFrame(page) {
    const out = path.join(this.dir, `f_${String(this.idx++).padStart(5, '0')}.jpg`);
    await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
  }

  async hold(page, durSec) {
    const n = Math.max(1, Math.round(durSec * FPS));
    const master = path.join(this.dir, `f_${String(this.idx++).padStart(5, '0')}.jpg`);
    await page.screenshot({ path: master, type: 'jpeg', quality: 88 });
    for (let i = 1; i < n; i++) {
      const dst = path.join(this.dir, `f_${String(this.idx++).padStart(5, '0')}.jpg`);
      fs.copyFileSync(master, dst);
    }
  }

  async smoothScroll(page, fromY, toY, durSec) {
    const n = Math.max(2, Math.round(durSec * FPS));
    // Capture at half FPS (12 distinct renders) and duplicate each once for fast silky 24fps playback!
    const steps = Math.max(2, Math.ceil(n / 2));
    for (let s = 0; s < steps; s++) {
      const t = s / Math.max(1, steps - 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const y = Math.round(fromY + (toY - fromY) * ease);
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await new Promise((r) => setTimeout(r, 25));
      const fA = path.join(this.dir, `f_${String(this.idx++).padStart(5, '0')}.jpg`);
      await page.screenshot({ path: fA, type: 'jpeg', quality: 88 });
      if (s * 2 + 1 < n) {
        const fB = path.join(this.dir, `f_${String(this.idx++).padStart(5, '0')}.jpg`);
        fs.copyFileSync(fA, fB);
      }
    }
  }

  async animate(page, durSec, stepFn) {
    const n = Math.max(2, Math.round(durSec * FPS));
    const steps = Math.max(2, Math.ceil(n / 2));
    for (let s = 0; s < steps; s++) {
      const t = s / Math.max(1, steps - 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      await stepFn(ease, t);
      await new Promise((r) => setTimeout(r, 15));
      const fA = path.join(this.dir, `f_${String(this.idx++).padStart(5, '0')}.jpg`);
      await page.screenshot({ path: fA, type: 'jpeg', quality: 88 });
      if (s * 2 + 1 < n) {
        const fB = path.join(this.dir, `f_${String(this.idx++).padStart(5, '0')}.jpg`);
        fs.copyFileSync(fA, fB);
      }
    }
  }

  async encodeWithSafeBar(outMp4, { chapterLabel, subLabel, startProgress = 0, endProgress = 1, durSec }) {
    // Clean non-overlapping #0c1b33 top bar (48px) + live viewport (1280x672) = zero UI collision!
    const svg = Buffer.from(`
      <svg width="${OUT_W}" height="${OUT_H}" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="${OUT_W}" height="${OUT_H}" fill="#0c1b33"/>
        <rect x="0" y="0" width="${OUT_W}" height="${BAR_H}" fill="#0c1b33"/>
        <line x1="0" y1="${BAR_H - 1}" x2="${OUT_W}" y2="${BAR_H - 1}" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="1"/>
        <rect x="20" y="13" width="10" height="22" rx="3" fill="#fbbf24"/>
        <text x="40" y="29" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800">${escapeXml(chapterLabel)}</text>
        <text x="${OUT_W - 22}" y="29" text-anchor="end" fill="#bae6fd" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="600">${escapeXml(subLabel)}</text>
      </svg>
    `);
    const barRaster = path.join(this.dir, '_bar_r.png');
    await sharp(svg).png().toFile(barRaster);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-framerate',
        String(FPS),
        '-i',
        path.join(this.dir, 'f_%05d.jpg'),
        '-loop',
        '1',
        '-i',
        barRaster,
        '-filter_complex',
        `[1:v]format=rgba[bg];[0:v]scale=${VIEW_W}:${VIEW_H}[vp];[bg][vp]overlay=0:${BAR_H},` +
          `drawbox=x=0:y=${BAR_H - 3}:w='iw*(${startProgress.toFixed(4)}+(${(endProgress - startProgress).toFixed(4)})*(t/${Math.max(0.2, durSec).toFixed(3)}))':h=3:color=#fbbf24@0.95:t=fill,` +
          `setsar=1,format=yuv420p[vout]`,
        '-map',
        '[vout]',
        '-t',
        durSec.toFixed(3),
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '21',
        '-pix_fmt',
        'yuv420p',
        outMp4,
      ],
      { stdio: 'pipe' },
    );
  }
}

async function generateStaticSpreadImage(browser, origin, htmlUrl, selector, outWebp, opts = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: opts.w || 1200, height: opts.h || 780, deviceScaleFactor: 2 });
  try {
    await page.goto(`${origin}${htmlUrl}`, { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForAppSettle(page);
    const rawPng = path.join(TMP_DIR, `${path.basename(outWebp, '.webp')}.png`);
    if (opts.spreadPair) {
      await page.evaluate((sel) => {
        const els = Array.from(document.querySelectorAll(sel));
        const pair = document.createElement('div');
        pair.id = 'hh-pair-shot';
        pair.style.cssText =
          'display:flex;gap:18px;padding:24px;background:#e2e8f0;align-items:flex-start;justify-content:center;width:max-content;';
        const first = els[optsIdx(els)]?.cloneNode(true);
        const second = els[optsIdx(els) + 1]?.cloneNode(true);
        function optsIdx(arr) {
          return arr.length > 2 ? 1 : 0;
        }
        if (first) {
          first.style.boxShadow = '0 10px 26px rgba(15,23,42,0.18)';
          pair.appendChild(first);
        }
        if (second) {
          second.style.boxShadow = '0 10px 26px rgba(15,23,42,0.18)';
          pair.appendChild(second);
        }
        document.body.innerHTML = '';
        document.body.style.margin = '0';
        document.body.appendChild(pair);
      }, selector);
      await waitForAppSettle(page);
      const pairEl = await page.$('#hh-pair-shot');
      await pairEl.screenshot({ path: rawPng });
    } else {
      const el = selector ? await page.$(selector) : null;
      if (el) await el.screenshot({ path: rawPng });
      else await page.screenshot({ path: rawPng });
    }
    await sharp(rawPng)
      .resize(1200, 760, { fit: 'contain', background: '#e2e8f0' })
      .webp({ quality: 87 })
      .toFile(outWebp);
    console.log(`🖼️ Generated thumbnail: ${path.relative(ROOT, outWebp)}`);
  } finally {
    await page.close();
  }
}

async function renderOutroSlateMp4(outMp4, durSec, statsLabel = '70 Complete History Courses') {
  const png = path.join(TMP_DIR, `outro_${path.basename(outMp4, '.mp4')}.png`);
  const svg = Buffer.from(`
    <svg width="${OUT_W}" height="${OUT_H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0c2340"/>
          <stop offset="55%" stop-color="#172554"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="${OUT_W}" height="${OUT_H}" fill="url(#bg)"/>
      <circle cx="1080" cy="120" r="210" fill="#38bdf8" fill-opacity="0.09"/>
      <circle cx="190" cy="610" r="230" fill="#fbbf24" fill-opacity="0.07"/>
      <rect x="190" y="130" width="900" height="460" rx="24" fill="#0f172a" fill-opacity="0.72" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="2"/>
      <text x="640" y="218" text-anchor="middle" fill="#fde68a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="4">HISTORYSTEP &#8226; UK &amp; INTERNATIONAL HISTORY</text>
      <text x="640" y="298" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800">${escapeXml(statsLabel)}</text>
      <text x="640" y="358" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600">KS1 &#8226; KS2 &#8226; KS3 &#8226; GCSE (Edexcel, AQA, OCR) &#8226; IGCSE (0470 &amp; 4HI1)</text>
      <text x="640" y="418" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial, sans-serif" font-size="19.5" font-weight="600">Zero student logins &#8226; Zero AI art &#8226; Ready-to-print booklets &#8226; British studio audio</text>
      <rect x="330" y="466" width="620" height="64" rx="14" fill="#0284c7"/>
      <text x="640" y="507" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="800">historystep.co.uk/schools/</text>
    </svg>
  `);
  await sharp(svg).png().toFile(png);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loop',
      '1',
      '-t',
      durSec.toFixed(3),
      '-i',
      png,
      '-vf',
      `scale=${OUT_W}:${OUT_H},fps=${FPS},setsar=1,format=yuv420p`,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      outMp4,
    ],
    { stdio: 'pipe' },
  );
}

async function buildCleanPoster(outWebp, mainPng, subLeftPng, subRightPng, eyebrow, line1, line2, bullets) {
  // ZERO fake painted play button inside poster — /schools/ renders a real HTML <button> overlay!
  const t1 = await sharp(mainPng).resize(552, 310, { fit: 'cover' }).png().toBuffer();
  const t2 = await sharp(subLeftPng).resize(280, 158, { fit: 'cover' }).png().toBuffer();
  const t3 = await sharp(subRightPng).resize(280, 158, { fit: 'cover' }).png().toBuffer();
  const svg = Buffer.from(`
    <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0c2340"/>
          <stop offset="55%" stop-color="#172554"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#pg)"/>
      <circle cx="100" cy="640" r="210" fill="#fbbf24" fill-opacity="0.06"/>
      <text x="64" y="138" fill="#fde68a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="3">${escapeXml(eyebrow)}</text>
      <text x="64" y="210" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="50" font-weight="800">${escapeXml(line1)}</text>
      <text x="64" y="268" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="50" font-weight="800">${escapeXml(line2)}</text>
      ${bullets
        .map(
          (b, i) =>
            `<text x="64" y="${336 + i * 38}" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">${escapeXml(b)}</text>`,
        )
        .join('')}
      <rect x="656" y="88" width="560" height="318" rx="14" fill="#ffffff" fill-opacity="0.16"/>
      <rect x="656" y="438" width="288" height="166" rx="12" fill="#ffffff" fill-opacity="0.16"/>
      <rect x="928" y="458" width="288" height="166" rx="12" fill="#ffffff" fill-opacity="0.16"/>
    </svg>
  `);
  await sharp(svg)
    .composite([
      { input: t1, left: 660, top: 92 },
      { input: t2, left: 660, top: 442 },
      { input: t3, left: 932, top: 462 },
    ])
    .webp({ quality: 87 })
    .toFile(outWebp);
  console.log(`🖼️ Saved clean poster (no fake play button): ${path.relative(ROOT, outWebp)}`);
}

function concatMp4AndMux(segMp4s, audioM4a, totalDur, outMp4) {
  const listTxt = path.join(TMP_DIR, `${path.basename(outMp4, '.mp4')}_concat.txt`);
  fs.writeFileSync(listTxt, segMp4s.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
  const merged = path.join(TMP_DIR, `${path.basename(outMp4, '.mp4')}_v.mp4`);
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', listTxt, '-c', 'copy', merged], { stdio: 'pipe' });
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      merged,
      '-i',
      audioM4a,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-t',
      totalDur.toFixed(3),
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '23',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '144k',
      '-movflags',
      '+faststart',
      outMp4,
    ],
    { stdio: 'pipe' },
  );
  const mb = (fs.statSync(outMp4).size / 1048576).toFixed(2);
  console.log(`🎬 Final video: ${path.relative(ROOT, outMp4)} (${mb} MiB, ${getDurationSec(outMp4).toFixed(2)}s)`);
}

function archiveLegacyFiles() {
  fs.mkdirSync(LEGACY_DIR, { recursive: true });
  const oldVids = [
    path.join(VID_OUT_DIR, 'historystep_schools_tour_55s.mp4'),
    path.join(VID_OUT_DIR, 'demo_lesson_to_print.mp4'),
    path.join(VID_OUT_DIR, 'demo_masterpiece_two_voice.mp4'),
    path.join(VID_OUT_DIR, 'demo_studio_audio_send.mp4'),
  ];
  const oldImgs = [
    path.join(IMG_OUT_DIR, 'poster_schools_tour_55s.webp'),
    path.join(IMG_OUT_DIR, 'poster_lesson_to_print.webp'),
    path.join(IMG_OUT_DIR, 'poster_masterpiece_two_voice.webp'),
    path.join(IMG_OUT_DIR, 'poster_studio_audio_send.webp'),
  ];
  for (const f of [...oldVids, ...oldImgs]) {
    if (fs.existsSync(f)) {
      fs.renameSync(f, path.join(LEGACY_DIR, path.basename(f)));
      console.log(`📦 Archived legacy file -> ${path.relative(ROOT, path.join(LEGACY_DIR, path.basename(f)))}`);
    }
  }
}

async function buildSpreadShowcaseHtml(items, outHtml) {
  const cards = items.map((it, idx) => {
    const b64 = fs.readFileSync(it.webp).toString('base64');
    return `
      <div id="c${idx + 1}" style="flex:1;min-width:0;background:#fff;border-radius:12px;padding:9px;box-shadow:0 12px 28px rgba(15,23,42,.18);transform:translateY(0);transition:transform .35s ease;">
        <img src="data:image/webp;base64,${b64}" style="width:100%;aspect-ratio:16/10;object-fit:contain;background:#f8fafc;border-radius:6px;display:block;"/>
        <div style="font-size:12px;font-weight:800;color:#0c2340;padding:8px 4px 2px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeXml(it.title)}</div>
        <div style="font-size:10.5px;font-weight:600;color:#475569;padding:0 4px 3px;text-align:center;">${escapeXml(it.sub || '')}</div>
      </div>`;
  }).join('');
  fs.writeFileSync(
    outHtml,
    `<!doctype html><html><body style="margin:0;background:linear-gradient(135deg,#e2e8f0 0%,#f1f5f9 100%);font-family:Segoe UI,Arial,sans-serif;display:flex;align-items:center;justify-content:center;gap:16px;height:672px;padding:20px;box-sizing:border-box;">
      ${cards}
    </body></html>`,
    'utf8',
  );
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  fs.mkdirSync(IMG_OUT_DIR, { recursive: true });
  fs.mkdirSync(VID_OUT_DIR, { recursive: true });
  fs.mkdirSync(CAP_OUT_DIR, { recursive: true });
  fs.mkdirSync(YT_OUT_DIR, { recursive: true });
  fs.mkdirSync(VO_CACHE_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });
  fs.mkdirSync(QA_DIR, { recursive: true });

  const apiKey = resolveGeminiApiKey();
  const voiceIds = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', '.studio_voice_ids.json'), 'utf8'));
  const voiceId = voiceIds[opts.voiceKey];
  if (!opts.humanVoicePath && (!apiKey || !voiceId)) {
    throw new Error(`Missing Gemini API key or voiceId for ${opts.voiceKey}`);
  }
  console.log(`🎙️ Voice selected: ${opts.humanVoicePath ? `HUMAN (${opts.humanVoicePath})` : `${opts.voiceKey} (${voiceId})`}`);

  // 1. Synthesise all conversational British peer-teacher VO clips
  const allVoEntries = Object.entries({ ...TOUR_VO, ...DEMO_PRINT_VO, ...DEMO_SEND_VO, ...DEMO_MUSEUM_VO });
  const vo = {};
  if (opts.useBatch && !opts.skipTts && !opts.humanVoicePath) {
    const missingEntries = allVoEntries.filter(([k]) => {
      const normWav = path.join(VO_CACHE_DIR, `${k}.wav`);
      return !(fs.existsSync(normWav) && fs.statSync(normWav).size > 8000);
    });
    if (missingEntries.length > 0) {
      await runBatchClips(apiKey, voiceId, missingEntries);
    }
  }
  for (const [k, text] of allVoEntries) {
    vo[k] = await synthClip(apiKey, voiceId, k, text, opts.skipTts);
  }

  // 2. Exact sentence-boundary trims of REAL embedded platform audio (zero mid-word chops!)
  const ks2SentenceWav = trimAudioToWav(
    path.join(PUBLIC_DIR, 'audio', 'lessons', 'ks2_ancient_egypt', 'lesson_1_b1.mp3'),
    0,
    9.2, // Complete Sentence 1: "...in Africa and Asia."
    path.join(TMP_DIR, 'ks2_complete_sentence1.wav'),
  );
  const armadaTwoVoiceWav = trimAudioToWav(
    path.join(PUBLIC_DIR, 'audio', 'source_tours', 'masterpiece_armada_portrait_v4.mp3'),
    0,
    16.82, // Complete Male + Female exchange ending "...onto jagged rocks."
    path.join(TMP_DIR, 'armada_two_voice_complete.wav'),
  );
  const gap20 = makeSilenceWav(0.2, path.join(TMP_DIR, 'sil_020.wav'));
  const gap35 = makeSilenceWav(0.35, path.join(TMP_DIR, 'sil_035.wav'));
  const gapHold = makeSilenceWav(1.1, path.join(TMP_DIR, 'sil_110.wav'));

  // 3. Calculate exact Flagship Tour audio & chapter timeline
  const d = (p) => getDurationSec(p);
  const tourParts = [
    vo.vo1_library,
    gap35,
    vo.vo2_print,
    gap35,
    vo.vo3_audio_intro,
    gap20,
    ks2SentenceWav,
    gap35,
    vo.vo4_teacher,
    gap35,
    vo.vo5_moat_intro,
    gap20,
    armadaTwoVoiceWav,
    gap35,
    vo.vo6_outro,
    gapHold,
  ];
  const ch1Dur = d(vo.vo1_library) + 0.35;
  const ch2Dur = d(vo.vo2_print) + 0.35;
  const ch3Intro = d(vo.vo3_audio_intro) + 0.2;
  const ch3Sample = d(ks2SentenceWav) + 0.35;
  const ch3Dur = ch3Intro + ch3Sample;
  const ch4Dur = d(vo.vo4_teacher) + 0.35;
  const ch5Intro = d(vo.vo5_moat_intro) + 0.2;
  const ch5Armada = d(armadaTwoVoiceWav) + 0.35;
  const ch5Outro = d(vo.vo6_outro) + 1.1;
  const ch5Dur = ch5Intro + ch5Armada + ch5Outro;
  const tourTotal = ch1Dur + ch2Dur + ch3Dur + ch4Dur + ch5Dur;

  const chStarts = {
    ch1: 0,
    ch2: ch1Dur,
    ch3: ch1Dur + ch2Dur,
    ch4: ch1Dur + ch2Dur + ch3Dur,
    ch5: ch1Dur + ch2Dur + ch3Dur + ch4Dur,
    totalSec: tourTotal,
  };
  console.log('⏱️ Flagship Tour chapter timeline:', JSON.stringify(chStarts));

  const tourBed = ensureMusicBedWav(tourTotal + 4, path.join(TMP_DIR, 'tour_bed.wav'));
  const tourAudioM4a = mixVoiceAndBed(tourParts, tourBed, tourTotal, path.join(TMP_DIR, 'tour_master.m4a'));

  // Write accurate WebVTT captions for Flagship Tour
  const cleanCue = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  let cursor = 0;
  const tourCues = [];
  const pushCue = (dur, text) => {
    tourCues.push({ start: cursor, end: cursor + dur, text });
    cursor += dur;
  };
  pushCue(d(vo.vo1_library), cleanCue(TOUR_VO.vo1_library));
  cursor += 0.35;
  pushCue(d(vo.vo2_print), cleanCue(TOUR_VO.vo2_print));
  cursor += 0.35;
  pushCue(d(vo.vo3_audio_intro), cleanCue(TOUR_VO.vo3_audio_intro));
  cursor += 0.2;
  pushCue(d(ks2SentenceWav), '“Around 3500 BC, four early civilisations grew beside great rivers in Africa and Asia.”');
  cursor += 0.35;
  pushCue(d(vo.vo4_teacher), cleanCue(TOUR_VO.vo4_teacher));
  cursor += 0.35;
  pushCue(d(vo.vo5_moat_intro), cleanCue(TOUR_VO.vo5_moat_intro));
  cursor += 0.2;
  pushCue(8.9, 'Historian 1: “Look through the top left window. Calm, golden skies — English fireships driving the Spanish Armada straight out of Calais.”');
  pushCue(d(armadaTwoVoiceWav) - 8.9, 'Historian 2: “Now snap hard across to the right-hand window — pitch-black waves smashing Spanish galleons onto jagged rocks.”');
  cursor += 0.35;
  pushCue(d(vo.vo6_outro), 'Explore any sample booklet or live lesson today at historystep.co.uk/schools/.');
  writeVtt(path.join(CAP_OUT_DIR, 'historystep_schools_tour_v2.vtt'), tourCues);

  // 4. Launch local server & Chromium to generate fresh thumbnails + REAL live-motion clips
  const { server, port } = await startLocalServer();
  const origin = `http://127.0.0.1:${port}`;
  const browser = await puppeteer.launch({
    executablePath: resolveChromePath(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    // 4a. Generate fresh KS1 & IGCSE spread thumbnails for /schools/
    await generateStaticSpreadImage(
      browser,
      origin,
      '/raw_units/ks1_great_fire_of_london/textbook.html',
      '.a4-page, .page, .book-page',
      path.join(IMG_OUT_DIR, 'sample_ks1_great_fire_storybook.webp'),
      { w: 1200, h: 1200, spreadPair: true },
    );
    await generateStaticSpreadImage(
      browser,
      origin,
      '/raw_units/cie_20c_core/pupil_workbook.html',
      '.a4-page, .page, .wb-page',
      path.join(IMG_OUT_DIR, 'sample_igcse_cie_20c_spread.webp'),
      { w: 1200, h: 1200, spreadPair: true },
    );

    const page = await browser.newPage();
    await page.setViewport({ width: VIEW_W, height: VIEW_H, deviceScaleFactor: 1 });

    // --- RECORD CHAPTER 1: Live 70-course Homepage ---
    const rCh1 = new FrameSegmentRecorder(path.join(TMP_DIR, 'seg_ch1'));
    await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForAppSettle(page);
    await injectCursor(page);
    const homeShot = path.join(TMP_DIR, 'poster_home.png');
    await page.screenshot({ path: homeShot });
    await rCh1.hold(page, ch1Dur * 0.28);
    await rCh1.smoothScroll(page, 0, 560, ch1Dur * 0.42);
    await moveCursor(page, 108, 420);
    await pulseCursor(page);
    await rCh1.smoothScroll(page, 560, 0, ch1Dur * 0.30);
    const seg1Mp4 = path.join(TMP_DIR, 'seg1.mp4');
    await rCh1.encodeWithSafeBar(seg1Mp4, {
      chapterLabel: '1 · Zero-Login 75-Course Library',
      subLabel: 'KS1, KS2, KS3, GCSE & IGCSE — 1 link straight to Google Classroom',
      startProgress: 0,
      endProgress: ch1Dur / tourTotal,
      durSec: ch1Dur,
    });

    // --- RECORD CHAPTER 2: Weimar Lesson + Dual-Spread Print Reveal ---
    const rCh2 = new FrameSegmentRecorder(path.join(TMP_DIR, 'seg_ch2'));
    await page.goto(`${origin}/weimar-nazi-germany/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForAppSettle(page);
    await injectCursor(page);
    await rCh2.hold(page, ch2Dur * 0.22);
    await rCh2.smoothScroll(page, 0, 320, ch2Dur * 0.22);
    const spreadHtmlPath = path.join(TMP_DIR, 'triple_spreads.html');
    await buildSpreadShowcaseHtml(
      [
        { webp: path.join(IMG_OUT_DIR, 'sample_ks1_great_fire_storybook.webp'), title: 'KS1 Storybooks & Carpet Slides', sub: '6 complete Year 1–2 units' },
        { webp: path.join(IMG_OUT_DIR, 'sample_ks2_ancient_egypt_spread.webp'), title: 'KS2 16-Page Reading Books', sub: '12 complete Year 3–6 units' },
        { webp: path.join(IMG_OUT_DIR, 'sample_ks3_interwar_spread.webp'), title: 'Secondary Pupil Workbooks', sub: 'KS3, GCSE & IGCSE print packs' },
      ],
      spreadHtmlPath,
    );
    await page.goto(`file:///${spreadHtmlPath.replace(/\\/g, '/')}`, { waitUntil: 'load' });
    const spreadShot = path.join(TMP_DIR, 'poster_spreads_trio.png');
    await page.screenshot({ path: spreadShot });
    await rCh2.animate(page, ch2Dur * 0.56, async (ease) => {
      await page.evaluate((e) => {
        const c1 = document.getElementById('c1');
        const c2 = document.getElementById('c2');
        const c3 = document.getElementById('c3');
        if (c1) c1.style.transform = `translateY(${Math.round((1 - e) * 16 - e * 6)}px) scale(${(0.97 + e * 0.04).toFixed(3)})`;
        if (c2) c2.style.transform = `translateY(${Math.round(-e * 10 + (1 - e) * 8)}px) scale(${(0.98 + e * 0.04).toFixed(3)})`;
        if (c3) c3.style.transform = `translateY(${Math.round(e * 8 - (1 - e) * 14)}px) scale(${(0.97 + (1 - e) * 0.03).toFixed(3)})`;
      }, ease);
    });
    const seg2Mp4 = path.join(TMP_DIR, 'seg2.mp4');
    await rCh2.encodeWithSafeBar(seg2Mp4, {
      chapterLabel: '2 · Screen Paired With Real Print Booklets',
      subLabel: '1,544 compiled PDFs — primary books, pupil workbooks & white-label covers',
      startProgress: chStarts.ch2 / tourTotal,
      endProgress: (chStarts.ch2 + ch2Dur) / tourTotal,
      durSec: ch2Dur,
    });

    // --- RECORD CHAPTER 3: KS2 Live Read-Aloud (EXACT complete sentence 1!) ---
    const rCh3 = new FrameSegmentRecorder(path.join(TMP_DIR, 'seg_ch3'));
    const egyptLessonDir = fs.readdirSync(path.join(DIST_DIR, 'ks2-ancient-egypt'), { withFileTypes: true }).find((e) => e.isDirectory())?.name;
    await page.goto(`${origin}/ks2-ancient-egypt/${egyptLessonDir}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForAppSettle(page);
    const ks2TargetFound = await page.evaluate(() => {
      const box = document.querySelector('#para-1 .narrative-text');
      if (box) {
        box.scrollIntoView({ block: 'center' });
        return (box.textContent || '').trim().slice(0, 120);
      }
      return null;
    });
    console.log(`🔎 KS2 Sentence 1 target (#para-1 .narrative-text): ${ks2TargetFound || 'NOT FOUND'}`);
    await new Promise((r) => setTimeout(r, 300));
    await injectCursor(page);
    // Cleanly highlight Sentence 1 inside #para-1 .narrative-text (KS2 uses <br><br> inside this div, not <p>)
    const setSentenceHighlight = async (on) => {
      const res = await page.evaluate((active) => {
        const target = document.querySelector('#para-1 .narrative-text');
        if (!target) return { ok: false, reason: 'no_para1_narrative_text' };
        target.scrollIntoView({ block: 'center' });
        if (active && !target.dataset.hhWrapped) {
          const orig = target.innerHTML;
          const re = /(Around 3500 BC[\s\S]*?Africa and Asia\.)/i;
          if (re.test(orig)) {
            target.innerHTML = orig.replace(
              re,
              '<mark id="hh-live-s1" style="background:rgba(250,204,21,0.58);color:#0f172a;padding:2px 5px;border-radius:6px;box-shadow:0 0 0 2px rgba(217,119,6,0.45);">$1</mark>',
            );
            target.dataset.hhWrapped = '1';
          } else {
            return { ok: false, reason: 'regex_miss', sample: orig.slice(0, 180) };
          }
        }
        const m = document.getElementById('hh-live-s1');
        if (m) m.style.background = active ? 'rgba(250,204,21,0.58)' : 'transparent';
        return { ok: Boolean(m), mode: target.dataset.hhWrapped || 'none', textLen: (m?.textContent || '').length };
      }, on);
      console.log(`✨ KS2 highlight(${on}):`, JSON.stringify(res));
    };
    const sendShot = path.join(TMP_DIR, 'poster_send.png');
    await rCh3.hold(page, ch3Intro * 0.55);
    await moveCursor(page, 1140, 120);
    await pulseCursor(page);
    await setSentenceHighlight(true);
    await page.screenshot({ path: sendShot });
    await rCh3.hold(page, ch3Intro * 0.45 + ch3Sample);
    const seg3Mp4 = path.join(TMP_DIR, 'seg3.mp4');
    await rCh3.encodeWithSafeBar(seg3Mp4, {
      chapterLabel: '3 · Live British Studio Narration (Real Sample)',
      subLabel: 'Same text for SEND & EAL learners — plus Calm Read & Page Tints',
      startProgress: chStarts.ch3 / tourTotal,
      endProgress: (chStarts.ch3 + ch3Dur) / tourTotal,
      durSec: ch3Dur,
    });

    // --- RECORD CHAPTER 4: ECT Guide Modal + Weimar KT1 Worked Grade 9 WAGOLL ---
    const rCh4 = new FrameSegmentRecorder(path.join(TMP_DIR, 'seg_ch4'));
    await page.goto(`${origin}/schools/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('[data-open-teacher-guide="edexcel"]', { timeout: 15000 });
    await waitForAppSettle(page);
    await page.click('[data-open-teacher-guide="edexcel"]');
    await page.waitForSelector('#schools-teacher-guide-dialog[open]', { timeout: 6000 });
    await new Promise((r) => setTimeout(r, 350));
    const guideShot = path.join(TMP_DIR, 'poster_guide.png');
    await page.screenshot({ path: guideShot });
    await rCh4.hold(page, ch4Dur * 0.38);

    // Jump straight to REAL Weimar KT1 Teacher Copy & 12-Mark Grade 9 WAGOLL!
    await page.goto(`${origin}/raw_units/weimar_nazi_germany/workbook_markscheme_KT1.html`, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    await waitForAppSettle(page);
    const wagollY = await page.evaluate(() => {
      const el = Array.from(document.querySelectorAll('.tariff-chip, .wagoll-para, .stem-line')).find((n) =>
        /12 Marks|Weimar Republic was established/i.test(n.textContent || ''),
      );
      return el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - 65) : 900;
    });
    await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, wagollY - 120));
    await rCh4.smoothScroll(page, Math.max(0, wagollY - 120), wagollY + 220, ch4Dur * 0.62);
    const seg4Mp4 = path.join(TMP_DIR, 'seg4.mp4');
    await rCh4.encodeWithSafeBar(seg4Mp4, {
      chapterLabel: '4 · ECT Guides, Teacher Copies & Grade 9 WAGOLLs',
      subLabel: 'Weimar KT1 12-Mark Grade 9 exemplar — zero Sunday-night prep',
      startProgress: chStarts.ch4 / tourTotal,
      endProgress: (chStarts.ch4 + ch4Dur) / tourTotal,
      durSec: ch4Dur,
    });

    // --- RECORD CHAPTER 5: Armada Portrait Animated Zoom (BOTH Voices!) + Museum/Step Into Sizzle + Outro ---
    const rCh5Intro = new FrameSegmentRecorder(path.join(TMP_DIR, 'seg_ch5_intro'));
    await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.evaluate(() => window.switchView && window.switchView('step-into'));
    await waitForAppSettle(page);
    await rCh5Intro.hold(page, ch5Intro * 0.5);
    await page.evaluate(() => window.switchView && window.switchView('museum', 'ALL'));
    await waitForAppSettle(page);
    await rCh5Intro.hold(page, ch5Intro * 0.5);
    const seg5aMp4 = path.join(TMP_DIR, 'seg5a.mp4');
    await rCh5Intro.encodeWithSafeBar(seg5aMp4, {
      chapterLabel: '5 · Beyond Worksheets: Step Into & Museum V2',
      subLabel: 'Narrated field trips, 192 artefact close-looks & Catch the AI',
      startProgress: chStarts.ch5 / tourTotal,
      endProgress: (chStarts.ch5 + ch5Intro) / tourTotal,
      durSec: ch5Intro,
    });

    // Helper: pick the largest visible Armada <img> inside the open lightbox and animate zoom
    const prepareLargestArmadaImg = async () => {
      const info = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img')).filter((im) => {
          const src = im.currentSrc || im.getAttribute('src') || '';
          const rect = im.getBoundingClientRect();
          const st = window.getComputedStyle(im);
          return (
            /armada/i.test(src) &&
            st.visibility !== 'hidden' &&
            st.display !== 'none' &&
            im.offsetWidth > 250 &&
            rect.width > 250 &&
            rect.height > 150
          );
        });
        imgs.sort((a, b) => b.offsetWidth - a.offsetWidth);
        const hero = imgs[0];
        if (!hero) {
          const fallback = Array.from(document.querySelectorAll('img')).map((im) => ({
            src: (im.getAttribute('src') || '').slice(-40),
            w: im.offsetWidth,
          })).filter((x) => x.w > 180);
          return { found: false, fallback };
        }
        // Tag explicitly so every animation frame mutates the exact lightbox painting!
        document.querySelectorAll('[data-hh-armada-hero="1"]').forEach((el) => el.removeAttribute('data-hh-armada-hero'));
        hero.setAttribute('data-hh-armada-hero', '1');
        hero.style.transition = 'none';
        hero.style.willChange = 'transform';
        if (hero.parentElement) hero.parentElement.style.overflow = 'hidden';
        const r = hero.getBoundingClientRect();
        return { found: true, src: (hero.currentSrc || hero.src || '').slice(-50), w: Math.round(r.width), h: Math.round(r.height), parentTag: hero.parentElement?.tagName };
      });
      console.log('🖼️ Armada zoom hero check:', JSON.stringify(info));
      return info;
    };

    const animateArmadaPanZoom = async (recorder, totalDur) => {
      await prepareLargestArmadaImg();
      // Male voice (0 -> 8.9s): zoom gently into TOP-LEFT window (calm skies, fireships)
      await recorder.animate(page, Math.min(8.9, totalDur * 0.55), async (ease) => {
        await page.evaluate((e) => {
          const img = document.querySelector('[data-hh-armada-hero="1"]');
          if (!img) return;
          img.style.transformOrigin = '30% 24%';
          img.style.transform = `scale(${(1.0 + e * 0.95).toFixed(3)})`;
        }, ease);
      });
      // Female voice (8.9 -> end): snap smoothly across to RIGHT window (storms & jagged rocks)!
      const remDur = Math.max(1, totalDur - Math.min(8.9, totalDur * 0.55));
      await recorder.animate(page, remDur, async (ease) => {
        await page.evaluate((e) => {
          const img = document.querySelector('[data-hh-armada-hero="1"]');
          if (!img) return;
          const ox = Math.round(30 + e * 44); // 30% -> 74%
          const oy = Math.round(24 + e * 6);  // 24% -> 30%
          img.style.transformOrigin = `${ox}% ${oy}%`;
          img.style.transform = `scale(${(1.95 - e * 0.1).toFixed(3)})`;
        }, ease);
      });
    };

    // Armada Portrait modal with REAL smooth pan/zoom synced to Male (left window) -> Female (right window)!
    const rCh5Armada = new FrameSegmentRecorder(path.join(TMP_DIR, 'seg_ch5_armada'));
    await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.evaluate(() => window.switchView && window.switchView('masterpiece'));
    await page.waitForSelector('[data-open-piece="gower_armada_portrait_1588"]', { timeout: 15000 });
    await waitForAppSettle(page);
    await page.click('[data-open-piece="gower_armada_portrait_1588"]');
    await new Promise((r) => setTimeout(r, 900));
    await waitForAppSettle(page);
    const armadaShot = path.join(TMP_DIR, 'poster_armada.png');
    await page.screenshot({ path: armadaShot });

    await animateArmadaPanZoom(rCh5Armada, ch5Armada);
    const seg5bMp4 = path.join(TMP_DIR, 'seg5b.mp4');
    await rCh5Armada.encodeWithSafeBar(seg5bMp4, {
      chapterLabel: '5 · Real Sample: Two-Voice Armada Portrait',
      subLabel: 'Male & female historians zoom through primary sources in real dialogue',
      startProgress: (chStarts.ch5 + ch5Intro) / tourTotal,
      endProgress: (chStarts.ch5 + ch5Intro + ch5Armada) / tourTotal,
      durSec: ch5Armada,
    });

    const seg5cMp4 = path.join(TMP_DIR, 'seg5c.mp4');
    await renderOutroSlateMp4(seg5cMp4, ch5Outro, '75 Complete History Courses');

    // Assemble Flagship Tour (720p web master + 1080p YouTube Channel Trailer!)
    const tourWebMp4 = path.join(VID_OUT_DIR, 'historystep_schools_tour_v2.mp4');
    concatMp4AndMux([seg1Mp4, seg2Mp4, seg3Mp4, seg4Mp4, seg5aMp4, seg5bMp4, seg5cMp4], tourAudioM4a, tourTotal, tourWebMp4);

    const ytTrailerMp4 = path.join(YT_OUT_DIR, 'historystep_channel_trailer_1080p.mp4');
    execFileSync(
      'ffmpeg',
      ['-y', '-i', tourWebMp4, '-vf', 'scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'copy', '-movflags', '+faststart', ytTrailerMp4],
      { stdio: 'pipe' },
    );
    console.log(`📺 Exported YouTube Channel Trailer: ${path.relative(ROOT, ytTrailerMp4)}`);

    // Clean Poster for Hero Tour (NO fake painted play button!)
    await buildCleanPoster(
      path.join(IMG_OUT_DIR, 'poster_schools_tour_v2.webp'),
      homeShot,
      guideShot,
      armadaShot,
      `${formatDurationMmSs(tourTotal)} EDUCATOR WALKTHROUGH`,
      '84 Courses Ready',
      'for Tomorrow',
      ['KS1, KS2, KS3, GCSE & IGCSE', 'Zero logins • Verified museum archives', 'British audio • Teacher Copies & models'],
    );

    // --- MICRO-DEMO 1: Lesson -> Print -> Teacher Copy (zero #000000 dev jargon!) ---
    const dPrintTotal = d(vo.p1) + 0.25 + d(vo.p2) + 0.8;
    const printBed = ensureMusicBedWav(dPrintTotal + 2, path.join(TMP_DIR, 'print_bed.wav'));
    const printAudio = mixVoiceAndBed([vo.p1, gap20, vo.p2, gapHold], printBed, dPrintTotal, path.join(TMP_DIR, 'print_master.m4a'));
    writeVtt(path.join(CAP_OUT_DIR, 'demo_lesson_to_print_v2.vtt'), [
      { start: 0, end: d(vo.p1), text: cleanCue(DEMO_PRINT_VO.p1) },
      { start: d(vo.p1) + 0.2, end: d(vo.p1) + 0.2 + d(vo.p2), text: cleanCue(DEMO_PRINT_VO.p2) },
    ]);
    const demoPrintMp4 = path.join(VID_OUT_DIR, 'demo_lesson_to_print_v2.mp4');
    const weimarLessonShot = path.join(TMP_DIR, 'poster_weimar_lesson.png');
    const wagollShot = path.join(TMP_DIR, 'poster_weimar_wagoll.png');
    concatMp4AndMux(
      [
        await (async () => {
          const r = new FrameSegmentRecorder(path.join(TMP_DIR, 'dm_print_1'));
          await page.goto(`${origin}/weimar-nazi-germany/`, { waitUntil: 'networkidle2', timeout: 30000 });
          await waitForAppSettle(page);
          await page.screenshot({ path: weimarLessonShot });
          await r.smoothScroll(page, 0, 280, d(vo.p1));
          const p = path.join(TMP_DIR, 'dm_print_1.mp4');
          await r.encodeWithSafeBar(p, { chapterLabel: 'Live Lesson → Print → Teacher Copy', subLabel: 'Zero logins — 1 link to Classroom', startProgress: 0, endProgress: 0.45, durSec: d(vo.p1) });
          return p;
        })(),
        await (async () => {
          const r = new FrameSegmentRecorder(path.join(TMP_DIR, 'dm_print_2'));
          await page.goto(`file:///${spreadHtmlPath.replace(/\\/g, '/')}`, { waitUntil: 'load' });
          await r.hold(page, (dPrintTotal - d(vo.p1)) * 0.45);
          await page.goto(`${origin}/raw_units/weimar_nazi_germany/workbook_markscheme_KT1.html`, { waitUntil: 'networkidle2', timeout: 30000 });
          await waitForAppSettle(page);
          await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, wagollY - 60));
          await new Promise((res) => setTimeout(res, 200));
          await page.screenshot({ path: wagollShot });
          await r.smoothScroll(page, 0, Math.max(400, wagollY), (dPrintTotal - d(vo.p1)) * 0.55);
          const p = path.join(TMP_DIR, 'dm_print_2.mp4');
          await r.encodeWithSafeBar(p, { chapterLabel: 'Photocopiable Spreads + Worked Models', subLabel: 'Matched Teacher Copy & Grade 9 WAGOLL', startProgress: 0.45, endProgress: 1, durSec: dPrintTotal - d(vo.p1) });
          return p;
        })(),
      ],
      printAudio,
      dPrintTotal,
      demoPrintMp4,
    );
    await buildCleanPoster(
      path.join(IMG_OUT_DIR, 'poster_lesson_to_print_v2.webp'),
      weimarLessonShot,
      spreadShot,
      wagollShot,
      `MICRO-DEMO • ${Math.round(dPrintTotal)} SECONDS`,
      'Lesson to Print',
      'in One Click',
      ['Live digital lesson + paired booklet', 'Clean monochrome photocopier sheets', 'Page-matched Teacher Copies included'],
    );

    // --- MICRO-DEMO 2: SEND, EAL Audio & Calm Read (duration-matched!) ---
    const dSendTotal = d(vo.s1) + 0.2 + d(ks2SentenceWav) + 0.6;
    const sendBed = ensureMusicBedWav(dSendTotal + 2, path.join(TMP_DIR, 'send_bed.wav'));
    const sendAudio = mixVoiceAndBed([vo.s1, gap20, ks2SentenceWav, gapHold], sendBed, dSendTotal, path.join(TMP_DIR, 'send_master.m4a'));
    writeVtt(path.join(CAP_OUT_DIR, 'demo_send_eal_audio_v2.vtt'), [
      { start: 0, end: d(vo.s1), text: cleanCue(DEMO_SEND_VO.s1) },
      { start: d(vo.s1) + 0.2, end: d(vo.s1) + 0.2 + d(ks2SentenceWav), text: '“Around 3500 BC, four early civilisations grew beside great rivers in Africa and Asia.”' },
    ]);
    const sendPart1Dur = d(vo.s1) + 0.2;
    const sendPart2Dur = dSendTotal - sendPart1Dur;
    const dmSendMp4Parts = [];
    {
      const rSend1 = new FrameSegmentRecorder(path.join(TMP_DIR, 'dm_send_1'));
      await page.goto(`${origin}/ks2-ancient-egypt/${egyptLessonDir}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await waitForAppSettle(page);
      await injectCursor(page);
      await rSend1.hold(page, sendPart1Dur * 0.35);
      await rSend1.smoothScroll(page, 0, 320, sendPart1Dur * 0.40);
      await page.evaluate(() => {
        const box = document.querySelector('#para-1 .narrative-text');
        if (box) box.scrollIntoView({ block: 'center' });
      });
      await moveCursor(page, 1140, 120);
      await pulseCursor(page);
      await rSend1.hold(page, sendPart1Dur * 0.25);
      const pSend1 = path.join(TMP_DIR, 'dm_send_1.mp4');
      await rSend1.encodeWithSafeBar(pSend1, {
        chapterLabel: 'Calm Read, Page Tints & Studio Audio',
        subLabel: 'Mixed-ability & EAL learners read the exact same history text',
        startProgress: 0,
        endProgress: sendPart1Dur / dSendTotal,
        durSec: sendPart1Dur,
      });
      dmSendMp4Parts.push(pSend1);

      const rSend2 = new FrameSegmentRecorder(path.join(TMP_DIR, 'dm_send_2'));
      await setSentenceHighlight(true);
      await rSend2.hold(page, sendPart2Dur);
      const pSend2 = path.join(TMP_DIR, 'dm_send_2.mp4');
      await rSend2.encodeWithSafeBar(pSend2, {
        chapterLabel: 'Live British Studio Narration (Real Sample)',
        subLabel: 'Real human-sounding read-aloud built right inside every lesson',
        startProgress: sendPart1Dur / dSendTotal,
        endProgress: 1,
        durSec: sendPart2Dur,
      });
      dmSendMp4Parts.push(pSend2);
    }
    const demoSendMp4 = path.join(VID_OUT_DIR, 'demo_send_eal_audio_v2.mp4');
    concatMp4AndMux(dmSendMp4Parts, sendAudio, dSendTotal, demoSendMp4);
    await sharp(sendShot).resize(1280, 720, { fit: 'cover' }).webp({ quality: 86 }).toFile(path.join(IMG_OUT_DIR, 'poster_send_eal_audio_v2.webp'));

    // --- MICRO-DEMO 3: Museum V2, Step Into, Catch the AI & Full Two-Voice Armada (duration-matched!) ---
    const dMusTotal = d(vo.m1) + 0.2 + d(vo.m2) + 0.2 + d(armadaTwoVoiceWav) + 0.6;
    const musBed = ensureMusicBedWav(dMusTotal + 2, path.join(TMP_DIR, 'mus_bed.wav'));
    const musAudio = mixVoiceAndBed([vo.m1, gap20, vo.m2, gap20, armadaTwoVoiceWav, gapHold], musBed, dMusTotal, path.join(TMP_DIR, 'mus_master.m4a'));
    writeVtt(path.join(CAP_OUT_DIR, 'demo_museum_gallery_stepinto_v2.vtt'), [
      { start: 0, end: d(vo.m1), text: cleanCue(DEMO_MUSEUM_VO.m1) },
      { start: d(vo.m1) + 0.2, end: d(vo.m1) + 0.2 + d(vo.m2), text: cleanCue(DEMO_MUSEUM_VO.m2) },
      { start: d(vo.m1) + d(vo.m2) + 0.4, end: d(vo.m1) + d(vo.m2) + 0.4 + 8.9, text: 'Historian 1: “Look through the top left window. Calm, golden skies — English fireships driving the Spanish Armada straight out of Calais.”' },
      { start: d(vo.m1) + d(vo.m2) + 9.3, end: dMusTotal, text: 'Historian 2: “Now snap hard across to the right-hand window — pitch-black waves smashing Spanish galleons onto jagged rocks.”' },
    ]);
    const musPart1Dur = d(vo.m1) + 0.2 + d(vo.m2) + 0.2;
    const musPart2Dur = dMusTotal - musPart1Dur;
    const dmMusMp4Parts = [];
    {
      const rMus1 = new FrameSegmentRecorder(path.join(TMP_DIR, 'dm_mus_1'));
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.evaluate(() => window.switchView && window.switchView('step-into'));
      await waitForAppSettle(page);
      await rMus1.hold(page, musPart1Dur * 0.25);
      await rMus1.smoothScroll(page, 0, 320, musPart1Dur * 0.25);
      await page.evaluate(() => window.switchView && window.switchView('museum', 'ALL'));
      await waitForAppSettle(page);
      await rMus1.hold(page, musPart1Dur * 0.25);
      await rMus1.smoothScroll(page, 0, 300, musPart1Dur * 0.25);
      const pMus1 = path.join(TMP_DIR, 'dm_mus_1.mp4');
      await rMus1.encodeWithSafeBar(pMus1, {
        chapterLabel: 'Museum V2, Step Into & Catch the AI',
        subLabel: 'Zero AI art — 192 curated artefacts, field trips & claim checks',
        startProgress: 0,
        endProgress: musPart1Dur / dMusTotal,
        durSec: musPart1Dur,
      });
      dmMusMp4Parts.push(pMus1);

      const rMus2 = new FrameSegmentRecorder(path.join(TMP_DIR, 'dm_mus_2'));
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.evaluate(() => window.switchView && window.switchView('masterpiece'));
      await page.waitForSelector('[data-open-piece="gower_armada_portrait_1588"]', { timeout: 15000 });
      await waitForAppSettle(page);
      await page.click('[data-open-piece="gower_armada_portrait_1588"]');
      await new Promise((r) => setTimeout(r, 900));
      await waitForAppSettle(page);
      await animateArmadaPanZoom(rMus2, musPart2Dur);
      const pMus2 = path.join(TMP_DIR, 'dm_mus_2.mp4');
      await rMus2.encodeWithSafeBar(pMus2, {
        chapterLabel: 'Real Sample: Two-Voice Armada Portrait',
        subLabel: 'Male & female historians zoom through primary sources in real dialogue',
        startProgress: musPart1Dur / dMusTotal,
        endProgress: 1,
        durSec: musPart2Dur,
      });
      dmMusMp4Parts.push(pMus2);
    }
    const demoMusMp4 = path.join(VID_OUT_DIR, 'demo_museum_gallery_stepinto_v2.mp4');
    concatMp4AndMux(dmMusMp4Parts, musAudio, dMusTotal, demoMusMp4);
    await sharp(armadaShot).resize(1280, 720, { fit: 'cover' }).webp({ quality: 86 }).toFile(path.join(IMG_OUT_DIR, 'poster_museum_gallery_stepinto_v2.webp'));

    await page.close();
  } finally {
    await browser.close();
    server.close();
  }

  // Save exact chapter manifest for src/schools_showcase.js
  const manifest = {
    chapters: [
      { seek: 0, title: 'Zero-Login Library', detail: 'KS1 to GCSE & IGCSE' },
      { seek: Math.round(chStarts.ch2), title: 'Print & Covers', detail: '1,544 matched PDFs' },
      { seek: Math.round(chStarts.ch3), title: 'British Studio Audio', detail: 'Live SEND & EAL sample' },
      { seek: Math.round(chStarts.ch4), title: 'Guides & Grade 9', detail: 'ECT primer & Weimar WAGOLL' },
      { seek: Math.round(chStarts.ch5), title: 'Two-Voice Museum Proof', detail: 'Armada, Museum & Step Into' },
    ],
    totalSec: Math.round(tourTotal),
  };
  fs.writeFileSync(path.join(TMP_DIR, 'chapter_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log('CHAPTER_MANIFEST:', JSON.stringify(manifest));

  // Archive legacy Dec 15 slideshow files cleanly
  archiveLegacyFiles();
}

main().catch((err) => {
  console.error('❌ Video suite build failed:', err);
  process.exit(1);
});
