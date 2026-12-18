#!/usr/bin/env node
/**
 * Builds the HistoryStep TES Launch Pack visual assets:
 *  - exports/tes/branding/historystep_tes_avatar_512x512.png
 *  - exports/tes/branding/historystep_tes_banner_1096x236.png
 *  - cover_thumbnail.png (1200x900) inside each of the 4 flagship TES folders
 *
 * Strictly zero URLs, zero .co.uk domains, zero school identifiers on any image
 * to remain 100% compliant with TES marketplace rules.
 */

const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const TES_DIR = path.join(ROOT, 'exports', 'tes');
const BRANDING_DIR = path.join(TES_DIR, 'branding');

function toDataUri(absPath, mime) {
  const b64 = fs.readFileSync(absPath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const FONT_LINKS = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
`;

function renderBannerHtml(svgMarkup) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
${FONT_LINKS}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1096px;
    height: 236px;
    overflow: hidden;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    background: #0b132b;
  }
  .banner {
    position: relative;
    width: 1096px;
    height: 236px;
    background:
      radial-gradient(circle at 86% 24%, rgba(251, 191, 36, 0.16) 0%, transparent 45%),
      radial-gradient(circle at 18% 80%, rgba(56, 189, 248, 0.14) 0%, transparent 48%),
      linear-gradient(125deg, #0b132b 0%, #172a66 52%, #1e3a8a 100%);
    display: flex;
    align-items: center;
    padding: 0 46px 0 248px; /* Left 230px kept clear for TES avatar overlap */
    border-top: 3px solid #d97706;
    border-bottom: 3px solid #d97706;
  }
  .grid-overlay {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 44px 44px;
    pointer-events: none;
  }
  /* Subtle decorative emblem silhouette in the left safe-zone top corner only (no text) */
  .safe-zone-guide {
    position: absolute;
    left: 0;
    top: 0;
    width: 230px;
    height: 236px;
    background: linear-gradient(90deg, rgba(8, 13, 30, 0.36) 0%, transparent 100%);
    pointer-events: none;
  }
  .lockup {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 24px;
    width: 100%;
  }
  .logo-box {
    width: 104px;
    height: 104px;
    flex-shrink: 0;
    border-radius: 22px;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.42), 0 0 0 2px rgba(251, 191, 36, 0.55);
    overflow: hidden;
  }
  .logo-box svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .copy {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .brand-row {
    display: flex;
    align-items: baseline;
    gap: 14px;
  }
  .brand-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 54px;
    font-weight: 900;
    line-height: 1;
    letter-spacing: -0.01em;
    color: #ffffff;
  }
  .brand-title span {
    color: #fbbf24;
  }
  .brand-kicker {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #fde68a;
    background: rgba(217, 119, 6, 0.22);
    border: 1px solid rgba(251, 191, 36, 0.45);
    padding: 4px 10px;
    border-radius: 999px;
  }
  .subtitle {
    font-size: 18px;
    font-weight: 600;
    color: #e2e8f0;
    letter-spacing: 0.01em;
  }
  .chips {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 2px;
  }
  .chip {
    font-size: 12px;
    font-weight: 700;
    color: #bfdbfe;
    background: rgba(15, 23, 42, 0.55);
    border: 1px solid rgba(148, 163, 184, 0.35);
    padding: 5px 12px;
    border-radius: 6px;
    letter-spacing: 0.02em;
  }
</style>
</head>
<body>
  <div class="banner">
    <div class="grid-overlay"></div>
    <div class="safe-zone-guide"></div>
    <div class="lockup">
      <div class="logo-box">${svgMarkup}</div>
      <div class="copy">
        <div class="brand-row">
          <div class="brand-title">History<span>Step</span></div>
          <div class="brand-kicker">UK Curriculum Publishing</div>
        </div>
        <div class="subtitle">Museum-Grade History Resources · KS2 · KS3 · GCSE (9–1)</div>
        <div class="chips">
          <span class="chip">Classroom Textbooks</span>
          <span class="chip">Pupil Workbooks</span>
          <span class="chip">Retrieval Companions</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function renderThumbHtml(cfg, svgMarkup, imgDataUri) {
  const bulletsHtml = cfg.bullets
    .map(
      (b) => `
      <div class="bullet">
        <span class="bullet-dot"></span>
        <span>${esc(b)}</span>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
${FONT_LINKS}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 900px;
    overflow: hidden;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    background: #0b132b;
    color: #0f172a;
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 900px;
    background: linear-gradient(145deg, #f8fafc 0%, #eef2ff 56%, #e2e8f0 100%);
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    border: 14px solid #0b132b;
  }
  .gold-frame {
    position: absolute;
    inset: 14px;
    border: 2px solid rgba(217, 119, 6, 0.55);
    pointer-events: none;
    z-index: 10;
  }
  .left {
    padding: 54px 44px 48px 54px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .badge-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .free-pill {
    background: #047857;
    color: #ffffff;
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 7px 14px;
    border-radius: 6px;
  }
  .stage-pill {
    background: #1e3a8a;
    color: #fde68a;
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 7px 14px;
    border-radius: 6px;
  }
  .title {
    margin-top: 24px;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 46px;
    font-weight: 900;
    line-height: 1.09;
    color: #0b132b;
    letter-spacing: -0.015em;
  }
  .subtitle {
    margin-top: 14px;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.4;
    color: #334155;
  }
  .panel {
    margin-top: 26px;
    background: #ffffff;
    border: 1.5px solid #cbd5e1;
    border-left: 6px solid #d97706;
    border-radius: 12px;
    padding: 22px 24px;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.07);
    display: flex;
    flex-direction: column;
    gap: 13px;
  }
  .panel-head {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #b45309;
  }
  .bullet {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.35;
    color: #0f172a;
  }
  .bullet-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #1e3a8a;
    margin-top: 7px;
    flex-shrink: 0;
  }
  .brand-footer {
    margin-top: 24px;
    display: flex;
    align-items: center;
    gap: 14px;
    padding-top: 18px;
    border-top: 1.5px solid rgba(15, 23, 42, 0.12);
  }
  .brand-icon {
    width: 48px;
    height: 48px;
    border-radius: 11px;
    overflow: hidden;
    flex-shrink: 0;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.18);
  }
  .brand-icon svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .brand-text-main {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 26px;
    font-weight: 900;
    color: #0b132b;
    line-height: 1.05;
  }
  .brand-text-sub {
    font-size: 14px;
    font-weight: 700;
    color: #475569;
    margin-top: 2px;
  }
  .right {
    background: linear-gradient(165deg, #0b132b 0%, #172a66 100%);
    padding: 46px 46px 46px 36px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: stretch;
  }
  .plate-card {
    flex: 1;
    background: #ffffff;
    border-radius: 14px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 44px rgba(0, 0, 0, 0.42);
    border: 2px solid rgba(251, 191, 36, 0.65);
    overflow: hidden;
  }
  .plate-img-wrap {
    position: relative;
    flex: 1;
    border-radius: 8px;
    overflow: hidden;
    background: #0f172a;
  }
  .plate-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: ${esc(cfg.imgPosition || 'center center')};
    display: block;
  }
  .plate-tag {
    position: absolute;
    top: 14px;
    left: 14px;
    background: rgba(11, 19, 43, 0.9);
    color: #fbbf24;
    border: 1.5px solid rgba(251, 191, 36, 0.7);
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 6px 12px;
    border-radius: 6px;
  }
  .plate-caption {
    padding: 14px 6px 4px 6px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .plate-cap-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 20px;
    font-weight: 800;
    color: #0b132b;
    line-height: 1.2;
  }
  .plate-cap-meta {
    font-size: 13px;
    font-weight: 600;
    color: #475569;
  }
  .right-footer {
    margin-top: 22px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #e2e8f0;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .right-footer-pill {
    background: rgba(251, 191, 36, 0.16);
    border: 1px solid rgba(251, 191, 36, 0.5);
    color: #fde68a;
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.07em;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="gold-frame"></div>
    <div class="left">
      <div>
        <div class="badge-row">
          <span class="free-pill">Free Resource</span>
          <span class="stage-pill">${esc(cfg.stageBadge)}</span>
        </div>
        <h1 class="title">${esc(cfg.title)}</h1>
        <p class="subtitle">${esc(cfg.subtitle)}</p>
        <div class="panel">
          <div class="panel-head">Included In This Download</div>
          ${bulletsHtml}
        </div>
      </div>
      <div class="brand-footer">
        <div class="brand-icon">${svgMarkup}</div>
        <div>
          <div class="brand-text-main">HistoryStep</div>
          <div class="brand-text-sub">${esc(cfg.footerNote)}</div>
        </div>
      </div>
    </div>
    <div class="right">
      <div class="plate-card">
        <div class="plate-img-wrap">
          <img src="${imgDataUri}" alt="${esc(cfg.plateTitle)}" />
          <div class="plate-tag">${esc(cfg.plateTag)}</div>
        </div>
        <div class="plate-caption">
          <div class="plate-cap-title">${esc(cfg.plateTitle)}</div>
          <div class="plate-cap-meta">${esc(cfg.plateMeta)}</div>
        </div>
      </div>
      <div class="right-footer">
        <span>${esc(cfg.specLabel)}</span>
        <span class="right-footer-pill">${esc(cfg.pagesBadge)}</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

const THUMB_CONFIGS = [
  {
    folder: '01_GCSE_Edexcel_Weimar_Retrieval_Companion',
    stageBadge: 'Edexcel GCSE (9–1) · 1HI0',
    title: 'Weimar & Nazi Germany, 1918–39 Retrieval Companion',
    subtitle: 'Spaced-retrieval pupil booklet & separate printable answer key across all 4 Key Topics.',
    bullets: [
      '20-Page Pupil Retrieval Companion (Print-Ready PDF)',
      '8-Page Full Teacher & Pupil Answer Key (8pt+ untruncated)',
      'Tiered recall pips (Core, Challenge, Synthesis) + throwbacks',
      'Per-lesson QR codes to open interactive answer keys (no login)',
    ],
    footerNote: 'Print-Ready PDF Pack · BDA-Friendly Typography',
    imageRel: 'public/images/weimar_assembly_1919.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center 48%',
    plateTag: 'Primary Photograph · 1919',
    plateTitle: 'Weimar National Assembly',
    plateMeta: 'German National Theatre, Weimar, 1919 (Public Domain)',
    specLabel: 'Paper 3 · Key Topics 1–4',
    pagesBadge: '28 Pages Total',
  },
  {
    folder: '02_GCSE_AQA_Elizabeth_2027_Armada_Pack',
    stageBadge: 'AQA GCSE (9–1) · 8145',
    title: 'Elizabethan England & 2027 Spanish Armada Pack',
    subtitle: '2027 Historic Environment site pack paired with the complete unit Retrieval Companion.',
    bullets: [
      '8-Page 2027 Spanish Armada Historic Environment Pack',
      '16-Page Elizabethan England Pupil Retrieval Companion',
      '7-Page Full Printable Answer Key for rapid self-marking',
      'Aligned to Paper 2 Section B (c. 1568–1603 & 1588 Armada)',
    ],
    footerNote: 'Print-Ready PDF Pack · 2027 Exam Ready',
    imageRel: 'public/images/aqa_elizabethan_england/l05_banner_hardwick_hall.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center 48%',
    plateTag: 'Elizabethan Architecture',
    plateTitle: 'Hardwick Hall, Derbyshire',
    plateMeta: 'Built 1590–97 for Bess of Hardwick (CC BY-SA)',
    specLabel: 'Paper 2 · c. 1568–1603',
    pagesBadge: '31 Pages Total',
  },
  {
    folder: '03_KS3_Interwar_and_WW2_Retrieval_and_Sample_Spread',
    stageBadge: 'Key Stage 3 · Year 9',
    title: 'Interwar Dictatorships & WW2 Pack + Sample Spread',
    subtitle: 'Spaced-retrieval quiz companion plus a full 2-page Enquiry 1 Pupil Workbook sample.',
    bullets: [
      '8-Page KS3 Retrieval Companion + 3-Page Printable Answer Key',
      '2-Page Enquiry 1 Sample Workbook Spread (Verso + Recto)',
      'Borderless 8.5mm ruled canvas & structured chronological spine',
      'QR codes to open interactive answer keys & audio tours (no login)',
    ],
    footerNote: 'Print-Ready PDF Pack · Monochrome Interior',
    imageRel: 'public/images/interwar_ww2/l05_banner_indian_army_burma_1944.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center 14%',
    plateTag: 'Imperial War Museum · 1944',
    plateTitle: 'Indian Army Troops, Burma',
    plateMeta: 'Commonwealth forces in Burma, 1944 (Public Domain)',
    specLabel: 'KS3 Global Conflict · 1919–45',
    pagesBadge: '13 Pages Total',
  },
  {
    folder: '04_KS2_Stone_Age_to_Iron_Age_Retrieval_and_Sample',
    stageBadge: 'Key Stage 2 · Primary',
    title: 'Stone Age to Iron Age Retrieval & Doggerland Sample',
    subtitle: 'Child-friendly spaced retrieval companion, answer key & Lesson 1 Doggerland sample.',
    bullets: [
      '4-Page KS2 Retrieval Companion + 2-Page Answer Key',
      '2-Page Lesson 1 Doggerland Sample Worksheet (800,000 BC–AD 43)',
      'Age-calibrated Lexend & BDA-friendly primary layout',
      'QR links to open interactive answer keys (no login required)',
    ],
    footerNote: 'Print-Ready PDF Pack · Primary Safeguarding Safe',
    imageRel: 'public/units/ks2_stone_to_iron_age/assets/banner_unit_hero.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center 70%',
    plateTag: 'Neolithic Monument',
    plateTitle: 'Stonehenge at Solstice',
    plateMeta: 'Salisbury Plain, Wiltshire (CC BY)',
    specLabel: 'KS2 Prehistory · 800,000 BC–AD 43',
    pagesBadge: '8 Pages Total',
  },
  {
    folder: '05_GCSE_Edexcel_Medicine_and_Western_Front_Pack',
    stageBadge: 'Edexcel GCSE (9–1) · 1HI0',
    title: 'Medicine in Britain & Western Front Retrieval Pack',
    subtitle: 'Full c1250–present Retrieval Companion paired with the WW1 Western Front Historic Environment pack.',
    bullets: [
      '24-Page Medicine Through Time Companion + 10-Page Answer Key',
      '8-Page WW1 Western Front Historic Environment Pack + 3-Page Key',
      '308 tiered recall questions across all 5 Key Topics (26 lessons)',
      'QR codes to open interactive web answer keys (no login required)',
    ],
    footerNote: 'Print-Ready PDF Pack · Paper 1 Thematic + Historic Env',
    imageRel: 'public/images/medicine_cover.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center 18%',
    plateTag: 'Renaissance Anatomy · c. 1543',
    plateTitle: 'Andreas Vesalius',
    plateMeta: 'Portrait after Titian / Calcar, Hermitage (Public Domain)',
    specLabel: 'Paper 1 · c1250–Present + WW1',
    pagesBadge: '45 Pages Total',
  },
  {
    folder: '06_GCSE_AQA_Norman_England_2027_Hastings_Pack',
    stageBadge: 'AQA GCSE (9–1) · 8145',
    title: 'Norman England, c1066–c1100 & 2027 Hastings Pack',
    subtitle: 'Complete unit spaced-retrieval companion & answer key including the 2027 Battle of Hastings site study.',
    bullets: [
      '16-Page Norman England Pupil Retrieval Companion (Print-Ready)',
      '7-Page Full Printable Answer Key (8pt+ untruncated marking bank)',
      '154 tiered recall questions spanning Conquest, Control & 2027 Hastings',
      'QR codes to open interactive web answer keys (no login required)',
    ],
    footerNote: 'Print-Ready PDF Pack · 2027 Exam Ready',
    imageRel: 'public/images/aqa_norman_england/cover_unit_norman.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center center',
    plateTag: 'Bayeux Tapestry · c. 1077',
    plateTitle: 'Duke William at Hastings',
    plateMeta: 'William lifts his helmet to rally Norman cavalry (Public Domain)',
    specLabel: 'Paper 2 · c1066–c1100 + 2027 Site',
    pagesBadge: '23 Pages Total',
  },
  {
    folder: '07_KS3_Cold_War_Retrieval_and_Sample_Spread',
    stageBadge: 'Key Stage 3 · Year 9',
    title: 'The Cold War (1945–91) Pack + Sample Workbook Spread',
    subtitle: 'Spaced-retrieval companion, printable answer key & a full 2-page Enquiry 1 Workbook sample.',
    bullets: [
      '12-Page KS3 Cold War Retrieval Companion + 4-Page Answer Key',
      '2-Page Enquiry 1 Sample Workbook Spread (Verso + Recto)',
      'Borderless 8.5mm ruled canvas & structured 5-stage notes spine',
      'QR codes to open interactive answer keys & audio tours (no login)',
    ],
    footerNote: 'Print-Ready PDF Pack · Monochrome Interior',
    imageRel: 'public/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center 35%',
    plateTag: 'Primary Photograph · 1948',
    plateTitle: 'The Berlin Airlift',
    plateMeta: 'USAF C-54 Skymaster landing at Tempelhof, 1948 (Public Domain)',
    specLabel: 'KS3 Modern World · 1945–91',
    pagesBadge: '18 Pages Total',
  },
  {
    folder: '08_KS2_Roman_Britain_Retrieval_and_Sample',
    stageBadge: 'Key Stage 2 · Primary',
    title: 'Roman Britain (AD 43–410) Retrieval & Lesson 1 Sample',
    subtitle: 'Child-friendly spaced retrieval companion, answer key & Lesson 1 Celtic Britain worksheet.',
    bullets: [
      '4-Page KS2 Roman Britain Retrieval Companion + 2-Page Answer Key',
      '2-Page Lesson 1 Celtic Britain Sample Worksheet (AD 43–410)',
      'Age-calibrated Lexend & BDA-friendly primary layout',
      'QR links to open interactive answer keys (no login required)',
    ],
    footerNote: 'Print-Ready PDF Pack · Primary Safeguarding Safe',
    imageRel: 'public/units/ks2_romans/assets/hadrians_wall_housesteads_crags.jpg',
    imageMime: 'image/jpeg',
    imgPosition: 'center 52%',
    plateTag: 'Roman Frontier · AD 122',
    plateTitle: "Hadrian's Wall, Housesteads",
    plateMeta: 'Whin Sill crags, Northumberland (CC BY-SA)',
    specLabel: 'KS2 Roman Britain · AD 43–410',
    pagesBadge: '8 Pages Total',
  },
];

async function main() {
  fs.mkdirSync(BRANDING_DIR, { recursive: true });

  // 1. Copy 512x512 avatar
  const srcAvatar = path.join(ROOT, 'public', 'icon-512.png');
  const dstAvatar = path.join(BRANDING_DIR, 'historystep_tes_avatar_512x512.png');
  fs.copyFileSync(srcAvatar, dstAvatar);
  console.log('Avatar copied ->', path.relative(ROOT, dstAvatar));

  const svgMarkup = fs.readFileSync(path.join(ROOT, 'public', 'icon-512.svg'), 'utf8');

  const executablePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
  });

  try {
    // 2. Render 1096x236 Shop Banner
    {
      const page = await browser.newPage();
      await page.setViewport({ width: 1096, height: 236, deviceScaleFactor: 1 });
      await page.setContent(renderBannerHtml(svgMarkup), { waitUntil: 'networkidle0', timeout: 25000 }).catch(() => {});
      await page.evaluate(() => document.fonts && document.fonts.ready);
      const outBanner = path.join(BRANDING_DIR, 'historystep_tes_banner_1096x236.png');
      await page.screenshot({ path: outBanner, type: 'png' });
      await page.close();
      console.log('Banner rendered (1096x236) ->', path.relative(ROOT, outBanner));
    }

    // 3. Render 4 Cover Thumbnails (1200x900)
    for (const cfg of THUMB_CONFIGS) {
      const imgAbs = path.join(ROOT, cfg.imageRel);
      if (!fs.existsSync(imgAbs)) {
        throw new Error(`Missing archival image: ${imgAbs}`);
      }
      const imgDataUri = toDataUri(imgAbs, cfg.imageMime);
      const outDir = path.join(TES_DIR, cfg.folder);
      fs.mkdirSync(outDir, { recursive: true });
      const outThumb = path.join(outDir, 'cover_thumbnail.png');

      const page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 900, deviceScaleFactor: 1 });
      await page.setContent(renderThumbHtml(cfg, svgMarkup, imgDataUri), { waitUntil: 'networkidle0', timeout: 25000 }).catch(() => {});
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await page.screenshot({ path: outThumb, type: 'png' });
      await page.close();
      console.log('Thumbnail rendered (1200x900) ->', path.relative(ROOT, outThumb));
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
