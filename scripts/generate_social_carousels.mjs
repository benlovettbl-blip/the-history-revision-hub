#!/usr/bin/env node
/**
 * scripts/generate_social_carousels.mjs
 *
 * Generates museum-grade 1080x1350 (4:5 portrait) native Facebook/Instagram
 * carousel slides + caption.txt bundles into exports/social_carousels/<id>/.
 *
 * Aligned to HistoryStep's Free Digital (historystep.co.uk) + Amazon UK Books model:
 *   - Zero /schools/ links, zero "free printable PDF/workbook" promises
 *   - Zero AI art: every slide composites verified archival plates or real
 *     HistoryStep Amazon A+ / mobile companion captures using sharp.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = path.join(ROOT, 'exports', 'social_carousels');
const MED_APLUS = 'G:\\My Drive\\HistoryStep Exports\\kdp\\edexcel_medicine\\a_plus';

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
  footerLeft = 'HistoryStep • UK KS1–KS3 & GCSE History',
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

  <text x="64" y="78" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" letter-spacing="2.4" fill="#fbbf24">${esc(eyebrow)}</text>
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

const CAROUSELS = [
  {
    id: 'carousel_01_medicine_book_launch',
    caption: `Our first HistoryStep GCSE Revision Book is live on Amazon UK! 📚\n\nMedicine Through Time: The 1-Min Knowledge & Blurt Revision Book (for Edexcel GCSE 9–1 Paper 1, 1HI0/11 — c1250–present & Western Front).\n\nWhat’s inside this 104-page A4 paperback (£7.99):\n• 27 matched facing spreads: explained Notes on the Left, blank 8.5mm Blurt Sheet on the Right\n• Free QR on every topic → British Studio 1-Min Audio & interactive Hide & Blurt (zero logins)\n• 120 quick-fire quiz questions + full Answer Key\n• Full unseen 2026+ Practice Paper 1 + 8 ruled exam writing pages + annotated Grade 9 models\n• 100% Verified Museum Archives • Zero AI Art\n\nPaperback on Amazon UK: https://www.amazon.co.uk/dp/B0HXW6L6RT\nFree interactive audio & quizzes: https://historystep.co.uk/edexcel-medicine/\n\n#GCSEHistory #MedicineThroughTime #EdexcelHistory #GCSERevision #HistoryStep`,
    slides: [
      {
        eyebrow: 'NEW RELEASE • AMAZON UK PAPERBACK (£7.99)',
        titleLines: ['Our First GCSE Revision', 'Book Is Live on Amazon UK'],
        titleSize: 49,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'public/images/edexcel_medicine/kt3/med_kt3_l3_b1_scutari_ward_simpson.jpg'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Medicine Through Time (for Edexcel GCSE 9–1 Paper 1, 1HI0/11): a calm 104-page A4 active-recall & blurt paperback built by a practising UK History teacher.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: 'INSIDE THE BOOK • 27 FACING SPREADS',
        titleLines: ['Left Page: 1-Min Knowledge.', 'Right Page: Blurt Sheet.'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(MED_APLUS, '01_aplus_facing_spread_970x600.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Study 3 clear pillars and 9 bolded specifics on the Left. Cover it, write from memory on 8.5mm ruled lines on the Right, then fix gaps in green pen.',
          47,
        ),
      },
      {
        eyebrow: 'FREE QR DIGITAL COMPANION • ZERO LOGINS',
        titleLines: ['Scan Any Page for Free', 'British Studio Audio'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(MED_APLUS, '02_aplus_qr_audio_app_970x600.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'No app installs, no accounts, no ads. Point a phone camera at any Left Page QR for synced 1-Min Studio narration, captions, and interactive Blurt mode.',
          47,
        ),
      },
      {
        eyebrow: 'COMPLETE EXAM PREP • 104 PAGES (A4)',
        titleLines: ['120 Quiz Qs, Unseen Mock', '& Grade 9 Models'],
        titleSize: 49,
        titleStartY: 132,
        imagePanel: {
          path: path.join(MED_APLUS, '03_aplus_inside_pages_970x600.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Includes 20 Who’s Who figures, 15 anchor dates, 120 quick-fire Qs with full Answer Key, a 52-mark unseen Paper 1 + 8 writing pages, and annotated models.',
          47,
        ),
      },
      {
        eyebrow: 'FREE ONLINE REVISION • PRINT ON AMAZON UK',
        titleLines: ['Free Online Revision.', 'Matching Books on Amazon.'],
        titleSize: 48,
        titleStartY: 136,
        imagePanel: {
          path: path.join(MED_APLUS, '04_aplus_comparison_series_970x600.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 560,
          frameColor: '#faf6ee',
        },
        bodyStartY: 896,
        bodyLines: wrapLines(
          'Weimar & Nazi Germany follows next, with Elizabeth, Cold War, Middle East, Crime & AQA 2027 Armada/Hastings rolling out weekly.',
          47,
        ),
        ctaPill: "Amazon UK: Search 'HistoryStep Medicine' • historystep.co.uk",
        ctaFontSize: 22,
      },
    ],
  },
  {
    id: 'carousel_02_armada_portrait_hidden_clues',
    caption: `Look closely at the two windows behind Queen Elizabeth I in the Armada Portrait (c. 1588) — every detail was painted as royal propaganda.\n\nSwipe through 3 hidden visual clues inside this verified public-domain portrait (100% Verified Museum Archives • Zero AI Art).\n\nStudying Elizabethan England for KS3 or AQA/Edexcel GCSE? Hear the Two-Voice Guided Source Tour and explore the free interactive lessons & audio at https://historystep.co.uk — with our matching AQA 2027 Spanish Armada revision book coming soon on Amazon UK.\n\n#TudorHistory #ElizabethI #SpanishArmada #GCSEHistory #HistoryStep`,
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
        eyebrow: 'GUIDED SOURCE TOUR & 2027 BOOK SERIES',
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
          'Free interactive Elizabethan lessons & British studio audio at historystep.co.uk — 2027 AQA Spanish Armada revision book coming soon on Amazon UK.',
          47,
        ),
        ctaPill: 'Explore Free Interactive Audio at historystep.co.uk',
      },
    ],
  },
  {
    id: 'carousel_03_bayeux_helmet_1066',
    caption: `Look at the Latin stitched right above William’s head on the Bayeux Tapestry: "HIC EST WILLELMUS DVX" — Here is Duke William.\n\nWhy did the Norman leader tip his helmet back in the middle of the Battle of Hastings (1066)? Swipe through three primary-source details from the Tapestry (100% Verified Museum Archives • Zero AI Art).\n\nExplore free interactive 1066–1088 lessons, Bayeux source tours & quizzes at https://historystep.co.uk\n\n#1066 #BattleOfHastings #BayeuxTapestry #GCSEHistory #HistoryStep`,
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
          'Free interactive 1066–1088 lessons, Bayeux source tours & quizzes at historystep.co.uk — matching AQA 2027 Battle of Hastings book coming soon on Amazon UK.',
          47,
        ),
        ctaPill: 'Open Free at historystep.co.uk',
      },
    ],
  },
  {
    id: 'carousel_04_free_site_plus_amazon_books',
    caption: `How HistoryStep works — simple, calm, and built by a practising UK History teacher:\n\n1. Free digital revision at historystep.co.uk — KS1 to GCSE lessons, British Studio read-aloud audio, verified museum sources & interactive quizzes (zero student logins, zero ads).\n2. Matching print books rolling out gradually on Amazon UK — A4 active-recall & blurt paperbacks paired with free QR audio.\n\n100% Verified Museum Archives • Zero AI Art.\n\nGCSE Revision Series (Medicine & Weimar live now): https://www.amazon.co.uk/dp/B0HXX81V6V\nExplore free online: https://historystep.co.uk\n\n#UKHistory #GCSEHistory #KS3History #HomeEducationUK #HistoryStep`,
    slides: [
      {
        eyebrow: 'PINNED GUIDE • HOW HISTORYSTEP WORKS',
        titleLines: ['Free Digital History.', 'Print Books on Amazon UK.'],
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
          'Built by a practising UK History teacher: everything interactive stays free online at historystep.co.uk, while physical A4 revision books roll out weekly on Amazon UK.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: 'PART 1 • 100% FREE ON ANY DEVICE',
        titleLines: ['KS1–GCSE Lessons, Quizzes', '& British Studio Audio'],
        titleSize: 48,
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
          'Zero student accounts, zero tracking cookies, zero ads. Includes Calm Read typography, coloured page tints, interactive Hide & Blurt, and narrated museum tours.',
          47,
        ),
      },
      {
        eyebrow: 'PART 2 • VERIFIED PRIMARY SOURCES',
        titleLines: ['Real Museum Archives.', 'Zero AI-Generated Art.'],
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
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Every portrait, parchment, map, and engraving comes from genuine public-domain, CC0, or museum holdings — never AI-invented faces or garbled historical maps.',
          47,
        ),
      },
      {
        eyebrow: 'PART 3 • PRINT EDITIONS ON AMAZON UK',
        titleLines: ['Calm A4 Blurt Books', 'Paired With Free QR Audio'],
        titleSize: 49,
        titleStartY: 132,
        imagePanel: {
          path: path.join(MED_APLUS, '04_aplus_comparison_series_970x600.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Edexcel Medicine Through Time is live now (£7.99), followed gradually by Weimar Germany, Elizabeth, Cold War, Middle East, Crime & AQA 2027 site guides.',
          47,
        ),
      },
      {
        eyebrow: 'START REVISING TODAY',
        titleLines: ['Bookmark the Free Site.', 'Collect Books as They Launch.'],
        titleSize: 47,
        titleStartY: 136,
        imagePanel: {
          path: path.join(MED_APLUS, '01_aplus_facing_spread_970x600.png'),
          x: 64,
          y: 282,
          w: 952,
          h: 550,
          frameColor: '#faf6ee',
        },
        bodyStartY: 888,
        bodyLines: wrapLines(
          'Free digital lessons & studio audio live 24/7 at historystep.co.uk. Physical 1-Min Knowledge & Blurt paperbacks on Amazon UK.',
          47,
        ),
        ctaPill: 'Free App: historystep.co.uk  •  Books: Amazon UK',
      },
    ],
  },
  {
    id: 'carousel_05_praise_postcards_free',
    caption: `Swap plastic stickers for real museum praise postcards — 100% free for UK History teachers! 🏛️✉️\n\nHistoryStep Praise Postcards Studio gives you 256 genuine Public Domain & CC0 museum artworks ready to print on standard A4 card:\n• Series I (16 universal museum cards) + 30 KS2, KS3 & GCSE curriculum packs (Medicine, Weimar, Elizabeth, Ancient Egypt, Romans, Benin, WW2 & more)\n• Pure B&W backs with 6 tick-box praise habits, curator’s historical note & an evergreen HistoryStep QR code linking families to free revision\n• Postal (Royal Mail compliant) OR Hand-Delivery backs — print A4 Landscape, Flip Short Edge\n• Zero logins, zero tracking, zero student data (everything stays in your browser)\n• 100% Verified Museum Archives • Zero AI Art\n\nOpen the free Praise Postcards Studio: https://historystep.co.uk/postcards\nMatching GCSE Revision & Blurt Books on Amazon UK: https://www.amazon.co.uk/dp/B0HXX81V6V\n\n#UKHistory #HistoryTeacher #GCSEHistory #KS3History #KS2History #HistoryStep`,
    slides: [
      {
        eyebrow: 'FREE FOR UK HISTORY TEACHERS • 256 MUSEUM CARDS',
        titleLines: ['Swap Plastic Stickers for', 'Real Museum Praise Postcards'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'temp_backups/postcards_wave3_preview/series1/series1_s1_front.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          '256 free classroom praise postcards built from genuine museum plates — Series I (16 universal cards) plus 30 KS2, KS3 & GCSE curriculum packs.',
          47,
        ),
        showTrustPill: true,
      },
      {
        eyebrow: '30 KS2, KS3 & GCSE CURRICULUM PACKS',
        titleLines: ['Match the Postcard to', 'the Exact Topic You Teach'],
        titleSize: 50,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'temp_backups/postcards_preview_v3/units/edexcel_medicine_s1_front.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Medicine Through Time, Weimar Germany, Elizabeth I, Ancient Egypt, Romans, Norman England, Benin, WW2 & 22 more — 8 curated plates per unit.',
          47,
        ),
      },
      {
        eyebrow: 'CRISP B&W BACKS • EVERGREEN REVISION QR',
        titleLines: ['6 Praise Habits, Museum Note', '& Free Family Revision QR'],
        titleSize: 47,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'temp_backups/postcards_wave3_preview/series1/series1_s1_back.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#ffffff',
          crop: { x: 0.505, y: 0.0, w: 0.495, h: 0.495 },
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Every postcard back carries 6 tick-box historian habits, a short curator’s note, and an evergreen QR code linking home to free HistoryStep audio & quizzes.',
          47,
        ),
      },
      {
        eyebrow: 'ZERO LOGINS • ZERO TRACKING • ZERO STUDENT PII',
        titleLines: ['Print in 60 Seconds —', 'Zero Data Leaves Your Device'],
        titleSize: 48,
        titleStartY: 132,
        imagePanel: {
          path: path.join(ROOT, 'temp_backups/postcards_preview_v3/ui/postcards_ui_fronts.png'),
          x: 64,
          y: 280,
          w: 952,
          h: 590,
          frameColor: '#faf6ee',
        },
        bodyStartY: 926,
        bodyLines: wrapLines(
          'Download ready-to-print A4 duplex PDFs (Flip Short Edge) or mix any 4 plates in your browser. Switch between Royal Mail & Hand-Delivery backs in one click.',
          47,
        ),
      },
      {
        eyebrow: 'FREE FOREVER • NO ACCOUNT NEEDED',
        titleLines: ['256 Free Museum Postcards', 'Ready for Next Term'],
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
          'Explore all 30 curriculum packs & Series I free at historystep.co.uk/postcards. Matching GCSE Revision & Blurt paperbacks rolling out on Amazon UK.',
          47,
        ),
        ctaPill: 'Free Studio: historystep.co.uk/postcards',
      },
    ],
  },
];

async function main() {
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  const legacyDir = path.join(OUT_ROOT, 'carousel_01_real_booklets_not_ai_slop');
  if (fs.existsSync(legacyDir)) {
    fs.rmSync(legacyDir, { recursive: true, force: true });
    console.log('🧹 Removed superseded carousel_01_real_booklets_not_ai_slop');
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
