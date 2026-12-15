#!/usr/bin/env node
/**
 * Generate the updated AQA Armada cover thumbnail + 55-second commercial
 * walkthrough video (`historystep_schools_tour_55s.mp4`) and 16:9 poster
 * (`poster_schools_tour_55s.webp`) for `/schools/`.
 *
 * Outputs:
 *   public/images/schools_showcase/sample_aqa_2027_armada_cover.webp
 *   public/images/schools_showcase/poster_schools_tour_55s.webp
 *   public/video/schools_showcase/historystep_schools_tour_55s.mp4
 *   Prints exact CHAPTER_TIMESTAMPS JSON for `src/schools_showcase.js`.
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { resolveGeminiApiKey, ensureHouseVoiceId } from './studio_voice_registry.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const UNITS_DIR = path.join(ROOT, 'units');
const IMG_OUT_DIR = path.join(PUBLIC_DIR, 'images', 'schools_showcase');
const VID_OUT_DIR = path.join(PUBLIC_DIR, 'video', 'schools_showcase');
const VO_CACHE_DIR = path.join(ROOT, 'temp_backups', 'schools_showcase_vo');
const TMP_DIR = path.join(ROOT, 'temp_backups', 'schools_showcase_tmp_v3');

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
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
};

const VOICEOVER_CLIPS = [
  {
    id: 'vo1_access',
    text: 'Meet HistoryStep: fifty-eight complete history courses across Key Stage Two, Key Stage Three, and GCSE—with zero student logins. Share one link straight to Google Classroom or Teams.',
  },
  {
    id: 'vo2_classroom',
    text: 'Every digital lesson pairs page-for-page with illustrated primary reading books and photocopier-ready secondary booklets—plus built-in British narration so weaker readers access the same text.',
  },
  {
    id: 'vo3_renewal',
    text: 'For heads of department and non-specialists, every lesson includes a subject-knowledge primer, a fifty-minute teaching plan, a page-matched Teacher Copy with model answers, and full GCSE mark schemes with Grade Nine exemplars.',
  },
  {
    id: 'vo4_outro',
    text: 'Explore any sample booklet or live lesson free today at historystep dot co dot uk.',
  },
];

function resolveChromePath() {
  const found = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error(`No Chrome/Edge executable found in: ${CHROME_CANDIDATES.join(', ')}`);
  }
  return found;
}

function resolveFfmpegPath() {
  try {
    const out = execFileSync('where.exe', ['ffmpeg'], { encoding: 'utf8' }).trim();
    const first = out.split(/\r?\n/)[0]?.trim();
    if (first && fs.existsSync(first)) return first;
  } catch {
    // ignore
  }
  return 'ffmpeg';
}

function resolveFfprobePath() {
  try {
    const out = execFileSync('where.exe', ['ffprobe'], { encoding: 'utf8' }).trim();
    const first = out.split(/\r?\n/)[0]?.trim();
    if (first && fs.existsSync(first)) return first;
  } catch {
    // ignore
  }
  return 'ffprobe';
}

function getDurationSec(ffprobeBin, filePath) {
  return Number(
    execFileSync(
      ffprobeBin,
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8' },
    ).trim(),
  );
}

function resolveStaticFile(urlPath) {
  const clean = decodeURIComponent((urlPath || '/').split('?')[0]);
  const rel = clean.replace(/^\/+/, '');

  const candidates = [];
  if (rel.startsWith('units/')) {
    candidates.push(path.join(PUBLIC_DIR, rel));
    candidates.push(path.join(ROOT, rel));
    candidates.push(path.join(DIST_DIR, rel));
  } else if (rel.startsWith('raw_units/')) {
    const sub = rel.slice('raw_units/'.length);
    candidates.push(path.join(PUBLIC_DIR, 'units', sub));
    candidates.push(path.join(UNITS_DIR, sub));
  } else {
    candidates.push(path.join(DIST_DIR, rel || 'index.html'));
    candidates.push(path.join(PUBLIC_DIR, rel));
    candidates.push(path.join(ROOT, rel));
  }

  for (const cand of candidates) {
    if (!fs.existsSync(cand)) continue;
    const st = fs.statSync(cand);
    if (st.isDirectory()) {
      const idx = path.join(cand, 'index.html');
      if (fs.existsSync(idx)) return idx;
    } else if (st.isFile()) {
      return cand;
    }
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
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function ensureRiffWavBuffer(rawBuf) {
  if (rawBuf.length >= 12 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF') {
    return rawBuf;
  }
  const header = Buffer.alloc(44);
  const dataSize = rawBuf.length;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24);
  header.writeUInt32LE(48000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, rawBuf]);
}

async function synthesizeGeminiClip(apiKey, voiceId, spokenText, rawWavPath) {
  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: spokenText,
            speech_metadata: {
              style: 'warm, crisp, confident British educator presenting a clear 55-second product walkthrough at natural pace',
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } },
      },
    },
  };

  let lastErr = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent',
      {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
    if (res.ok) {
      const json = await res.json();
      const part = json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      const b64 = part?.inlineData?.data;
      if (!b64) {
        throw new Error(`No audio inlineData returned from Gemini TTS: ${JSON.stringify(json).slice(0, 240)}`);
      }
      fs.mkdirSync(path.dirname(rawWavPath), { recursive: true });
      fs.writeFileSync(rawWavPath, ensureRiffWavBuffer(Buffer.from(b64, 'base64')));
      return 'gemini';
    }
    lastErr = `HTTP ${res.status}: ${(await res.text()).slice(0, 220)}`;
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 2000));
  }
  throw new Error(lastErr);
}

function synthesizeEdgeFallback(ffmpegBin, text, outWavPath) {
  const venvPy = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
  const pyBin = fs.existsSync(venvPy) ? venvPy : 'python';
  const mp3Path = outWavPath.replace(/\.wav$/i, '.mp3');
  execFileSync(pyBin, ['-m', 'edge_tts', '--voice', 'en-GB-SoniaNeural', '--text', text, '--write-media', mp3Path], {
    stdio: 'pipe',
  });
  execFileSync(ffmpegBin, ['-y', '-i', mp3Path, '-ar', '48000', '-ac', '2', outWavPath], { stdio: 'pipe' });
  const backlogPath = path.join(ROOT, '.agents', 'tts_backlog.md');
  const note = `\n- \`temp_backups/schools_showcase_vo/${path.basename(outWavPath)}\` (\`en-GB-SoniaNeural\` fallback during /schools/ tour build)\n`;
  if (fs.existsSync(backlogPath)) {
    const existing = fs.readFileSync(backlogPath, 'utf8');
    if (!existing.includes(path.basename(outWavPath))) {
      fs.appendFileSync(backlogPath, note, 'utf8');
    }
  }
  return 'edge_neural_fallback';
}

async function prepareVoiceoverClips(ffmpegBin) {
  fs.mkdirSync(VO_CACHE_DIR, { recursive: true });
  const apiKey = resolveGeminiApiKey();
  let voiceId = null;
  if (apiKey) {
    try {
      voiceId = await ensureHouseVoiceId(apiKey, 'female_historian');
    } catch (e) {
      console.warn('⚠️ Gemini voice lookup failed, will use Edge Neural fallback if needed:', e.message);
    }
  }

  const clipMap = {};
  for (const clip of VOICEOVER_CLIPS) {
    const normWav = path.join(VO_CACHE_DIR, `${clip.id}.wav`);
    if (fs.existsSync(normWav) && fs.statSync(normWav).size > 8000) {
      console.log(`🔊 Using cached voiceover clip: ${clip.id}.wav`);
      clipMap[clip.id] = normWav;
      continue;
    }

    const rawWav = path.join(TMP_DIR, `${clip.id}_raw.wav`);
    let engine = 'gemini';
    try {
      if (!apiKey || !voiceId) throw new Error('Gemini API key or voiceId unavailable');
      await synthesizeGeminiClip(apiKey, voiceId, clip.text, rawWav);
      execFileSync(
        ffmpegBin,
        ['-y', '-i', rawWav, '-af', 'silenceremove=start_periods=1:start_silence=0.1:start_threshold=-45dB', '-ar', '48000', '-ac', '2', normWav],
        { stdio: 'pipe' },
      );
    } catch (err) {
      console.warn(`⚠️ Gemini TTS fallback for ${clip.id}: ${err.message}`);
      engine = synthesizeEdgeFallback(ffmpegBin, clip.text, normWav);
    }
    console.log(`🎙️ Synthesized ${clip.id}.wav (${engine})`);
    clipMap[clip.id] = normWav;
  }
  return clipMap;
}

function makeSilenceWav(ffmpegBin, durSec, outPath) {
  execFileSync(
    ffmpegBin,
    ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(durSec), outPath],
    { stdio: 'pipe' },
  );
  return outPath;
}

function trimAudioToWav(ffmpegBin, srcPath, startSec, durSec, outPath) {
  const fadeOutSt = Math.max(0.5, durSec - 0.35).toFixed(2);
  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-ss',
      String(startSec),
      '-t',
      String(durSec),
      '-i',
      srcPath,
      '-af',
      `afade=t=in:st=0:d=0.25,afade=t=out:st=${fadeOutSt}:d=0.35`,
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

function findFirstLessonSlug(unitSlug) {
  const unitDir = path.join(DIST_DIR, unitSlug);
  if (!fs.existsSync(unitDir)) {
    throw new Error(`Missing unit directory in dist/: ${unitDir}`);
  }
  const entries = fs
    .readdirSync(unitDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  if (entries.length === 0) {
    throw new Error(`No lesson subdirectories found in ${unitDir}`);
  }
  return entries[0];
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
  await new Promise((r) => setTimeout(r, 650));
}

async function updateArmadaCoverThumb(browser, origin) {
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 1273, deviceScaleFactor: 2 });
  try {
    await page.goto(`${origin}/raw_units/aqa_elizabethan_england/site_packs/aqa_he_elizabeth_2027_spanish_armada.html`, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    await waitForAppSettle(page);
    const coverEl = await page.$('.a4-page');
    if (!coverEl) throw new Error('Could not find .a4-page on Spanish Armada pack HTML');
    const rawPng = path.join(TMP_DIR, 'armada_cover_raw.png');
    await coverEl.screenshot({ path: rawPng });
    const outPath = path.join(IMG_OUT_DIR, 'sample_aqa_2027_armada_cover.webp');
    await sharp(rawPng).resize(900, 1273, { fit: 'cover' }).webp({ quality: 88 }).toFile(outPath);
    console.log(`✅ Updated AQA cover thumb: ${path.relative(ROOT, outPath)}`);
  } finally {
    await page.close();
  }
}

async function addCaptionOverlay(rawPngPath, labeledPngPath, labelText, subText) {
  const escapeXml = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const svg = Buffer.from(`
    <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pillgrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0f172a" stop-opacity="0.93"/>
          <stop offset="100%" stop-color="#1e293b" stop-opacity="0.88"/>
        </linearGradient>
      </defs>
      <rect x="28" y="620" width="760" height="72" rx="14" fill="url(#pillgrad)" stroke="#38bdf8" stroke-opacity="0.55" stroke-width="1.5"/>
      <text x="48" y="651" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700">${escapeXml(labelText)}</text>
      <text x="48" y="676" fill="#bae6fd" font-family="Segoe UI, Arial, sans-serif" font-size="14.5" font-weight="600">${escapeXml(subText)}</text>
    </svg>
  `);
  await sharp(rawPngPath)
    .resize(1280, 720, { fit: 'cover' })
    .composite([{ input: svg, left: 0, top: 0 }])
    .png()
    .toFile(labeledPngPath);
}

async function renderSpreadFrameTo1280x720(webpPath, outPngPath, labelText, subText) {
  const basePng = path.join(TMP_DIR, `${path.basename(outPngPath, '.png')}_base.png`);
  await sharp(webpPath).resize(1280, 720, { fit: 'contain', background: '#e2e8f0' }).png().toFile(basePng);
  await addCaptionOverlay(basePng, outPngPath, labelText, subText);
}

async function renderOutroSlate(outPngPath) {
  const svg = Buffer.from(`
    <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="herobg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0c2340"/>
          <stop offset="55%" stop-color="#172554"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#herobg)"/>
      <circle cx="1060" cy="140" r="220" fill="#38bdf8" fill-opacity="0.08"/>
      <circle cx="220" cy="600" r="240" fill="#818cf8" fill-opacity="0.08"/>
      <rect x="240" y="136" width="800" height="448" rx="24" fill="#0f172a" fill-opacity="0.72" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="2"/>
      <text x="640" y="218" text-anchor="middle" fill="#7dd3fc" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="4">HISTORYSTEP &#8226; FOR UK HISTORY DEPARTMENTS</text>
      <text x="640" y="302" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800">58 Complete History Courses</text>
      <text x="640" y="362" text-anchor="middle" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">Key Stage 2 &#8226; Key Stage 3 &#8226; GCSE (Edexcel, AQA &amp; OCR)</text>
      <text x="640" y="422" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600">Zero student logins &#8226; Ready-to-print booklets &#8226; Teacher Guides &amp; Studio audio</text>
      <rect x="340" y="468" width="600" height="62" rx="14" fill="#0284c7"/>
      <text x="640" y="507" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800">Try Any Sample Free: historystep.co.uk/schools/</text>
    </svg>
  `);
  await sharp(svg).png().toFile(outPngPath);
}

async function buildPoster(outWebpPath, dashboardPng, teacherGuidePng, armadaPng) {
  // Crisp high-contrast 16:9 poster centered on HistoryStep B2B Teacher Walkthrough
  const w = 1280;
  const h = 720;
  const thumb1 = await sharp(dashboardPng).resize(540, 304, { fit: 'cover' }).png().toBuffer();
  const thumb2 = await sharp(teacherGuidePng).resize(340, 191, { fit: 'cover' }).png().toBuffer();
  const thumb3 = await sharp(armadaPng).resize(340, 191, { fit: 'cover' }).png().toBuffer();

  const baseSvg = Buffer.from(`
    <svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pbg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0c2340"/>
          <stop offset="58%" stop-color="#172554"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#pbg)"/>
      <text x="64" y="138" fill="#7dd3fc" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="3">1-MINUTE DEPARTMENT WALKTHROUGH</text>
      <text x="64" y="206" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800">58 Courses Ready</text>
      <text x="64" y="262" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800">for Tomorrow</text>
      <text x="64" y="324" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">Zero student logins &#8226; Real booklets</text>
      <text x="64" y="358" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">ECT Teacher Guides &#8226; Grade 9 models</text>
      <text x="64" y="392" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">British studio narration &amp; audio tours</text>
      <rect x="64" y="446" width="290" height="58" rx="14" fill="#0284c7"/>
      <text x="209" y="483" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="800">&#9654; Watch 1:05 Tour</text>
      <rect x="676" y="76" width="548" height="312" rx="14" fill="#ffffff" fill-opacity="0.16"/>
      <rect x="676" y="416" width="348" height="199" rx="12" fill="#ffffff" fill-opacity="0.16"/>
      <rect x="880" y="448" width="348" height="199" rx="12" fill="#ffffff" fill-opacity="0.16"/>
    </svg>
  `);
  await sharp(baseSvg)
    .composite([
      { input: thumb1, left: 680, top: 80 },
      { input: thumb2, left: 680, top: 420 },
      { input: thumb3, left: 884, top: 452 },
    ])
    .webp({ quality: 86 })
    .toFile(outWebpPath);
  console.log(`🖼️ Saved 16:9 poster: ${path.relative(ROOT, outWebpPath)}`);
}

async function captureAllFrames(browser, origin) {
  const frames = [];
  for (let i = 1; i <= 10; i++) {
    frames.push(path.join(TMP_DIR, `tour_frame_${String(i).padStart(2, '0')}.png`));
  }

  // Page A: Dashboard + GCSE Weimar Lesson 1 + KS2 Ancient Egypt highlight
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  try {
    // Frame 1: Dashboard (58 courses, zero logins)
    await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForAppSettle(page);
    const raw1 = path.join(TMP_DIR, 'raw_01_dashboard.png');
    await page.screenshot({ path: raw1 });
    await addCaptionOverlay(raw1, frames[0], 'Zero-Login Course Library (58 Courses)', 'KS2, KS3, GCSE Edexcel, AQA & OCR — open any lesson in one click');

    // Frame 2: Live GCSE Weimar Lesson 1 top view
    const weimarSlug = findFirstLessonSlug('weimar-nazi-germany');
    await page.goto(`${origin}/weimar-nazi-germany/${weimarSlug}/`, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    await waitForAppSettle(page);
    const raw2 = path.join(TMP_DIR, 'raw_02_weimar_lesson.png');
    await page.screenshot({ path: raw2 });
    await addCaptionOverlay(raw2, frames[1], 'Ready to Project — Zero Prep Needed', 'Share one link straight to Google Classroom or Teams');

    // Frame 3 & 4: Print Spread Previews during VO Act 2
    await renderSpreadFrameTo1280x720(
      path.join(IMG_OUT_DIR, 'sample_ks2_ancient_egypt_spread.webp'),
      frames[2],
      'KS2 Illustrated Classroom Reading Books',
      'Clean maps, vivid visuals, and calm primary readability',
    );
    await renderSpreadFrameTo1280x720(
      path.join(IMG_OUT_DIR, 'sample_ks3_interwar_spread.webp'),
      frames[3],
      'Photocopiable Secondary Pupil Booklets',
      'Double-page spreads with clear structure and generous handwriting lines',
    );

    // Frame 5: Live KS2 Ancient Egypt narrative block with active read-aloud highlight (plays with real 5s Studio audio!)
    const egyptSlug = findFirstLessonSlug('ks2-ancient-egypt');
    await page.goto(`${origin}/ks2-ancient-egypt/${egyptSlug}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('.narrative-block, .lesson-narrative-block, .narrative-visual-row', { timeout: 15000 }).catch(() => {});
    await waitForAppSettle(page);
    await page.evaluate(() => {
      const blk = document.querySelector('.narrative-block, .lesson-narrative-block, .narrative-visual-row');
      if (blk) blk.scrollIntoView({ block: 'center' });
      const activeSentence = document.querySelector('.tts-sentence, .narrative-text p, .narrative-block p');
      if (activeSentence) {
        activeSentence.style.background = 'rgba(250, 204, 21, 0.30)';
        activeSentence.style.borderRadius = '6px';
        activeSentence.style.padding = '3px 6px';
      }
    });
    await new Promise((r) => setTimeout(r, 350));
    const raw5 = path.join(TMP_DIR, 'raw_05_ks2_readaloud.png');
    await page.screenshot({ path: raw5 });
    await addCaptionOverlay(raw5, frames[4], 'Real Sample: British Studio Read-Aloud', 'Weaker readers follow the exact same lesson text with live audio');

    // Frame 6: Live /schools/ with ECT & Non-Specialist Teacher Guide <dialog> open
    await page.goto(`${origin}/schools/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('#tab-edexcel', { timeout: 15000 });
    await waitForAppSettle(page);
    await page.click('#tab-edexcel');
    await new Promise((r) => setTimeout(r, 250));
    await page.click('[data-open-teacher-guide="edexcel"]');
    await page.waitForSelector('#schools-teacher-guide-dialog[open]', { timeout: 5000 });
    await new Promise((r) => setTimeout(r, 450));
    const raw6 = path.join(TMP_DIR, 'raw_06_teacher_guide_modal.png');
    await page.screenshot({ path: raw6 });
    await addCaptionOverlay(raw6, frames[5], 'ECT & Non-Specialist Teacher Guides', 'Instant subject primers, 50-minute plans & misconceptions to catch');

    // Frame 7: Real page-matched Teacher Copy with model answers (Interwar & WWII)
    await page.goto(`${origin}/raw_units/interwar_ww2/workbook_markscheme.html`, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    await waitForAppSettle(page);
    await page.evaluate(() => {
      const pages = document.querySelectorAll('.page, .a4-page, .ms-page');
      if (pages[1]) pages[1].scrollIntoView({ block: 'start' });
    });
    await new Promise((r) => setTimeout(r, 350));
    const raw7 = path.join(TMP_DIR, 'raw_07_teacher_copy.png');
    await page.screenshot({ path: raw7 });
    await addCaptionOverlay(raw7, frames[6], 'Page-Matched Teacher Copies', 'Model pupil answers mapped 1-to-1 to cut Sunday-night planning');

    // Frame 8: GCSE Mock Mark Scheme & Grade 9 WAGOLL
    await page.goto(`${origin}/raw_units/edexcel_medicine/mock_a_2026_predict_mark_scheme.html`, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    await waitForAppSettle(page);
    await page.evaluate(() => {
      const el = document.querySelector('.wagoll-box, .model-answer, .page:nth-of-type(3)');
      if (el) el.scrollIntoView({ block: 'center' });
    });
    await new Promise((r) => setTimeout(r, 350));
    const raw8 = path.join(TMP_DIR, 'raw_08_gcse_markscheme.png');
    await page.screenshot({ path: raw8 });
    await addCaptionOverlay(raw8, frames[7], 'Unseen Mocks, Mark Schemes & Grade 9 Models', 'Examiner-aligned exemplar paragraphs ready to benchmark answers');

    // Frame 9: Live Two-Voice Armada Portrait inspection modal (plays with real 8s Two-Voice Historian audio!)
    await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.evaluate(() => window.switchView && window.switchView('masterpiece'));
    await page.waitForSelector('[data-open-piece="gower_armada_portrait_1588"]', { timeout: 15000 });
    await waitForAppSettle(page);
    await page.click('[data-open-piece="gower_armada_portrait_1588"]');
    await new Promise((r) => setTimeout(r, 1100));
    await waitForAppSettle(page);
    const raw9 = path.join(TMP_DIR, 'raw_09_armada_portrait.png');
    await page.screenshot({ path: raw9 });
    await addCaptionOverlay(raw9, frames[8], 'Real Sample: Two-Voice Armada Portrait Tour', 'High-authority historian dialogue bringing primary sources to life');

    // Frame 10: Closing Branded CTA Slate
    await renderOutroSlate(frames[9]);

    // Build Crisp 16:9 Video Poster
    await buildPoster(
      path.join(IMG_OUT_DIR, 'poster_schools_tour_55s.webp'),
      raw1,
      raw6,
      raw9,
    );
  } finally {
    await page.close();
  }

  return frames;
}

function buildFinalTourVideo(ffmpegBin, frames, segDurs, audioMasterPath, outMp4Path) {
  const fadeDur = 0.4;
  const inputs = [];
  const filterParts = [];

  for (let i = 0; i < frames.length; i++) {
    const segDur = segDurs[i];
    const clipLen = Number((segDur + (i < frames.length - 1 ? fadeDur : 0.1)).toFixed(3));
    const totalFrames = Math.max(24, Math.round(clipLen * 24));
    inputs.push('-loop', '1', '-t', String(clipLen), '-i', frames[i]);
    // Frame 9 (Outro Slate) stays crisp static; live app frames get subtle smooth Ken Burns zoom
    if (i === frames.length - 1) {
      filterParts.push(`[${i}:v]scale=1280:720,fps=24,setsar=1,format=yuv420p[v${i}]`);
    } else {
      filterParts.push(
        `[${i}:v]scale=2560:1440,zoompan=z='min(zoom+0.00028,1.035)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${totalFrames}:s=1280x720:fps=24,setsar=1,format=yuv420p[v${i}]`,
      );
    }
  }
  inputs.push('-i', audioMasterPath);

  let prev = 'v0';
  let elapsed = 0;
  for (let i = 1; i < frames.length; i++) {
    elapsed += segDurs[i - 1];
    const outTag = i === frames.length - 1 ? 'vmerged' : `vx${i}`;
    filterParts.push(`[${prev}][v${i}]xfade=transition=fade:duration=${fadeDur}:offset=${elapsed.toFixed(3)}[${outTag}]`);
    prev = outTag;
  }

  const totalDur = segDurs.reduce((a, b) => a + b, 0);
  const audioIdx = frames.length;
  filterParts.push(`[${audioIdx}:a]atrim=0:${totalDur.toFixed(3)},asetpts=PTS-STARTPTS[aout]`);

  execFileSync(
    ffmpegBin,
    [
      '-y',
      ...inputs,
      '-filter_complex',
      filterParts.join(';'),
      '-map',
      `[${prev}]`,
      '-map',
      '[aout]',
      '-t',
      totalDur.toFixed(3),
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '22',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-movflags',
      '+faststart',
      outMp4Path,
    ],
    { stdio: 'pipe' },
  );

  const bytes = fs.statSync(outMp4Path).size;
  console.log(`🎬 55s Commercial Tour built: ${path.relative(ROOT, outMp4Path)} (${(bytes / (1024 * 1024)).toFixed(2)} MiB, ${totalDur.toFixed(2)}s)`);
}

async function main() {
  fs.mkdirSync(IMG_OUT_DIR, { recursive: true });
  fs.mkdirSync(VID_OUT_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const executablePath = resolveChromePath();
  const ffmpegBin = resolveFfmpegPath();
  const ffprobeBin = resolveFfprobePath();

  const voClips = await prepareVoiceoverClips(ffmpegBin);
  const studioSampleWav = trimAudioToWav(
    ffmpegBin,
    path.join(PUBLIC_DIR, 'audio', 'lessons', 'ks2_ancient_egypt', 'lesson_1_b1.mp3'),
    0,
    5.0,
    path.join(TMP_DIR, 'sample_studio_5s.wav'),
  );
  const armadaSampleWav = trimAudioToWav(
    ffmpegBin,
    path.join(PUBLIC_DIR, 'audio', 'source_tours', 'masterpiece_armada_portrait_v4.mp3'),
    0,
    8.0,
    path.join(TMP_DIR, 'sample_armada_8s.wav'),
  );

  const gap25 = makeSilenceWav(ffmpegBin, 0.25, path.join(TMP_DIR, 'sil_025.wav'));
  const gap35 = makeSilenceWav(ffmpegBin, 0.35, path.join(TMP_DIR, 'sil_035.wav'));
  const gapHold = makeSilenceWav(ffmpegBin, 1.4, path.join(TMP_DIR, 'sil_140.wav'));

  // Exact timeline concatenation:
  // Act 1: vo1_access + 0.35s
  // Act 2: vo2_classroom + 0.25s + studioSample(5.0s) + 0.35s
  // Act 3: vo3_renewal + 0.35s
  // Act 4: armadaSample(8.0s) + 0.25s + vo4_outro + 1.4s hold
  const dVo1 = getDurationSec(ffprobeBin, voClips.vo1_access);
  const dVo2 = getDurationSec(ffprobeBin, voClips.vo2_classroom);
  const dStudio = getDurationSec(ffprobeBin, studioSampleWav);
  const dVo3 = getDurationSec(ffprobeBin, voClips.vo3_renewal);
  const dArmada = getDurationSec(ffprobeBin, armadaSampleWav);
  const dVo4 = getDurationSec(ffprobeBin, voClips.vo4_outro);

  const act1Dur = dVo1 + 0.35;
  const act2PrintsDur = dVo2;
  const act2StudioDur = 0.25 + dStudio + 0.35;
  const act3Dur = dVo3 + 0.35;
  const act4ArmadaDur = dArmada + 0.25;
  const act4OutroDur = dVo4 + 1.4;

  const segDurs = [
    Number((act1Dur * 0.48).toFixed(3)), // Frame 1: Dashboard
    Number((act1Dur * 0.52).toFixed(3)), // Frame 2: Live GCSE Lesson
    Number((act2PrintsDur * 0.50).toFixed(3)), // Frame 3: KS2 Textbook spread
    Number((act2PrintsDur * 0.50).toFixed(3)), // Frame 4: KS3 Pupil booklet spread
    Number(act2StudioDur.toFixed(3)), // Frame 5: Highlighted KS2 + 5s Studio voice
    Number((act3Dur * 0.34).toFixed(3)), // Frame 6: ECT Teacher Guide <dialog>
    Number((act3Dur * 0.33).toFixed(3)), // Frame 7: Page-matched Teacher Copy
    Number((act3Dur * 0.33).toFixed(3)), // Frame 8: GCSE Mark Scheme & Grade 9 WAGOLL
    Number(act4ArmadaDur.toFixed(3)), // Frame 9: Armada Portrait + 8s Two-Voice audio
    Number(act4OutroDur.toFixed(3)), // Frame 10: Branded Outro Slate
  ];

  const act1Start = 0;
  const act2Start = segDurs[0] + segDurs[1];
  const act3Start = act2Start + segDurs[2] + segDurs[3] + segDurs[4];
  const act4Start = act3Start + segDurs[5] + segDurs[6] + segDurs[7];
  const totalSec = segDurs.reduce((a, b) => a + b, 0);

  const chapterMeta = {
    act1: Math.round(act1Start),
    act2: Math.round(act2Start),
    act3: Math.round(act3Start),
    act4: Math.round(act4Start),
    totalSec: Math.round(totalSec),
  };

  // Assemble normalized stereo master audio track
  const masterAudioPath = path.join(TMP_DIR, 'master_audio.m4a');
  const audioParts = [
    voClips.vo1_access,
    gap35,
    voClips.vo2_classroom,
    gap25,
    studioSampleWav,
    gap35,
    voClips.vo3_renewal,
    gap35,
    armadaSampleWav,
    gap25,
    voClips.vo4_outro,
    gapHold,
  ];
  const aInputs = [];
  const aRefs = [];
  audioParts.forEach((p, idx) => {
    aInputs.push('-i', p);
    aRefs.push(`[${idx}:a]`);
  });
  execFileSync(
    ffmpegBin,
    [
      '-y',
      ...aInputs,
      '-filter_complex',
      `${aRefs.join('')}concat=n=${audioParts.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=9[aout]`,
      '-map',
      '[aout]',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-ar',
      '48000',
      masterAudioPath,
    ],
    { stdio: 'pipe' },
  );

  const { server, port } = await startLocalServer();
  const origin = `http://127.0.0.1:${port}`;
  const browser = await puppeteer.launch({ headless: true, executablePath, args: ['--no-sandbox'] });

  try {
    await updateArmadaCoverThumb(browser, origin);
    const frames = await captureAllFrames(browser, origin);
    buildFinalTourVideo(
      ffmpegBin,
      frames,
      segDurs,
      masterAudioPath,
      path.join(VID_OUT_DIR, 'historystep_schools_tour_55s.mp4'),
    );
    console.log('CHAPTER_TIMESTAMPS=' + JSON.stringify(chapterMeta));
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('❌ Failed to generate showcase media:', err);
  process.exit(1);
});
