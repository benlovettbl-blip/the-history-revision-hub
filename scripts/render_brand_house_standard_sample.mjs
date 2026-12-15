#!/usr/bin/env node
/**
 * scripts/render_brand_house_standard_sample.mjs
 *
 * Renders the single perfected "HistoryStep House Standard" audition reel:
 *   exports/youtube/_brand_audition/Sample_D_HistoryStep_House_Standard.mp4
 *
 * Synthesizes Great Art Explained / Smarthistory / BBC Ideas research:
 *   - 0:00 Cold Open directly on moving Catalan Atlas + female historian hook
 *   - 0.20s-5.00s (4.8s hold!) Left-anchored 760x300 Museum Placard:
 *       Proud HistoryStep C1 Book + 4 Step-Illuminated Gold Steps emblem (96px),
 *       bold HistoryStep wordmark + THE GALLERY pill, crisp full source title, artist & date
 *       (camera framed cleanly on the right so Mansa Musa's face, crown, orb & sceptre never get covered!)
 *   - Subtle top-right persistent HistoryStep watermark once placard fades out
 *   - Sonic_1_Felt_Piano_Cello (gentle, warm, never overwhelming dialogue) + subtle medieval bed
 *   - Clean 8.5s production-ready YouTube End-Screen Canvas (no debug labels) + Sonic 1 Outro Resolve
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'exports', 'youtube', '_brand_audition');
const SONIC_DIR = path.join(OUT_DIR, 'sonic_logos');
const TMP_DIR = path.join(OUT_DIR, '_tmp_d');
const TOUR_JSON_PATH = path.join(ROOT, 'public', 'data', 'source_tours', 'masterpiece_gallery.json');
const SCORE_MP3 = path.join(ROOT, 'public', 'audio', 'source_tours', 'richard_and_john_unit_cover_score.mp3');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

const W = 1920;
const H = 1080;
const FPS = 30;

function findChromePath() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const p of candidates) if (fs.existsSync(p)) return p;
  throw new Error('Could not find Chrome or Edge executable.');
}

function getDur(p) {
  return parseFloat(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', p],
      { encoding: 'utf8' }
    ).trim()
  );
}

async function main() {
  const doc = JSON.parse(fs.readFileSync(TOUR_JSON_PATH, 'utf8'));
  const tour = doc.tours.masterpiece_catalan_atlas_mansa_musa_1375;
  if (!tour) throw new Error('Missing Mansa Musa tour');

  const imgPath = path.join(ROOT, 'public', tour.image.replace(/^\/+/, ''));
  const voxPath = path.join(ROOT, 'public', tour.audio.replace(/^\/+/, ''));
  const introSonicWav = path.join(SONIC_DIR, 'Sonic_1_Felt_Piano_Cello_INTRO.wav');
  const outroSonicWav = path.join(SONIC_DIR, 'Sonic_1_Felt_Piano_Cello_OUTRO.wav');
  const imgDataUrl = `data:image/jpeg;base64,${fs.readFileSync(imgPath).toString('base64')}`;

  // Timeline: Opening (0..11.8s) -> Bridge (0.85s) -> Closing Pull-Back (4.2s) -> Clean 8.5s End Screen
  const OPEN_VOX_DUR = 11.8;
  const BRIDGE_DUR = 0.85;
  const CLOSE_VOX_DUR = 4.2;
  const ENDSCREEN_DUR = 8.5;

  const tBridgeStart = OPEN_VOX_DUR;
  const tCloseVoxStart = tBridgeStart + BRIDGE_DUR;
  const tEndScreenStart = tCloseVoxStart + CLOSE_VOX_DUR;
  const totalDur = tEndScreenStart + ENDSCREEN_DUR;
  const totalFrames = Math.round(totalDur * FPS);

  console.log(`\n🎬 Building Sample_D_HistoryStep_House_Standard (dur=${totalDur.toFixed(2)}s, ${totalFrames} frames)...`);

  // 1. Audio Master (48 kHz stereo, -14.5 LUFS)
  const voxTotal = getDur(voxPath);
  const closeSliceStart = Math.max(0, voxTotal - CLOSE_VOX_DUR);

  const openVoxWav = path.join(TMP_DIR, 'd_openvox.wav');
  const closeVoxWav = path.join(TMP_DIR, 'd_closevox.wav');
  const fullVoxWav = path.join(TMP_DIR, 'd_fullvox.wav');
  const finalAudioWav = path.join(TMP_DIR, 'd_audio.wav');

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', voxPath,
    '-t', OPEN_VOX_DUR.toFixed(3), '-af', 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=75',
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', openVoxWav,
  ]);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-ss', closeSliceStart.toFixed(3), '-i', voxPath,
    '-t', CLOSE_VOX_DUR.toFixed(3), '-af', 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=75,afade=t=in:st=0:d=0.06',
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', closeVoxWav,
  ]);

  const closeDelayMs = Math.round(tCloseVoxStart * 1000);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', openVoxWav, '-i', closeVoxWav,
    '-filter_complex',
    `[1:a]adelay=${closeDelayMs}|${closeDelayMs}[cl];` +
      `[0:a][cl]amix=inputs=2:normalize=0,apad=whole_dur=${totalDur.toFixed(3)},atrim=0:${totalDur.toFixed(3)}[fullvox]`,
    '-map', '[fullvox]', '-t', totalDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', fullVoxWav,
  ]);

  const outroSonicDelayMs = Math.round((tEndScreenStart - 0.15) * 1000);
  const musFadeOut = (totalDur - 1.2).toFixed(3);
  const bedEnv = `if(between(t,${tBridgeStart.toFixed(3)},${tCloseVoxStart.toFixed(3)}),0.01,if(lt(t,2.0),0.04,0.11))`;

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', fullVoxWav,
    '-i', introSonicWav,
    '-i', outroSonicWav,
    '-stream_loop', '-1', '-i', SCORE_MP3,
    '-filter_complex',
    `[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asplit=2[vox][sc];` +
      `[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,lowpass=f=2400,equalizer=f=1800:t=q:w=1.0:g=-3,volume=0.22[s_intro];` +
      `[2:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,lowpass=f=2800,volume=0.42,adelay=${outroSonicDelayMs}|${outroSonicDelayMs}[s_outro];` +
      `[3:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,equalizer=f=1800:t=q:w=1.2:g=-4,atrim=0:${totalDur.toFixed(3)},volume='${bedEnv}':eval=frame,afade=t=in:st=1.4:d=0.8,afade=t=out:st=${musFadeOut}:d=1.1[bed_env];` +
      `[bed_env][sc]sidechaincompress=threshold=0.015:ratio=5:attack=15:release=300[bed_duck];` +
      `[vox][s_intro][s_outro][bed_duck]amix=inputs=4:duration=first:normalize=0,loudnorm=I=-14.5:TP=-1.2:LRA=11[out]`,
    '-map', '[out]', '-t', totalDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', finalAudioWav,
  ]);

  // 2. Render Video Frames
  const browser = await puppeteer.launch({ headless: 'new', executablePath: findChromePath() });
  const outMp4 = path.join(OUT_DIR, 'Sample_D_HistoryStep_House_Standard.mp4');

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:#04060b;overflow:hidden;"><canvas id="c" width="${W}" height="${H}"></canvas></body></html>`);

    await page.evaluate(
      async (cfg) => {
        const { tour, imgDataUrl, tBridgeStart, tCloseVoxStart, tEndScreenStart } = cfg;
        const canvas = document.getElementById('c');
        const ctx = canvas.getContext('2d');
        const W = 1920, H = 1080;
        const STAGE_TOP = 64;
        const MATTE_TOP = 924;
        const STAGE_H = MATTE_TOP - STAGE_TOP;

        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = imgDataUrl; });

        const baseScale = Math.min(W / img.naturalWidth, STAGE_H / img.naturalHeight);
        const baseW = img.naturalWidth * baseScale;
        const baseH = img.naturalHeight * baseScale;

        function easeOutCubic(x) {
          const c = Math.max(0, Math.min(1, x));
          return 1 - Math.pow(1 - c, 3);
        }
        function easeInOutCubic(x) {
          const c = Math.max(0, Math.min(1, x));
          return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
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
          ctx.font = `700 ${px}px Georgia, "Times New Roman", serif`;
          const w1 = ctx.measureText('History').width;
          const w2 = ctx.measureText('Step').width;
          const startX = align === 'center' ? x - (w1 + w2) / 2 : x;
          ctx.fillStyle = '#ffffff';
          ctx.fillText('History', startX, y);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText('Step', startX + w1, y);
          ctx.restore();
        }

        function drawStory(storyT, isClosing) {
          ctx.fillStyle = '#04060b';
          ctx.fillRect(0, 0, W, H);

          // Camera geometry:
          // 0.00..5.00s: originX near 24%, scale 1.98 (clamped left edge so gold orb, face, crown & sceptre sit cleanly RIGHT of the left Museum Placard!)
          // 5.00..9.76s: glides smoothly onto crown/sceptre center (originX 55->60, scale 2.04)
          // Closing (isClosing): smooth direct rect pull-back to full centered sheet (zero horizontal clamp-snap)
          let dw, dh, drawX, drawY;
          if (isClosing) {
            const k = easeInOutCubic(Math.min(1, storyT / 3.6));
            const startW = baseW * 1.92;
            const startH = baseH * 1.92;
            let startX = W * 0.5 - (54 / 100) * startW;
            let startY = STAGE_TOP + STAGE_H * 0.5 - (36 / 100) * startH;
            startX = startW > W ? Math.min(0, Math.max(W - startW, startX)) : (W - startW) / 2;
            startY = startH > STAGE_H ? Math.min(STAGE_TOP, Math.max(STAGE_TOP + STAGE_H - startH, startY)) : STAGE_TOP + (STAGE_H - startH) / 2;

            const endW = baseW;
            const endH = baseH;
            const endX = (W - baseW) / 2;
            const endY = STAGE_TOP + (STAGE_H - baseH) / 2;

            dw = startW + (endW - startW) * k;
            dh = startH + (endH - startH) * k;
            drawX = startX + (endX - startX) * k;
            drawY = startY + (endY - startY) * k;
          } else {
            let scale, ox, oy;
            if (storyT < 4.6) {
              const k = storyT / 4.6;
              scale = 1.96 + 0.05 * k;
              ox = 22;
              oy = 29;
            } else if (storyT < 9.76) {
              const k = easeInOutCubic((storyT - 4.6) / 4.2);
              scale = 2.01 + 0.05 * k;
              ox = 22 + (58 - 22) * k;
              oy = 29 + (31 - 29) * k;
            } else {
              const k = easeInOutCubic((storyT - 9.76) / 1.5);
              scale = 2.06 + 0.06 * k;
              ox = 58 + (62 - 58) * k;
              oy = 31 + (26 - 31) * k;
            }

            dw = baseW * scale;
            dh = baseH * scale;
            drawX = W * 0.5 - (ox / 100) * dw;
            drawY = STAGE_TOP + STAGE_H * 0.5 - (oy / 100) * dh;
            drawX = dw > W ? Math.min(0, Math.max(W - dw, drawX)) : (W - dw) / 2;
            drawY = dh > STAGE_H ? Math.min(STAGE_TOP, Math.max(STAGE_TOP + STAGE_H - dh, drawY)) : STAGE_TOP + (STAGE_H - dh) / 2;
          }

          ctx.save();
          ctx.beginPath();
          ctx.rect(0, STAGE_TOP, W, STAGE_H);
          ctx.clip();
          ctx.drawImage(img, drawX, drawY, dw, dh);

          // Left-to-right soft scrim only while Museum Placard is visible (0.0..5.2s)
          if (!isClosing && storyT <= 5.25) {
            const scrimIn = Math.min(1, storyT / 0.35);
            const scrimOut = storyT > 4.65 ? Math.max(0, (5.25 - storyT) / 0.6) : 1;
            const sa = scrimIn * scrimOut;
            const g = ctx.createLinearGradient(0, 0, W * 0.60, 0);
            g.addColorStop(0, `rgba(4, 6, 11, ${0.84 * sa})`);
            g.addColorStop(0.65, `rgba(4, 6, 11, ${0.52 * sa})`);
            g.addColorStop(1, 'rgba(4, 6, 11, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, STAGE_TOP, W * 0.62, STAGE_H);
          }
          ctx.restore();

          // Top Header Bar
          ctx.fillStyle = 'rgba(4,6,11,0.94)';
          ctx.fillRect(0, 0, W, STAGE_TOP);
          ctx.textAlign = 'left';
          ctx.fillStyle = '#f8fafc';
          ctx.font = '600 24px Georgia, "Times New Roman", serif';
          ctx.fillText(tour.title, 48, 40);
          const tw = ctx.measureText(tour.title).width;
          ctx.fillStyle = '#94a3b8';
          ctx.font = '500 20px Inter, "Segoe UI", sans-serif';
          ctx.fillText('•  ' + tour.eyebrow, 48 + tw + 18, 40);

          // Subtle Persistent Top-Right Brand Mark once Museum Placard fades (5.0s+)
          const topRightBrandAlpha = isClosing ? 0.85 : storyT > 4.8 ? Math.min(0.85, (storyT - 4.8) / 0.6) : 0;
          if (topRightBrandAlpha > 0.02) {
            drawC1Emblem(W - 196, 32, 42, 4, topRightBrandAlpha);
            drawWordmark(W - 168, 40, 24, 'left', topRightBrandAlpha);
          }

          // PROUD IN-SCENE MUSEUM PLACARD (0.15s -> 5.05s, 4.9s visible!)
          if (!isClosing && storyT >= 0.12 && storyT <= 5.15) {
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

            // Left gold accent bar
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.roundRect(px, py + 18, 8, ph - 36, 4);
            ctx.fill();

            // Step-illuminated C1 Emblem synced to Sonic 1 (D4, E4, F#4, A4 at 0.12, 0.42, 0.72, 1.02s)
            let stepsLit = 1;
            if (storyT >= 0.42) stepsLit = 2;
            if (storyT >= 0.72) stepsLit = 3;
            if (storyT >= 1.02) stepsLit = 4;
            drawC1Emblem(px + 86, py + 84, 102, stepsLit, alpha);

            // Brand wordmark + THE GALLERY pill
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

            // Hairline gold divider
            const divGrad = ctx.createLinearGradient(px + 38, 0, px + pw - 38, 0);
            divGrad.addColorStop(0, 'rgba(251,191,36,0.65)');
            divGrad.addColorStop(1, 'rgba(251,191,36,0.08)');
            ctx.fillStyle = divGrad;
            ctx.fillRect(px + 38, py + 156, pw - 76, 2);

            // Clear Source Title + Artist/Date (held for nearly 5 seconds!)
            ctx.textAlign = 'left';
            ctx.fillStyle = '#f8fafc';
            ctx.font = '600 40px Georgia, "Times New Roman", serif';
            ctx.fillText(tour.title, px + 38, py + 220);

            ctx.fillStyle = '#fde68a';
            ctx.font = '500 24px Inter, "Segoe UI", sans-serif';
            ctx.fillText(tour.eyebrow, px + 38, py + 266);

            ctx.restore();
          }

          // Letterbox Matte Captions
          ctx.fillStyle = '#04060b';
          ctx.fillRect(0, MATTE_TOP, W, H - MATTE_TOP);
          ctx.textAlign = 'center';
          let spk = 'Painter’s Eye';
          let isMale = false;
          let sub = 'Wait a minute — look closely at what this West African emperor is holding.';
          if (isClosing) {
            spk = 'Historian';
            isMale = true;
            sub = 'More than a century before Atlantic ships, Mali stood at the summit of wealth and respect.';
          } else if (storyT >= 9.76) {
            spk = 'Historian';
            isMale = true;
            sub = 'It really is! Abraham Cresques painted this in Majorca around 1375.';
          } else if (storyT >= 5.2) {
            sub = 'Is this Muslim emperor holding a French fleur-de-lis sceptre?';
          }
          ctx.fillStyle = isMale ? '#38bdf8' : '#fbbf24';
          ctx.font = '800 18px Inter, "Segoe UI", sans-serif';
          ctx.fillText('● ' + spk.toUpperCase(), W / 2, MATTE_TOP + 34);
          ctx.fillStyle = '#f1f5f9';
          ctx.font = '500 31px Inter, "Segoe UI", sans-serif';
          ctx.fillText(sub, W / 2, MATTE_TOP + 84);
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

          // Left Column: Brand + Website + Clean Subscribe Landing Ring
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

          // Clean understated Subscribe ring (YouTube hovers circular Subscribe button right here)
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

          // Right Column: Clean 16:9 UP NEXT Card Frame (YouTube docks clickable Video element directly inside)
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

        window.__DRAW_SAMPLE_D__ = (t) => {
          if (t < tBridgeStart) {
            drawStory(t, false);
          } else if (t < tCloseVoxStart) {
            ctx.fillStyle = '#090e1c';
            ctx.fillRect(0, 0, W, H);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fbbf24';
            ctx.font = '700 28px Inter, "Segoe UI", sans-serif';
            ctx.fillText('… SKIPPING TO CLOSING 12 SECONDS (END-SCREEN TEST) …', W / 2, H / 2);
          } else if (t < tEndScreenStart) {
            drawStory(t - tCloseVoxStart, true);
          } else {
            const localT = t - tEndScreenStart;
            const crossAlpha = localT < 0.65 ? easeInOutCubic(localT / 0.65) : 1;
            if (crossAlpha < 1) {
              drawStory(tEndScreenStart - tCloseVoxStart, true);
            }
            drawCleanEndScreen(localT, crossAlpha);
          }
          return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
        };
      },
      { tour, imgDataUrl, tBridgeStart, tCloseVoxStart, tEndScreenStart }
    );

    const ff = spawn(
      'ffmpeg',
      [
        '-y', '-framerate', String(FPS),
        '-f', 'image2pipe', '-vcodec', 'mjpeg', '-i', '-',
        '-i', finalAudioWav,
        '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'fast',
        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
        '-t', totalDur.toFixed(2), '-movflags', '+faststart',
        outMp4,
      ],
      { stdio: ['pipe', 'inherit', 'pipe'] }
    );

    let ffErr = '';
    ff.stderr.on('data', (d) => { ffErr += d.toString(); });
    const ffDone = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(ffErr.slice(-400))))));

    for (let f = 0; f < totalFrames; f++) {
      const b64 = await page.evaluate((t) => window.__DRAW_SAMPLE_D__(t), f / FPS);
      const buf = Buffer.from(b64, 'base64');
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await ffDone;
    await page.close();
  } finally {
    await browser.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }

  const mb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Sample D complete -> ${path.relative(ROOT, outMp4)} (${mb} MB, ${totalDur.toFixed(1)}s)`);
}

main().catch((err) => {
  console.error('❌ Sample D failed:', err.message || err);
  process.exit(1);
});
