#!/usr/bin/env node
/**
 * scripts/export_museum_v2_pilot_videos.mjs [exhibitId...]
 *
 * Renders broadcast-grade 1920x1080 30fps H.264 MP4 archival copies to
 * `exports/museum_v2_pilot_videos/` and web-streamable V3 copies to
 * `public/video/museum_tours/<id>_v3.mp4` for R2 hosting.
 *
 * Requires prior run of `node scripts/compile_museum_v2_tours.mjs`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { getMuseumV2Exhibits } from '../src/data/museum_v2/pilot_curated.js';
import { MUSEUM_V2_AUDIO_CLOSE_LOOKS } from '../src/data/museum_v2/audio_close_looks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'museum_v2_tours_specs.json');
const OUT_DIR = path.join(ROOT, 'exports', 'museum_v2_pilot_videos');
const STREAM_DIR = path.join(ROOT, 'public', 'video', 'museum_tours');

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;
const LEAD_IN_SEC = 0.5;
const STREAM_VERSION_SUFFIX = '_v3.mp4';

const OUTPUT_NAMES = {
  ks2benin_02: '01_ks2_benin_palace_plaque.mp4',
  sbe_02: '02_ks3_eic_20_cash_coin.mp4',
  uscr_04: '03_gcse_march_on_washington_programme.mp4',
  shoah_06: '04_solemn_sugihara_transit_visa.mp4',
};

const TIER_PILLS = {
  ks2benin_02: 'KS2 · AGES 7–11',
  sbe_02: 'KS3 · AGES 11–14',
  uscr_04: 'GCSE · AGES 14–16',
  shoah_06: 'SOLEMN ARCHIVAL WITNESS',
};

function findChromePath() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome or Edge executable.');
}

function ffprobeDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  ).trim();
  return Number(out);
}

function preMixMuseumAudio({ audioDiskPath, leadInSec, totalDur, outWavPath }) {
  const delayMs = Math.round(leadInSec * 1000);
  const filter =
    `[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
    `highpass=f=75,adelay=${delayMs}|${delayMs},` +
    `apad=whole_dur=${totalDur.toFixed(3)},atrim=0:${totalDur.toFixed(3)},` +
    `loudnorm=I=-15:TP=-1.2:LRA=11[out]`;

  execFileSync(
    'ffmpeg',
    ['-y', '-loglevel', 'error', '-i', audioDiskPath, '-filter_complex', filter, '-map', '[out]', '-t', totalDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWavPath],
    { stdio: 'inherit' }
  );
}

const RENDER_HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#0d1016;overflow:hidden;}</style></head>
<body>
<canvas id="c" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
window.__INIT_MUSEUM_VIDEO__ = async function(cfg) {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const W = ${WIDTH};
  const H = ${HEIGHT};

  const VP_X = 48;
  const VP_Y = 70;
  const VP_W = 1824;
  const VP_H = 880;
  const VP_CX = VP_X + VP_W / 2; // 960
  const VP_CY = VP_Y + VP_H / 2; // 510
  const FIT_W = 1744;
  const FIT_H = 836;

  const img = new Image();
  img.src = cfg.imgDataUrl;
  await new Promise((res, rej) => {
    img.onload = res;
    img.onerror = () => rej(new Error('Failed to load image data URI'));
  });

  const fitScale = Math.min(FIT_W / img.naturalWidth, FIT_H / img.naturalHeight);
  const baseW = img.naturalWidth * fitScale;
  const baseH = img.naturalHeight * fitScale;

  function easeInOutCubic(x) {
    const t = Math.max(0, Math.min(1, x));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function solveCamera(scale, originX, originY) {
    const curW = baseW * scale;
    const curH = baseH * scale;
    const fxNorm = originX / 100 - 0.5;
    const fyNorm = originY / 100 - 0.5;

    const unscaledFocalX = VP_CX + fxNorm * baseW;
    const unscaledFocalY = VP_CY + fyNorm * baseH;
    const zoomFrac = clamp((scale - 1.0) / 0.9, 0, 1);
    const targetFocalX = lerp(unscaledFocalX, VP_CX, 0.72 * zoomFrac);
    const targetFocalY = lerp(unscaledFocalY, VP_CY, 0.72 * zoomFrac);

    let cx = targetFocalX - fxNorm * curW;
    let cy = targetFocalY - fyNorm * curH;

    if (curW >= VP_W) {
      const minCx = VP_X + VP_W - curW / 2;
      const maxCx = VP_X + curW / 2;
      cx = clamp(cx, minCx, maxCx);
    } else {
      const maxShiftX = (VP_W - curW) * 0.18;
      cx = clamp(cx, VP_CX - maxShiftX, VP_CX + maxShiftX);
    }

    if (curH >= VP_H) {
      const minCy = VP_Y + VP_H - curH / 2;
      const maxCy = VP_Y + curH / 2;
      cy = clamp(cy, minCy, maxCy);
    } else {
      const maxShiftY = (VP_H - curH) * 0.18;
      cy = clamp(cy, VP_CY - maxShiftY, VP_CY + maxShiftY);
    }

    return { cx, cy, scale };
  }

  const beats = cfg.beats;
  const totalDur = cfg.totalDur;
  const leadInSec = cfg.leadInSec;
  const audioDur = cfg.audioDur;
  const isSolemn = cfg.tone === 'solemn';
  const backdropStyle = isSolemn ? 'solemn_dark' : (cfg.backdropStyle || 'dark');
  const isParchment = backdropStyle === 'parchment_blend' || backdropStyle === 'parchment_paper';
  const driftAmt = isSolemn ? 0.02 : 0.035;

  function truncateToWidth(text, maxW, font) {
    ctx.font = font;
    if (ctx.measureText(text).width <= maxW) return text;
    let s = text;
    while (s.length > 4 && ctx.measureText(s + '…').width > maxW) {
      s = s.slice(0, -1);
    }
    return s.trimEnd() + '…';
  }

  function getActiveBeatState(storyT) {
    if (storyT <= 0) {
      const b0 = beats[0];
      return {
        idx: 0,
        beat: b0,
        localT: 0,
        cam: solveCamera(1.0, b0.originX, b0.originY),
        labelAlpha: Math.min(1, (storyT + leadInSec) / leadInSec),
      };
    }

    let idx = beats.length - 1;
    for (let i = 0; i < beats.length; i++) {
      if (storyT < beats[i].endSec || i === beats.length - 1) {
        idx = i;
        break;
      }
    }

    const cur = beats[idx];
    const prev = idx > 0 ? beats[idx - 1] : { scale: 1.0, originX: cur.originX, originY: cur.originY, startSec: 0, endSec: 0 };

    const beatLen = Math.max(0.5, (idx === beats.length - 1 ? audioDur : beats[idx + 1].startSec) - cur.startSec);
    const localT = clamp(storyT - cur.startSec, 0, beatLen);
    const transDur = Math.min(1.05, beatLen * 0.45);
    const moveT = easeInOutCubic(localT / transDur);

    const prevDriftEndScale = idx > 0 ? prev.scale + driftAmt : 1.0;
    const prevEndCam = solveCamera(prevDriftEndScale, prev.originX, prev.originY);
    const driftFrac = clamp(localT / beatLen, 0, 1);
    const curTargetScale = cur.scale + driftAmt * driftFrac;
    const curCam = solveCamera(curTargetScale, cur.originX, cur.originY);

    const cam = {
      cx: lerp(prevEndCam.cx, curCam.cx, moveT),
      cy: lerp(prevEndCam.cy, curCam.cy, moveT),
      scale: lerp(prevEndCam.scale, curCam.scale, moveT),
    };

    const fadeWin = 0.28;
    const labelAlpha = clamp(localT / fadeWin, 0, 1);

    return { idx, beat: cur, localT, cam, labelAlpha };
  }

  function computeSpotlightAlpha(beat, localT) {
    if (isSolemn || !beat.spotlight) return 0;
    const sp = beat.spotlight;
    const delay = Number(sp.delaySec ?? 0.9);
    const hold = Number(sp.holdSec ?? 3.6);
    const fadeIn = 0.55;
    const fadeOut = 0.75;
    const t = localT - delay;
    if (t <= 0 || t >= fadeIn + hold + fadeOut) return 0;
    if (t < fadeIn) return easeInOutCubic(t / fadeIn);
    if (t <= fadeIn + hold) return 1;
    return 1 - easeInOutCubic((t - fadeIn - hold) / fadeOut);
  }

  window.__DRAW_FRAME_B64__ = function(globalT) {
    const bgHex = isSolemn ? '#0a0c10' : '#0d1016';
    const accentHex = isSolemn ? '#94a3b8' : '#d4a656';

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, W, H);

    const storyT = globalT - leadInSec;
    const { idx, beat, localT, cam, labelAlpha } = getActiveBeatState(storyT);

    // Viewport container
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(VP_X, VP_Y, VP_W, VP_H, 12);
    ctx.clip();

    if (backdropStyle === 'parchment_blend') {
      const grad = ctx.createRadialGradient(VP_CX, VP_CY, 120, VP_CX, VP_CY, 1080);
      grad.addColorStop(0, '#f4efe6');
      grad.addColorStop(1, '#dfd7c8');
      ctx.fillStyle = grad;
      ctx.fillRect(VP_X, VP_Y, VP_W, VP_H);
    } else if (backdropStyle === 'parchment_paper') {
      const grad = ctx.createRadialGradient(VP_CX, VP_CY, 140, VP_CX, VP_CY, 1100);
      grad.addColorStop(0, '#e7e0d2');
      grad.addColorStop(1, '#d3c9b7');
      ctx.fillStyle = grad;
      ctx.fillRect(VP_X, VP_Y, VP_W, VP_H);
    } else {
      const grad = ctx.createRadialGradient(VP_CX, VP_CY, 60, VP_CX, VP_CY, 980);
      grad.addColorStop(0, isSolemn ? '#131720' : '#181e2b');
      grad.addColorStop(1, bgHex);
      ctx.fillStyle = grad;
      ctx.fillRect(VP_X, VP_Y, VP_W, VP_H);
    }

    const drawW = baseW * cam.scale;
    const drawH = baseH * cam.scale;
    const drawX = cam.cx - drawW / 2;
    const drawY = cam.cy - drawH / 2;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (backdropStyle === 'parchment_blend') {
      ctx.globalCompositeOperation = 'multiply';
    } else if (backdropStyle === 'parchment_paper') {
      ctx.shadowColor = 'rgba(28, 22, 14, 0.30)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 6;
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    // Subtle feathered museum vignette inside viewport edges
    const vig = ctx.createRadialGradient(VP_CX, VP_CY, VP_H * 0.42, VP_CX, VP_CY, VP_W * 0.66);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isParchment ? 'rgba(62,52,38,0.16)' : 'rgba(5,7,11,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(VP_X, VP_Y, VP_W, VP_H);

    // Optional understated spotlight cue for tiny marks/typos (strictly off on solemn)
    const spotAlpha = computeSpotlightAlpha(beat, localT);
    if (spotAlpha > 0.005 && beat.spotlight) {
      const sp = beat.spotlight;
      const sx = drawX + (sp.xPct / 100) * drawW;
      const sy = drawY + (sp.yPct / 100) * drawH;
      const srx = Math.max(18, (sp.rxPct / 100) * drawW);
      const sry = Math.max(14, (sp.ryPct / 100) * drawH);
      const ratio = sry / srx;

      // Soft feathered surround dimming
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(1, ratio);
      const maskGrad = ctx.createRadialGradient(0, 0, srx * 1.05, 0, 0, srx * 2.4);
      maskGrad.addColorStop(0, 'rgba(15,12,8,0)');
      maskGrad.addColorStop(1, 'rgba(15,12,8,' + (0.24 * spotAlpha).toFixed(4) + ')');
      ctx.fillStyle = maskGrad;
      ctx.fillRect(-W * 2, -H * 4, W * 4, H * 8);
      ctx.restore();

      // Subtle warm gold halo ring
      ctx.save();
      ctx.strokeStyle = isParchment
        ? 'rgba(186,134,42,' + (0.92 * spotAlpha).toFixed(4) + ')'
        : 'rgba(245,207,123,' + (0.92 * spotAlpha).toFixed(4) + ')';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = isParchment
        ? 'rgba(186,134,42,' + (0.38 * spotAlpha).toFixed(4) + ')'
        : 'rgba(245,207,123,' + (0.45 * spotAlpha).toFixed(4) + ')';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(sx, sy, srx, sry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Hairline museum viewport border
    ctx.save();
    ctx.strokeStyle = isSolemn
      ? 'rgba(148,163,184,0.20)'
      : isParchment
        ? 'rgba(186,134,42,0.34)'
        : 'rgba(212,166,86,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(VP_X, VP_Y, VP_W, VP_H, 12);
    ctx.stroke();
    ctx.restore();

    // Top Header Bar (y = 20..58)
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = accentHex;
    ctx.font = '700 15px "Segoe UI", Inter, sans-serif';
    ctx.fillText('HISTORYSTEP  ·  MUSEUM CLOSE-LOOK', 52, 39);

    ctx.font = '700 13px "Segoe UI", Inter, sans-serif';
    const pillTxt = cfg.tierPill;
    const pillTw = ctx.measureText(pillTxt).width;
    const pillW = pillTw + 28;
    const pillH = 28;
    const pillX = VP_X + VP_W - pillW - 4;
    const pillY = 25;
    ctx.fillStyle = isSolemn ? 'rgba(148,163,184,0.12)' : 'rgba(212,166,86,0.12)';
    ctx.strokeStyle = isSolemn ? 'rgba(148,163,184,0.35)' : 'rgba(212,166,86,0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = isSolemn ? '#cbd5e1' : '#f3d492';
    ctx.fillText(pillTxt, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
    ctx.restore();

    // Bottom Metadata & Beat Cue Bar (y = 964..1072)
    ctx.save();
    const beatNum = String(idx + 1).padStart(2, '0');
    const totalNum = String(beats.length).padStart(2, '0');
    const beatText = beatNum + ' / ' + totalNum + ' · ' + beat.label;
    const beatFont = '600 16px "Segoe UI", Inter, sans-serif';
    ctx.font = beatFont;
    const bTw = ctx.measureText(beatText).width;
    const bPillW = Math.min(540, bTw + 34);
    const bPillH = 38;
    const bPillX = VP_X + VP_W - bPillW;
    const bPillY = 988;

    ctx.globalAlpha = labelAlpha;
    ctx.fillStyle = isSolemn ? 'rgba(30,41,59,0.75)' : 'rgba(24,30,43,0.92)';
    ctx.strokeStyle = isSolemn ? 'rgba(148,163,184,0.36)' : 'rgba(212,166,86,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bPillX, bPillY, bPillW, bPillH, 19);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isSolemn ? '#e2e8f0' : '#fde68a';
    ctx.fillText(truncateToWidth(beatText, bPillW - 26, beatFont), bPillX + bPillW / 2, bPillY + bPillH / 2 + 0.5);
    ctx.globalAlpha = 1;

    const maxTitleW = Math.max(420, bPillX - 90);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const titleFont = '600 26px Georgia, "Times New Roman", serif';
    ctx.fillStyle = '#f8fafc';
    ctx.font = titleFont;
    ctx.fillText(truncateToWidth(cfg.title, maxTitleW, titleFont), 52, 998);

    const subFont = '500 15px "Segoe UI", Inter, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.font = subFont;
    ctx.fillText(truncateToWidth(cfg.subtitle, maxTitleW, subFont), 52, 1026);
    ctx.restore();

    // Bottom 4px Progress Hairline + Beat Tick Markers
    ctx.save();
    const progY = H - 4;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(0, progY, W, 4);
    const progFrac = clamp(globalT / totalDur, 0, 1);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, progY, W * progFrac, 4);

    for (let i = 0; i < beats.length; i++) {
      const tickX = ((leadInSec + beats[i].startSec) / totalDur) * W;
      ctx.fillStyle = bgHex;
      ctx.fillRect(tickX - 1.5, progY, 3, 4);
    }
    ctx.restore();

    // Global Fade In / Fade Out
    const fadeInDur = isSolemn ? 0.8 : 0.5;
    const fadeOutDur = isSolemn ? 1.1 : 0.8;
    let fadeAlpha = 0;
    if (globalT < fadeInDur) {
      fadeAlpha = 1 - clamp(globalT / fadeInDur, 0, 1);
    } else if (globalT > totalDur - fadeOutDur) {
      fadeAlpha = clamp((globalT - (totalDur - fadeOutDur)) / fadeOutDur, 0, 1);
    }
    if (fadeAlpha > 0.001) {
      ctx.fillStyle = 'rgba(6,8,12,' + fadeAlpha.toFixed(4) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    return canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
  };
};
</script>
</body>
</html>`;

async function renderOneVideo(browser, specTour, compiled, exhibitMeta) {
  const outName = OUTPUT_NAMES[specTour.id] || `${specTour.id}.mp4`;
  const outMp4 = path.join(OUT_DIR, outName);
  const streamMp4 = path.join(STREAM_DIR, `${specTour.id}${STREAM_VERSION_SUFFIX}`);
  const tmpWav = path.join(OUT_DIR, `._tmp_${specTour.id}.wav`);
  const audioDiskPath = path.join(ROOT, 'public', compiled.audio.replace(/^\/+/, ''));
  const imgDiskPath = path.join(ROOT, 'public', specTour.image.replace(/^\/+/, ''));

  if (!fs.existsSync(audioDiskPath)) throw new Error(`Missing compiled audio: ${audioDiskPath}`);
  if (!fs.existsSync(imgDiskPath)) throw new Error(`Missing exhibit image: ${imgDiskPath}`);

  const audioDur = ffprobeDuration(audioDiskPath);
  const tone = specTour.tone || compiled.tone || 'standard';
  const backdropStyle = compiled.backdropStyle || specTour.backdropStyle || (tone === 'solemn' ? 'solemn_dark' : 'dark');
  const holdOutSec = tone === 'solemn' ? 2.0 : 1.4;
  const totalDur = Number((LEAD_IN_SEC + audioDur + holdOutSec).toFixed(3));
  const totalFrames = Math.ceil(totalDur * FPS);

  const ext = path.extname(imgDiskPath).toLowerCase().replace('.', '');
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const imgDataUrl = `data:${mime};base64,${fs.readFileSync(imgDiskPath).toString('base64')}`;

  const dateText = exhibitMeta?.date ? String(exhibitMeta.date).trim() : '';
  const archiveText = exhibitMeta?.archiveName ? String(exhibitMeta.archiveName).trim() : '';
  const subtitle = [dateText, archiveText].filter(Boolean).join('  ·  ') || specTour.unitId;

  console.log(`\n🎬 Rendering [${specTour.id}] (${backdropStyle}) -> ${outName} (${audioDur.toFixed(2)}s audio, ${totalDur.toFixed(2)}s video, ${totalFrames} frames)`);
  preMixMuseumAudio({ audioDiskPath, leadInSec: LEAD_IN_SEC, totalDur, outWavPath: tmpWav });

  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
  await page.setContent(RENDER_HTML, { waitUntil: 'load' });
  await page.evaluate(
    (cfg) => window.__INIT_MUSEUM_VIDEO__(cfg),
    {
      id: specTour.id,
      title: exhibitMeta?.title || specTour.title,
      subtitle,
      tierPill: TIER_PILLS[specTour.id] || specTour.keyStage,
      tone,
      backdropStyle,
      leadInSec: LEAD_IN_SEC,
      audioDur,
      totalDur,
      beats: compiled.beats,
      imgDataUrl,
    }
  );

  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-framerate', String(FPS),
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-i', '-',
      '-i', tmpWav,
      '-map', '0:v:0',
      '-map', '1:a:0',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '18',
      '-preset', 'fast',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', '48000',
      '-ac', '2',
      '-t', totalDur.toFixed(3),
      '-movflags', '+faststart',
      outMp4,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  );

  let ffErr = '';
  ff.stderr.on('data', (d) => {
    ffErr += d.toString();
  });

  const ffDone = new Promise((resolve, reject) => {
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${ffErr.slice(-500)}`));
    });
  });

  try {
    for (let f = 0; f < totalFrames; f++) {
      const t = f / FPS;
      const b64 = await page.evaluate((timeSec) => window.__DRAW_FRAME_B64__(timeSec), t);
      const buf = Buffer.from(b64, 'base64');
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
      if (f > 0 && f % 300 === 0) {
        console.log(`   ...rendered ${f}/${totalFrames} frames (${Math.round((f / totalFrames) * 100)}%)`);
      }
    }
    ff.stdin.end();
    await ffDone;
  } finally {
    await page.close();
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
  }

  // Generate instant-streaming V3 copy for R2
  execFileSync(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-i', outMp4,
      '-c:v', 'libx264', '-crf', '24', '-maxrate', '3500k', '-bufsize', '7000k',
      '-preset', 'fast', '-pix_fmt', 'yuv420p',
      '-c:a', 'copy', '-movflags', '+faststart',
      streamMp4,
    ],
    { stdio: 'inherit' }
  );

  const archMb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  const streamMb = (fs.statSync(streamMp4).size / (1024 * 1024)).toFixed(2);
  const outDur = ffprobeDuration(streamMp4);
  console.log(`✅ Exported ${outName} (${archMb} MB) + stream ${path.basename(streamMp4)} (${streamMb} MB, ${outDur.toFixed(2)}s)`);
}

async function main() {
  const filterIds = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  let tours = spec.tours || [];
  if (filterIds.length) {
    tours = tours.filter((t) => filterIds.includes(t.id));
  }
  if (!tours.length) throw new Error('No matching tours found in data/museum_v2_tours_specs.json');

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(STREAM_DIR, { recursive: true });

  // Clean up old V2 stream previews in public/video/museum_tours/
  for (const fname of fs.readdirSync(STREAM_DIR)) {
    if (fname.endsWith('_v2.mp4')) {
      fs.unlinkSync(path.join(STREAM_DIR, fname));
    }
  }

  const exhibits = getMuseumV2Exhibits({ unitId: 'ALL' });
  const exhibitById = new Map(exhibits.map((e) => [e.id, e]));

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: findChromePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const tour of tours) {
      const compiled = MUSEUM_V2_AUDIO_CLOSE_LOOKS[tour.id];
      if (!compiled) {
        throw new Error(`No compiled entry for ${tour.id} in src/data/museum_v2/audio_close_looks.js`);
      }
      await renderOneVideo(browser, tour, compiled, exhibitById.get(tour.id));
    }
  } finally {
    await browser.close();
  }

  console.log(`\n🎉 Rendered ${tours.length} Museum V2 V3 pilot video(s) -> ${OUT_DIR} & ${STREAM_DIR}`);
}

main().catch((err) => {
  console.error('❌ export_museum_v2_pilot_videos failed:', err);
  process.exit(1);
});
