#!/usr/bin/env node
/**
 * scripts/render_brand_audition_samples.mjs
 *
 * Builds 3 playable ~25s HistoryStep 1080p Audition Reels for the Catalan Atlas (Mansa Musa)
 * demonstrating the 3 documentary intro/outro + sonic-logo combinations:
 *   - Sample_A_ColdOpen_CornerStamp.mp4   (0:00 Cold Open + Animated Corner Stamp + Sonic 1 Felt Piano/Cello)
 *   - Sample_B_Prestige_1_5s_LogoStamp.mp4 (1.8s Step-Illuminated Book/Steps Stamp + Sonic 2 Harp/Strings)
 *   - Sample_C_ColdHook_MidTitleReveal.mp4 (0:00 Hook -> 1.8s Mid-Title Reveal + Sonic 3 Marimba/Chime)
 *
 * Outputs into: exports/youtube/_brand_audition/
 * Leaves all production scripts and the Mansa Musa master MP4 untouched.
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
const TMP_DIR = path.join(OUT_DIR, '_tmp');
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

async function renderSample({
  sampleId,
  mode, // 'A' | 'B' | 'C'
  sonicStem,
  tour,
  imgDataUrl,
  voxAudioPath,
  browser,
}) {
  const introSonicWav = path.join(SONIC_DIR, `${sonicStem}_INTRO.wav`);
  const outroSonicWav = path.join(SONIC_DIR, `${sonicStem}_OUTRO.wav`);
  if (!fs.existsSync(introSonicWav) || !fs.existsSync(outroSonicWav)) {
    throw new Error(`Missing sonic wavs for ${sonicStem}`);
  }

  // Exact timeline geometry per sample
  const STAMP_DUR = 1.8;
  const HOOK_OPEN_DUR = 9.76; // Beat 0 verbatim
  const REPLY_TAIL = mode === 'C' ? 2.74 : mode === 'A' ? 2.24 : 1.0; // Total opening segment
  const OPEN_VOX_DUR = mode === 'C' ? HOOK_OPEN_DUR + REPLY_TAIL : HOOK_OPEN_DUR + 1.8;
  const BRIDGE_DUR = 0.9;
  const CLOSE_VOX_DUR = 4.2; // Last 4.2s of tour
  const ENDSCREEN_DUR = 8.5;

  const tStampStart = mode === 'B' ? 0.0 : mode === 'C' ? HOOK_OPEN_DUR : -1;
  const tOpenStart = mode === 'B' ? STAMP_DUR : 0.0;
  const openDuration = mode === 'A' ? OPEN_VOX_DUR : mode === 'B' ? STAMP_DUR + OPEN_VOX_DUR : OPEN_VOX_DUR + STAMP_DUR;
  const tBridgeStart = openDuration;
  const tCloseVoxStart = tBridgeStart + BRIDGE_DUR;
  const tEndScreenStart = tCloseVoxStart + CLOSE_VOX_DUR;
  const totalDur = tEndScreenStart + ENDSCREEN_DUR;
  const totalFrames = Math.round(totalDur * FPS);

  console.log(`\n🎬 Building ${sampleId} (mode=${mode}, dur=${totalDur.toFixed(2)}s, ${totalFrames} frames)...`);

  // 1. Build Audio Track via FFmpeg
  const voxTotal = getDur(voxAudioPath);
  const closeSliceStart = Math.max(0, voxTotal - CLOSE_VOX_DUR);

  const openVoxWav = path.join(TMP_DIR, `${sampleId}_openvox.wav`);
  const closeVoxWav = path.join(TMP_DIR, `${sampleId}_closevox.wav`);
  const fullVoxWav = path.join(TMP_DIR, `${sampleId}_fullvox.wav`);
  const finalAudioWav = path.join(TMP_DIR, `${sampleId}_audio.wav`);

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', voxAudioPath,
    '-t', OPEN_VOX_DUR.toFixed(3), '-af', 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=75',
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', openVoxWav,
  ]);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-ss', closeSliceStart.toFixed(3), '-i', voxAudioPath,
    '-t', CLOSE_VOX_DUR.toFixed(3), '-af', 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=75,afade=t=in:st=0:d=0.06',
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', closeVoxWav,
  ]);

  // Place opening speech & closing speech at exact frame timestamps
  const openVoxDelayMs = mode === 'B' ? Math.round(STAMP_DUR * 1000) : 0;
  let openVoxFilter;
  if (mode === 'C') {
    // Split Beat 0 (0..9.76s) then stamp (1.8s silence gap) then reply tail
    openVoxFilter =
      `[0:a]asplit=2[o1][o2];` +
      `[o1]atrim=0:${HOOK_OPEN_DUR.toFixed(3)},asetpts=PTS-STARTPTS[oa];` +
      `[o2]atrim=${HOOK_OPEN_DUR.toFixed(3)}:${OPEN_VOX_DUR.toFixed(3)},asetpts=PTS-STARTPTS,adelay=${Math.round((HOOK_OPEN_DUR + STAMP_DUR) * 1000)}|${Math.round((HOOK_OPEN_DUR + STAMP_DUR) * 1000)}[ob];` +
      `[oa][ob]amix=inputs=2:normalize=0[op_done]`;
  } else {
    openVoxFilter = `[0:a]adelay=${openVoxDelayMs}|${openVoxDelayMs}[op_done]`;
  }

  const closeVoxDelayMs = Math.round(tCloseVoxStart * 1000);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', openVoxWav, '-i', closeVoxWav,
    '-filter_complex',
    `${openVoxFilter};` +
      `[1:a]adelay=${closeVoxDelayMs}|${closeVoxDelayMs}[cl_done];` +
      `[op_done][cl_done]amix=inputs=2:normalize=0,apad=whole_dur=${totalDur.toFixed(3)},atrim=0:${totalDur.toFixed(3)}[fullvox]`,
    '-map', '[fullvox]', '-t', totalDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', fullVoxWav,
  ]);

  // Mix: Voice + Intro Sonic Logo + Outro Sonic Logo + subtle medieval bed (silent across the 0.9s bridge)
  const introSonicDelayMs = mode === 'C' ? Math.round(HOOK_OPEN_DUR * 1000) : 0;
  const outroSonicDelayMs = Math.round((tEndScreenStart - 0.15) * 1000);
  const introGain = mode === 'A' ? 0.42 : 0.72; // Sample A tucks gently under opening voice; B & C play prominently on title stamp
  const musFadeOut = (totalDur - 1.2).toFixed(3);
  const bridgeFade = `if(between(t,${tBridgeStart.toFixed(3)},${tCloseVoxStart.toFixed(3)}),0.01,0.11)`;

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', fullVoxWav,
    '-i', introSonicWav,
    '-i', outroSonicWav,
    '-stream_loop', '-1', '-i', SCORE_MP3,
    '-filter_complex',
    `[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asplit=2[vox][sc];` +
      `[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=${introGain},adelay=${introSonicDelayMs}|${introSonicDelayMs}[s_intro];` +
      `[2:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,volume=0.82,adelay=${outroSonicDelayMs}|${outroSonicDelayMs}[s_outro];` +
      `[3:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,equalizer=f=1800:t=q:w=1.2:g=-4,atrim=0:${totalDur.toFixed(3)},volume='${bridgeFade}':eval=frame,afade=t=in:st=0:d=0.4,afade=t=out:st=${musFadeOut}:d=1.1[bed_env];` +
      `[bed_env][sc]sidechaincompress=threshold=0.015:ratio=5:attack=15:release=300[bed_duck];` +
      `[vox][s_intro][s_outro][bed_duck]amix=inputs=4:duration=first:normalize=0,loudnorm=I=-14.5:TP=-1.2:LRA=11[out]`,
    '-map', '[out]', '-t', totalDur.toFixed(3), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', finalAudioWav,
  ]);

  // 2. Render Video Frames via Puppeteer -> FFmpeg
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#04060b;overflow:hidden;"><canvas id="c" width="${W}" height="${H}"></canvas></body></html>`);

  await page.evaluate(
    async (cfg) => {
      const { tour, imgDataUrl, mode, timings } = cfg;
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

      function camFor(beat) {
        const s = beat.scale || 1;
        if (beat.isPullBack || s <= 1.02) return { scale: 1, dx: 0, dy: 0 };
        return {
          scale: s,
          dx: ((50 - beat.originX) / 100) * baseW * s * 0.55,
          dy: ((50 - beat.originY) / 100) * baseH * s * 0.55,
        };
      }

      // Vector helper: Official HistoryStep C1 Open Book + 4 Animated Gold Steps
      function drawC1Emblem(cx, cy, sizePx, stepRevealCount = 4, alpha = 1) {
        ctx.save();
        ctx.globalAlpha = alpha;
        const sc = sizePx / 192;
        ctx.translate(cx - sizePx / 2, cy - sizePx / 2);
        ctx.scale(sc, sc);

        // Book Left & Right pages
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

        // Text lines on left page
        ctx.fillStyle = 'rgba(148,163,184,0.58)';
        ctx.fillRect(42, 80, 34, 6);
        ctx.fillRect(42, 96, 28, 6);
        ctx.fillRect(42, 112, 20, 6);

        // Spine shadow
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.fillRect(92, 78, 8, 72);

        // 4 Ascending Gold Steps (drawn progressively 1..4 for sonic sync!)
        const grad = ctx.createLinearGradient(62, 144, 156, 68);
        grad.addColorStop(0, '#d97706');
        grad.addColorStop(0.55, '#fbbf24');
        grad.addColorStop(1, '#fef08a');
        ctx.fillStyle = grad;

        // Step polygons matching the 4 rising steps
        const stepRects = [
          [62, 128, 40, 16],   // Step 1
          [86, 108, 40, 20],   // Step 2
          [110, 88, 40, 20],   // Step 3
          [134, 68, 22, 20],   // Step 4
        ];
        for (let i = 0; i < Math.min(4, stepRevealCount); i++) {
          const [x, y, w, h] = stepRects[i];
          ctx.fillRect(x, y, w, h);
        }
        // Connect riser strips
        if (stepRevealCount >= 2) ctx.fillRect(86, 124, 16, 20);
        if (stepRevealCount >= 3) ctx.fillRect(110, 104, 16, 20);
        if (stepRevealCount >= 4) ctx.fillRect(134, 84, 16, 20);

        ctx.restore();
      }

      function drawWordmark(x, y, px = 56, align = 'left', alpha = 1) {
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

      function drawStoryFrame(storyTime, subtitleText, speakerLabel, isMale, badgeOverlayAlpha = 0, badgeProgress = 0) {
        ctx.fillStyle = '#04060b';
        ctx.fillRect(0, 0, W, H);

        // Determine camera pan/zoom smoothly across Mansa Musa
        const b0 = camFor(tour.beats[0]);
        const b1 = camFor(tour.beats[1]);
        const bPull = { scale: 1.0, dx: 0, dy: 0 };
        let cam;
        if (storyTime < 9.76) {
          const k = Math.min(1, storyTime / 9.76);
          cam = { scale: b0.scale + 0.14 * k, dx: b0.dx, dy: b0.dy };
        } else if (storyTime < 99) {
          const k = Math.min(1, (storyTime - 9.76) / 1.4);
          const ek = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          cam = {
            scale: (b0.scale + 0.14) + (b1.scale - (b0.scale + 0.14)) * ek,
            dx: b0.dx + (b1.dx - b0.dx) * ek,
            dy: b0.dy + (b1.dy - b0.dy) * ek,
          };
        } else {
          // Closing pull-back
          const k = Math.min(1, (storyTime - 100) / 3.2);
          const ek = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          cam = {
            scale: 1.95 + (bPull.scale - 1.95) * ek,
            dx: -120 * (1 - ek),
            dy: -80 * (1 - ek),
          };
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, STAGE_TOP, W, STAGE_H);
        ctx.clip();
        const dw = baseW * cam.scale;
        const dh = baseH * cam.scale;
        ctx.drawImage(img, (W - dw) / 2 + cam.dx, STAGE_TOP + (STAGE_H - dh) / 2 + cam.dy, dw, dh);
        ctx.restore();

        // Top Bar
        ctx.fillStyle = 'rgba(4,6,11,0.92)';
        ctx.fillRect(0, 0, W, STAGE_TOP);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 24px Georgia, "Times New Roman", serif';
        ctx.fillText(tour.title, 48, 40);
        const tw = ctx.measureText(tour.title).width;
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 20px Inter, "Segoe UI", sans-serif';
        ctx.fillText('•  ' + tour.eyebrow, 48 + tw + 18, 40);

        // Optional Animated Corner Brand Stamp (Sample A)
        if (badgeOverlayAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = badgeOverlayAlpha;
          const slideX = 48 - (1 - Math.min(1, badgeProgress * 3)) * 60;
          const pillW = 460;
          const pillH = 88;
          ctx.fillStyle = 'rgba(11, 18, 32, 0.90)';
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(slideX, 92, pillW, pillH, 16);
          ctx.fill();
          ctx.stroke();

          const stepsLit = Math.min(4, Math.max(1, Math.floor(badgeProgress * 5.2) + 1));
          drawC1Emblem(slideX + 48, 136, 68, stepsLit, badgeOverlayAlpha);
          drawWordmark(slideX + 94, 134, 30, 'left', badgeOverlayAlpha);
          ctx.fillStyle = '#93c5fd';
          ctx.font = '700 15px Inter, "Segoe UI", sans-serif';
          ctx.fillText('THE GALLERY  •  TWO-VOICE STORY', slideX + 94, 160);
          ctx.restore();
        }

        // Bottom Letterbox Matte
        ctx.fillStyle = '#04060b';
        ctx.fillRect(0, MATTE_TOP, W, H - MATTE_TOP);
        ctx.textAlign = 'center';
        ctx.fillStyle = isMale ? '#38bdf8' : '#fbbf24';
        ctx.font = '800 18px Inter, "Segoe UI", sans-serif';
        ctx.fillText('● ' + speakerLabel.toUpperCase(), W / 2, MATTE_TOP + 34);
        ctx.fillStyle = '#f1f5f9';
        ctx.font = '500 31px Inter, "Segoe UI", sans-serif';
        ctx.fillText(subtitleText, W / 2, MATTE_TOP + 84);
      }

      function drawStampSlate(localT, dur) {
        const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.44, 60, W * 0.5, H * 0.5, 1100);
        bgGrad.addColorStop(0, '#132450');
        bgGrad.addColorStop(0.55, '#0b1222');
        bgGrad.addColorStop(1, '#04060b');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Subtle atmospheric Catalan Atlas watermark
        ctx.save();
        ctx.globalAlpha = 0.12;
        ctx.drawImage(img, (W - baseW * 1.15) / 2, (H - baseH * 1.15) / 2, baseW * 1.15, baseH * 1.15);
        ctx.restore();

        const fadeIn = Math.min(1, localT / 0.25);
        const fadeOut = localT > dur - 0.28 ? Math.max(0, (dur - localT) / 0.28) : 1;
        const alpha = fadeIn * fadeOut;

        // Step-illuminated timing locked cleanly to the 4 ascending notes (0.10, 0.36, 0.62, 0.88)
        let stepsLit = 0;
        if (localT >= 0.08) stepsLit = 1;
        if (localT >= 0.34) stepsLit = 2;
        if (localT >= 0.60) stepsLit = 3;
        if (localT >= 0.86) stepsLit = 4;

        drawC1Emblem(W / 2, H / 2 - 140, 210, stepsLit, alpha);

        ctx.save();
        ctx.globalAlpha = alpha;
        drawWordmark(W / 2, H / 2 + 40, 78, 'center', alpha);

        // Gold rule
        const rg = ctx.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0);
        rg.addColorStop(0, 'rgba(251,191,36,0)');
        rg.addColorStop(0.5, 'rgba(251,191,36,0.95)');
        rg.addColorStop(1, 'rgba(251,191,36,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(W / 2 - 220, H / 2 + 62, 440, 4);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#93c5fd';
        ctx.font = '700 22px Inter, "Segoe UI", sans-serif';
        ctx.fillText('THE GALLERY  •  TWO-VOICE MASTERPIECE STORIES', W / 2, H / 2 + 108);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 32px Georgia, "Times New Roman", serif';
        ctx.fillText(`${tour.title}  (${tour.eyebrow})`, W / 2, H / 2 + 162);
        ctx.restore();
      }

      function drawEndScreenCanvas(localT) {
        const fade = Math.min(1, localT / 0.5);
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, '#04060b');
        bgGrad.addColorStop(0.55, '#0b1530');
        bgGrad.addColorStop(1, '#091020');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.globalAlpha = 0.08 * fade;
        ctx.drawImage(img, (W - baseW * 1.1) / 2, (H - baseH * 1.1) / 2, baseW * 1.1, baseH * 1.1);
        ctx.restore();

        // Outer museum gold hairline border
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
        ctx.lineWidth = 3;
        ctx.strokeRect(44, 44, W - 88, H - 88);

        // LEFT COLUMN: HistoryStep Brand + Subscribe Ring + Interactive Portal CTA
        drawC1Emblem(190, 210, 128, 4, fade);
        drawWordmark(275, 212, 58, 'left', fade);
        ctx.fillStyle = '#fbbf24';
        ctx.font = '800 18px Inter, "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('HISTORYSTEP  •  CURATED HISTORY STORIES', 275, 248);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 44px Georgia, "Times New Roman", serif';
        ctx.fillText('Every source hides an argument.', 120, 385);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 28px Inter, "Segoe UI", sans-serif';
        ctx.fillText('Free interactive tours, source quizzes & workbooks:', 120, 442);
        ctx.fillStyle = '#38bdf8';
        ctx.font = '800 34px Inter, "Segoe UI", sans-serif';
        ctx.fillText('historystep.co.uk', 120, 495);

        // Subscribe Circle Landing Zone (Official YouTube Subscribe Element Position)
        const subCx = 270;
        const subCy = 720;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(subCx, subCy, 118, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fbbf24';
        ctx.font = '800 19px Inter, "Segoe UI", sans-serif';
        ctx.fillText('SUBSCRIBE', subCx, subCy - 6);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 16px Inter, "Segoe UI", sans-serif';
        ctx.fillText('(YouTube End-Screen Zone)', subCx, subCy + 24);

        // RIGHT COLUMN: Official YouTube 16:9 "UP NEXT" Video Card Landing Zone (820x461)
        const cardX = 950;
        const cardY = 260;
        const cardW = 820;
        const cardH = 461;

        ctx.textAlign = 'left';
        ctx.fillStyle = '#fbbf24';
        ctx.font = '800 20px Inter, "Segoe UI", sans-serif';
        ctx.fillText('▶  UP NEXT ON HISTORYSTEP (CLICKABLE YOUTUBE CARD ZONE)', cardX, cardY - 22);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 20);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 34px Georgia, "Times New Roman", serif';
        ctx.fillText('Watch Next Recommended Story', cardX + cardW / 2, cardY + cardH / 2 - 14);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 22px Inter, "Segoe UI", sans-serif';
        ctx.fillText('YouTube automatically docks your 16:9 End-Screen Video here', cardX + cardW / 2, cardY + cardH / 2 + 34);

        // Bottom strip note
        ctx.textAlign = 'left';
        ctx.fillStyle = '#64748b';
        ctx.font = '600 20px Inter, "Segoe UI", sans-serif';
        ctx.fillText('8.5s End-Screen Safe Canvas  •  Meets YouTube 5–20s Clickable Card Specification', 120, 976);
        ctx.restore();
      }

      window.__DRAW_SAMPLE__ = (t) => {
        if (mode === 'B' && t < timings.tOpenStart) {
          drawStampSlate(t, timings.STAMP_DUR);
          return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
        }
        if (t < timings.tBridgeStart) {
          if (mode === 'C' && t >= timings.tStampStart && t < timings.tStampStart + timings.STAMP_DUR) {
            drawStampSlate(t - timings.tStampStart, timings.STAMP_DUR);
            return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
          }
          // Story time
          let storyT = mode === 'B' ? t - timings.tOpenStart : t;
          if (mode === 'C' && t >= timings.tStampStart + timings.STAMP_DUR) storyT -= timings.STAMP_DUR;
          const isBeat0 = storyT < 9.76;
          const sub = isBeat0
            ? 'Wait a minute — is this West African emperor holding a French fleur-de-lis sceptre?'
            : 'It really is! Abraham Cresques painted this in Majorca around 1375.';
          const spk = isBeat0 ? 'Painter’s Eye' : 'Historian';
          let badgeAlpha = 0;
          let badgeProg = 0;
          if (mode === 'A' && t >= 0.25 && t <= 4.2) {
            badgeProg = (t - 0.25) / 3.95;
            badgeAlpha = Math.min(1, (t - 0.25) / 0.35) * (t > 3.7 ? (4.2 - t) / 0.5 : 1);
          }
          drawStoryFrame(storyT, sub, spk, !isBeat0, badgeAlpha, badgeProg);
          return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
        }
        if (t < timings.tCloseVoxStart) {
          ctx.fillStyle = '#090e1c';
          ctx.fillRect(0, 0, W, H);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fbbf24';
          ctx.font = '700 28px Inter, "Segoe UI", sans-serif';
          ctx.fillText('… SKIPPING TO CLOSING 12 SECONDS (END-SCREEN TEST) …', W / 2, H / 2);
          return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
        }
        if (t < timings.tEndScreenStart) {
          const ct = t - timings.tCloseVoxStart;
          drawStoryFrame(
            106 + ct,
            'More than a century before Atlantic ships, Mali stood at the summit of wealth and respect.',
            'Historian',
            true,
            0,
            0
          );
          return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
        }
        drawEndScreenCanvas(t - timings.tEndScreenStart);
        return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
      };
    },
    {
      tour,
      imgDataUrl,
      mode,
      timings: { STAMP_DUR, tStampStart, tOpenStart, tBridgeStart, tCloseVoxStart, tEndScreenStart },
    }
  );

  const outMp4 = path.join(OUT_DIR, `${sampleId}.mp4`);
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
    const b64 = await page.evaluate((t) => window.__DRAW_SAMPLE__(t), f / FPS);
    const buf = Buffer.from(b64, 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await ffDone;
  await page.close();

  const mb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Exported audition reel -> ${path.relative(ROOT, outMp4)} (${mb} MB, ${totalDur.toFixed(1)}s)`);
}

async function main() {
  const doc = JSON.parse(fs.readFileSync(TOUR_JSON_PATH, 'utf8'));
  const tour = doc.tours.masterpiece_catalan_atlas_mansa_musa_1375;
  if (!tour) throw new Error('Missing Mansa Musa tour in masterpiece_gallery.json');

  const imgPath = path.join(ROOT, 'public', tour.image.replace(/^\/+/, ''));
  const voxPath = path.join(ROOT, 'public', tour.audio.replace(/^\/+/, ''));
  const imgDataUrl = `data:image/jpeg;base64,${fs.readFileSync(imgPath).toString('base64')}`;

  const browser = await puppeteer.launch({ headless: 'new', executablePath: findChromePath() });
  try {
    await renderSample({
      sampleId: 'Sample_A_ColdOpen_CornerStamp',
      mode: 'A',
      sonicStem: 'Sonic_1_Felt_Piano_Cello',
      tour,
      imgDataUrl,
      voxAudioPath: voxPath,
      browser,
    });
    await renderSample({
      sampleId: 'Sample_B_Prestige_1_5s_LogoStamp',
      mode: 'B',
      sonicStem: 'Sonic_2_Museum_Harp_Strings',
      tour,
      imgDataUrl,
      voxAudioPath: voxPath,
      browser,
    });
    await renderSample({
      sampleId: 'Sample_C_ColdHook_MidTitleReveal',
      mode: 'C',
      sonicStem: 'Sonic_3_Warm_Marimba_Chime',
      tour,
      imgDataUrl,
      voxAudioPath: voxPath,
      browser,
    });
  } finally {
    await browser.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
  console.log('\n🎉 All 3 HistoryStep Brand Audition MP4s complete!');
}

main().catch((err) => {
  console.error('❌ Audition render failed:', err.message || err);
  process.exit(1);
});
