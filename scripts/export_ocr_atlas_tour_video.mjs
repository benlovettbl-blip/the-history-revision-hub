#!/usr/bin/env node
/**
 * scripts/export_ocr_atlas_tour_video.mjs
 *
 * Standalone 1080p MP4 YouTube Documentary Exporter for OCR Ancient History
 * Guided Campaign Tours (`exports/youtube/<unitId>[_<chapter>]_tour.mp4`).
 *
 * Uses headless Chrome (1920x1080) with `setExportMode(true)` and hybrid
 * capture (smooth frame bursts during camera/route animation windows + exact
 * static holds between caption/quote events), then muxes mastered MP3 clips
 * with exact 0.55s inter-beat silence via FFmpeg 9.1 into H.264/AAC MP4.
 *
 * Usage:
 *   node scripts/export_ocr_atlas_tour_video.mjs ocr_alexander --chapter KT1
 *   node scripts/export_ocr_atlas_tour_video.mjs ocr_alexander --fps 15 --out exports/youtube/alexander_full.mp4
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const GAP_SEC = 0.55;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon',
};

function parseArgs(argv) {
  const opts = { unitId: 'ocr_alexander', chapter: '', fps: 15, out: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--chapter' && argv[i + 1]) opts.chapter = argv[++i];
    else if (a === '--fps' && argv[i + 1]) opts.fps = Math.max(8, Math.min(30, Number(argv[++i]) || 15));
    else if (a === '--out' && argv[i + 1]) opts.out = argv[++i];
    else if (!a.startsWith('-')) opts.unitId = a;
  }
  if (!opts.out) {
    const suffix = opts.chapter ? `_${opts.chapter}` : '';
    opts.out = path.join(ROOT, 'exports', 'youtube', `${opts.unitId}${suffix}_tour.mp4`);
  } else if (!path.isAbsolute(opts.out)) {
    opts.out = path.join(ROOT, opts.out);
  }
  return opts;
}

function resolveChromePath() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p)) || undefined;
}

function resolveUnitPageUrl(unitId) {
  const map = {
    ocr_alexander: '/ocr-alexander-the-great/kt1-1-alexander-youth-olympias-philip-bucephalas/',
    ocr_persian_empire: '/ocr-persian-empire/kt1-1-rise-of-cyrus-conquest-of-lydia/',
    ocr_foundations_of_rome: '/ocr-foundations-of-rome/kt1-1-aeneas-romulus-archaeological-origins/',
    ocr_cleopatra: '/ocr-cleopatra/kt1-1-cleopatra-family-education-character-roman-clientage/',
  };
  return map[unitId] || '/';
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(DIST, urlPath.replace(/^\/+/, ''));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) filePath = path.join(DIST, 'index.html');
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function buildBeatSegments(beat, fps) {
  const dur = Number(beat.durationSec) || 6;
  const animWindows = [[0, Math.min(1.25, dur)]];
  for (const cue of beat.mapCues || []) {
    const start = Math.max(0, Number(cue.atSec) || 0);
    animWindows.push([start, Math.min(dur, start + 1.25)]);
  }
  const eventSet = new Set([0, Number(dur.toFixed(3))]);
  for (const [s, e] of animWindows) {
    eventSet.add(Number(s.toFixed(3)));
    eventSet.add(Number(e.toFixed(3)));
  }
  for (const cc of beat.captionChunks || []) {
    if (cc.startSec > 0 && cc.startSec < dur) eventSet.add(Number(Number(cc.startSec).toFixed(3)));
  }
  for (const qc of beat.plate?.quoteChunks || []) {
    if (qc.startSec > 0 && qc.startSec < dur) eventSet.add(Number(Number(qc.startSec).toFixed(3)));
  }
  const times = [...eventSet].sort((a, b) => a - b);

  const inAnim = (t) => animWindows.some(([s, e]) => t >= s - 0.001 && t < e - 0.001);
  const segments = [];
  const step = 1 / fps;

  for (let i = 0; i < times.length - 1; i++) {
    const t0 = times[i];
    const t1 = times[i + 1];
    const span = t1 - t0;
    if (span <= 0.005) continue;
    if (inAnim(t0)) {
      let cur = t0;
      while (cur < t1 - 0.005) {
        const next = Math.min(t1, cur + step);
        segments.push({ t: Number(cur.toFixed(3)), dur: Number((next - cur).toFixed(4)), waitMs: Math.round((next - cur) * 1000) });
        cur = next;
      }
    } else {
      segments.push({ t: Number(t0.toFixed(3)), dur: Number(span.toFixed(4)), waitMs: 60 });
    }
  }
  // Trailing inter-beat pause hold matching the 550ms audio gap
  segments.push({ t: Number(dur.toFixed(3)), dur: GAP_SEC, waitMs: 40 });
  return segments;
}

async function waitForImages(page) {
  await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('#ocr-ancient-atlas-modal img')];
    await Promise.race([
      Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', res, { once: true });
              }),
        ),
      ),
      new Promise((res) => setTimeout(res, 4000)),
    ]);
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const tourPath = path.join(ROOT, 'public', 'data', 'ocr_atlas_tours', `${opts.unitId}.json`);
  if (!fs.existsSync(tourPath)) throw new Error(`Missing tour JSON: ${tourPath}`);
  const tour = JSON.parse(fs.readFileSync(tourPath, 'utf8'));

  const chapters = opts.chapter
    ? tour.chapters.map((c, idx) => ({ c, idx })).filter(({ c }) => c.id.toUpperCase() === opts.chapter.toUpperCase())
    : tour.chapters.map((c, idx) => ({ c, idx }));
  if (!chapters.length) throw new Error(`No matching chapter found for "${opts.chapter}"`);

  const tmpDir = path.join(ROOT, 'exports', 'youtube', `.tmp_${opts.unitId}_${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.mkdirSync(path.dirname(opts.out), { recursive: true });

  const { server, port } = await startStaticServer();
  const chromePath = resolveChromePath();
  const browser = await puppeteer.launch({
    headless: 'new',
    ...(chromePath ? { executablePath: chromePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const concatLines = [];
  const mp3Files = [];
  let frameNum = 0;

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    const url = `http://127.0.0.1:${port}${resolveUnitPageUrl(opts.unitId)}`;
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
    await page.waitForFunction(() => typeof window.openOcrAncientAtlas === 'function', { timeout: 20000 });
    await page.evaluate((uid, chId) => window.openOcrAncientAtlas(uid, chId), opts.unitId, opts.chapter || 'all');
    await page.waitForFunction(() => {
      const btn = document.getElementById('ocr-atlas-tour-launch');
      return btn && !btn.hidden;
    }, { timeout: 15000 });
    await page.click('#ocr-atlas-tour-launch');
    await page.waitForSelector('.ocr-atlas-shell.is-tour-active', { timeout: 10000 });
    await page.evaluate(() => document.getElementById('ocr-ancient-atlas-modal').__ocrAtlasTour.setExportMode(true));

    for (const { c: ch, idx: chIdx } of chapters) {
      console.log(`🎬 Exporting ${ch.id}: ${ch.title} (${ch.beats.length} beats)...`);
      for (let bIdx = 0; bIdx < ch.beats.length; bIdx++) {
        const beat = ch.beats[bIdx];
        const mp3Path = path.join(ROOT, 'public', beat.audioSrc.replace(/^\/+/, ''));
        if (!fs.existsSync(mp3Path)) throw new Error(`Missing MP3: ${mp3Path}`);
        mp3Files.push(mp3Path);

        const segs = buildBeatSegments(beat, opts.fps);
        await page.evaluate((ci, bi) => {
          const m = document.getElementById('ocr-ancient-atlas-modal');
          m.__ocrAtlasTour.goTo(ci, bi, false);
        }, chIdx, bIdx);
        await waitForImages(page);

        const beatStartFrame = frameNum;
        for (const seg of segs) {
          await page.evaluate((t) => {
            document.getElementById('ocr-ancient-atlas-modal').__ocrAtlasTour.simulateTime(t);
          }, seg.t);
          if (seg.waitMs > 0) await new Promise((r) => setTimeout(r, seg.waitMs));
          const fname = `f_${String(++frameNum).padStart(5, '0')}.png`;
          const fpath = path.join(tmpDir, fname);
          await page.screenshot({ path: fpath });
          concatLines.push(`file '${fpath.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`);
          concatLines.push(`duration ${seg.dur.toFixed(4)}`);
        }
        console.log(`   ✓ ${beat.id} (${beat.durationSec}s audio · ${frameNum - beatStartFrame} frames)`);
      }
    }

    // FFmpeg concat demuxer requires repeating the final file line without duration
    const lastFrame = `f_${String(frameNum).padStart(5, '0')}.png`;
    concatLines.push(`file '${path.join(tmpDir, lastFrame).replace(/\\/g, '/').replace(/'/g, "'\\''")}'`);
    const listPath = path.join(tmpDir, 'frames.txt');
    fs.writeFileSync(listPath, concatLines.join('\n') + '\n', 'utf8');

    // Build exact audio track (beat MP3s + 0.55s silence padding between beats)
    const audioListPath = path.join(tmpDir, 'audio.txt');
    const silenceMp3 = path.join(tmpDir, 'silence_550ms.mp3');
    execFileSync('ffmpeg', [
      '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono',
      '-t', String(GAP_SEC), '-codec:a', 'libmp3lame', '-b:a', '64k', silenceMp3,
    ], { stdio: 'ignore' });
    const audioEntries = [];
    for (const mp3 of mp3Files) {
      audioEntries.push(`file '${mp3.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`);
      audioEntries.push(`file '${silenceMp3.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`);
    }
    fs.writeFileSync(audioListPath, audioEntries.join('\n') + '\n', 'utf8');

    console.log(`🎞️ Muxing ${frameNum} captured frames + ${mp3Files.length} audio clips -> ${opts.out}`);
    execFileSync('ffmpeg', [
      '-y',
      '-f', 'concat', '-safe', '0', '-i', listPath,
      '-f', 'concat', '-safe', '0', '-i', audioListPath,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-shortest', '-movflags', '+faststart',
      opts.out,
    ], { stdio: 'inherit' });

    const sizeMb = (fs.statSync(opts.out).size / (1024 * 1024)).toFixed(2);
    console.log(`✅ Exported 1080p MP4: ${opts.out} (${sizeMb} MB)`);
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('❌ Video export failed:', err);
  process.exit(1);
});
