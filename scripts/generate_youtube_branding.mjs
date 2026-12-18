#!/usr/bin/env node
/**
 * scripts/generate_youtube_branding.mjs
 *
 * Generates official channel branding assets for HistoryStep (historystep.co.uk)
 * across YouTube, TikTok, Instagram, and Facebook:
 *   1. profile_icon_800x800.png       (Evergreen avatar — zero stage lock-in, crisp at 36px-800px)
 *   2. channel_banner_2560x1440.png   (YouTube Channel Banner — balanced inside 1546x423 safe zone)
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

// Shared C1 Open Study Book & Rising Gold Steps symbol (192x192 coordinate space)
const c1Symbol = (goldId) => `
  <path d="M28 134 L28 60 C52 60 76 66 92 78 L92 150 C76 138 52 134 28 134 Z" fill="#ffffff"/>
  <path d="M164 134 L164 60 C140 60 116 66 100 78 L100 150 C116 138 140 134 164 134 Z" fill="#e2e8f0"/>
  <rect x="42" y="80" width="34" height="6" rx="3" fill="#94a3b8" opacity="0.58"/>
  <rect x="42" y="96" width="28" height="6" rx="3" fill="#94a3b8" opacity="0.58"/>
  <rect x="42" y="112" width="20" height="6" rx="3" fill="#94a3b8" opacity="0.58"/>
  <rect x="92" y="78" width="8" height="72" fill="#0f172a" opacity="0.22"/>
  <path d="M62 128 L86 128 L86 108 L110 108 L110 88 L134 88 L134 68 L156 68 L156 84 L150 84 L150 104 L126 104 L126 124 L102 124 L102 144 L62 144 Z" fill="url(#${goldId})"/>
`;

// 1. Profile Icon 800x800 (Future-proof: bold C1 emblem + HistoryStep wordmark only, zero stage lock-in)
const profileIconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>
    <radialGradient id="bgGrad" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="65%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#090e1c"/>
    </radialGradient>
    <linearGradient id="goldGrad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="55%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
    <linearGradient id="goldRule" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d97706" stop-opacity="0"/>
      <stop offset="22%" stop-color="#fbbf24"/>
      <stop offset="78%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706" stop-opacity="0"/>
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>
  <rect width="800" height="800" fill="url(#bgGrad)"/>
  <circle cx="400" cy="400" r="354" fill="none" stroke="url(#goldGrad)" stroke-width="10" opacity="0.82"/>
  <circle cx="400" cy="400" r="334" fill="none" stroke="#fbbf24" stroke-width="2" opacity="0.32"/>
  <!-- Larger, higher-impact C1 emblem (reads cleanly even at 36px comment avatar size) -->
  <g transform="translate(136, 78) scale(2.75)" filter="url(#softShadow)">
    ${c1Symbol('goldGrad')}
  </g>
  <text x="400" y="592" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="80" font-weight="700" letter-spacing="1" fill="#ffffff">History<tspan fill="#fbbf24">Step</tspan></text>
  <rect x="235" y="618" width="330" height="5" rx="2.5" fill="url(#goldRule)"/>
</svg>
`;

// 2. YouTube Channel Banner 2560x1440 (Visually centered inside 1546x423 safe zone: x=507..2053, y=508..931)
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
    <linearGradient id="goldGradB" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="55%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
    <linearGradient id="goldAccentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="75%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#d97706" stop-opacity="0"/>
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
  <rect width="2560" height="1440" fill="url(#bannerBg)"/>
  <rect width="2560" height="1440" fill="url(#gridPat)"/>
  <ellipse cx="1280" cy="720" rx="1080" ry="520" fill="url(#centerGlow)"/>
  <rect x="0" y="504" width="2560" height="3" fill="url(#goldLine)" opacity="0.55"/>
  <rect x="0" y="933" width="2560" height="3" fill="url(#goldLine)" opacity="0.55"/>

  <!-- Centered lockup group inside 1546px safe zone (total width ~1140px, centered at x=1280 -> starts x=710) -->
  <!-- Left C1 Emblem Badge -->
  <g transform="translate(690, 575)" filter="url(#bannerShadow)">
    <rect x="0" y="0" width="290" height="290" rx="60" fill="#0f172a" stroke="url(#goldGradB)" stroke-width="6"/>
    <g transform="translate(18, 18) scale(1.32)">
      ${c1Symbol('goldGradB')}
    </g>
  </g>

  <!-- Right Typography Stack (proportional 780px width — zero awkward line overhang) -->
  <g transform="translate(1028, 568)" filter="url(#bannerShadow)">
    <text x="0" y="40" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" letter-spacing="4.5" fill="#fbbf24">HISTORY LEARNING &amp; REVISION</text>
    <text x="0" y="132" font-family="Georgia, 'Times New Roman', serif" font-size="102" font-weight="700" letter-spacing="1" fill="#ffffff">History<tspan fill="#fbbf24">Step</tspan></text>
    <!-- Proportional gold accent rule matching the exact wordmark/pills block width (775px) with clean taper -->
    <rect x="0" y="158" width="775" height="4" rx="2" fill="url(#goldAccentBar)"/>
    <!-- Evergreen, price-agnostic pills (zero stage, length, or pricing lock-in) -->
    <g transform="translate(0, 184)">
      <rect x="0" y="0" width="254" height="46" rx="23" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
      <text x="127" y="30" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18.5" font-weight="700" fill="#ffffff">STORIES &amp; SOURCES</text>
      <rect x="270" y="0" width="222" height="46" rx="23" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
      <text x="381" y="30" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18.5" font-weight="700" fill="#ffffff">VISUAL REVISION</text>
      <rect x="508" y="0" width="267" height="46" rx="23" fill="#8b1e24" stroke="#fbbf24" stroke-width="2"/>
      <text x="641.5" y="30" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="18.5" font-weight="700" fill="#ffffff">COURSES &amp; WORKBOOKS</text>
    </g>
    <text x="0" y="286" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="600" letter-spacing="0.3" fill="#e2e8f0">Interactive Lessons  •  Primary Sources  •  <tspan fill="#fbbf24" font-weight="700">historystep.co.uk</tspan></text>
  </g>
</svg>
`;

// 3. Facebook Page Cover 820x312 (Safe-zone centered, anti-AI-slop museum authority)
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
    <pattern id="fbGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.035"/>
    </pattern>
  </defs>
  <rect width="820" height="312" fill="url(#fbBg)"/>
  <rect width="820" height="312" fill="url(#fbGrid)"/>
  <rect x="14" y="14" width="792" height="284" rx="12" fill="none" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
  <text x="410" y="54" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" letter-spacing="3.8" fill="#fbbf24">HISTORY LEARNING &amp; REVISION</text>
  <text x="410" y="110" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="54" font-weight="700" fill="#ffffff">History<tspan fill="#fbbf24">Step</tspan></text>
  <rect x="205" y="126" width="410" height="2.5" rx="1.25" fill="url(#fbGold)"/>
  <rect x="176" y="145" width="468" height="30" rx="15" fill="#0f172a" fill-opacity="0.88" stroke="#fbbf24" stroke-width="1.4"/>
  <text x="410" y="164.5" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="12.5" font-weight="700" letter-spacing="1.4" fill="#fef08a">100% VERIFIED MUSEUM ARCHIVES  •  ZERO AI ART</text>
  <text x="410" y="205" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14.5" font-weight="700" letter-spacing="0.4" fill="#e2e8f0">KS2, KS3 &amp; GCSE History  •  Free Lessons &amp; Printable Booklets</text>
  <text x="410" y="232" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" letter-spacing="0.8" fill="#fbbf24">historystep.co.uk</text>
</svg>
`;

// 4. YouTube Video Watermark 150x150
const watermarkSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150" width="150" height="150">
  <defs>
    <linearGradient id="wmGold" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="55%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
  </defs>
  <rect x="6" y="6" width="138" height="138" rx="30" fill="#0f172a" fill-opacity="0.9" stroke="url(#wmGold)" stroke-width="4"/>
  <g transform="translate(15, 13) scale(0.63)">
    ${c1Symbol('wmGold')}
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
