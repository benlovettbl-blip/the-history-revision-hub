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
const INTRO_SEC = 0;
const OUTRO_SEC = 8.5;

const BRAND_INTRO_WAV = path.join(OUT_DIR, '_brand_assets', 'historystep_sonic_intro.wav');
const BRAND_OUTRO_WAV = path.join(OUT_DIR, '_brand_assets', 'historystep_sonic_outro.wav');
const SCORES_DIR = path.join(ROOT, 'public', 'audio', 'source_tours');

const TOUR_SCORE_MAP = {
  masterpiece_catalan_atlas_mansa_musa_1375: 'richard_and_john_unit_cover_score.mp3',
  masterpiece_bayeux_tapestry: 'anglo_saxon_norman_unit_cover_score.mp3',
  masterpiece_magna_carta_1215: 'richard_and_john_unit_cover_score.mp3',
  masterpiece_armada_portrait: 'eee_unit_cover_score.mp3',
  masterpiece_peake_elizabeth_procession: 'eee_unit_cover_score.mp3',
  masterpiece_loutherbourg_gravelines_1588: 'eee_unit_cover_score.mp3',
  masterpiece_charles_i_execution: 'sbe_unit_cover_score.mp3',
  masterpiece_kitchener_wants_you: 'gw1_unit_cover_score.mp3',
  masterpiece_werner_versailles_1871: 'gw1_unit_cover_score.mp3',
  masterpiece_versailles_1919: 'gw2_unit_cover_score.mp3',
  masterpiece_sargent_gassed: 'med_unit_cover_score.mp3',
  masterpiece_wright_air_pump: 'med_unit_cover_score.mp3',
  masterpiece_waaf_operations_room_duxford_1940: 'gw2_unit_cover_score.mp3',
  masterpiece_wolcott_belzoni_jim_crow_cinema_1939: 'aqa_america_opportunity_unit_cover_score.mp3',
  masterpiece_david_napoleon_alps_1801: 'gw1_unit_cover_score.mp3',
  masterpiece_kilburn_kennington_chartists_1848: 'iae_unit_cover_score.mp3',
  masterpiece_haydon_antislavery_1840: 'fbe_unit_cover_score.mp3',
  masterpiece_pentagon_flower_power_1967: 'aqaca_unit_cover_score.mp3',
};

function resolveScorePath(tourId) {
  if (process.argv.includes('--no-score')) return null;
  const idx = process.argv.indexOf('--score');
  if (idx !== -1 && process.argv[idx + 1]) {
    const raw = process.argv[idx + 1];
    const abs = path.isAbsolute(raw) ? raw : path.resolve(ROOT, raw);
    if (!fs.existsSync(abs)) throw new Error(`Missing --score file: ${abs}`);
    return abs;
  }
  const mapped = TOUR_SCORE_MAP[tourId];
  if (mapped) {
    const p = path.join(SCORES_DIR, mapped);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function preMixMasterAudio({ audioDiskPath, durationSec, totalDur, scorePath, outWavPath }) {
  if (!fs.existsSync(BRAND_INTRO_WAV)) throw new Error(`Missing brand asset: ${BRAND_INTRO_WAV}`);
  if (!fs.existsSync(BRAND_OUTRO_WAV)) throw new Error(`Missing brand asset: ${BRAND_OUTRO_WAV}`);

  const outroDelayMs = Math.round(Math.max(0, Number(durationSec) - 0.15) * 1000);
  const musFadeOut = Math.max(0.5, totalDur - 1.2).toFixed(3);
  const args = ['-y', '-loglevel', 'error', '-i', audioDiskPath, '-i', BRAND_INTRO_WAV, '-i', BRAND_OUTRO_WAV];

  let filter;
  if (scorePath) {
    args.push('-stream_loop', '-1', '-i', scorePath);
    filter =
      `[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=75,apad=whole_dur=${totalDur.toFixed(3)},atrim=0:${totalDur.toFixed(3)},asplit=2[vox][sc];` +
      `[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,lowpass=f=2400,equalizer=f=1800:t=q:w=1.0:g=-3,volume=0.22[s_intro];` +
      `[2:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,lowpass=f=2800,volume=0.42,adelay=${outroDelayMs}|${outroDelayMs}[s_outro];` +
      `[3:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,equalizer=f=1800:t=q:w=1.2:g=-4,atrim=0:${totalDur.toFixed(3)},volume='if(lt(t,2.0),0.04,0.11)':eval=frame,afade=t=in:st=1.4:d=0.8,afade=t=out:st=${musFadeOut}:d=1.1[bed_env];` +
      `[bed_env][sc]sidechaincompress=threshold=0.015:ratio=5:attack=15:release=300[bed_duck];` +
      `[vox][s_intro][s_outro][bed_duck]amix=inputs=4:duration=first:normalize=0,loudnorm=I=-14.5:TP=-1.2:LRA=11[out]`;
  } else {
    filter =
      `[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=75,apad=whole_dur=${totalDur.toFixed(3)},atrim=0:${totalDur.toFixed(3)}[vox];` +
      `[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,lowpass=f=2400,equalizer=f=1800:t=q:w=1.0:g=-3,volume=0.22[s_intro];` +
      `[2:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,lowpass=f=2800,volume=0.42,adelay=${outroDelayMs}|${outroDelayMs}[s_outro];` +
      `[vox][s_intro][s_outro]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14.5:TP=-1.2:LRA=11[out]`;
  }

  args.push('-filter_complex', filter, '-map', '[out]', '-t', totalDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outWavPath);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
}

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
  masterpiece_catalan_atlas_mansa_musa_1375: { xPct: 40, yPct: 35, zoom: 1.42, line1: 'WHY A FRENCH', line2: 'CROWN?' },
  masterpiece_waaf_operations_room_duxford_1940: { xPct: 58, yPct: 48, zoom: 1.32, line1: 'FOUR WOMEN IN', line2: 'WICKER CHAIRS' },
  masterpiece_wolcott_belzoni_jim_crow_cinema_1939: { xPct: 58, yPct: 54, zoom: 1.35, line1: 'LOOK UNDER', line2: 'THE STAIRS' },
  masterpiece_david_napoleon_alps_1801: { xPct: 52, yPct: 34, zoom: 1.38, line1: 'STALLION OR', line2: 'A MULE?' },
  masterpiece_kilburn_kennington_chartists_1848: { xPct: 38, yPct: 46, zoom: 1.45, line1: 'WHY IS THE 2', line2: 'BACKWARDS?' },
  masterpiece_haydon_antislavery_1840: { xPct: 48, yPct: 48, zoom: 1.35, line1: 'WHO WAS KEPT', line2: 'AT THE EDGE?' },
  masterpiece_pentagon_flower_power_1967: { xPct: 56, yPct: 48, zoom: 1.3, line1: 'WHO HELD', line2: 'THE CAMERA?' },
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
      ctx.fillText('historystep.co.uk', 64, H - 52);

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
  if (process.argv.includes('--thumb-only')) {
    await renderThumbnail({ tourId, tour, imgDataUrl, outThumbPath });
    return;
  }

  await renderThumbnail({ tourId, tour, imgDataUrl, outThumbPath });
  if (process.argv.includes('--thumb-only')) return;

  const totalVideoSec = INTRO_SEC + Number(tour.durationSec) + OUTRO_SEC;
  const totalFrames = Math.ceil(totalVideoSec * FPS);
  const scorePath = resolveScorePath(tourId);
  const tmpAudioWav = path.join(OUT_DIR, `_tmp_audio_${tourId}.wav`);

  console.log(
    `🎛️  Pre-mixing 48 kHz HistoryStep master audio (${scorePath ? path.basename(scorePath) : 'sonic logos only'}, -14.5 LUFS)...`
  );
  preMixMasterAudio({
    audioDiskPath,
    durationSec: tour.durationSec,
    totalDur: totalVideoSec,
    scorePath,
    outWavPath: tmpAudioWav,
  });

  console.log(
    `🎬 Rendering ${tourId} (${totalVideoSec.toFixed(1)}s, ${totalFrames} frames @ ${FPS}fps, 1920x1080, House Standard Sample D)...`
  );

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: findChromePath(),
  });

  try {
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
  const fitRatio = Math.min(W / natW, STAGE_H / natH);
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
    const maxDx = Math.max(0, (baseW * scale - W) / 2);
    const maxDy = Math.max(0, (baseH * scale - STAGE_H) / 2);
    return {
      scale,
      dx: Math.max(-maxDx, Math.min(maxDx, idealDx)),
      dy: Math.max(-maxDy, Math.min(maxDy, idealDy)),
    };
  }

  const beatCams = tour.beats.map(targetCam);

  function easeOutCubic(x) {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  }
  function easeInOutCubic(x) {
    const c = Math.max(0, Math.min(1, x));
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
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

  function drawC1Emblem(cx, cy, sizePx, stepRevealCount = 4, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const sc = sizePx / 192;
    ctx.translate(cx - sizePx / 2, cy - sizePx / 2);
    ctx.scale(sc, sc);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(28, 134); ctx.lineTo(28, 60);
    ctx.bezierCurveTo(52, 60, 76, 66, 92, 78);
    ctx.lineTo(92, 150);
    ctx.bezierCurveTo(76, 138, 52, 134, 28, 134);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(164, 134); ctx.lineTo(164, 60);
    ctx.bezierCurveTo(140, 60, 116, 66, 100, 78);
    ctx.lineTo(100, 150);
    ctx.bezierCurveTo(116, 138, 140, 134, 164, 134);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(148,163,184,0.58)';
    ctx.fillRect(42, 80, 34, 6);
    ctx.fillRect(42, 96, 28, 6);
    ctx.fillRect(42, 112, 20, 6);

    ctx.fillStyle = 'rgba(15,23,42,0.22)';
    ctx.fillRect(92, 78, 8, 72);

    const grad = ctx.createLinearGradient(62, 144, 156, 68);
    grad.addColorStop(0, '#d97706');
    grad.addColorStop(0.55, '#fbbf24');
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;

    const stepRects = [
      [62, 128, 40, 16],
      [86, 108, 40, 20],
      [110, 88, 40, 20],
      [134, 68, 22, 20],
    ];
    for (let i = 0; i < Math.min(4, stepRevealCount); i++) {
      const [x, y, w, h] = stepRects[i];
      ctx.fillRect(x, y, w, h);
    }
    if (stepRevealCount >= 2) ctx.fillRect(86, 124, 16, 20);
    if (stepRevealCount >= 3) ctx.fillRect(110, 104, 16, 20);
    if (stepRevealCount >= 4) ctx.fillRect(134, 84, 16, 20);
    ctx.restore();
  }

  function drawWordmark(x, y, px, align = 'left', alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'left';
    ctx.font = \`700 \${px}px Georgia, "Times New Roman", serif\`;
    const w1 = ctx.measureText('History').width;
    const w2 = ctx.measureText('Step').width;
    const startX = align === 'center' ? x - (w1 + w2) / 2 : x;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('History', startX, y);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('Step', startX + w1, y);
    ctx.restore();
  }

  function drawStoryFrame(storyT) {
    ctx.fillStyle = '#04060b';
    ctx.fillRect(0, 0, W, H);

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

    let camScale, camDx, camDy;
    const b1Start = tour.beats[1] ? Number(tour.beats[1].startSec) : 10;
    const placardHoldEnd = Math.min(4.6, b1Start * 0.65);
    const placardReturnEnd = Math.min(6.6, b1Start);
    if (beatIdx === 0 && beatCams[0].scale > 1.04 && storyT < placardReturnEnd) {
      const maxDx0 = Math.max(0, (baseW * beatCams[0].scale - W) / 2);
      const placardDx = Math.min(maxDx0, beatCams[0].dx + W * 0.22);
      const easeSpan = Math.max(0.5, placardReturnEnd - placardHoldEnd);
      const tReturn = storyT <= placardHoldEnd ? 0 : easeInOutCubic(Math.min(1, (storyT - placardHoldEnd) / easeSpan));
      camScale = beatCams[0].scale;
      camDx = placardDx + (beatCams[0].dx - placardDx) * tReturn;
      camDy = beatCams[0].dy;
    } else {
      camScale = prevCam.scale + (target.scale - prevCam.scale) * k;
      camDx = prevCam.dx + (target.dx - prevCam.dx) * k;
      camDy = prevCam.dy + (target.dy - prevCam.dy) * k;
    }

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

    // Left-to-right soft scrim only while Museum Placard is visible (0.0..5.25s)
    if (storyT <= 5.25) {
      const scrimIn = Math.min(1, storyT / 0.35);
      const scrimOut = storyT > 4.65 ? Math.max(0, (5.25 - storyT) / 0.6) : 1;
      const sa = scrimIn * scrimOut;
      const g = ctx.createLinearGradient(0, 0, W * 0.60, 0);
      g.addColorStop(0, \`rgba(4, 6, 11, \${0.84 * sa})\`);
      g.addColorStop(0.65, \`rgba(4, 6, 11, \${0.52 * sa})\`);
      g.addColorStop(1, 'rgba(4, 6, 11, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, STAGE_TOP, W * 0.62, STAGE_H);
    }
    ctx.restore();

    // Top Header Bar
    ctx.fillStyle = 'rgba(4, 6, 11, 0.94)';
    ctx.fillRect(0, 0, W, STAGE_TOP);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 24px Georgia, "Times New Roman", serif';
    ctx.fillText(tour.title, 48, 40);
    const titleW = ctx.measureText(tour.title).width;
    const eyAvail = (W - 240) - (48 + titleW + 18);
    if (eyAvail > 120 && tour.eyebrow) {
      let eyPx = 20;
      let eyStr = '•  ' + tour.eyebrow;
      ctx.font = \`500 \${eyPx}px Inter, "Segoe UI", sans-serif\`;
      while (eyPx > 15 && ctx.measureText(eyStr).width > eyAvail) {
        eyPx -= 1;
        ctx.font = \`500 \${eyPx}px Inter, "Segoe UI", sans-serif\`;
      }
      if (ctx.measureText(eyStr).width > eyAvail) {
        while (eyStr.length > 6 && ctx.measureText(eyStr + '…').width > eyAvail) eyStr = eyStr.slice(0, -1);
        eyStr = eyStr.trimEnd() + '…';
      }
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(eyStr, 48 + titleW + 18, 40);
    }

    // Subtle Persistent Top-Right Brand Mark once Museum Placard fades (4.8s+)
    const topRightBrandAlpha = storyT > 4.8 ? Math.min(0.85, (storyT - 4.8) / 0.6 * 0.85) : 0;
    if (topRightBrandAlpha > 0.02) {
      drawC1Emblem(W - 196, 32, 42, 4, topRightBrandAlpha);
      drawWordmark(W - 168, 40, 24, 'left', topRightBrandAlpha);
    }

    // PROUD IN-SCENE MUSEUM PLACARD (0.12s -> 5.15s)
    if (storyT >= 0.12 && storyT <= 5.15) {
      const pIn = easeOutCubic((storyT - 0.12) / 0.42);
      const pOut = storyT > 4.6 ? Math.max(0, (5.15 - storyT) / 0.55) : 1;
      const alpha = pIn * pOut;
      const px = 56 - (1 - pIn) * 44;
      const py = 128;
      const pw = 768;
      const ph = 316;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(9, 15, 30, 0.92)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(px, py + 18, 8, ph - 36, 4);
      ctx.fill();

      let stepsLit = 1;
      if (storyT >= 0.42) stepsLit = 2;
      if (storyT >= 0.72) stepsLit = 3;
      if (storyT >= 1.02) stepsLit = 4;
      drawC1Emblem(px + 86, py + 84, 102, stepsLit, alpha);
      drawWordmark(px + 152, py + 84, 44, 'left', alpha);

      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px + 152, py + 102, 168, 30, 15);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '800 14px Inter, "Segoe UI", sans-serif';
      ctx.fillText('THE GALLERY', px + 236, py + 122);

      const divGrad = ctx.createLinearGradient(px + 38, 0, px + pw - 38, 0);
      divGrad.addColorStop(0, 'rgba(251,191,36,0.65)');
      divGrad.addColorStop(1, 'rgba(251,191,36,0.08)');
      ctx.fillStyle = divGrad;
      ctx.fillRect(px + 38, py + 156, pw - 76, 2);

      // Auto-fitted Source Title + Artist/Date inside 692px inner width
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      let cardTitlePx = 40;
      ctx.font = \`600 \${cardTitlePx}px Georgia, "Times New Roman", serif\`;
      while (cardTitlePx > 26 && ctx.measureText(tour.title).width > pw - 76) {
        cardTitlePx -= 2;
        ctx.font = \`600 \${cardTitlePx}px Georgia, "Times New Roman", serif\`;
      }
      ctx.fillText(tour.title, px + 38, py + 220);

      let cardEyPx = 24;
      const eyText = tour.eyebrow || '';
      ctx.font = \`500 \${cardEyPx}px Inter, "Segoe UI", sans-serif\`;
      while (cardEyPx > 18 && ctx.measureText(eyText).width > pw - 76) {
        cardEyPx -= 1;
        ctx.font = \`500 \${cardEyPx}px Inter, "Segoe UI", sans-serif\`;
      }
      ctx.fillStyle = '#fde68a';
      ctx.fillText(eyText, px + 38, py + 266);

      ctx.restore();
    }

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
  }

  function drawCleanEndScreen(localT, crossAlpha = 1) {
    const fade = crossAlpha;
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#04060b');
    bgGrad.addColorStop(0.55, '#0b1530');
    bgGrad.addColorStop(1, '#091020');
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.08 * fade;
    ctx.drawImage(img, (W - baseW * 1.1) / 2, (H - baseH * 1.1) / 2, baseW * 1.1, baseH * 1.1);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    drawC1Emblem(194, 210, 134, 4, fade);
    drawWordmark(282, 214, 62, 'left', fade);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 18px Inter, "Segoe UI", sans-serif';
    ctx.fillText('LOOK CLOSER. EVERY SOURCE HIDES AN ARGUMENT.', 282, 250);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 36px Georgia, "Times New Roman", serif';
    ctx.fillText('Explore free interactive tours,', 126, 376);
    ctx.fillText('source quizzes & workbooks:', 126, 424);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 34px Inter, "Segoe UI", sans-serif';
    ctx.fillText('historystep.co.uk', 126, 484);

    const subCx = 276;
    const subCy = 720;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(subCx, subCy, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 20px Georgia, "Times New Roman", serif';
    ctx.fillText('Subscribe', subCx, subCy + 6);

    const cardX = 950;
    const cardY = 264;
    const cardW = 820;
    const cardH = 461;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 20px Inter, "Segoe UI", sans-serif';
    ctx.fillText('▶  UP NEXT ON HISTORYSTEP', cardX, cardY - 22);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 32px Georgia, "Times New Roman", serif';
    ctx.fillText('Continue Exploring The Gallery →', cardX + cardW / 2, cardY + cardH / 2 + 8);
    ctx.restore();
  }

  function drawFrame(globalTime) {
    const storyT = Math.max(0, globalTime - introSec);
    if (storyT <= tour.durationSec) {
      drawStoryFrame(storyT);
    } else {
      const outT = storyT - tour.durationSec;
      const crossAlpha = outT < 0.65 ? easeInOutCubic(outT / 0.65) : 1;
      if (crossAlpha < 1) {
        drawStoryFrame(tour.durationSec);
      }
      drawCleanEndScreen(outT, crossAlpha);
    }
    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  }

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
        '-i',
        tmpAudioWav,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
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
        '-ar',
        '48000',
        '-ac',
        '2',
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
  } finally {
    await browser.close();
    if (fs.existsSync(tmpAudioWav)) fs.unlinkSync(tmpAudioWav);
  }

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
