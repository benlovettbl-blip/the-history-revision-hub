#!/usr/bin/env node
/**
 * scripts/export_gallery_youtube_mp4.mjs <tour_id>
 *
 * Renders a broadcast-grade 1920x1080 30fps H.264 MP4 + matching .srt subtitle file
 * straight from any compiled tour in `public/data/source_tours/masterpiece_gallery.json`.
 *
 * Output:
 *   exports/youtube/<tour_id>_1080p.mp4
 *   exports/youtube/<tour_id>.srt
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TOUR_JSON_PATH = path.join(ROOT, 'public', 'data', 'source_tours', 'masterpiece_gallery.json');
const OUT_DIR = path.join(ROOT, 'exports', 'youtube');

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;
const INTRO_SEC = 2.5;
const OUTRO_SEC = 3.5;

const THUMB_CONFIG = {
  masterpiece_holbein_ambassadors: { xPct: 50, yPct: 76, zoom: 1.55, line1: 'THE HIDDEN', line2: 'SKULL' },
  masterpiece_armada_portrait: { xPct: 48, yPct: 36, zoom: 1.25, line1: 'ROYAL', line2: 'PROPAGANDA' },
  masterpiece_wright_air_pump: { xPct: 50, yPct: 40, zoom: 1.45, line1: 'SCIENCE OR', line2: 'CRUELTY?' },
  masterpiece_sargent_gassed: { xPct: 48, yPct: 50, zoom: 1.35, line1: 'LOOK AT', line2: 'THE SKY' },
  masterpiece_bayeux_tapestry: { xPct: 30, yPct: 44, zoom: 1.4, line1: 'HELMET OFF', line2: 'AT HASTINGS' },
  masterpiece_charles_i_execution: { xPct: 50, yPct: 52, zoom: 1.5, line1: 'IMPOSSIBLE', line2: 'TIME GLITCH' },
  masterpiece_hogarth_gin_lane: { xPct: 48, yPct: 60, zoom: 1.35, line1: 'DRUNK FOR', line2: 'A PENNY' },
  masterpiece_versailles_1919: { xPct: 50, yPct: 74, zoom: 1.2, line1: 'WHY ARE THEY', line2: 'SO TINY?' },
  masterpiece_werner_versailles_1871: { xPct: 58, yPct: 52, zoom: 1.45, line1: 'WHY BISMARCK', line2: 'WORE WHITE' },
  masterpiece_boston_massacre: { xPct: 72, yPct: 58, zoom: 1.35, line1: '5 LIES IN ONE', line2: 'FAMOUS PRINT' },
  masterpiece_grant_of_diwani: { xPct: 50, yPct: 55, zoom: 1.4, line1: 'A CORPORATE', line2: 'TAKEOVER' },
  masterpiece_kitchener_wants_you: { xPct: 52, yPct: 48, zoom: 1.25, line1: 'THE POSTER', line2: 'MYTH BUSTED' },
  masterpiece_magna_carta_1215: { xPct: 48, yPct: 78, zoom: 1.45, line1: 'A MEDIEVAL', line2: 'RUSH JOB?' },
  masterpiece_declaration_of_rights_1689: { xPct: 50, yPct: 44, zoom: 1.35, line1: 'STRINGS', line2: 'ATTACHED' },
  masterpiece_death_of_marat: { xPct: 52, yPct: 68, zoom: 1.35, line1: 'MURDER IN', line2: 'A BATHTUB' },
  masterpiece_liberty_leading_people: { xPct: 22, yPct: 18, zoom: 1.85, line1: 'NOT 1789!', line2: 'THE 1830 REVOLT' },
  masterpiece_family_of_henry_viii: { xPct: 54, yPct: 58, zoom: 1.5, line1: 'THE DEAD', line2: 'QUEEN RETURNS' },
  masterpiece_brookes_slave_ship: { xPct: 50, yPct: 44, zoom: 1.35, line1: 'THE DIAGRAM THAT', line2: 'SHOCKED BRITAIN' },
  masterpiece_goya_third_of_may: { xPct: 38, yPct: 50, zoom: 1.35, line1: 'ONE WHITE SHIRT', line2: 'VS. FACELESS GUNS' },
  masterpiece_declaration_independence: { xPct: 56, yPct: 52, zoom: 1.4, line1: 'NOT 4 JULY!', line2: 'THE 1776 MYTH' },
  masterpiece_van_eyck_arnolfini: { xPct: 50, yPct: 30, zoom: 1.55, line1: 'WHO IS IN', line2: 'THE MIRROR?' },
  masterpiece_cranach_luther_1529: { xPct: 48, yPct: 32, zoom: 1.3, line1: 'THE REBEL', line2: 'BRANDED' },
  masterpiece_velazquez_meninas: { xPct: 46, yPct: 64, zoom: 1.4, line1: 'WHO ARE THEY', line2: 'LOOKING AT?' },
  masterpiece_brueghel_village_lawyer: { xPct: 62, yPct: 52, zoom: 1.35, line1: 'BRIBES IN', line2: 'THE OFFICE' },
  masterpiece_peake_elizabeth_procession: { xPct: 58, yPct: 36, zoom: 1.45, line1: 'THE MASK', line2: 'OF YOUTH' },
  masterpiece_loutherbourg_gravelines_1588: { xPct: 32, yPct: 50, zoom: 1.35, line1: '1588 PAINTED', line2: 'IN 1796?!' },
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

function fmtSrtTime(sec) {
  const totalMs = Math.round(Math.max(0, sec) * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60) % 60;
  const hrs = Math.floor(totalSec / 3600);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function splitBeatIntoRollingLines(text = '') {
  const raw = String(text || '').trim();
  if (!raw) return [''];
  const sentences = raw
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks = [];
  for (const s of sentences) {
    if (s.length > 98 && s.includes(' — ')) {
      const parts = s.split(/\s+—\s+/);
      parts.forEach((p, idx) => chunks.push(idx < parts.length - 1 ? `${p.trim()} —` : p.trim()));
    } else {
      chunks.push(s);
    }
  }
  return chunks.length ? chunks : [raw];
}

function buildSrtContent(tour) {
  const lines = [];
  let idx = 1;
  for (let b = 0; b < tour.beats.length; b++) {
    const beat = tour.beats[b];
    const nextStart = b + 1 < tour.beats.length ? tour.beats[b + 1].startSec : tour.durationSec;
    const rawSpan = Math.max(1.2, nextStart - beat.startSec);
    const speechSpan = Math.max(1.2, beat.isPullBack ? rawSpan - 1.6 : rawSpan - 0.2);
    const chunks = splitBeatIntoRollingLines(beat.subtitle);
    const totalChars = chunks.reduce((a, c) => a + c.length, 0) || 1;
    let cursor = beat.startSec;
    for (let i = 0; i < chunks.length; i++) {
      const dur = (chunks[i].length / totalChars) * speechSpan;
      const start = INTRO_SEC + cursor;
      const end = INTRO_SEC + cursor + dur;
      lines.push(`${idx++}`);
      lines.push(`${fmtSrtTime(start)} --> ${fmtSrtTime(end)}`);
      lines.push(`[${beat.speaker || 'Curator'}] ${chunks[i]}`);
      lines.push('');
      cursor += dur;
    }
  }
  return lines.join('\n');
}

async function renderThumbnail({ tourId, tour, imgDataUrl, outThumbPath }) {
  const cfg = THUMB_CONFIG[tourId] || {
    xPct: 50,
    yPct: 45,
    zoom: 1.25,
    line1: 'LOOK CLOSER',
    line2: (tour.title || 'THE GALLERY').split(/\s+/).slice(0, 3).join(' ').toUpperCase(),
  };

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: findChromePath(),
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:#04060b;">
      <canvas id="t" width="1280" height="720"></canvas>
    </body></html>`);

    const b64 = await page.evaluate(async (t, dataUrl, c) => {
      const canvas = document.getElementById('t');
      const ctx = canvas.getContext('2d');
      const W = 1280, H = 720;
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });

      ctx.fillStyle = '#04060b';
      ctx.fillRect(0, 0, W, H);

      // Cover crop zoomed onto the Eyes-First focal region
      const coverScale = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (Number(c.zoom) || 1.25);
      const drawW = img.naturalWidth * coverScale;
      const drawH = img.naturalHeight * coverScale;
      const ox = (Number(c.xPct ?? 50) / 100);
      const oy = (Number(c.yPct ?? 50) / 100);
      // Shift image slightly right (58% width) so left headline sits cleanly over dark vignette
      let drawX = W * 0.58 - ox * drawW;
      let drawY = H * 0.5 - oy * drawH;
      drawX = Math.min(0, Math.max(W - drawW, drawX));
      drawY = Math.min(0, Math.max(H - drawH, drawY));
      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      // Smooth left-to-right dark vignette for broadcast legibility
      const grad = ctx.createLinearGradient(0, 0, W * 0.85, 0);
      grad.addColorStop(0, 'rgba(4, 6, 11, 0.94)');
      grad.addColorStop(0.45, 'rgba(4, 6, 11, 0.78)');
      grad.addColorStop(0.75, 'rgba(4, 6, 11, 0.28)');
      grad.addColorStop(1, 'rgba(4, 6, 11, 0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle amber pill badge
      const pillX = 64, pillY = 128;
      const pillText = 'THE GALLERY  •  TWO-VOICE STORY';
      ctx.font = '800 18px Inter, "Segoe UI", sans-serif';
      const pillW = ctx.measureText(pillText).width + 36;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, 40, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.textBaseline = 'middle';
      ctx.fillText(pillText, pillX + 18, pillY + 21);

      // Bold two-line Georgia serif headline
      ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 72px Georgia, "Times New Roman", serif';
      ctx.fillText(c.line1, 64, 272);
      ctx.fillStyle = '#fde68a';
      ctx.fillText(c.line2, 64, 358);
      ctx.shadowBlur = 0;

      // Short painter + date subline (auto-scaled if long, crisp drop-shadow on pale backgrounds)
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#e2e8f0';
      const subText = t.title + '  •  ' + (t.eyebrow || '');
      let subPx = 26;
      ctx.font = `600 ${subPx}px Inter, "Segoe UI", sans-serif`;
      while (subPx > 18 && ctx.measureText(subText).width > W - 160) {
        subPx -= 2;
        ctx.font = `600 ${subPx}px Inter, "Segoe UI", sans-serif`;
      }
      ctx.fillText(subText, 64, 424);
      ctx.shadowBlur = 0;

      // Subtle site mark at bottom-left
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 21px Inter, "Segoe UI", sans-serif';
      ctx.fillText('historyrevisionhub.co.uk', 64, H - 52);

      return canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
    }, tour, imgDataUrl, cfg);

    fs.writeFileSync(outThumbPath, Buffer.from(b64, 'base64'));
    console.log(`🖼️  Wrote 1280x720 thumbnail: ${outThumbPath}`);
  } finally {
    await browser.close();
  }
}

async function main() {
  const tourId = process.argv[2] || 'masterpiece_holbein_ambassadors';
  const doc = JSON.parse(fs.readFileSync(TOUR_JSON_PATH, 'utf8'));
  const tour = doc.tours?.[tourId];
  if (!tour) {
    throw new Error(`Tour "${tourId}" not found in ${TOUR_JSON_PATH}`);
  }

  const imgDiskPath = path.join(ROOT, 'public', tour.image.replace(/^\/+/, ''));
  const audioDiskPath = path.join(ROOT, 'public', tour.audio.replace(/^\/+/, ''));
  if (!fs.existsSync(imgDiskPath)) throw new Error(`Missing image: ${imgDiskPath}`);
  if (!fs.existsSync(audioDiskPath)) throw new Error(`Missing audio: ${audioDiskPath}`);

  const ext = path.extname(imgDiskPath).toLowerCase().replace('.', '') || 'jpeg';
  const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
  const imgDataUrl = `data:${mime};base64,${fs.readFileSync(imgDiskPath).toString('base64')}`;

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outMp4Path = path.join(OUT_DIR, `${tourId}_1080p.mp4`);
  const outSrtPath = path.join(OUT_DIR, `${tourId}.srt`);
  const outThumbPath = path.join(OUT_DIR, `${tourId}_thumb.jpg`);

  fs.writeFileSync(outSrtPath, buildSrtContent(tour), 'utf8');
  console.log(`📝 Wrote subtitles: ${outSrtPath}`);
  if (process.argv.includes('--srt-only')) return;

  await renderThumbnail({ tourId, tour, imgDataUrl, outThumbPath });
  if (process.argv.includes('--thumb-only')) return;

  const totalVideoSec = INTRO_SEC + Number(tour.durationSec) + OUTRO_SEC;
  const totalFrames = Math.ceil(totalVideoSec * FPS);
  console.log(
    `🎬 Rendering ${tourId} (${totalVideoSec.toFixed(1)}s, ${totalFrames} frames @ ${FPS}fps, 1920x1080)...`
  );

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: findChromePath(),
  });

  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });

  await page.setContent(`<!doctype html>
<html>
<body style="margin:0;background:#04060b;overflow:hidden;">
<canvas id="c" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
window.__INIT_EXPORT__ = async (tour, imgDataUrl, introSec, outroSec) => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = imgDataUrl; });

  const W = ${WIDTH}, H = ${HEIGHT};
  const STAGE_TOP = 64;
  const STAGE_H = 834;
  const MATTE_TOP = 898;
  const natW = img.naturalWidth, natH = img.naturalHeight;
  const fitRatio = Math.min((W * 0.92) / natW, (STAGE_H * 0.94) / natH);
  const baseW = natW * fitRatio;
  const baseH = natH * fitRatio;

  function splitRolling(text) {
    const sentences = String(text || '').trim().split(/(?<=[.!?])\\s+/).map(s => s.trim()).filter(Boolean);
    const out = [];
    for (const s of sentences) {
      if (s.length > 98 && s.includes(' — ')) {
        const parts = s.split(/\\s+—\\s+/);
        parts.forEach((p, idx) => out.push(idx < parts.length - 1 ? p.trim() + ' —' : p.trim()));
      } else out.push(s);
    }
    return out.length ? out : [String(text || '').trim()];
  }

  function pickChunk(beat, nextStart, t, totalDur) {
    const chunks = beat._chunks || (beat._chunks = splitRolling(beat.subtitle));
    if (chunks.length === 1) return chunks[0];
    const start = Number(beat.startSec) || 0;
    const rawSpan = (Number.isFinite(nextStart) ? nextStart : totalDur) - start;
    const speechSpan = Math.max(1.5, beat.isPullBack ? rawSpan - 1.6 : rawSpan - 0.2);
    const elapsed = Math.max(0, t - start);
    const totalChars = chunks.reduce((a, c) => a + c.length, 0) || 1;
    let acc = 0;
    for (let i = 0; i < chunks.length; i++) {
      acc += (chunks[i].length / totalChars) * speechSpan;
      if (elapsed <= acc || i === chunks.length - 1) return chunks[i];
    }
    return chunks[chunks.length - 1];
  }

  function targetCam(beat) {
    const scale = Math.max(1, Number(beat.scale) || 1);
    if (scale <= 1.04) return { scale: 1, dx: 0, dy: 0 };
    const ox = Math.max(0, Math.min(100, Number(beat.originX ?? 50))) / 100;
    const oy = Math.max(0, Math.min(100, Number(beat.originY ?? 50))) / 100;
    const idealDx = (0.5 - ox) * baseW * scale;
    const idealDy = (0.5 - oy) * baseH * scale;
    const maxDx = Math.max(0, (baseW * scale - W * 0.90) / 2);
    const maxDy = Math.max(0, (baseH * scale - STAGE_H * 0.92) / 2);
    return {
      scale,
      dx: Math.max(-maxDx, Math.min(maxDx, idealDx)),
      dy: Math.max(-maxDy, Math.min(maxDy, idealDy)),
    };
  }

  const beatCams = tour.beats.map(targetCam);

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function wrapLines(text, maxWidth, font) {
    ctx.font = font;
    const words = String(text || '').split(/\\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = w;
      } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawFrame(globalTime) {
    ctx.fillStyle = '#04060b';
    ctx.fillRect(0, 0, W, H);

    // Phase 1: Intro Title Card
    if (globalTime < introSec) {
      const p = globalTime / introSec;
      ctx.save();
      ctx.globalAlpha = 0.16;
      const s = 1.04 + p * 0.03;
      ctx.drawImage(img, (W - baseW * s) / 2, STAGE_TOP + (STAGE_H - baseH * s) / 2, baseW * s, baseH * s);
      ctx.restore();

      const fade = Math.min(1, globalTime / 0.5) * (globalTime > introSec - 0.35 ? (introSec - globalTime) / 0.35 : 1);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 22px Inter, "Segoe UI", sans-serif';
      ctx.fillText('THE HISTORY REVISION HUB  •  THE GALLERY', W / 2, H / 2 - 74);

      ctx.fillStyle = '#f8fafc';
      let titlePx = 68;
      ctx.font = '600 ' + titlePx + 'px Georgia, "Times New Roman", serif';
      while (titlePx > 42 && ctx.measureText(tour.title).width > W * 0.86) {
        titlePx -= 4;
        ctx.font = '600 ' + titlePx + 'px Georgia, "Times New Roman", serif';
      }
      ctx.fillText(tour.title, W / 2, H / 2 + 6);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 30px Inter, "Segoe UI", sans-serif';
      ctx.fillText(tour.eyebrow, W / 2, H / 2 + 64);
      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
    }

    const storyT = globalTime - introSec;

    // Phase 3: Outro Card
    if (storyT > tour.durationSec) {
      const outT = storyT - tour.durationSec;
      const fade = Math.min(1, outT / 0.55);
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.drawImage(img, (W - baseW) / 2, STAGE_TOP + (STAGE_H - baseH) / 2, baseW, baseH);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = fade;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 24px Inter, "Segoe UI", sans-serif';
      ctx.fillText('LOOK CLOSER. EVERY CANVAS HIDES AN ARGUMENT.', W / 2, H / 2 - 58);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 50px Georgia, "Times New Roman", serif';
      ctx.fillText('Watch & explore free interactive tours', W / 2, H / 2 + 12);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 32px Inter, "Segoe UI", sans-serif';
      ctx.fillText('historyrevisionhub.co.uk', W / 2, H / 2 + 72);
      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
    }

    // Phase 2: Main Story (Clipped Stage + Smooth Pan/Zoom + Letterbox Rolling Captions)
    let beatIdx = 0;
    for (let i = tour.beats.length - 1; i >= 0; i--) {
      if (storyT >= tour.beats[i].startSec) { beatIdx = i; break; }
    }
    const beat = tour.beats[beatIdx];
    const prevCam = beatIdx > 0 ? beatCams[beatIdx - 1] : beatCams[0];
    const target = beatCams[beatIdx];
    const glideDur = beat.isPullBack ? 2.4 : 1.3;
    const elapsedInBeat = Math.max(0, storyT - beat.startSec);
    const k = beatIdx === 0 ? 1 : easeInOutCubic(Math.min(1, elapsedInBeat / glideDur));
    const camScale = prevCam.scale + (target.scale - prevCam.scale) * k;
    const camDx = prevCam.dx + (target.dx - prevCam.dx) * k;
    const camDy = prevCam.dy + (target.dy - prevCam.dy) * k;

    // Clipped Stage Region
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, STAGE_TOP, W, STAGE_H);
    ctx.clip();
    const drawW = baseW * camScale;
    const drawH = baseH * camScale;
    const drawX = (W - drawW) / 2 + camDx;
    const drawY = STAGE_TOP + (STAGE_H - drawH) / 2 + camDy;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    // Subtle Top Header Bar
    ctx.fillStyle = 'rgba(4, 6, 11, 0.92)';
    ctx.fillRect(0, 0, W, STAGE_TOP);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 24px Georgia, "Times New Roman", serif';
    ctx.fillText(tour.title, 48, 40);
    const titleW = ctx.measureText(tour.title).width;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px Inter, "Segoe UI", sans-serif';
    ctx.fillText('•  ' + tour.eyebrow, 48 + titleW + 18, 40);

    // Zero-Overlap Dedicated Letterbox Matte Band
    ctx.fillStyle = '#04060b';
    ctx.fillRect(0, MATTE_TOP, W, H - MATTE_TOP);

    const nextStart = beatIdx + 1 < tour.beats.length ? tour.beats[beatIdx + 1].startSec : tour.durationSec;
    const chunk = pickChunk(beat, nextStart, storyT, tour.durationSec);
    const isB = beat.voiceKey === 'male_historian';
    const speakerLabel = '● ' + (beat.speaker || (isB ? 'Historian' : 'Painter’s Eye')).toUpperCase();

    ctx.textAlign = 'center';
    ctx.fillStyle = isB ? '#38bdf8' : '#fbbf24';
    ctx.font = '800 18px Inter, "Segoe UI", sans-serif';
    ctx.fillText(speakerLabel, W / 2, MATTE_TOP + 34);

    const capFont = '500 31px Inter, "Segoe UI", sans-serif';
    const capLines = wrapLines(chunk, 1460, capFont).slice(0, 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = capFont;
    capLines.forEach((ln, li) => {
      ctx.fillText(ln, W / 2, MATTE_TOP + 78 + li * 40);
    });

    // Subtle thin progress line at bottom edge
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, H - 4, W, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, H - 4, W * Math.min(1, storyT / tour.durationSec), 4);

    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  };

  window.__DRAW_FRAME_B64__ = drawFrame;
};
</script>
</body>
</html>`);

  await page.evaluate(
    (t, dataUrl, introSec, outroSec) => window.__INIT_EXPORT__(t, dataUrl, introSec, outroSec),
    tour,
    imgDataUrl,
    INTRO_SEC,
    OUTRO_SEC
  );

  // Spawn FFmpeg H.264 encoder reading JPEG frames from stdin and audio with 2.5s intro offset
  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-framerate',
      String(FPS),
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-i',
      '-',
      '-itsoffset',
      String(INTRO_SEC),
      '-i',
      audioDiskPath,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '18',
      '-preset',
      'fast',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-t',
      totalVideoSec.toFixed(2),
      '-movflags',
      '+faststart',
      outMp4Path,
    ],
    { stdio: ['pipe', 'inherit', 'pipe'] }
  );

  let ffErr = '';
  ff.stderr.on('data', (d) => {
    ffErr += d.toString();
  });

  const ffExit = new Promise((resolve, reject) => {
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${ffErr.slice(-500)}`));
    });
  });

  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;
    const b64 = await page.evaluate((timeSec) => window.__DRAW_FRAME_B64__(timeSec), t);
    const buf = Buffer.from(b64, 'base64');
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }
    if (f % 300 === 0 && f > 0) {
      console.log(`   ...rendered ${f} / ${totalFrames} frames (${Math.round((f / totalFrames) * 100)}%)`);
    }
  }
  ff.stdin.end();

  await ffExit;
  await browser.close();

  const sizeMb = (fs.statSync(outMp4Path).size / (1024 * 1024)).toFixed(2);
  const probeDur = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outMp4Path],
    { encoding: 'utf8' }
  ).trim();
  console.log(`✅ Exported 1080p YouTube MP4 -> ${outMp4Path} (${sizeMb} MB, ${Number(probeDur).toFixed(1)}s)`);
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
