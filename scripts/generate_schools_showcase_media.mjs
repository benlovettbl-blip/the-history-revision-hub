#!/usr/bin/env node
/**
 * Generate real print-spread previews (.webp) and 3 short product demo videos (.mp4 + poster .webp)
 * for the /schools/ teacher showcase.
 *
 * Outputs:
 *   public/images/schools_showcase/sample_ks2_ancient_egypt_spread.webp
 *   public/images/schools_showcase/sample_ks3_interwar_spread.webp
 *   public/images/schools_showcase/sample_gcse_edexcel_weimar_spread.webp
 *   public/images/schools_showcase/sample_gcse_aqa_elizabeth_spread.webp
 *   public/images/schools_showcase/poster_studio_audio_send.webp
 *   public/images/schools_showcase/poster_masterpiece_two_voice.webp
 *   public/images/schools_showcase/poster_lesson_to_print.webp
 *   public/video/schools_showcase/demo_studio_audio_send.mp4
 *   public/video/schools_showcase/demo_masterpiece_two_voice.mp4
 *   public/video/schools_showcase/demo_lesson_to_print.mp4
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const UNITS_DIR = path.join(ROOT, 'units');
const IMG_OUT_DIR = path.join(PUBLIC_DIR, 'images', 'schools_showcase');
const VID_OUT_DIR = path.join(PUBLIC_DIR, 'video', 'schools_showcase');
const TMP_DIR = path.join(ROOT, 'temp_backups', 'schools_showcase_tmp');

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

async function waitForPrintPageReady(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
          setTimeout(r, 4000);
        });
      }),
    );
  });
  await page.addStyleTag({
    content: `
      svg g { opacity: 1 !important; }
      .screen-toolbar, .print-controls, .no-print-toolbar { display: none !important; }
    `,
  });
  await new Promise((r) => setTimeout(r, 450));
}

async function captureSpreadPreview(browser, origin, cfg) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 2 });
  try {
    const url = `${origin}${cfg.urlPath}`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForPrintPageReady(page);

    const handles = await page.$$(cfg.selector);
    if (handles.length <= Math.max(cfg.leftIdx, cfg.rightIdx)) {
      throw new Error(
        `[${cfg.outName}] Expected at least ${Math.max(cfg.leftIdx, cfg.rightIdx) + 1} elements for "${cfg.selector}", found ${handles.length}`,
      );
    }

    const leftPath = path.join(TMP_DIR, `${cfg.outName}_left.png`);
    const rightPath = path.join(TMP_DIR, `${cfg.outName}_right.png`);

    await handles[cfg.leftIdx].scrollIntoView();
    await new Promise((r) => setTimeout(r, 150));
    await handles[cfg.leftIdx].screenshot({ path: leftPath });

    await handles[cfg.rightIdx].scrollIntoView();
    await new Promise((r) => setTimeout(r, 150));
    await handles[cfg.rightIdx].screenshot({ path: rightPath });

    // Composite both A4 pages side-by-side onto a crisp 1200x760 studio desk frame
    const canvasW = 1200;
    const canvasH = 760;
    const targetPageH = 688;
    const leftBuf = await sharp(leftPath)
      .resize({ height: targetPageH, fit: 'inside' })
      .toBuffer({ resolveWithObject: true });
    const rightBuf = await sharp(rightPath)
      .resize({ height: targetPageH, fit: 'inside' })
      .toBuffer({ resolveWithObject: true });

    const pageW = leftBuf.info.width;
    const pageH = leftBuf.info.height;
    const totalW = pageW + rightBuf.info.width;
    const startX = Math.round((canvasW - totalW) / 2);
    const startY = Math.round((canvasH - pageH) / 2);

    const backdropSvg = Buffer.from(`
      <svg width="${canvasW}" height="${canvasH}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e2e8f0"/>
            <stop offset="55%" stop-color="#f1f5f9"/>
            <stop offset="100%" stop-color="#dbeafe"/>
          </linearGradient>
          <filter id="shadow" x="-10%" y="-10%" width="125%" height="125%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#0f172a" flood-opacity="0.22"/>
          </filter>
        </defs>
        <rect width="${canvasW}" height="${canvasH}" fill="url(#bg)"/>
        <rect x="${startX}" y="${startY}" width="${totalW}" height="${pageH}" rx="4" fill="#ffffff" filter="url(#shadow)"/>
      </svg>
    `);

    const spineX = startX + pageW;
    const spineShadowSvg = Buffer.from(`
      <svg width="24" height="${pageH}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="crease" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0f172a" stop-opacity="0"/>
            <stop offset="45%" stop-color="#0f172a" stop-opacity="0.14"/>
            <stop offset="50%" stop-color="#0f172a" stop-opacity="0.26"/>
            <stop offset="55%" stop-color="#0f172a" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="24" height="${pageH}" fill="url(#crease)"/>
      </svg>
    `);

    const outPath = path.join(IMG_OUT_DIR, `${cfg.outName}.webp`);
    await sharp(backdropSvg)
      .composite([
        { input: leftBuf.data, left: startX, top: startY },
        { input: rightBuf.data, left: startX + pageW, top: startY },
        { input: spineShadowSvg, left: spineX - 12, top: startY },
      ])
      .webp({ quality: 86 })
      .toFile(outPath);

    const bytes = fs.statSync(outPath).size;
    console.log(`✅ Spread preview saved: ${path.relative(ROOT, outPath)} (${(bytes / 1024).toFixed(1)} KB)`);
  } finally {
    await page.close();
  }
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

async function addCaptionOverlay(rawPngPath, labeledPngPath, labelText, subText) {
  const escapeXml = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const svg = Buffer.from(`
    <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pillgrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0f172a" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#1e293b" stop-opacity="0.86"/>
        </linearGradient>
      </defs>
      <rect x="28" y="624" width="690" height="68" rx="14" fill="url(#pillgrad)" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.5"/>
      <text x="48" y="653" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700">${escapeXml(labelText)}</text>
      <text x="48" y="677" fill="#bae6fd" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600">${escapeXml(subText)}</text>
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

function buildVideoWithFfmpeg(ffmpegBin, framePaths, audioPath, outMp4Path, totalDurationSec) {
  const segDur = Number((totalDurationSec / framePaths.length).toFixed(2));
  const fadeDur = 0.45;
  const inputs = [];
  for (const fp of framePaths) {
    inputs.push('-loop', '1', '-t', String(segDur + fadeDur), '-i', fp);
  }
  inputs.push('-i', audioPath);

  const filterParts = [];
  const totalFramesPerClip = Math.round((segDur + fadeDur) * 24);
  for (let i = 0; i < framePaths.length; i++) {
    // Gentle zoom from 1.00 -> 1.035 at native 1280x720 (pre-upscale 2x avoids jitter)
    filterParts.push(
      `[${i}:v]scale=2560:1440,zoompan=z='min(zoom+0.00032,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${totalFramesPerClip}:s=1280x720:fps=24,setsar=1,format=yuv420p[v${i}]`,
    );
  }

  let prev = 'v0';
  for (let i = 1; i < framePaths.length; i++) {
    const offset = (i * segDur).toFixed(2);
    const outTag = i === framePaths.length - 1 ? 'vmerged' : `vx${i}`;
    filterParts.push(`[${prev}][v${i}]xfade=transition=fade:duration=${fadeDur}:offset=${offset}[${outTag}]`);
    prev = outTag;
  }

  const audioIdx = framePaths.length;
  const fadeOutStart = Math.max(1, totalDurationSec - 1.2).toFixed(2);
  filterParts.push(
    `[${audioIdx}:a]atrim=0:${totalDurationSec},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.25,afade=t=out:st=${fadeOutStart}:d=1.2[aout]`,
  );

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
      String(totalDurationSec),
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
      '128k',
      '-movflags',
      '+faststart',
      outMp4Path,
    ],
    { stdio: 'pipe' },
  );
  const bytes = fs.statSync(outMp4Path).size;
  console.log(`🎬 Video built: ${path.relative(ROOT, outMp4Path)} (${(bytes / (1024 * 1024)).toFixed(2)} MB)`);
}

async function savePosterFromRawFrame(rawPngPath, posterName) {
  const outPath = path.join(IMG_OUT_DIR, `${posterName}.webp`);
  await sharp(rawPngPath).resize(1280, 720, { fit: 'cover' }).webp({ quality: 84 }).toFile(outPath);
  const bytes = fs.statSync(outPath).size;
  console.log(`🖼️  Poster saved: ${path.relative(ROOT, outPath)} (${(bytes / 1024).toFixed(1)} KB)`);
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
  await new Promise((r) => setTimeout(r, 700));
}

async function captureVideo1Frames(browser, origin) {
  const slug = findFirstLessonSlug('ks2-ancient-egypt');
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  try {
    await page.goto(`${origin}/ks2-ancient-egypt/${slug}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('.narrative-block, .lesson-narrative-block, .story-section', { timeout: 15000 }).catch(() => {});
    await waitForAppSettle(page);

    const raw1 = path.join(TMP_DIR, 'v1_raw_1.png');
    await page.screenshot({ path: raw1 });
    await savePosterFromRawFrame(raw1, 'poster_studio_audio_send');

    // Shot 2: scroll to first narrative block + highlight first sentence visually as read-aloud active
    await page.evaluate(() => {
      const blk = document.querySelector('.narrative-block, .lesson-narrative-block, .narrative-visual-row');
      if (blk) blk.scrollIntoView({ block: 'center' });
      const activeSentence = document.querySelector('.tts-sentence, .narrative-text p, .narrative-block p');
      if (activeSentence) {
        activeSentence.style.background = 'rgba(250, 204, 21, 0.28)';
        activeSentence.style.borderRadius = '6px';
        activeSentence.style.padding = '3px 6px';
      }
    });
    await new Promise((r) => setTimeout(r, 350));
    const raw2 = path.join(TMP_DIR, 'v1_raw_2.png');
    await page.screenshot({ path: raw2 });

    // Shot 3: open Display & Access popover
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 200));
    await page.click('#btn-display-access');
    await new Promise((r) => setTimeout(r, 400));
    const raw3 = path.join(TMP_DIR, 'v1_raw_3.png');
    await page.screenshot({ path: raw3 });

    // Shot 4: turn on Easy Read + Soft Yellow overlay and close popover
    await page.click('#btn-dyslexia');
    await page.click('.overlay-option-btn[data-overlay="yellow"]');
    await new Promise((r) => setTimeout(r, 250));
    await page.evaluate(() => {
      const pop = document.getElementById('display-access-popover');
      if (pop && pop.hidePopover) pop.hidePopover();
      const blk = document.querySelector('.narrative-block, .lesson-narrative-block, .narrative-visual-row');
      if (blk) blk.scrollIntoView({ block: 'center' });
    });
    await new Promise((r) => setTimeout(r, 450));
    const raw4 = path.join(TMP_DIR, 'v1_raw_4.png');
    await page.screenshot({ path: raw4 });

    const frames = [
      path.join(TMP_DIR, 'v1_lbl_1.png'),
      path.join(TMP_DIR, 'v1_lbl_2.png'),
      path.join(TMP_DIR, 'v1_lbl_3.png'),
      path.join(TMP_DIR, 'v1_lbl_4.png'),
    ];
    await addCaptionOverlay(raw1, frames[0], 'Zero-Login KS2 & Secondary Lessons', 'Share one link straight to class — zero pupil accounts');
    await addCaptionOverlay(raw2, frames[1], 'British Studio Read-Aloud Narration', '2,866 studio-voiced blocks with live sentence tracking');
    await addCaptionOverlay(raw3, frames[2], '1-Click Display & SEND Support', 'Easy Read font, voice selector, and coloured page tints');
    await addCaptionOverlay(raw4, frames[3], 'Easy Read & Soft Page Tints Active', 'Built-in dyslexia-friendly typography and calm reading mode');
    return frames;
  } finally {
    await page.close();
  }
}

async function captureVideo2Frames(browser, origin) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  try {
    await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.evaluate(() => window.switchView && window.switchView('masterpiece'));
    await page.waitForSelector('[data-open-piece="gower_armada_portrait_1588"]', { timeout: 15000 });
    await waitForAppSettle(page);

    const raw1 = path.join(TMP_DIR, 'v2_raw_1.png');
    await page.screenshot({ path: raw1 });

    // Shot 2: Open The Armada Portrait (1588) modal
    await page.click('[data-open-piece="gower_armada_portrait_1588"]');
    await new Promise((r) => setTimeout(r, 1200));
    await waitForAppSettle(page);
    const raw2 = path.join(TMP_DIR, 'v2_raw_2.png');
    await page.screenshot({ path: raw2 });
    await savePosterFromRawFrame(raw2, 'poster_masterpiece_two_voice');

    // Shot 3: Trigger Two-Voice Tour inside modal if available, else advance hotspot/tab
    await page.evaluate(() => {
      const tourBtn =
        document.querySelector('[data-tour-play], .hh-tour-start-btn, [data-action="start-tour"], button[class*="tour"]') ||
        Array.from(document.querySelectorAll('button')).find((b) => /listen|tour|two-voice|play/i.test(b.textContent || ''));
      if (tourBtn) tourBtn.click();
    });
    await new Promise((r) => setTimeout(r, 900));
    const raw3 = path.join(TMP_DIR, 'v2_raw_3.png');
    await page.screenshot({ path: raw3 });

    // Shot 4: Open GCSE AQA Elizabethan England lesson & expand a primary source drawer
    const elizSlug = findFirstLessonSlug('aqa-gcse-elizabethan-england-c1568-1603');
    await page.goto(`${origin}/aqa-gcse-elizabethan-england-c1568-1603/${elizSlug}/`, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    await page.waitForSelector('.cme-source-drawer', { timeout: 15000 }).catch(() => {});
    await waitForAppSettle(page);
    await page.evaluate(() => {
      const drawer = document.querySelector('.cme-source-drawer');
      if (drawer) {
        drawer.setAttribute('open', 'open');
        drawer.scrollIntoView({ block: 'center' });
      }
    });
    await new Promise((r) => setTimeout(r, 500));
    const raw4 = path.join(TMP_DIR, 'v2_raw_4.png');
    await page.screenshot({ path: raw4 });

    const frames = [
      path.join(TMP_DIR, 'v2_lbl_1.png'),
      path.join(TMP_DIR, 'v2_lbl_2.png'),
      path.join(TMP_DIR, 'v2_lbl_3.png'),
      path.join(TMP_DIR, 'v2_lbl_4.png'),
    ];
    await addCaptionOverlay(raw1, frames[0], 'The Gallery: 60 Curated Masterpieces', 'Every artwork and artefact paired with Two-Voice analysis');
    await addCaptionOverlay(raw2, frames[1], 'The Armada Portrait (1588) — Inspection Mode', 'High-res primary source analysis for AQA & Edexcel GCSE');
    await addCaptionOverlay(raw3, frames[2], 'Two-Voice Guided Source Audio Tours', '1,770 historian-voiced source breakdowns across 58 units');
    await addCaptionOverlay(raw4, frames[3], 'In-Lesson Primary Source Drawers', 'Substantive enquiry questions, model answers & discussion prompts');
    return frames;
  } finally {
    await page.close();
  }
}

async function captureVideo3Frames(browser, origin) {
  const slug = findFirstLessonSlug('interwar-dictatorships-second-world-war-1919-1945');
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  try {
    await page.goto(`${origin}/interwar-dictatorships-second-world-war-1919-1945/${slug}/`, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    await waitForAppSettle(page);
    await page.evaluate(() => {
      const target = document.querySelector('.ks3-thinking-lab-wrap, .ks3-scaffolding-card, .narrative-visual-row');
      if (target) target.scrollIntoView({ block: 'center' });
    });
    await new Promise((r) => setTimeout(r, 500));
    const raw1 = path.join(TMP_DIR, 'v3_raw_1.png');
    await page.screenshot({ path: raw1 });

    const frames = [
      path.join(TMP_DIR, 'v3_lbl_1.png'),
      path.join(TMP_DIR, 'v3_lbl_2.png'),
      path.join(TMP_DIR, 'v3_lbl_3.png'),
      path.join(TMP_DIR, 'v3_lbl_4.png'),
    ];
    await addCaptionOverlay(raw1, frames[0], 'Interactive Lesson on Screen', 'Digital narrative, visual organisers & live workbook support');
    await renderSpreadFrameTo1280x720(
      path.join(IMG_OUT_DIR, 'sample_ks3_interwar_spread.webp'),
      frames[1],
      'Matched #000000 Pupil Workbook Spreads',
      '5-stage Cornell roadmap, QR audio link & 8.5mm handwriting lines',
    );
    await renderSpreadFrameTo1280x720(
      path.join(IMG_OUT_DIR, 'sample_ks2_ancient_egypt_spread.webp'),
      frames[2],
      'KS2 16-Page Illustrated Classroom Textbooks',
      'Bespoke maps, calm primary typography & zero worksheet clutter',
    );
    await renderSpreadFrameTo1280x720(
      path.join(IMG_OUT_DIR, 'sample_gcse_edexcel_weimar_spread.webp'),
      frames[3],
      'GCSE Edexcel & AQA Exam-Ready Booklets',
      'Specification word-locked spreads, mocks, mark schemes & answer keys',
    );
    await savePosterFromRawFrame(
      path.join(TMP_DIR, 'v3_lbl_2_base.png'),
      'poster_lesson_to_print',
    );
    return frames;
  } finally {
    await page.close();
  }
}

async function main() {
  fs.mkdirSync(IMG_OUT_DIR, { recursive: true });
  fs.mkdirSync(VID_OUT_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const executablePath = resolveChromePath();
  const ffmpegBin = resolveFfmpegPath();
  const { server, port } = await startLocalServer();
  const origin = `http://127.0.0.1:${port}`;
  const browser = await puppeteer.launch({ headless: true, executablePath, args: ['--no-sandbox'] });

  try {
    // Part A: 4 Real Print Spread Previews
    const spreads = [
      {
        outName: 'sample_ks2_ancient_egypt_spread',
        urlPath: '/raw_units/ks2_ancient_egypt/textbook.html',
        selector: '.tb-page',
        leftIdx: 1,
        rightIdx: 2,
      },
      {
        outName: 'sample_ks3_interwar_spread',
        urlPath: '/raw_units/interwar_ww2/pupil_workbook.html',
        selector: '.page.page-container',
        leftIdx: 1,
        rightIdx: 2,
      },
      {
        outName: 'sample_gcse_edexcel_weimar_spread',
        urlPath: '/raw_units/weimar_nazi_germany/pupil_workbook.html',
        selector: '.page.page-container',
        leftIdx: 3,
        rightIdx: 4,
      },
      {
        outName: 'sample_gcse_aqa_elizabeth_spread',
        urlPath: '/raw_units/aqa_elizabethan_england/pupil_workbook.html',
        selector: '.page.page-container',
        leftIdx: 1,
        rightIdx: 2,
      },
    ];

    for (const s of spreads) {
      await captureSpreadPreview(browser, origin, s);
    }

    // Part B: 3 Short Feature Demo Videos (16-18s)
    const v1Frames = await captureVideo1Frames(browser, origin);
    buildVideoWithFfmpeg(
      ffmpegBin,
      v1Frames,
      path.join(PUBLIC_DIR, 'audio', 'lessons', 'ks2_ancient_egypt', 'lesson_1_b1.mp3'),
      path.join(VID_OUT_DIR, 'demo_studio_audio_send.mp4'),
      18,
    );

    const v2Frames = await captureVideo2Frames(browser, origin);
    buildVideoWithFfmpeg(
      ffmpegBin,
      v2Frames,
      path.join(PUBLIC_DIR, 'audio', 'source_tours', 'masterpiece_armada_portrait_v4.mp3'),
      path.join(VID_OUT_DIR, 'demo_masterpiece_two_voice.mp4'),
      18,
    );

    const v3Frames = await captureVideo3Frames(browser, origin);
    buildVideoWithFfmpeg(
      ffmpegBin,
      v3Frames,
      path.join(PUBLIC_DIR, 'audio', 'lessons', 'weimar_nazi_germany', 'lesson_1_1_b1.mp3'),
      path.join(VID_OUT_DIR, 'demo_lesson_to_print.mp4'),
      16,
    );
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
