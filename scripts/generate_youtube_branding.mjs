#!/usr/bin/env node
/**
 * scripts/generate_youtube_branding.mjs
 *
 * Generates official channel branding assets for The History Revision Hub
 * across YouTube, TikTok, Instagram, and Facebook:
 *   1. profile_icon_800x800.png       (YouTube / TikTok / Instagram / Facebook avatar — circle-crop safe)
 *   2. channel_banner_2560x1440.png   (YouTube Channel Banner — exact 1546x423 safe zone)
 *   3. facebook_cover_820x312.png     (Facebook Page Cover)
 *   4. video_watermark_150x150.png    (YouTube Video Watermark)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'exports', 'youtube', 'branding');

fs.mkdirSync(OUT_DIR, { recursive: true });

// 1. Profile Icon 800x800 (designed for circular crop on YouTube, TikTok, IG, FB)
const profileIconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>
    <radialGradient id="bgGrad" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="65%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#090e1c"/>
    </radialGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="45%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Full square royal-navy background (crops cleanly to circle or rounded square) -->
  <rect width="800" height="800" fill="url(#bgGrad)"/>

  <!-- Subtle concentric archival rings inside the circular safe zone -->
  <circle cx="400" cy="400" r="352" fill="none" stroke="url(#goldGrad)" stroke-width="10" opacity="0.85"/>
  <circle cx="400" cy="400" r="332" fill="none" stroke="#fbbf24" stroke-width="2" opacity="0.35"/>

  <!-- Official History Revision Hub Crest (scaled & centered for high impact at 36px-800px) -->
  <g transform="translate(144, 118) scale(1.0)" filter="url(#softShadow)">
    <!-- Graduation Cap Top -->
    <path d="M256 68 L438 164 L256 260 L74 164 Z" fill="url(#goldGrad)"/>
    <!-- Cap Base -->
    <path d="M134 208 L134 298 C134 342 188 370 256 370 C324 370 378 342 378 298 L378 208 L256 270 Z" fill="#ffffff" opacity="0.96"/>
    <!-- Gold Tassel -->
    <path d="M438 164 L438 308 C438 317 430 323 422 323 C414 323 406 317 406 308 L406 181 Z" fill="#fbbf24"/>
    <circle cx="422" cy="328" r="15" fill="#fbbf24"/>
  </g>

  <!-- Clean Bold Monogram / Brand Wordmark inside circular safe zone -->
  <text x="400" y="575" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" letter-spacing="5" fill="#ffffff">HISTORY</text>
  <line x1="215" y1="600" x2="585" y2="600" stroke="url(#goldGrad)" stroke-width="4" stroke-linecap="round"/>
  <text x="400" y="646" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" letter-spacing="7" fill="#fbbf24">REVISION HUB</text>
</svg>
`;

// 2. YouTube Channel Banner 2560x1440 (YouTube safe zone: 1546x423 centered at x=507..2053, y=508..931)
const channelBannerSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2560 1440" width="2560" height="1440">
  <defs>
    <linearGradient id="bannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090e1c"/>
      <stop offset="45%" stop-color="#15285e"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="goldLine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d97706" stop-opacity="0"/>
      <stop offset="20%" stop-color="#fbbf24" stop-opacity="0.9"/>
      <stop offset="80%" stop-color="#fbbf24" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#d97706" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="goldGradB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="50%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <pattern id="gridPat" width="80" height="80" patternUnits="userSpaceOnUse">
      <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.04"/>
    </pattern>
    <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2548a8" stop-opacity="0.48"/>
      <stop offset="65%" stop-color="#1e3a8a" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
    <filter id="bannerShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
  </defs>

  <!-- Full 2560x1440 TV canvas -->
  <rect width="2560" height="1440" fill="url(#bannerBg)"/>
  <rect width="2560" height="1440" fill="url(#gridPat)"/>

  <!-- Soft radial architectural glow behind centre -->
  <ellipse cx="1280" cy="720" rx="1080" ry="520" fill="url(#centerGlow)"/>

  <!-- Top & bottom decorative gold rules framing desktop/TV strip -->
  <rect x="0" y="504" width="2560" height="3" fill="url(#goldLine)" opacity="0.55"/>
  <rect x="0" y="933" width="2560" height="3" fill="url(#goldLine)" opacity="0.55"/>

  <!-- === SAFE ZONE CONTENT (strictly inside x: 520..2040, y: 530..910) === -->

  <!-- Left Crest Medallion -->
  <g transform="translate(538, 575)" filter="url(#bannerShadow)">
    <circle cx="145" cy="145" r="140" fill="#0f172a" stroke="url(#goldGradB)" stroke-width="6"/>
    <circle cx="145" cy="145" r="126" fill="none" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
    <g transform="translate(26, 32) scale(0.465)">
      <path d="M256 80 L432 172 L256 264 L80 172 Z" fill="url(#goldGradB)"/>
      <path d="M138 215 L138 305 C138 348 190 375 256 375 C322 375 374 348 374 305 L374 215 L256 274 Z" fill="#ffffff" opacity="0.96"/>
      <path d="M432 172 L432 312 C432 320 424 326 416 326 C408 326 400 320 400 312 L400 188 Z" fill="#fbbf24"/>
      <circle cx="416" cy="332" r="14" fill="#fbbf24"/>
    </g>
  </g>

  <!-- Right Typography Stack -->
  <g transform="translate(868, 570)" filter="url(#bannerShadow)">
    <!-- Eyebrow tag -->
    <text x="0" y="42" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" letter-spacing="5" fill="#fbbf24">UK HISTORY CLASSROOM &amp; REVISION</text>

    <!-- Main Brand Title -->
    <text x="0" y="128" font-family="Georgia, 'Times New Roman', serif" font-size="80" font-weight="700" letter-spacing="1" fill="#ffffff">The History Revision Hub</text>

    <!-- Gold accent divider -->
    <rect x="0" y="154" width="1120" height="4" rx="2" fill="url(#goldGradB)" opacity="0.9"/>

    <!-- Key Stage & Exam Board Pills -->
    <g transform="translate(0, 182)">
      <rect x="0" y="0" width="146" height="46" rx="23" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
      <text x="73" y="30" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#ffffff">KS2</text>

      <rect x="164" y="0" width="146" height="46" rx="23" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
      <text x="237" y="30" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#ffffff">KS3</text>

      <rect x="328" y="0" width="444" height="46" rx="23" fill="#8b1e24" stroke="#fbbf24" stroke-width="2"/>
      <text x="550" y="30" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#ffffff">GCSE  •  EDEXCEL · AQA · OCR</text>
    </g>

    <!-- Bottom Domain & Tagline (comfortably inside mobile 1546px safe zone) -->
    <text x="0" y="286" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="600" letter-spacing="0.5" fill="#e2e8f0">3-Minute Lesson Stories  •  Guided Source Tours  •  <tspan fill="#fbbf24" font-weight="700">historyrevisionhub.co.uk</tspan></text>
  </g>
</svg>
`;

// 3. Facebook Page Cover 820x312 (top-aligned composition — keeps bottom-centre 100% clear of Facebook's circular avatar on desktop & mobile)
const facebookCoverSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 312" width="820" height="312">
  <defs>
    <linearGradient id="fbBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090e1c"/>
      <stop offset="50%" stop-color="#15285e"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="fbGold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d97706" stop-opacity="0"/>
      <stop offset="20%" stop-color="#fbbf24"/>
      <stop offset="80%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="820" height="312" fill="url(#fbBg)"/>
  <rect x="14" y="14" width="792" height="284" rx="12" fill="none" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>

  <!-- Top-centred brand lockup (strictly above y=170 so bottom-centre circular avatar never overlaps) -->
  <text x="410" y="54" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" letter-spacing="4" fill="#fbbf24">UK HISTORY CLASSROOM &amp; REVISION</text>
  <text x="410" y="106" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="44" font-weight="700" fill="#ffffff">The History Revision Hub</text>
  <rect x="135" y="120" width="550" height="2.5" rx="1.25" fill="url(#fbGold)"/>
  <text x="410" y="152" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="15.5" font-weight="700" letter-spacing="0.8" fill="#e2e8f0">KS2  •  KS3  •  GCSE (All UK Exam Boards)  •  <tspan fill="#fbbf24">historyrevisionhub.co.uk</tspan></text>
</svg>
`;

// 4. YouTube Video Watermark 150x150
const watermarkSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150" width="150" height="150">
  <defs>
    <linearGradient id="wmGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
  <rect x="6" y="6" width="138" height="138" rx="30" fill="#0f172a" fill-opacity="0.88" stroke="url(#wmGold)" stroke-width="4"/>
  <g transform="translate(19, 20) scale(0.22)">
    <path d="M256 80 L432 172 L256 264 L80 172 Z" fill="url(#wmGold)"/>
    <path d="M138 215 L138 305 C138 348 190 375 256 375 C322 375 374 348 374 305 L374 215 L256 274 Z" fill="#ffffff"/>
    <path d="M432 172 L432 312 C432 320 424 326 416 326 C408 326 400 320 400 312 L400 188 Z" fill="#fbbf24"/>
    <circle cx="416" cy="332" r="14" fill="#fbbf24"/>
  </g>
</svg>
`;

async function renderPng(svgStr, outName) {
  const outPath = path.join(OUT_DIR, outName);
  await sharp(Buffer.from(svgStr)).png({ compressionLevel: 9 }).toFile(outPath);
  const stat = fs.statSync(outPath);
  console.log(`✅ Generated ${outName} (${(stat.size / 1024).toFixed(1)} KB)`);
}

await renderPng(profileIconSvg, 'profile_icon_800x800.png');
await renderPng(channelBannerSvg, 'channel_banner_2560x1440.png');
await renderPng(facebookCoverSvg, 'facebook_cover_820x312.png');
await renderPng(watermarkSvg, 'video_watermark_150x150.png');
