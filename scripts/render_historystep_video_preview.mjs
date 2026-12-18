#!/usr/bin/env node
/**
 * scripts/render_historystep_video_preview.mjs <unit_id> <lesson_nums>
 *
 * Captures real 1280x720 HD MP4 preview videos directly from the live HistoryStep
 * Cinema v3 HTML player (preserving exact staggered 1->2->3 reveals, archival photography,
 * smooth Ken Burns motion, Exam Stem finale, and rotating Cast A/B Studio MP3 audio).
 *
 * Usage:
 *   node scripts/render_historystep_video_preview.mjs weimar_nazi_germany 1,5
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const CUSTOM_FILENAMES = {
  weimar_nazi_germany: {
    1: 'weimar_step01_castA_origins_1918_1919.mp4',
    5: 'weimar_step05_castB_early_nazi_party_1919_1922.mp4',
  },
};

function getAudioDurationSec(mp3Path) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path],
    { encoding: 'utf8' }
  ).trim();
  const dur = parseFloat(out);
  if (!Number.isFinite(dur) || dur <= 1) {
    throw new Error(`Invalid duration from ffprobe for ${mp3Path}: "${out}"`);
  }
  return dur;
}

function startStaticServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const fullUrl = new URL(req.url || '/', 'http://127.0.0.1');
      if (fullUrl.pathname === '/__host__.html') {
        const src = fullUrl.searchParams.get('src') || '';
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!doctype html><html><body style="margin:0;background:#050811;overflow:hidden;">
<iframe id="cinema-frame" src="${src.replace(/"/g, '&quot;')}" style="position:fixed;inset:0;width:100vw;height:100vh;border:0;"></iframe>
<script>
window.driveCinemaTime = function(payload) {
  var f = document.getElementById('cinema-frame');
  if (f && f.contentWindow) f.contentWindow.postMessage(payload, location.origin);
};
</script></body></html>`);
        return;
      }
      const urlPath = decodeURIComponent(fullUrl.pathname);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      let filePath = path.join(PUBLIC_DIR, rel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const idx = path.join(filePath, 'index.html');
        if (fs.existsSync(idx)) filePath = idx;
        else {
          const distFallback = path.join(DIST_DIR, rel);
          if (fs.existsSync(distFallback) && fs.statSync(distFallback).isFile()) {
            filePath = distFallback;
          }
        }
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => {
      resolve({ srv, port: srv.address().port });
    });
  });
}

function safeSlug(s = '') {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 36);
}

function spawnFfmpegEncoder(mp3Path, outMp4) {
  return spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', '4',
      '-i', 'pipe:0',
      '-i', mp3Path,
      '-r', '24',
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '20',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      '-shortest',
      outMp4,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  );
}

async function renderLessonVideo({ browser, baseUrl, unitId, lessonNum, cinemaLesson, outDir }) {
  const lPad = String(lessonNum).padStart(2, '0');
  const mp3Path = path.join(PUBLIC_DIR, 'audio', 'visual_sheets', unitId, `l${lPad}_cinema.mp3`);
  if (!fs.existsSync(mp3Path)) {
    throw new Error(`Missing compiled Cinema MP3: ${mp3Path}`);
  }
  const audioDur = getAudioDurationSec(mp3Path);

  const beats = Array.isArray(cinemaLesson?.beats) ? cinemaLesson.beats : [];
  const beatStarts = beats.map((b) => Number(b.startSec || 0));
  const castLabel = beats.some((b) => /northern|rev_female_modern_gb/i.test(b.voiceKey || '')) ? 'castA' : 'castB';
  const customName = CUSTOM_FILENAMES[unitId]?.[lessonNum];
  const fileName = customName || `${unitId}_step${lPad}_${castLabel}_${safeSlug(cinemaLesson?.title || 'lesson')}.mp4`;
  const outMp4 = path.join(outDir, fileName);

  const innerPath = `/units/${unitId}/visual_sheets/lesson_${lPad}_visual_story.html?playlist=1&autoplay=1`;
  const pageUrl = `${baseUrl}/__host__.html?src=${encodeURIComponent(innerPath)}`;
  console.log(`\n🎬 Rendering Step ${lessonNum} (${castLabel}, ${audioDur.toFixed(1)}s) -> ${fileName}`);

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });

  await page.goto(pageUrl, { waitUntil: 'networkidle2', timeout: 30000 });
  const frameHandle = await page.waitForSelector('#cinema-frame', { timeout: 10000 });
  const frame = await frameHandle.contentFrame();
  await frame.waitForSelector('body[data-view]', { timeout: 10000 });
  await frame.evaluate(async () => {
    document.body.dataset.view = 'story';
    await Promise.all(
      Array.from(document.images).map((im) =>
        im.complete
          ? im.decode().catch(() => {})
          : new Promise((res) => {
              im.addEventListener('load', res, { once: true });
              im.addEventListener('error', res, { once: true });
            })
      )
    );
  });
  await new Promise((r) => setTimeout(r, 350));

  const viewState = await frame.evaluate(() => document.body.dataset.view);
  if (viewState !== 'story') {
    throw new Error(`Expected data-view="story", got "${viewState}" for ${pageUrl}`);
  }

  const ff = spawnFfmpegEncoder(mp3Path, outMp4);
  let ffStderr = '';
  ff.stderr.on('data', (chunk) => {
    ffStderr += chunk.toString();
  });

  const ffDone = new Promise((resolve, reject) => {
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code} for ${fileName}:\n${ffStderr.slice(-1500)}`));
    });
    ff.on('error', reject);
  });

  const fps = 4;
  const totalFrames = Math.ceil(audioDur * fps);
  let lastBeat = -1;
  const seenLabels = new Set();

  for (let f = 0; f < totalFrames; f++) {
    const t = Math.min(audioDur - 0.01, f / fps);
    let curBeat = 0;
    for (let i = 0; i < beatStarts.length; i++) {
      if (t >= beatStarts[i]) curBeat = i;
    }
    const isTransition = curBeat !== lastBeat;
    lastBeat = curBeat;

    await page.evaluate(
      ({ curT, dur }) => {
        window.driveCinemaTime({
          type: 'hh-host-time',
          currentTime: curT,
          duration: dur,
          paused: false,
          ended: curT >= dur - 0.1,
          playbackRate: 1,
        });
      },
      { curT: t, dur: audioDur }
    );

    // Wait longer on beat transitions so .is-lit reveals & photo swaps settle crisply
    await new Promise((r) => setTimeout(r, isTransition ? 180 : 35));

    if (isTransition) {
      const lbl = await frame.evaluate(() => document.getElementById('now-chapter-pill')?.textContent || document.body.innerText.match(/Now:\s*[^\n]+/)?.[0] || '');
      if (lbl) seenLabels.add(lbl);
    }

    const jpgBuf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(jpgBuf)) {
      await new Promise((res) => ff.stdin.once('drain', res));
    }

    if ((f + 1) % 100 === 0 || f + 1 === totalFrames) {
      const pct = Math.round(((f + 1) / totalFrames) * 100);
      console.log(`   [${fileName}] frame ${f + 1}/${totalFrames} (${pct}%) | t=${t.toFixed(1)}s | beat b${curBeat} | chapters=${seenLabels.size}`);
    }
  }

  if (seenLabels.size < Math.min(6, beatStarts.length)) {
    throw new Error(`Beat transitions failed to render for ${fileName}: only saw ${seenLabels.size} chapter labels`);
  }

  ff.stdin.end();
  await ffDone;
  await page.close();

  const sizeMb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Encoded ${outMp4} (${sizeMb} MB)`);
  return { outMp4, audioDur, sizeMb, castLabel, fileName };
}

async function main() {
  const unitId = process.argv[2] || 'weimar_nazi_germany';
  const rawNums = String(process.argv[3] || '1,5')
    .split(',')
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n) && n >= 1);

  if (!rawNums.length) {
    console.error('Usage: node scripts/render_historystep_video_preview.mjs <unit_id> <lesson_num[,lesson_num...]>');
    process.exit(1);
  }

  // Verify ffmpeg/ffprobe exist
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  execFileSync('ffprobe', ['-version'], { stdio: 'ignore' });

  const cinemaPath = fs.existsSync(path.join(PUBLIC_DIR, 'data', 'quick_story_cinema', `${unitId}.json`))
    ? path.join(PUBLIC_DIR, 'data', 'quick_story_cinema', `${unitId}.json`)
    : path.join(ROOT, 'data', 'quick_story_cinema', `${unitId}.json`);
  const cinemaDoc = JSON.parse(fs.readFileSync(cinemaPath, 'utf8'));
  const lessons = Array.isArray(cinemaDoc.lessons) ? cinemaDoc.lessons : [];

  const outDir = path.join(ROOT, 'exports', 'youtube', unitId, 'pilot_preview');
  fs.mkdirSync(outDir, { recursive: true });

  const { srv, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required'],
  });

  try {
    const results = [];
    for (const num of rawNums) {
      const cl = lessons.find((x) => Number(x.num) === num) || lessons[num - 1];
      if (!cl) throw new Error(`Lesson ${num} not found in ${cinemaPath}`);
      results.push(
        await renderLessonVideo({
          browser,
          baseUrl,
          unitId,
          lessonNum: num,
          cinemaLesson: cl,
          outDir,
        })
      );
    }
    console.log('\n🎉 Pilot video preview bundle complete:', results);
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((err) => {
  console.error('❌ Render failed:', err);
  process.exit(1);
});
