#!/usr/bin/env node
/**
 * scripts/generate_social_carousels.mjs
 *
 * Generates museum-grade 1080x1350 (4:5 portrait) native Facebook/Instagram
 * carousel slides + caption.txt bundles into exports/social_carousels/<id>/.
 *
 * Aligned to HistoryStep's Website-First Free Growth model (30 Dec 2026):
 *   - ZERO Amazon links, pricing, or "coming soon" mentions until relaunch
 *   - ZERO free full-workbook PDF claims (single-lesson sheets, Postcards, Planner print sheet & Study Mats ARE free)
 *   - ZERO AI art: every slide composites verified archival plates, post-QA
 *     Praise Postcard sheets, or live HistoryStep UI captures using sharp.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = path.join(ROOT, 'exports', 'social_carousels');
const CAPTURES_PC = path.join(ROOT, 'temp_backups', 'social_captures', 'postcards');
const CAPTURES_UI = path.join(ROOT, 'temp_backups', 'social_captures', 'ui');

const W = 1080;
const H = 1350;

function requireAsset(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing required carousel asset: ${filePath}`);
  }
  return filePath;
}

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxChars = 44) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + ' ' + w).length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

async function prepareContainedPanel(imgPath, boxW, boxH, bgHex = '#0b1224', cropRegion = null) {
  requireAsset(imgPath);
  let pipeline = sharp(imgPath);
  if (cropRegion) {
    const meta = await pipeline.metadata();
    const left = Math.max(0, Math.round(meta.width * cropRegion.x));
    const top = Math.max(0, Math.round(meta.height * cropRegion.y));
    const width = Math.min(meta.width - left, Math.round(meta.width * cropRegion.w));
    const height = Math.min(meta.height - top, Math.round(meta.height * cropRegion.h));
    pipeline = pipeline.extract({ left, top, width, height });
  }
  const resized = await pipeline
    .resize(boxW - 24, boxH - 24, { fit: 'inside', withoutEnlargement: false })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: boxW,
      height: boxH,
      channels: 4,
      background: bgHex,
    },
  })
    .composite([{ input: resized, gravity: 'center' }])
    .png()
    .toBuffer();
}

function buildTextLayerSvg({
  slideNum,
  totalSlides,
  eyebrow,
  titleLines,
  titleSize = 52,
  bodyLines = [],
  bodySize = 30,
  showTrustPill = false,
  ctaPill = '',
  ctaFontSize = 24,
  footerLeft = 'HistoryStep • UK KS1–KS3, GCSE & IGCSE History',
  footerRight = 'historystep.co.uk',
  titleStartY = 128,
  bodyStartY = 928,
}) {
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="64" y="${titleStartY + idx * Math.round(titleSize * 1.18)}" font-family="Georgia, 'Times New Roman', serif" font-size="${titleSize}" font-weight="700" fill="#ffffff">${esc(line)}</text>`,
    )
    .join('\n  ');

  const bodySvg = bodyLines
    .map(
      (line, idx) =>
        `<text x="64" y="${bodyStartY + idx * Math.round(bodySize * 1.42)}" font-family="Arial, Helvetica, sans-serif" font-size="${bodySize}" font-weight="400" fill="#e2e8f0">${esc(line)}</text>`,
    )
    .join('\n  ');

  const trustPillSvg = showTrustPill
    ? `
  <rect x="64" y="1126" width="660" height="48" rx="24" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
  <text x="394" y="1157" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="1.0" fill="#fef08a">100% VERIFIED MUSEUM ARCHIVES  •  ZERO AI ART</text>`
    : '';

  const ctaSvg = ctaPill
    ? `
  <rect x="64" y="1114" width="952" height="64" rx="16" fill="#fbbf24"/>
  <text x="540" y="1155" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${ctaFontSize}" font-weight="700" fill="#0f172a">${esc(ctaPill)}</text>`
    : '';

  return Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090e1c"/>
      <stop offset="52%" stop-color="#132554"/>
      <stop offset="100%" stop-color="#0b1120"/>
    </linearGradient>
    <linearGradient id="goldRule" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="75%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#d97706" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="20" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-opacity="0.35"/>

  <text x="64" y="78" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" letter-spacing="2.2" fill="#fbbf24">${esc(eyebrow)}</text>
  <rect x="928" y="50" width="88" height="38" rx="19" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="972" y="76" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="#fef08a">${slideNum}/${totalSlides}</text>

  ${titleSvg}
  <rect x="64" y="${titleStartY + titleLines.length * Math.round(titleSize * 1.18) - 24}" width="420" height="4" rx="2" fill="url(#goldRule)"/>

  ${bodySvg}
  ${trustPillSvg}
  ${ctaSvg}

  <line x1="64" y1="1232" x2="1016" y2="1232" stroke="#334155" stroke-width="1.5"/>
  <text x="64" y="1282" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" fill="#94a3b8">${esc(footerLeft)}</text>
  <text x="1016" y="1282" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="24" font-weight="700" fill="#fbbf24">${esc(footerRight)}</text>
</svg>`);
}

async function renderSlide(outPath, spec) {
  const baseSvg = buildTextLayerSvg(spec);
  const composites = [];

  if (spec.imagePanel) {
    const {
      path: imgPath,
      x = 64,
      y = 280,
      w = 952,
      h = 590,
      crop = null,
      frameColor = '#f8fafc',
    } = spec.imagePanel;
    const panelBuf = await prepareContainedPanel(imgPath, w, h, frameColor, crop);
    const frameSvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 8}" height="${h + 8}">
        <rect x="0" y="0" width="${w + 8}" height="${h + 8}" rx="14" fill="none" stroke="#fbbf24" stroke-width="3" stroke-opacity="0.85"/>
      </svg>`,
    );
    composites.push({ input: panelBuf, left: x, top: y });
    composites.push({ input: frameSvg, left: x - 4, top: y - 4 });
  }

  if (spec.dualPanels) {
    for (const p of spec.dualPanels) {
      const panelBuf = await prepareContainedPanel(p.path, p.w, p.h, p.frameColor || '#f8fafc', p.crop || null);
      const frameSvg = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${p.w + 8}" height="${p.h + 8}">
          <rect x="0" y="0" width="${p.w + 8}" height="${p.h + 8}" rx="12" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-opacity="0.85"/>
        </svg>`,
      );
      composites.push({ input: panelBuf, left: p.x, top: p.y });
      composites.push({ input: frameSvg, left: p.x - 4, top: p.y - 4 });
    }
  }

  await sharp(baseSvg).composite(composites).png({ compressionLevel: 9 }).toFile(outPath);
}

const RETIRED_DIRS = [
  'carousel_01_real_booklets_not_ai_slop',
  'carousel_01_medicine_book_launch',
  'carousel_04_free_site_plus_amazon_books',
];

const CAROUSELS = [
  {
    id: 'carousel_02_armada_portrait_hidden_clues',
    caption: `Look closely at the two windows behind Queen Elizabeth I in the Armada Portrait (c. 1588) — every detail was painted as royal propaganda.\n\nSwipe through 3 hidden visual clues inside this verified public-domain portrait (100% Verified Museum Archives • Zero AI Art).\n\nStudying Elizabethan England for KS3 or AQA/Edexcel GCSE? Hear the free Two-Voice Masterpiece Gallery tour and explore interactive lessons, British Studio audio & quizzes at https://historystep.co.uk\n\n#TudorHistory #ElizabethI #SpanishArmada #GCSEHistory #HistoryStep`,
    slides: [
      {
        eyebrow: 'ARCHIVAL MYSTERY • c. 1588',
        titleLines: ['The Armada Portrait:', '3 Clues Hidden in Plain Sight'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/armada_portrait.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#090e1c',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'After the defeat of the Spanish Armada in 1588, Elizabeth I’s painters turned a naval storm into pure political propaganda. Swipe to zoom in.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: 'CLUE 1 OF 3 • TOP LEFT WINDOW & CROWN',
        titleLines: ['Calm Seas Behind Her', 'Right Shoulder'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/armada_portrait.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          crop: { x: 0.0, y: 0.06, w: 0.44, h: 0.52 },
          frameColor: '#090e1c',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'Look past the closed imperial crown on the left: the English fleet sails forward in bright daylight on calm water, showing order, command, and divine favour.',
          47,
        ),
      },
      {
        eyebrow: 'CLUE 2 OF 3 • TOP RIGHT WINDOW',
        titleLines: ['Storm-Wrecked Ships', 'Behind Her Left Shoulder'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/armada_portrait.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          crop: { x: 0.68, y: 0.05, w: 0.32, h: 0.42 },
          frameColor: '#090e1c',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'In the opposite frame, dark clouds and towering waves dash Spanish galleons onto rocks — turning the weather that scattered Philip II’s fleet into England’s triumph.',
          47,
        ),
      },
      {
        eyebrow: 'CLUE 3 OF 3 • LOWER LEFT',
        titleLines: ['Her Right Hand Resting', 'Directly on the Globe'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/armada_portrait.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          crop: { x: 0.01, y: 0.64, w: 0.38, h: 0.36 },
          frameColor: '#090e1c',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'Elizabeth’s fingers deliberately cover the Americas on the globe while draped in pearls — projecting global sea power alongside the Virgin Queen image.',
          47,
        ),
      },
      {
        eyebrow: 'FREE TWO-VOICE GALLERY & INTERACTIVE LESSONS',
        titleLines: ['Hear the Full Two-Voice', 'Armada Source Tour'],
        titleSize: 50,
        titleStartY: 136,
        imagePanel: {
          path: path.join(ROOT, 'public/images/armada_gravelines_chart_1590.jpg'),
          x: 64,
          y: 282,
          w: 952,
          h: 550,
          frameColor: '#f8fafc',
        },
        bodyStartY: 890,
        bodyLines: wrapLines(
          'Free Elizabethan lessons, British Studio audio, primary-source zooms & quizzes — zero logins, zero ads, and 100% verified museum archives.',
          47,
        ),
        ctaPill: 'Explore Free Interactive Audio at historystep.co.uk',
      },
    ],
  },
  {
    id: 'carousel_03_bayeux_helmet_1066',
    caption: `Look at the Latin stitched right above William’s head on the Bayeux Tapestry: "HIC EST WILLELMUS DVX" — Here is Duke William.\n\nWhy did the Norman leader tip his helmet back in the middle of the Battle of Hastings (1066)? Swipe through three primary-source details from the Tapestry (100% Verified Museum Archives • Zero AI Art).\n\nExplore free interactive 1066–1088 lessons, Two-Voice Bayeux source tours & quizzes at https://historystep.co.uk\n\n#1066 #BattleOfHastings #BayeuxTapestry #GCSEHistory #HistoryStep`,
    slides: [
      {
        eyebrow: 'PRIMARY SOURCE • BAYEUX TAPESTRY (1066)',
        titleLines: ['Why Did William Lift His', 'Helmet Mid-Battle?'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/bayeux_william_hastings_wide.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#e2e8f0',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'Rumours spread across the battlefield at Hastings that Duke William had been killed. Swipe to read the clues stitched directly into the 11th-century embroidery.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: 'CLUE 1 OF 3 • "HIC EST : VVILLELMUS DVX"',
        titleLines: ['Tipping Back the Helmet', 'to Rally Panicked Cavalry'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/bayeux_william_hastings_wide.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          crop: { x: 0.0, y: 0.1, w: 0.50, h: 0.72 },
          frameColor: '#e2e8f0',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'William lifts his nasal helmet off his face while his companion points straight at him — proving to retreating Norman knights that their commander is alive.',
          47,
        ),
      },
      {
        eyebrow: 'CLUE 2 OF 3 • "HIC : FRANCI : PVGNANT"',
        titleLines: ['Combined Cavalry &', 'Archers Below the Border'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/bayeux_william_hastings_wide.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          crop: { x: 0.48, y: 0.12, w: 0.52, h: 0.88 },
          frameColor: '#e2e8f0',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'Notice the lower border: Norman bowmen rain arrows upwards as heavily armoured horsemen charge right — wearing down Harold’s Saxon shield wall.',
          47,
        ),
      },
      {
        eyebrow: 'CLUE 3 OF 3 • "HAROLD : REX : INTERFECTVS : EST"',
        titleLines: ['"King Harold Is Killed":', 'Arrow, Sword, or Both?'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/battle_of_hastings_bayeux.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#e2e8f0',
        },
        bodyStartY: 928,
        bodyLines: wrapLines(
          'Under the Latin caption stands a warrior gripping an arrow near his face beside a mounted knight cutting down an axe-bearer — a moment historians still debate.',
          47,
        ),
      },
      {
        eyebrow: 'KS3 MEDIEVAL ENGLAND & GCSE NORMANS',
        titleLines: ['Revise 1066 With Real', 'Sources & Studio Audio'],
        titleSize: 50,
        titleStartY: 136,
        imagePanel: {
          path: path.join(ROOT, 'public/images/bayeux_william_hastings_wide.jpg'),
          x: 64,
          y: 288,
          w: 952,
          h: 530,
          frameColor: '#e2e8f0',
        },
        bodyStartY: 882,
        bodyLines: wrapLines(
          'Explore free interactive 1066–1088 lessons, Bayeux source tours, Calm Read audio & quizzes — zero logins, zero ads, and zero AI imagery.',
          47,
        ),
        ctaPill: 'Open Free at historystep.co.uk',
      },
    ],
  },
  {
    id: 'carousel_04_everything_free_on_historystep',
    caption: `100% free UK History — built by a practising teacher to share freely. Zero student logins, zero ads, zero AI art. 🏛️\n\nEverything live right now at historystep.co.uk:\n• 84 complete courses (841 lessons) across KS1, KS2, KS3, GCSE (Edexcel, AQA, OCR) & IGCSE\n• British Studio read-aloud audio (32-voice cast), Calm Read & Easy Read page tints\n• 296 museum Praise Postcards — every card carries an exact-artwork Audio Tour QR\n• Free KS3 → GCSE Spiral Mastery Pathway Planner (shareable link + 1-page SLT/Ofsted print sheet)\n• 9 tactile History Escape Rooms + 101 Two-Voice Masterpiece Gallery stories\n• 100% Verified Museum Archives • Zero AI Art\n\nStart exploring free: https://historystep.co.uk\n\n#UKHistory #HistoryTeacher #GCSEHistory #KS3History #HomeEducationUK #HistoryStep`,
    slides: [
      {
        eyebrow: 'PINNED GUIDE • 100% FREE TO USE & SHARE',
        titleLines: ['100% Free UK History —', 'KS1 to GCSE & IGCSE'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/magna_carta_1215.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          '84 complete courses (841 lessons) built by a practising UK History teacher — zero student logins, zero tracking cookies, zero ads, and zero subscriptions.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: 'ACCESSIBILITY & AUDIO • 32-VOICE STUDIO CAST',
        titleLines: ['British Studio Audio', '& Calm Read Built In'],
        titleSize: 50,
        titleStartY: 132,
        dualPanels: [
          {
            path: path.join(ROOT, 'public/images/armada_portrait.jpg'),
            x: 64,
            y: 280,
            w: 460,
            h: 590,
            frameColor: '#090e1c',
          },
          {
            path: path.join(ROOT, 'scripts/assets/kdp/mobile_recap_edexcel_medicine.png'),
            x: 556,
            y: 280,
            w: 460,
            h: 590,
            frameColor: '#ffffff',
          },
        ],
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Every lesson plays crisp British Studio narration with sentence highlighting, Calm Read typography, Easy Read mode, gentle page tints, and interactive quizzes.',
          47,
        ),
      },
      {
        eyebrow: 'FREE FOR TEACHERS • 296/296 AUDIO QRs',
        titleLines: ['296 Museum Praise Postcards', 'With Audio Tour QRs'],
        titleSize: 47,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_PC, 'series1', 'series1_s1_front.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Series I + 35 KS1–GCSE packs ready to print on A4 card. Every postcard back links families straight to a 2-minute spoken story about that exact artwork.',
          47,
        ),
      },
      {
        eyebrow: 'FREE PLANNING & PLAY • ZERO LOGINS',
        titleLines: ['KS3 → GCSE Planner', '& 9 History Escape Rooms'],
        titleSize: 49,
        titleStartY: 132,
        dualPanels: [
          {
            path: path.join(CAPTURES_UI, 'planner_ui_top.png'),
            x: 64,
            y: 274,
            w: 952,
            h: 292,
            frameColor: '#0f172a',
          },
          {
            path: path.join(CAPTURES_UI, 'escape_rooms_hub.png'),
            x: 64,
            y: 584,
            w: 952,
            h: 292,
            frameColor: '#0f172a',
          },
        ],
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Map all 23 KS3 units to 32 GCSE specs with a 1-page SLT/Ofsted print sheet — or unlock 9 tactile museum Escape Rooms across KS2, KS3 & GCSE.',
          47,
        ),
      },
      {
        eyebrow: 'BUILT BY A PRACTISING UK TEACHER • FREE TO SHARE',
        titleLines: ['101 Gallery Stories & 84', 'Free Courses Waiting'],
        titleSize: 49,
        titleStartY: 136,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'masterpiece_gallery.png'),
          x: 64,
          y: 282,
          w: 952,
          h: 550,
          frameColor: '#0f172a',
        },
        bodyStartY: 888,
        bodyLines: wrapLines(
          'No paywalls, no accounts, no AI-generated historical art. Bookmark it, share it with your department, or explore tonight with your family.',
          47,
        ),
        ctaPill: 'Explore All 84 Free Courses: historystep.co.uk',
      },
    ],
  },
  {
    id: 'carousel_05_praise_postcards_free',
    caption: `Swap plastic stickers for real museum praise postcards — 100% free for UK History teachers! 🏛️✉️\n\nHistoryStep Praise Postcards Studio now gives you 296 genuine Public Domain & CC0 museum artworks — and EVERY SINGLE CARD (296/296) carries its own exact-artwork spoken Audio Tour QR!\n• Series I (16 universal museum cards) + 35 KS1, KS2, KS3 & GCSE curriculum packs (Medicine, Weimar, Elizabeth, Ancient Egypt, Romans, Benin, WW2 & more)\n• Pure B&W backs with 6 tick-box praise habits, curator’s historical note & a dedicated QR code linking families to a 2-minute British Studio audio story about THAT exact artwork\n• 32-voice Studio cast with 0.85× / 1× / 1.15× playback speed — plus Postal (Royal Mail compliant) OR Hand-Delivery backs\n• Zero logins, zero tracking, zero student data — print A4 Landscape, Flip Short Edge\n• 100% Verified Museum Archives • Zero AI Art\n\nOpen the free Praise Postcards Studio: https://historystep.co.uk/postcards\n\n#UKHistory #HistoryTeacher #GCSEHistory #KS3History #KS2History #HistoryStep`,
    slides: [
      {
        eyebrow: 'FREE FOR UK HISTORY TEACHERS • 296 MUSEUM CARDS',
        titleLines: ['Swap Plastic Stickers for', 'Real Museum Praise Postcards'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_PC, 'series1', 'series1_s1_front.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          '296 free classroom praise postcards built from genuine museum plates — Series I (16 universal cards) plus 35 KS1, KS2, KS3 & GCSE curriculum packs.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: '35 KS1–GCSE CURRICULUM PACKS',
        titleLines: ['Match the Postcard to', 'the Exact Topic You Teach'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_PC, 'units', 'edexcel_medicine_s1_front.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Medicine Through Time, Weimar Germany, Elizabeth I, Ancient Egypt, Romans, Norman England, Benin, WW2 & 27 more — freshly framed post-QA plates.',
          47,
        ),
      },
      {
        eyebrow: 'NEW • 296/296 EXACT-ARTWORK AUDIO QRs',
        titleLines: ['Scan Any Card for a 2-Min', 'Spoken Curator Tour'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_PC, 'series1', 'series1_s1_back.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#ffffff',
          crop: { x: 0.505, y: 0.0, w: 0.495, h: 0.495 },
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Every postcard back carries 6 historian habits, a museum note, and a dedicated QR code — pupils & families scan it at home to hear a British Studio audio story about that exact artwork.',
          47,
        ),
      },
      {
        eyebrow: 'ZERO LOGINS • ZERO TRACKING • ZERO COST',
        titleLines: ['Print A4 Duplex in 60', 'Seconds — Browser Only'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'postcards_ui.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Download ready-to-print A4 duplex PDFs (Flip Short Edge) or mix any 4 museum cards in your browser. Switch Royal Mail & Hand-Delivery backs in one click.',
          47,
        ),
      },
      {
        eyebrow: '100% FREE FOREVER • ZERO AI ART',
        titleLines: ['296 Museum Postcards', 'Ready for Next Term'],
        titleSize: 49,
        titleStartY: 136,
        imagePanel: {
          path: path.join(ROOT, 'public/images/postcards/scutari_ward_loc_1856.jpg'),
          x: 64,
          y: 282,
          w: 952,
          h: 550,
          frameColor: '#faf6ee',
        },
        bodyStartY: 888,
        bodyLines: wrapLines(
          'Download ready-to-print A4 PDFs or mix any 4 museum cards in your browser — 100% free at historystep.co.uk/postcards.',
          47,
        ),
        ctaPill: 'Free Studio: historystep.co.uk/postcards',
      },
    ],
  },
  {
    id: 'carousel_06_ks3_gcse_planner_free',
    caption: `Planning next year’s KS3 History curriculum? Try our brand-new FREE KS3 → GCSE Spiral Mastery Pathway Planner! 🗺️📋\n\nZero logins, zero spreadsheets, zero subscriptions — everything runs in your browser:\n• Maps all 23 KS3 units across 32 UK GCSE courses (Edexcel 1HI0, AQA 8145 & OCR J198) + General KS3\n• 6 one-click exam presets + Spiral Mastery default (with optional Minimal Overlap & Depth-Twin swaps)\n• Instant 7/7 National Curriculum breadth & chronology checks\n• Shareable URL link to send straight to your department WhatsApp or SLT\n• Clean 1-page A4 landscape SLT/Ofsted print sheet included\n\nOpen the free planner: https://historystep.co.uk/planner/\n\n#HistoryTeacher #CurriculumPlanning #KS3History #GCSEHistory #Ofsted #HistoryStep`,
    slides: [
      {
        eyebrow: 'NEW FREE TOOL • HEADS OF HISTORY & TEACHERS',
        titleLines: ['Plan Your KS3 → GCSE', 'Pathway in 2 Minutes'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'planner_ui_top.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#0f172a',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'A calm, zero-login browser planner mapping all 23 KS3 History units to 32 UK GCSE courses across Edexcel 1HI0, AQA 8145 & OCR J198.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: '6 PRESETS • SPIRAL MASTERY BY DEFAULT',
        titleLines: ['Pick Your GCSE Papers,', 'See Your Ideal 3-Year Map'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'planner_ui_grid.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#0f172a',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Switch between Spiral Mastery and Minimal Overlap with one click, and test Depth-Twin unit swaps without losing chronological coherence.',
          47,
        ),
      },
      {
        eyebrow: 'STATUTORY COVERAGE BUILT IN',
        titleLines: ['Automatic 7/7 National', 'Curriculum Checks'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/magna_carta_1215.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Checks Medieval, Early Modern, Industrial, Modern, World Study, Local History & thematic breadth live as you build your KS3 sequence.',
          47,
        ),
      },
      {
        eyebrow: 'SHAREABLE LINK & 1-PAGE SLT PRINT SHEET',
        titleLines: ['Share With Your Team', 'or Print for SLT & Ofsted'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'planner_ui_top.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#0f172a',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Your exact choices encode inside the URL — zero accounts, zero server data stored. Hit Print for a crisp 1-page A4 landscape department summary.',
          47,
        ),
      },
      {
        eyebrow: '100% FREE FOREVER • ZERO LOGINS',
        titleLines: ['Every KS3 & GCSE Course', 'Linked & Ready to Teach'],
        titleSize: 48,
        titleStartY: 136,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'planner_ui_grid.png'),
          x: 64,
          y: 282,
          w: 952,
          h: 550,
          frameColor: '#0f172a',
        },
        bodyStartY: 888,
        bodyLines: wrapLines(
          'Try it free in your browser tonight and send the link to your Head of Department — zero sign-ups, zero emails required.',
          47,
        ),
        ctaPill: 'Free Planner: historystep.co.uk/planner/',
      },
    ],
  },
  {
    id: 'carousel_07_escape_rooms_and_gallery_free',
    caption: `Two genuinely free classroom showstoppers — zero logins, zero ads, 100% verified museum archives! 🔎🎨\n\n1. 9 Tactile History Escape Rooms (KS2, KS3 & GCSE)\nSolve real primary-source ciphers, archaeology clues & timed lockboxes across Must Farm, Vindolanda, Tutankhamun, Domesday, Fotheringhay, Medicine Quacks, Weimar, WW2 Home Front & the American West.\n\n2. 101 Two-Voice Masterpiece Gallery Stories\nBBC-style British Studio narration zooming deep inside Holbein, Hogarth, David, Sargent, the Bayeux Tapestry, Armada Portrait, Magna Carta & more — paired with printable 1-page A4 Study Mats.\n\n100% Verified Museum Archives • Zero AI Art.\n\nPlay Escape Rooms free: https://historystep.co.uk/escape-rooms/\nListen to The Gallery free: https://historystep.co.uk/?view=masterpiece\n\n#HistoryTeacher #KS2History #KS3History #GCSEHistory #ArtHistory #HistoryStep`,
    slides: [
      {
        eyebrow: '9 FREE INTERACTIVE MISSIONS • KS2, KS3 & GCSE',
        titleLines: ['History Escape Rooms', 'Built From Real Sources'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'escape_rooms_hub.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#0f172a',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          '9 tactile, zero-login History Escape Rooms spanning Must Farm, Vindolanda, Tutankhamun, Domesday, Elizabeth, Weimar, Medicine, WW2 & Gold Rush.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: 'END-OF-TOPIC OR REVISION • ZERO PREP',
        titleLines: ['Ciphers, Clues & Locks —', 'Straight in the Browser'],
        titleSize: 49,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/battle_of_hastings_bayeux.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#e2e8f0',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Run whole-class on the board or solo on tablets with zero student accounts. Designed around genuine historical reasoning, never trivia gimmicks.',
          47,
        ),
      },
      {
        eyebrow: '101 TWO-VOICE AUDIO STORIES • 84 UNITS MAPPED',
        titleLines: ['The Masterpiece Gallery:', 'Zoom Into 101 Artworks'],
        titleSize: 49,
        titleStartY: 132,
        imagePanel: {
          path: path.join(CAPTURES_UI, 'masterpiece_gallery.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#0f172a',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          '101 Two-Voice British Studio documentaries guiding students inch by inch through Hogarth, Holbein, Sargent, David, Bayeux, Magna Carta & more.',
          47,
        ),
      },
      {
        eyebrow: '100% VERIFIED MUSEUM ARCHIVES • ZERO AI ART',
        titleLines: ['Real Primary Sources.', 'Real Historian Voices.'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/armada_portrait.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#090e1c',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Every Gallery artwork includes 0.85× / 1× / 1.15× playback speed, live captions, curator background & a free printable 1-page A4 Study Mat.',
          47,
        ),
      },
      {
        eyebrow: '100% FREE TO PLAY & LISTEN • ZERO LOGINS',
        titleLines: ['Try an Escape Room or', 'Gallery Story Tonight'],
        titleSize: 49,
        titleStartY: 136,
        dualPanels: [
          {
            path: path.join(CAPTURES_UI, 'escape_rooms_hub.png'),
            x: 64,
            y: 274,
            w: 952,
            h: 274,
            frameColor: '#0f172a',
          },
          {
            path: path.join(CAPTURES_UI, 'masterpiece_gallery.png'),
            x: 64,
            y: 564,
            w: 952,
            h: 274,
            frameColor: '#0f172a',
          },
        ],
        bodyStartY: 888,
        bodyLines: wrapLines(
          'Open free on any classroom board, laptop, tablet, or phone — zero logins, zero ads, and zero cost.',
          47,
        ),
        ctaPill: 'Play & Listen Free: historystep.co.uk/escape-rooms/',
      },
    ],
  },
];

async function main() {
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  for (const oldName of RETIRED_DIRS) {
    const oldDir = path.join(OUT_ROOT, oldName);
    if (fs.existsSync(oldDir)) {
      fs.rmSync(oldDir, { recursive: true, force: true });
      console.log(`🧹 Removed retired carousel directory: ${oldName}`);
    }
  }
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlyId = onlyArg ? onlyArg.slice(7).trim() : '';
  const targetCarousels = onlyId ? CAROUSELS.filter((c) => c.id === onlyId) : CAROUSELS;
  if (onlyId && !targetCarousels.length) {
    throw new Error(`No carousel found matching --only=${onlyId}`);
  }
  for (const carousel of targetCarousels) {
    const dir = path.join(OUT_ROOT, carousel.id);
    fs.mkdirSync(dir, { recursive: true });
    const total = carousel.slides.length;
    for (let i = 0; i < total; i++) {
      const slide = carousel.slides[i];
      const outPath = path.join(dir, `slide_${i + 1}.png`);
      await renderSlide(outPath, {
        ...slide,
        slideNum: i + 1,
        totalSlides: total,
      });
    }
    fs.writeFileSync(path.join(dir, 'caption.txt'), carousel.caption, 'utf8');
    console.log(`✅ Built ${carousel.id} (${total} slides + caption.txt)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
