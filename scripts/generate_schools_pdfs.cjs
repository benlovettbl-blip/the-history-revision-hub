#!/usr/bin/env node
/**
 * Compile 3 commercially neutral, museum-grade HistoryStep institutional PDFs:
 *   1. public/pdfs/historystep_whole_school_course_catalogue.pdf (3-4 pages, all live courses)
 *   2. public/pdfs/historystep_school_dpo_safeguarding_summary.pdf (strictly 1 page)
 *   3. public/pdfs/historystep_teacher_hod_brief.pdf (strictly 1 page)
 *
 * Reads live stats from `src/data/seo_routes.js` + `data/*.json` so counts never drift.
 * Enforces `pdf-parse` page gates + exports page PNGs to `temp_backups/schools_pdf_qa/`.
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const PDF_OUT_DIR = path.join(ROOT, 'public', 'pdfs');
const QA_DIR = path.join(ROOT, 'temp_backups', 'schools_pdf_qa');

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];

function resolveChromePath() {
  const found = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error(`No Chrome/Edge executable found in: ${CHROME_CANDIDATES.join(', ')}`);
  }
  return found;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function countFilesByExt(dir, ext) {
  let count = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) count += countFilesByExt(full, ext);
    else if (entry.name.toLowerCase().endsWith(ext)) count++;
  }
  return count;
}

function cleanBoardLabel(rawBoard = '') {
  return String(rawBoard)
    .replace(/^Pearson Edexcel GCSE History\s*/i, 'Edexcel 1HI0 ')
    .replace(/^Pearson Edexcel International GCSE History\s*\(4HI1\/([^)]+)\)/i, 'Edexcel 4HI1/$1')
    .replace(/^Pearson Edexcel International GCSE History\s*/i, 'Edexcel 4HI1 ')
    .replace(/^AQA GCSE History\s*/i, 'AQA 8145 ')
    .replace(/^Cambridge OCR GCSE Ancient History\s*/i, 'OCR J198 ')
    .replace(/^Cambridge IGCSE History\s*\(0470\/0977\s*[•·-]\s*([^)]+)\)/i, 'CIE 0470/0977 • $1')
    .replace(/^Cambridge IGCSE History\s*/i, 'CIE 0470/0977 ')
    .replace(/^UK National Curriculum Key Stage 1 Primary History$/i, 'KS1 NC')
    .replace(/^UK National Curriculum Key Stage 2 Primary History$/i, 'KS2 NC')
    .replace(/^UK National Curriculum Key Stage 2 Primary & KS2–KS3 Bridge Local History$/i, 'KS2–KS3 Bridge')
    .replace(/^UK National Curriculum Key Stage 3.*$/i, 'KS3 NC')
    .replace(/\s+/g, ' ')
    .trim();
}

function collectCatalogPdfUrls(entry, out = []) {
  if (!entry) return out;
  if (typeof entry === 'string') {
    const clean = entry.split(/[?#]/)[0];
    if (clean.toLowerCase().endsWith('.pdf')) out.push(clean);
    return out;
  }
  if (Array.isArray(entry)) {
    for (const item of entry) collectCatalogPdfUrls(item, out);
    return out;
  }
  if (typeof entry === 'object') {
    for (const value of Object.values(entry)) collectCatalogPdfUrls(value, out);
  }
  return out;
}

function detectPackPills(unitId, ksGroup, catalogEntry, cachedRootFiles, r2PdfKeysSet) {
  const pills = [];
  const hasR2Prefix = (prefix) => {
    if (!r2PdfKeysSet || r2PdfKeysSet.size === 0) return false;
    for (const k of r2PdfKeysSet) {
      if (k.startsWith(prefix)) return true;
    }
    return false;
  };
  const hasR2File = (relKey) => Boolean(r2PdfKeysSet && r2PdfKeysSet.has(relKey));

  if (ksGroup === 'ks1') {
    const dir = path.join(PDF_OUT_DIR, unitId);
    const localFiles = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    const r2DirPrefix = `pdfs/${unitId}/`;
    const matchesSub = (token) =>
      localFiles.some((f) => f.includes(token)) ||
      (r2PdfKeysSet
        ? Array.from(r2PdfKeysSet).some((k) => k.startsWith(r2DirPrefix) && k.includes(token))
        : false);
    if (matchesSub('storybook')) pills.push('Storybook');
    if (matchesSub('carpet_slides')) pills.push('Slides');
    if (matchesSub('floorbook')) pills.push('Floorbook');
    if (matchesSub('quick_card')) pills.push('Teacher Card');
    return pills.length ? pills.join(' · ') : 'Story Pack';
  }

  const rootFiles = cachedRootFiles || (fs.existsSync(PDF_OUT_DIR) ? fs.readdirSync(PDF_OUT_DIR) : []);
  const catalogUrls = collectCatalogPdfUrls(catalogEntry);
  const unitDir = path.join(PDF_OUT_DIR, unitId);
  const unitFiles = fs.existsSync(unitDir) ? fs.readdirSync(unitDir) : [];

  const hasTb =
    rootFiles.some((f) => f.startsWith(`${unitId}_textbook`) && f.endsWith('.pdf')) ||
    hasR2Prefix(`pdfs/${unitId}_textbook`) ||
    catalogUrls.some((u) => /textbook/i.test(u));
  const hasWb =
    rootFiles.some((f) => f.startsWith(`${unitId}_pupil_workbook`) && f.endsWith('.pdf')) ||
    hasR2Prefix(`pdfs/${unitId}_pupil_workbook`) ||
    hasR2File(`pdfs/${unitId}/${unitId}_lesson_01_workbook.pdf`) ||
    unitFiles.includes(`${unitId}_lesson_01_workbook.pdf`) ||
    catalogUrls.some((u) => /workbook/i.test(u));
  const hasMs =
    rootFiles.some((f) => f.startsWith(`${unitId}`) && f.includes('markscheme') && f.endsWith('.pdf')) ||
    (r2PdfKeysSet
      ? Array.from(r2PdfKeysSet).some((k) => k.startsWith(`pdfs/${unitId}`) && k.includes('markscheme'))
      : false) ||
    catalogUrls.some((u) => /markscheme|answer_key/i.test(u));
  const hasRet =
    rootFiles.some((f) => f.startsWith(`${unitId}_retrieval_companion`) && f.endsWith('.pdf')) ||
    hasR2Prefix(`pdfs/${unitId}_retrieval_companion`) ||
    catalogUrls.some((u) => /retrieval_companion|Master_Knowledge_Retrieval/i.test(u));
  const hasTrio =
    rootFiles.some((f) => f.startsWith(`${unitId}_1min_revision_`) && f.endsWith('.pdf')) ||
    hasR2File(`pdfs/${unitId}_1min_revision_pack.pdf`) ||
    hasR2File(`pdfs/${unitId}_1min_revision_cards.pdf`);
  const hasAqaHe =
    rootFiles.some((f) => f.startsWith('aqa_he_') && f.endsWith('.pdf')) ||
    hasR2Prefix('pdfs/aqa_elizabethan_england/aqa_he_') ||
    hasR2Prefix('pdfs/aqa_norman_england/aqa_he_') ||
    unitFiles.some((f) => f.startsWith('aqa_he_')) ||
    catalogUrls.some((u) => /aqa_he_/i.test(u));
  if (hasTb) pills.push('TB');
  if (hasWb) pills.push('WB');
  if (hasMs) pills.push('TC');
  if (hasRet) pills.push('QR');
  if (hasTrio) pills.push('1-Min');
  if (hasAqaHe && (unitId === 'aqa_elizabethan_england' || unitId === 'aqa_norman_england')) {
    pills.push('2027–29 HE');
  }
  return pills.length ? pills.join(' · ') : 'Web + Print';
}

function getLogoDataUri() {
  const iconPath = path.join(ROOT, 'public', 'icon-192.png');
  if (!fs.existsSync(iconPath)) return '';
  return `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`;
}

function loadLiveInventory(seoRoutes, unitResourcesCatalog) {
  const rows = [];
  let totalLessons = 0;
  let totalBlocks = 0;
  let totalSources = 0;
  const cachedRootFiles = fs.existsSync(PDF_OUT_DIR) ? fs.readdirSync(PDF_OUT_DIR) : [];

  // Read Cloudflare R2 sync manifests as authoritative live totals so R2-offloaded checkouts never print stale local counts
  let r2PdfKeysSet = null;
  let totalPdfs = 0;
  const pdfManifestPath = path.join(ROOT, 'data', 'r2_pdfs_sync_manifest.json');
  if (fs.existsSync(pdfManifestPath)) {
    const pm = JSON.parse(fs.readFileSync(pdfManifestPath, 'utf8'));
    const keys = Object.keys(pm.files || pm);
    if (keys.length > 0) {
      r2PdfKeysSet = new Set(keys);
      totalPdfs = keys.length;
    }
  }
  if (!totalPdfs) totalPdfs = countFilesByExt(PDF_OUT_DIR, '.pdf');

  let totalAudio = 0;
  const audioManifestPath = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');
  if (fs.existsSync(audioManifestPath)) {
    const am = JSON.parse(fs.readFileSync(audioManifestPath, 'utf8'));
    const keys = Object.keys(am.files || am);
    if (keys.length > 0) totalAudio = keys.length;
  }
  if (!totalAudio) totalAudio = countFilesByExt(path.join(ROOT, 'public', 'audio'), '.mp3');

  for (const route of seoRoutes) {
    const jsonPath = path.join(ROOT, 'data', `${route.unitId}.json`);
    let lessons = 0;
    let blocks = 0;
    let sources = 0;
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const ls = Array.isArray(data.lessons) ? data.lessons : [];
      lessons = ls.length;
      for (const l of ls) {
        if (Array.isArray(l.narrative_blocks)) blocks += l.narrative_blocks.length;
        if (Array.isArray(l.sources)) sources += l.sources.length;
      }
    }
    totalLessons += lessons;
    totalBlocks += blocks;
    totalSources += sources;

    let ksGroup = 'other';
    if (route.keyStage.startsWith('Key Stage 1')) ksGroup = 'ks1';
    else if (route.keyStage.startsWith('Key Stage 2')) ksGroup = 'ks2';
    else if (route.keyStage.startsWith('Key Stage 3')) ksGroup = 'ks3';
    else if (route.keyStage.startsWith('GCSE')) ksGroup = 'gcse';
    else if (route.keyStage.startsWith('IGCSE')) ksGroup = 'igcse';

    rows.push({
      unitId: route.unitId,
      slug: route.slug,
      heading: route.heading,
      keyStage: route.keyStage,
      ksGroup,
      board: cleanBoardLabel(route.examBoard),
      rawBoard: route.examBoard,
      lessons,
      packs: detectPackPills(route.unitId, ksGroup, unitResourcesCatalog?.[route.unitId], cachedRootFiles, r2PdfKeysSet),
    });
  }

  let registeredSources = 0;
  let verifiedAssets = 0;
  const rightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  if (fs.existsSync(rightsPath)) {
    const rights = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
    registeredSources = Number(rights.total_registered_sources || rights.total_sources || 0);
    verifiedAssets = Number(rights.total_verified_assets || 0);
  }

  return {
    rows,
    totalCourses: rows.length,
    totalLessons,
    totalBlocks,
    totalSources,
    totalPdfs,
    totalAudio,
    registeredSources,
    verifiedAssets,
    dateStamp: new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}

const BASE_PRINT_CSS = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #0f172a;
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
    font-size: 9pt;
    line-height: 1.38;
  }
  .a4-sheet {
    width: 210mm;
    height: 297mm;
    padding: 11mm 13mm 11mm 13mm;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    background: #ffffff;
  }
  .a4-sheet:last-of-type {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }
  .masthead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    border-radius: 10px;
    background: linear-gradient(135deg, #0c2340 0%, #172554 100%);
    color: #ffffff;
    border-bottom: 3px solid #fbbf24;
    margin-bottom: 10px;
    flex-shrink: 0;
  }
  .masthead-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .masthead-logo {
    width: 30px;
    height: 30px;
    border-radius: 7px;
    flex-shrink: 0;
  }
  .masthead-title {
    font-size: 13.5pt;
    font-weight: 800;
    line-height: 1.1;
    margin: 0;
    letter-spacing: -0.01em;
  }
  .masthead-sub {
    font-size: 7.5pt;
    color: #cbd5e1;
    margin: 2px 0 0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .masthead-right {
    text-align: right;
    font-size: 7.4pt;
    color: #e2e8f0;
    line-height: 1.35;
  }
  .masthead-right strong {
    color: #fde68a;
    display: block;
    font-size: 7.8pt;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .page-footer {
    margin-top: auto;
    padding-top: 6px;
    border-top: 1px solid #cbd5e1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 7.1pt;
    color: #475569;
    flex-shrink: 0;
  }
  .page-footer > span:last-child {
    white-space: nowrap;
    flex-shrink: 0;
  }
  .page-footer strong {
    color: #0c2340;
  }
  .kicker {
    display: inline-block;
    font-size: 6.8pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #0369a1;
    background: #e0f2fe;
    border: 1px solid #bae6fd;
    padding: 2px 7px;
    border-radius: 999px;
    margin-bottom: 4px;
  }
  .stat-strip {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
    margin-bottom: 9px;
    flex-shrink: 0;
  }
  .stat-box {
    border: 1px solid #cbd5e1;
    border-top: 2.5px solid #0c2340;
    border-radius: 6px;
    padding: 5px 7px;
    text-align: center;
    background: #f8fafc;
  }
  .stat-box strong {
    display: block;
    font-size: 11.5pt;
    font-weight: 800;
    color: #0c2340;
    line-height: 1.15;
  }
  .stat-box span {
    display: block;
    font-size: 6.5pt;
    font-weight: 600;
    color: #475569;
    margin-top: 1px;
  }
  .section-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #0c2340;
    color: #ffffff;
    padding: 4px 9px;
    border-radius: 5px 5px 0 0;
    font-size: 7.8pt;
    font-weight: 800;
    letter-spacing: 0.02em;
    margin-top: 7px;
  }
  .section-bar.is-primary { background: #3730a3; }
  .section-bar.is-ks3 { background: #0369a1; }
  .section-bar.is-edexcel { background: #0c2340; }
  .section-bar.is-aqa { background: #7c2d12; }
  .section-bar.is-ocr { background: #4c1d95; }
  .section-bar.is-igcse { background: #0f766e; }
  .section-bar span.meta {
    font-weight: 600;
    font-size: 6.9pt;
    color: #e2e8f0;
  }
  table.cat-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.05pt;
    line-height: 1.24;
    border: 1px solid #cbd5e1;
    border-top: none;
  }
  table.cat-table th {
    background: #f1f5f9;
    color: #334155;
    font-weight: 700;
    text-align: left;
    padding: 3px 6px;
    border-bottom: 1px solid #cbd5e1;
    font-size: 6.45pt;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  table.cat-table td {
    padding: 3.1px 6px;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: top;
    color: #0f172a;
  }
  table.cat-table tr:nth-child(even) td {
    background: #f8fafc;
  }
  table.cat-table td.num {
    text-align: center;
    font-weight: 700;
    white-space: nowrap;
    color: #0c2340;
  }
  .a4-sheet.is-cat-p1 { padding: 9mm 12mm 9mm 12mm; }
  .a4-sheet.is-cat-p1 .masthead { padding: 7px 12px; margin-bottom: 6px; }
  .a4-sheet.is-cat-p1 .stat-strip { margin-bottom: 6px; }
  .a4-sheet.is-cat-p1 .stat-box { padding: 4px 6px; }
  .a4-sheet.is-cat-p1 .section-bar { margin-top: 5px; padding: 3px 8px; font-size: 7.4pt; }
  .a4-sheet.is-cat-p1 table.cat-table { font-size: 6.65pt; line-height: 1.17; }
  .a4-sheet.is-cat-p1 table.cat-table th { padding: 2.2px 6px; font-size: 6.2pt; }
  .a4-sheet.is-cat-p1 table.cat-table td { padding: 2.15px 6px; }
  table.cat-table td.board {
    white-space: nowrap;
    font-size: 6.5pt;
    color: #334155;
    font-weight: 600;
  }
  table.cat-table td.packs {
    white-space: nowrap;
    font-size: 6.35pt;
    color: #0369a1;
    font-weight: 700;
  }
  .info-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .info-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 7px;
  }
  .card {
    border: 1px solid #cbd5e1;
    border-radius: 7px;
    padding: 8px 10px;
    background: #f8fafc;
  }
  .card.is-accent-navy { border-left: 3.5px solid #0c2340; background: #ffffff; }
  .card.is-accent-green { border-left: 3.5px solid #059669; background: #f0fdf4; }
  .card.is-accent-amber { border-left: 3.5px solid #d97706; background: #fffbeb; }
  .card.is-accent-indigo { border-left: 3.5px solid #4338ca; background: #eef2ff; }
  .card.is-accent-teal { border-left: 3.5px solid #0f766e; background: #f0fdfa; }
  .card h3 {
    margin: 0 0 4px;
    font-size: 8.6pt;
    font-weight: 800;
    color: #0c2340;
  }
  .card p, .card li {
    margin: 0;
    font-size: 7.75pt;
    line-height: 1.38;
    color: #334155;
  }
  .card ul {
    margin: 3px 0 0;
    padding-left: 14px;
  }
  .card li + li {
    margin-top: 2.5px;
  }
  .compact-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.45pt;
    line-height: 1.32;
    border: 1px solid #cbd5e1;
  }
  .compact-table th {
    background: #0c2340;
    color: #ffffff;
    text-align: left;
    padding: 4.5px 7px;
    font-size: 6.9pt;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .compact-table td {
    padding: 4.5px 7px;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: top;
  }
  .compact-table tr:nth-child(even) td {
    background: #f8fafc;
  }
  .cta-banner {
    background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
    color: #ffffff;
    border-radius: 8px;
    padding: 9px 13px;
    border-left: 4px solid #fbbf24;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .cta-banner h3 {
    margin: 0 0 2px;
    font-size: 9.2pt;
    color: #ffffff;
  }
  .cta-banner p {
    margin: 0;
    font-size: 7.5pt;
    color: #e2e8f0;
    line-height: 1.35;
  }
  .cta-pill {
    background: #fbbf24;
    color: #0f172a;
    padding: 5px 10px;
    border-radius: 6px;
    font-weight: 800;
    font-size: 7.5pt;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin: 5px 0 0;
  }
  .mini-pill {
    font-size: 6.6pt;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 999px;
    background: #e2e8f0;
    color: #0f172a;
  }
  .mini-pill.green { background: #dcfce7; color: #166534; }
  .mini-pill.blue { background: #e0f2fe; color: #075985; }
  .mini-pill.amber { background: #fef3c7; color: #92400e; }
`;

function renderTableBlock(title, meta, rows, cls = '') {
  return `
    <div class="section-bar ${cls}">
      <span>${escapeHtml(title)}</span>
      <span class="meta">${escapeHtml(meta)}</span>
    </div>
    <table class="cat-table">
      <thead>
        <tr>
          <th style="width: 55%;">Course Title</th>
          <th style="width: 19%;">Board / Stage</th>
          <th style="width: 7%; text-align:center;">Lessons</th>
          <th style="width: 19%;">Print Packs</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r) => `
          <tr>
            <td><strong>${escapeHtml(r.heading)}</strong></td>
            <td class="board">${escapeHtml(r.board)}</td>
            <td class="num">${r.lessons}</td>
            <td class="packs">${escapeHtml(r.packs)}</td>
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>`;
}

function buildCatalogueHtml(inv, logoUri) {
  const ks1 = inv.rows.filter((r) => r.ksGroup === 'ks1');
  const ks2 = inv.rows.filter((r) => r.ksGroup === 'ks2');
  const ks3 = inv.rows.filter((r) => r.ksGroup === 'ks3');
  const gcseEdexcel = inv.rows.filter((r) => r.ksGroup === 'gcse' && r.rawBoard.includes('Edexcel'));
  const gcseAqa = inv.rows.filter((r) => r.ksGroup === 'gcse' && r.rawBoard.includes('AQA'));
  const gcseOcr = inv.rows.filter((r) => r.ksGroup === 'gcse' && r.rawBoard.includes('OCR'));
  const igcse = inv.rows.filter((r) => r.ksGroup === 'igcse');
  const igcseCie = igcse.filter((r) => r.rawBoard.includes('Cambridge'));
  const igcseEdexcel = igcse.filter((r) => r.rawBoard.includes('Edexcel'));

  const sumLessons = (arr) => arr.reduce((a, r) => a + r.lessons, 0);

  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>HistoryStep — Whole-School &amp; International Course Catalogue</title>
  <style>${BASE_PRINT_CSS}</style>
</head>
<body>
  <!-- PAGE 1: OVERVIEW + PRIMARY (KS1–KS2) + KEY STAGE 3 -->
  <section class="a4-sheet is-cat-p1">
    <header class="masthead">
      <div class="masthead-brand">
        ${logoUri ? `<img class="masthead-logo" src="${logoUri}" alt="HistoryStep" />` : ''}
        <div>
          <h1 class="masthead-title">HistoryStep &bull; Course Catalogue</h1>
          <p class="masthead-sub">Whole-School &amp; International Directory &bull; Ages 5–16</p>
        </div>
      </div>
      <div class="masthead-right">
        <strong>Verified Live Inventory</strong>
        ${inv.totalCourses} Courses &bull; ${inv.totalLessons} Lessons<br />
        Updated ${escapeHtml(inv.dateStamp)}
      </div>
    </header>

    <div class="stat-strip">
      <div class="stat-box"><strong>${inv.totalCourses}</strong><span>Complete Courses</span></div>
      <div class="stat-box"><strong>${inv.totalLessons}</strong><span>Enquiry Lessons</span></div>
      <div class="stat-box"><strong>${inv.totalPdfs.toLocaleString()}</strong><span>Print-Ready PDFs</span></div>
      <div class="stat-box"><strong>${inv.totalAudio.toLocaleString()}</strong><span>British Audio Tracks</span></div>
      <div class="stat-box"><strong>0% AI</strong><span>Historical Artwork</span></div>
    </div>

    <div class="card is-accent-navy" style="margin-bottom: 6px; padding: 6px 10px;">
      <p style="font-size: 7.35pt;">
        <strong>Print Pack Key:</strong>
        <strong>TB</strong> = Narrative Reading Textbook &nbsp;&middot;&nbsp;
        <strong>WB</strong> = Photocopiable Pupil Workbook &nbsp;&middot;&nbsp;
        <strong>TC</strong> = Page-Matched Teacher Copy &amp; Model Answers &nbsp;&middot;&nbsp;
        <strong>QR</strong> = Retrieval Quiz Companion &amp; Answer Key &nbsp;&middot;&nbsp;
        <strong>1-Min</strong> = 1-Min Revision Trio (Pack + A5 Cards + Audio) &nbsp;&middot;&nbsp;
        <strong>2027–29 HE</strong> = Rotating AQA Historic Environment Site Packs (Armada, Hastings, Kenilworth, White Tower, Burghley, Castle Acre).
        Every digital lesson also pairs with British studio read-aloud audio, Calm Read, verified archival sources, and zero student logins.
      </p>
    </div>

    ${renderTableBlock(
      `Key Stage 1 (Ages 5–7) — Complete Year 1 & Year 2 Curriculum`,
      `${ks1.length} courses • ${sumLessons(ks1)} lessons`,
      ks1,
      'is-primary',
    )}
    ${renderTableBlock(
      `Key Stage 2 Primary (Ages 7–11) — UK National Curriculum`,
      `${ks2.length} courses • ${sumLessons(ks2)} lessons • Strictly separated from Secondary`,
      ks2,
      'is-primary',
    )}
    ${renderTableBlock(
      `Key Stage 3 (Years 7–9) — UK National Curriculum`,
      `${ks3.length} courses • ${sumLessons(ks3)} lessons`,
      ks3,
      'is-ks3',
    )}

    <footer class="page-footer">
      <span><strong>HistoryStep</strong> &bull; Independent Educational Resource &bull; Zero Student Logins</span>
      <span>historystep.co.uk/schools/ &bull; contact@historystep.co.uk</span>
      <span><strong>Page 1 of 3</strong></span>
    </footer>
  </section>

  <!-- PAGE 2: UK GCSE (9-1) — EDEXCEL, AQA & OCR ANCIENT HISTORY -->
  <section class="a4-sheet">
    <header class="masthead" style="padding: 8px 14px; margin-bottom: 8px;">
      <div class="masthead-brand">
        ${logoUri ? `<img class="masthead-logo" src="${logoUri}" alt="HistoryStep" style="width:24px;height:24px;" />` : ''}
        <div>
          <h1 class="masthead-title" style="font-size: 11.5pt;">Key Stage 4: UK GCSE (9&ndash;1) History Directory</h1>
          <p class="masthead-sub">Pearson Edexcel 1HI0 &bull; AQA 8145 &bull; OCR Ancient History J198</p>
        </div>
      </div>
      <div class="masthead-right">
        <strong>${gcseEdexcel.length + gcseAqa.length + gcseOcr.length} UK GCSE Courses</strong>
        ${sumLessons([...gcseEdexcel, ...gcseAqa, ...gcseOcr])} Enquiry Lessons
      </div>
    </header>

    ${renderTableBlock(
      `Pearson Edexcel GCSE History (1HI0) — Papers 1, 2 & 3`,
      `${gcseEdexcel.length} courses • ${sumLessons(gcseEdexcel)} lessons`,
      gcseEdexcel,
      'is-edexcel',
    )}
    ${renderTableBlock(
      `AQA GCSE History (8145) — Papers 1A, 1B, 2A & 2B`,
      `${gcseAqa.length} courses • ${sumLessons(gcseAqa)} lessons • Incl. 2027–29 Historic Environments`,
      gcseAqa,
      'is-aqa',
    )}
    ${renderTableBlock(
      `OCR GCSE Ancient History (J198) — Greece & Persia / Rome`,
      `${gcseOcr.length} courses • ${sumLessons(gcseOcr)} lessons • Prescribed classical sources`,
      gcseOcr,
      'is-ocr',
    )}

    <div class="info-grid-2" style="margin-top: 8px;">
      <div class="card is-accent-indigo" style="padding: 6px 9px;">
        <h3 style="font-size: 7.9pt; margin-bottom: 2px;">17/17 Edexcel GCSE 1-Min Revision Trios (COMPLETE)</h3>
        <p style="font-size: 6.95pt; line-height: 1.32;">
          <strong>281 lessons (2,529 1-to-1 card backs)</strong> across all 17 Edexcel 1HI0 options: zero-cookie <em>Hide &amp; Blurt</em> British studio audio player (<code>?recap=</code> QR deep-links), saddle-stitch Revision Packs, and 1-cut duplex A5 Revision Cards (monochrome test front + colour explained back).
        </p>
      </div>
      <div class="card is-accent-amber" style="padding: 6px 9px;">
        <h3 style="font-size: 7.9pt; margin-bottom: 2px;">AQA 2027&ndash;2029 Rotating Historic Environment Packs</h3>
        <p style="font-size: 6.95pt; line-height: 1.32;">
          <strong>2027:</strong> <em>Spanish Armada</em> &amp; <em>Hastings</em> &nbsp;&middot;&nbsp;
          <strong>2028:</strong> <em>Kenilworth Castle</em> &amp; <em>White Tower</em> &nbsp;&middot;&nbsp;
          <strong>2029:</strong> <em>Burghley&rsquo;s Almshouses</em> &amp; <em>Castle Acre Priory</em>.
          Six 8-page packs with colour site photos, all seven AQA criteria, audio tour QR, timed 16-mark sheet &amp; Level 4 mark scheme.
        </p>
      </div>
    </div>

    <footer class="page-footer">
      <span><strong>HistoryStep</strong> &bull; Independent Educational Resource &bull; Edexcel, AQA &amp; OCR trademarks belong to their awarding bodies</span>
      <span>historystep.co.uk/schools/</span>
      <span><strong>Page 2 of 3</strong></span>
    </footer>
  </section>

  <!-- PAGE 3: INTERNATIONAL GCSE + BEYOND WORKSHEETS + OPEN PILOT -->
  <section class="a4-sheet">
    <header class="masthead" style="padding: 8px 14px; margin-bottom: 9px;">
      <div class="masthead-brand">
        ${logoUri ? `<img class="masthead-logo" src="${logoUri}" alt="HistoryStep" style="width:24px;height:24px;" />` : ''}
        <div>
          <h1 class="masthead-title" style="font-size: 11.5pt;">International GCSE (IGCSE) &amp; Platform Overview</h1>
          <p class="masthead-sub">Cambridge 0470/0977 &bull; Pearson Edexcel 4HI1 &bull; Free Sharing &amp; Cultural Capital</p>
        </div>
      </div>
      <div class="masthead-right">
        <strong>${igcse.length} IGCSE Courses</strong>
        ${sumLessons(igcse)} Enquiry Lessons
      </div>
    </header>

    ${renderTableBlock(
      `Cambridge IGCSE (0470/0977) & Pearson Edexcel International GCSE (4HI1)`,
      `${igcseCie.length} Cambridge + ${igcseEdexcel.length} Edexcel • ${sumLessons(igcse)} lessons • Built for EAL cohorts`,
      igcse,
      'is-igcse',
    )}

    <h2 style="font-size: 9.8pt; font-weight: 800; color: #0c2340; margin: 14px 0 6px;">Included Across the Platform (Zero Student Logins)</h2>
    <div class="info-grid-3" style="margin-bottom: 10px;">
      <div class="card is-accent-navy">
        <h3>4-Tier Print &amp; Digital</h3>
        <p>Every unit aligns narrative Reading Textbooks, photocopy-ready black-and-white Pupil Workbooks, page-matched Teacher Copies, and QR-linked Retrieval Quiz Companions alongside timed mock exams and Grade 9 exemplars.</p>
      </div>
      <div class="card is-accent-indigo">
        <h3>SEND, EAL &amp; Laptop Mode</h3>
        <p>Calm Read, Easy Read typography, gentle page tints, ${inv.totalAudio.toLocaleString()} British studio audio tracks with sentence highlighting, click-to-open glossaries, and local-only Laptop Coach Lens drafts with instant Word/PDF export.</p>
      </div>
      <div class="card is-accent-teal">
        <h3>Cultural Capital &amp; R&amp;D</h3>
        <p><strong>The Library</strong> (173 read-aloud stories), <strong>Museum V2</strong> (324 Audio Close-Looks), <strong>The Gallery</strong> (64 Two-Voice artworks), <strong>4 Step Into</strong> trips (<em>1666 London</em>, <em>Wartime London</em>, <em>Ypres</em> &amp; <em>Divided Berlin</em>), and <em>Catch the AI</em> claim checks.</p>
      </div>
    </div>

    <div class="info-grid-2" style="margin-bottom: 12px;">
      <div class="card is-accent-green">
        <h3>White-Label School Customisation</h3>
        <ul>
          <li>Place your own school or trust name on printed booklet headers via URL parameter (<code>?school=Your+Department</code>) &mdash; zero data stored on servers.</li>
          <li>Match your department&rsquo;s KS3 reporting scale on back covers: <strong>5-Band</strong>, <strong>9&ndash;1</strong>, <strong>Mastery</strong>, or <strong>Blank</strong> (<code>?grading=</code>).</li>
          <li>1-tap <strong>iPad Teacher Mode</strong> &amp; Whiteboard Spotlight for live front-of-class modelling from any tablet (&ge; 740px).</li>
        </ul>
      </div>
      <div class="card is-accent-amber">
        <h3>Verified Museum Archives &bull; 0% AI Art</h3>
        <ul>
          <li><strong>${inv.registeredSources.toLocaleString()} registered source entries</strong> (${inv.verifiedAssets.toLocaleString()} verified visual assets) across open-licence museum and archive collections.</li>
          <li>Publicly auditable provenance register at <strong>historystep.co.uk/master_rights_register.html</strong>.</li>
          <li>Strictly <strong>zero AI-generated historical imagery</strong> or fabricated maps anywhere in student lessons, textbooks, or booklets.</li>
        </ul>
      </div>
    </div>

    <h2 style="font-size: 9.8pt; font-weight: 800; color: #0c2340; margin: 10px 0 6px;">Summary Breakdown by Key Stage &amp; Specification</h2>
    <table class="compact-table" style="margin-bottom: 12px;">
      <thead>
        <tr>
          <th>Key Stage / Pathway</th>
          <th style="width: 12%; text-align:center;">Courses</th>
          <th style="width: 12%; text-align:center;">Lessons</th>
          <th style="width: 46%;">Direct Portal Entry</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Key Stage 1 (Years 1–2)</strong></td><td style="text-align:center;"><strong>${ks1.length}</strong></td><td style="text-align:center;">${sumLessons(ks1)}</td><td>historystep.co.uk/schools/?for=primary</td></tr>
        <tr><td><strong>Key Stage 2 Primary (Years 3–6)</strong></td><td style="text-align:center;"><strong>${ks2.length}</strong></td><td style="text-align:center;">${sumLessons(ks2)}</td><td>historystep.co.uk/schools/?for=primary</td></tr>
        <tr><td><strong>Key Stage 3 (Years 7–9)</strong></td><td style="text-align:center;"><strong>${ks3.length}</strong></td><td style="text-align:center;">${sumLessons(ks3)}</td><td>historystep.co.uk/planner/</td></tr>
        <tr><td><strong>UK GCSE (Edexcel 1HI0, AQA 8145, OCR J198)</strong></td><td style="text-align:center;"><strong>${gcseEdexcel.length + gcseAqa.length + gcseOcr.length}</strong></td><td style="text-align:center;">${sumLessons([...gcseEdexcel, ...gcseAqa, ...gcseOcr])}</td><td>historystep.co.uk/schools/?for=secondary</td></tr>
        <tr><td><strong>International GCSE (CIE 0470/0977 &amp; Edexcel 4HI1)</strong></td><td style="text-align:center;"><strong>${igcse.length}</strong></td><td style="text-align:center;">${sumLessons(igcse)}</td><td>historystep.co.uk/international/</td></tr>
        <tr><td><strong>UK Home Education &amp; Families (Ages 5–16)</strong></td><td style="text-align:center;"><strong>${inv.totalCourses}</strong></td><td style="text-align:center;">${inv.totalLessons}</td><td>historystep.co.uk/home-ed/</td></tr>
      </tbody>
    </table>

    <div class="cta-banner">
      <div>
        <h3>Free Forever for Teachers, Departments &amp; Families</h3>
        <p>All ${inv.totalCourses} courses (${inv.totalLessons} lessons), British studio audio, Teacher Guides, and the KS3 &rarr; GCSE Pathway Planner (<strong>historystep.co.uk/planner/</strong>) are free to use and share with zero subscriptions, zero student logins, and zero ads. Optional printed HistoryStep books are published on Amazon for pupils or departments who want bound physical copies.</p>
      </div>
      <div class="cta-pill">contact@historystep.co.uk</div>
    </div>

    <footer class="page-footer">
      <span><strong>HistoryStep</strong> &bull; Independent Educational Resource &bull; Privacy Summary: historystep.co.uk/privacy</span>
      <span>Built by a practising UK History teacher</span>
      <span><strong>Page 3 of 3</strong></span>
    </footer>
  </section>
</body>
</html>`;
}

function buildDpoSummaryHtml(inv, logoUri) {
  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>HistoryStep — 1-Page School DPO &amp; Safeguarding Summary</title>
  <style>${BASE_PRINT_CSS}
    .a4-sheet { padding: 10mm 13mm 10mm 13mm; }
  </style>
</head>
<body>
  <section class="a4-sheet">
    <header class="masthead" style="margin-bottom: 9px;">
      <div class="masthead-brand">
        ${logoUri ? `<img class="masthead-logo" src="${logoUri}" alt="HistoryStep" />` : ''}
        <div>
          <h1 class="masthead-title">Data Protection, Privacy &amp; Safeguarding Summary</h1>
          <p class="masthead-sub">1-Page Briefing for School DPOs, IT Leads, SENCOs &amp; SLT</p>
        </div>
      </div>
      <div class="masthead-right" style="white-space: nowrap;">
        <strong>UK GDPR &bull; PECR &bull; Children&rsquo;s Code</strong>
        Platform: historystep.co.uk<br />
        Reviewed ${escapeHtml(inv.dateStamp)}
      </div>
    </header>

    <div class="info-grid-2" style="margin-bottom: 9px;">
      <div class="card is-accent-green">
        <h3>At-a-Glance Risk Posture (Core Classroom Study)</h3>
        <div class="badge-row">
          <span class="mini-pill green">No Student Accounts</span>
          <span class="mini-pill green">No Ad / Analytics Cookies</span>
          <span class="mini-pill green">No Camera / Mic Uploads</span>
          <span class="mini-pill green">No Pupil AI Uploads</span>
        </div>
        <p style="margin-top: 6px; font-size: 7.45pt;">
          Core study, reading, audio narration, quizzes, mock exams, printable PDFs, and Laptop Mode run entirely with <strong>zero pupil accounts, zero student emails, zero real names, and zero school MIS / Wonde sync</strong>.
        </p>
      </div>
      <div class="card is-accent-navy">
        <h3>Hosting, Infrastructure &amp; Third-Party Controls</h3>
        <ul style="font-size: 7.4pt;">
          <li><strong>Self-hosted assets:</strong> Web fonts, Font Awesome icons, JS/CSS, audio tracks, and PDFs served solely via HistoryStep / Cloudflare (<code>media.historystep.co.uk</code>).</li>
          <li><strong>Zero external ping trackers:</strong> No Google Fonts CDN, no Google Analytics/Meta Pixel, no YouTube thumbnail pings (local posters + click-to-load <code>youtube-nocookie.com</code> only). Optional map modals load OSM/ArcGIS tiles solely on explicit click.</li>
          <li><strong>Automated pre-release checks:</strong> Verified continuously against privacy, third-party ping, and security gates before publishing.</li>
        </ul>
      </div>
    </div>

    <table class="compact-table" style="margin-bottom: 9px;">
      <thead>
        <tr>
          <th style="width: 27%;">Compliance Area</th>
          <th style="width: 47%;">How HistoryStep Operates</th>
          <th style="width: 26%;">School / DPO Verification</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Student Accounts &amp; PII</strong><br /><span style="color:#475569;font-size:6.6pt;">UK GDPR Art. 5(1)(c)</span></td>
          <td>Pupils access lessons, quizzes, flashcards, and booklets via a shared URL (e.g. Google Classroom / Teams) with no login, no email, and no surname collected.</td>
          <td>No Data Sharing Agreement needed for core open study; no pupil roster uploaded.</td>
        </tr>
        <tr>
          <td><strong>Device-Local Storage</strong><br /><span style="color:#475569;font-size:6.6pt;">PECR Regulation 6</span></td>
          <td>Accessibility settings (Calm Read, Page Tint), quiz progress, and optional draft writing reside strictly inside the browser&rsquo;s own <code>localStorage</code> on the pupil&rsquo;s device.</td>
          <td>Strictly functional &amp; user-clearable via the footer <em>Manage Device Storage</em> button.</td>
        </tr>
        <tr>
          <td><strong>Laptop Mode &amp; Exports</strong><br /><span style="color:#475569;font-size:6.6pt;">Client-Side Processing</span></td>
          <td>Pupil typed answers, <em>Coach Lens</em> checks (rule-based against lesson text), and Word (<code>.docx</code>) / PDF exports are generated <strong>100% inside the browser</strong>. No pupil prose is sent to an external AI API.</td>
          <td>Works safely on shared school Chromebooks and SEND exam laptops.</td>
        </tr>
        <tr>
          <td><strong>Optional Staff / Email Controls</strong><br /><span style="color:#475569;font-size:6.6pt;">Session Security</span></td>
          <td>Destructive/config actions require server-verified staff passkey session tokens (tab-only <code>sessionStorage</code>) &mdash; never screen-width checks or client secrets.</td>
          <td>B2B teacher email enquiries handled via <code>contact@historystep.co.uk</code> under UK GDPR.</td>
        </tr>
        <tr>
          <td><strong>Cloudflare Transport &amp; DPA</strong><br /><span style="color:#475569;font-size:6.6pt;">UK GDPR Art. 13(1)(f)</span></td>
          <td>Site served over HTTPS via Cloudflare Pages &amp; R2 global edge infrastructure under Cloudflare&rsquo;s standard Data Processing Addendum and SCC safeguards.</td>
          <td>Full notice at <strong>historystep.co.uk/privacy</strong>; standard IT firewall allow-list: <code>*.historystep.co.uk</code>.</td>
        </tr>
        <tr>
          <td><strong>White-Label URLs</strong><br /><span style="color:#475569;font-size:6.6pt;">Zero Persistence</span></td>
          <td>School branding headers (<code>?school=</code>) and KS3 scales (<code>?grading=</code>) render purely from the link parameters without storing school profiles on a server.</td>
          <td>Safe for MAT-wide bookmarks and intranet links.</td>
        </tr>
      </tbody>
    </table>

    <h2 style="font-size: 9.2pt; font-weight: 800; color: #0c2340; margin: 6px 0 5px;">Safeguarding, Age Calibration &amp; Content Integrity</h2>
    <div class="info-grid-2" style="margin-bottom: 9px;">
      <div class="card is-accent-indigo">
        <h3>Strict Primary / Secondary Safeguarding Fence</h3>
        <ul style="font-size: 7.4pt;">
          <li><strong>Hard separation:</strong> KS1 (${inv.rows.filter((r) => r.ksGroup === 'ks1').length} units) and KS2 (${inv.rows.filter((r) => r.ksGroup === 'ks2').length} units) sessions filter out KS3/GCSE conflict, atrocity, and exam items (e.g. <em>Shoah</em>, <em>Weimar</em>, <em>Middle East</em>) across Global Search, Arcade, The Library, and <em>Step Into</em>.</li>
          <li><strong>Age-calibrated tone &amp; UX:</strong> Dedicated Primary labels (<em>Easy Read</em>, <em>Page Tint</em>, <em>Story Timeline</em>), <em>Step Into: 1666 London</em> (KS1) &amp; <em>Wartime London</em> (KS2) field trips, and U-rated curated educational video references.</li>
          <li><strong>BBFC guidance:</strong> KS2 (U / educational); KS3 (U/PG/12A); GCSE (strictly zero 18-rated material).</li>
        </ul>
      </div>
      <div class="card is-accent-amber">
        <h3>Zero AI Historical Imagery &amp; Copyright Audit</h3>
        <ul style="font-size: 7.4pt;">
          <li><strong>0% AI-generated historical art:</strong> Every historical plate, map, portrait, and source is museum/archive-sourced and verified before publishing.</li>
          <li><strong>Commercial-cleared provenance:</strong> <strong>${inv.registeredSources.toLocaleString()} source entries</strong> (${inv.verifiedAssets.toLocaleString()} verified visual assets) logged in <strong>historystep.co.uk/master_rights_register.html</strong>.</li>
          <li><strong>Exam-board independence:</strong> Independent educational resource; not affiliated with or endorsed by Pearson Edexcel, AQA, OCR, or Cambridge.</li>
        </ul>
      </div>
    </div>

    <div class="card" style="margin-bottom: 9px; padding: 7px 10px;">
      <h3 style="margin-bottom: 3px;">Classroom IT &amp; Accessibility Readiness Checklist</h3>
      <p style="font-size: 7.35pt;">
        <strong>Browser support:</strong> Modern Chrome, Edge, Safari, Chromebook &amp; iPadOS (iPad Teacher Mode &ge; 740px) &nbsp;&middot;&nbsp;
        <strong>Firewall allow-list:</strong> <code>historystep.co.uk</code> &amp; <code>media.historystep.co.uk</code> &nbsp;&middot;&nbsp;
        <strong>Bandwidth:</strong> Static audio &amp; PDFs load on demand via CDN; video previews use <code>preload="none"</code> &nbsp;&middot;&nbsp;
        <strong>Note on optional cloud features:</strong> Public Rankings write endpoints remain disabled on the default portal.
      </p>
    </div>

    <div class="cta-banner">
      <div>
        <h3>Questions from your DPO, Safeguarding Lead, or IT Manager?</h3>
        <p>Write directly for our latest compliance documentation or a quick firewall/allow-list confirmation. Full live policies: <strong>historystep.co.uk/privacy</strong> &middot; <strong>/terms</strong> &middot; <strong>/copyright</strong> &middot; <strong>/about</strong></p>
      </div>
      <div class="cta-pill">contact@historystep.co.uk</div>
    </div>

    <footer class="page-footer">
      <span><strong>HistoryStep</strong> &bull; School DPO &amp; Safeguarding Summary &bull; Verify local policies for optional cloud add-ons</span>
      <span>historystep.co.uk/schools/</span>
      <span><strong>Page 1 of 1</strong></span>
    </footer>
  </section>
</body>
</html>`;
}

function buildHodBriefHtml(inv, logoUri) {
  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>HistoryStep — 1-Page Executive Brief for Your Head of Department</title>
  <style>${BASE_PRINT_CSS}
    .a4-sheet { padding: 10mm 13mm 10mm 13mm; }
  </style>
</head>
<body>
  <section class="a4-sheet">
    <header class="masthead" style="margin-bottom: 10px;">
      <div class="masthead-brand">
        ${logoUri ? `<img class="masthead-logo" src="${logoUri}" alt="HistoryStep" />` : ''}
        <div>
          <h1 class="masthead-title">HistoryStep &mdash; Free 1-Page Department Overview &amp; Sharing Guide</h1>
          <p class="masthead-sub">1-Page Briefing for Heads of History, Primary Leads, Colleagues &amp; SLT</p>
        </div>
      </div>
      <div class="masthead-right">
        <strong>100% Free &bull; Zero Subscriptions</strong>
        No logins &bull; No ads &bull; No setup<br />
        ${escapeHtml(inv.dateStamp)}
      </div>
    </header>

    <div class="card is-accent-navy" style="margin-bottom: 10px; padding: 8px 12px;">
      <p style="font-size: 8.3pt; line-height: 1.44;">
        <strong>The 20-second pitch:</strong> Built by a practising UK History teacher, <strong>HistoryStep</strong> brings together <strong>${inv.totalCourses} complete courses (${inv.totalLessons} lessons)</strong> across KS1, KS2, KS3, UK GCSE (Edexcel 1HI0, AQA 8145, OCR J198), and International GCSE (Cambridge 0470/0977 &amp; Edexcel 4HI1) &mdash; uniting digital lessons, British studio narration, photocopiable booklets, and page-matched Teacher Copies under one roof with <strong>zero student logins</strong>.
      </p>
    </div>

    <div class="stat-strip" style="margin-bottom: 10px;">
      <div class="stat-box"><strong>${inv.totalCourses}</strong><span>Live Courses</span></div>
      <div class="stat-box"><strong>${inv.totalLessons}</strong><span>Enquiry Lessons</span></div>
      <div class="stat-box"><strong>${inv.totalPdfs.toLocaleString()}</strong><span>Print-Ready PDFs</span></div>
      <div class="stat-box"><strong>${inv.totalAudio.toLocaleString()}</strong><span>Studio Audio Tracks</span></div>
      <div class="stat-box"><strong>0% AI</strong><span>Historical Art</span></div>
    </div>

    <h2 style="font-size: 9.6pt; font-weight: 800; color: #0c2340; margin: 4px 0 6px;">Four Problems It Solves Immediately</h2>
    <div class="info-grid-2" style="margin-bottom: 10px; gap: 9px;">
      <div class="card is-accent-navy">
        <h3>1. Cuts Sunday-Night Prep &amp; Marking Load</h3>
        <p>Every unit pairs <strong>four coordinated print packs</strong>: narrative Reading Textbooks, crisp monochrome Pupil Workbooks with handwriting space, QR-linked Retrieval Quiz Packs, and unseen GCSE/IGCSE mocks &mdash; plus <strong>17/17 Edexcel 1-Min Revision Trios</strong> (281 cards, duplex A5 decks &amp; Hide &amp; Blurt audio player).</p>
      </div>
      <div class="card is-accent-indigo">
        <h3>2. Protects ECTs, Cover &amp; Non-Specialists</h3>
        <p>Every lesson includes a plain-English <strong>subject-knowledge primer</strong>, suggested 50-minute sequence, early pupil misconceptions, Class Discussion prompts, and a <strong>page-matched Teacher Copy</strong> with model answers.</p>
      </div>
      <div class="card is-accent-teal">
        <h3>3. Built-In SEND &amp; EAL Access (Zero Extra Sheets)</h3>
        <p>Weaker readers and EAL pupils follow the <em>exact same lesson text</em> using British studio read-aloud narration with sentence highlighting, Calm Read, Easy Read, gentle page tints, and client-side Laptop Mode writing feedback (with Word/PDF export).</p>
      </div>
      <div class="card is-accent-amber">
        <h3>4. Auditable Academic Rigour &amp; Cultural Capital</h3>
        <p><strong>0% AI-generated historical imagery</strong> &mdash; every plate is museum/archive-sourced and logged in the Master Rights Register. Enriched by <strong>The Library</strong> (173 read-aloud stories), <strong>Museum V2</strong> (324 Audio Close-Looks), <strong>The Gallery</strong> (64 Two-Voice artworks), <strong>4 Step Into</strong> trips (<em>1666 London</em>, <em>Wartime London</em>, <em>Ypres</em> &amp; <em>Divided Berlin</em>), and <em>Catch the AI</em> claim audits.</p>
      </div>
    </div>

    <h2 style="font-size: 9.6pt; font-weight: 800; color: #0c2340; margin: 6px 0 6px;">How a Department Can Try One Unit Tomorrow (Zero IT Overhead)</h2>
    <table class="compact-table" style="margin-bottom: 10px;">
      <thead>
        <tr>
          <th style="width: 16%;">Stage</th>
          <th style="width: 44%;">What the Department Does</th>
          <th style="width: 40%;">Time &amp; IT Required</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Step 1 (2 mins)</strong></td>
          <td>Open <strong>historystep.co.uk/planner/</strong>, pick your GCSE papers, and see which KS3 units build Spiral Mastery without missing statutory National Curriculum breadth.</td>
          <td><strong>Zero IT setup.</strong> No passwords, MIS sync, or student accounts.</td>
        </tr>
        <tr>
          <td><strong>Step 2 (1 lesson)</strong></td>
          <td>Bookmark one upcoming unit (e.g. <em>KS2 Ancient Egypt</em>, <em>KS3 Interwar</em>, <em>Edexcel Weimar</em>, or <em>Cambridge 0470</em>). Share the link in Google Classroom/Teams and print its Lesson 1 sheet.</td>
          <td><strong>Ready straight off the copier.</strong> Same text on screen, paper, and audio.</td>
        </tr>
        <tr>
          <td><strong>Step 3 (Ongoing)</strong></td>
          <td>Use HistoryStep freely with zero subscriptions or lock-ins. Pupils or departments who want bound physical books can pick up optional printed <strong>HistoryStep</strong> paperbacks on Amazon.</td>
          <td><strong>100% free online.</strong> Optional Amazon paperbacks keep the site free.</td>
        </tr>
      </tbody>
    </table>

    <div class="info-grid-2" style="margin-bottom: 11px;">
      <div class="card is-accent-green">
        <h3>Key Links to Preview Right Now</h3>
        <ul style="font-size: 7.5pt;">
          <li><strong>Teachers &amp; Schools Hub:</strong> historystep.co.uk/schools/</li>
          <li><strong>KS3 &rarr; GCSE Pathway Planner:</strong> historystep.co.uk/planner/</li>
          <li><strong>International (Cambridge &amp; Edexcel):</strong> historystep.co.uk/international/</li>
          <li><strong>Full ${inv.totalCourses}-Course Catalogue PDF:</strong> media.historystep.co.uk/pdfs/historystep_whole_school_course_catalogue.pdf</li>
          <li><strong>1-Page DPO &amp; Safeguarding PDF:</strong> media.historystep.co.uk/pdfs/historystep_school_dpo_safeguarding_summary.pdf</li>
        </ul>
      </div>
      <div class="card" style="background: #f8fafc;">
        <h3>Quick Department Customisation</h3>
        <p style="font-size: 7.5pt; margin-bottom: 4px;">
          Add your school or trust name directly to printed covers and choose your exact KS3 grading scale &mdash; all locally from the link with zero server data stored:
        </p>
        <p style="font-size: 7.1pt; font-family: Consolas, monospace; color: #0c2340; background: #e2e8f0; padding: 4px 6px; border-radius: 4px;">
          ?school=Your+History+Dept&amp;grading=5-band
        </p>
        <p style="font-size: 6.9pt; color: #475569; margin-top: 3px;">Supported scales: <code>5-band</code> &bull; <code>9-1</code> &bull; <code>mastery</code> &bull; <code>blank</code></p>
      </div>
    </div>

    <div class="cta-banner">
      <div>
        <h3>100% free to share &mdash; feedback and topic requests welcome</h3>
        <p>Email us anytime with typo reports, broken links, or a topic your department would love to see next. Optional printed HistoryStep companion books are published on Amazon, keeping every online lesson free for everyone.</p>
      </div>
      <div class="cta-pill">contact@historystep.co.uk</div>
    </div>

    <footer class="page-footer">
      <span><strong>HistoryStep</strong> &bull; Forwardable Brief for Heads of Department &amp; SLT &bull; Independent Resource</span>
      <span>historystep.co.uk/schools/ &bull; contact@historystep.co.uk</span>
      <span><strong>Page 1 of 1</strong></span>
    </footer>
  </section>
</body>
</html>`;
}

async function compileAndVerifyPdf(browser, html, outPdfPath, qaPrefix, pageAssertFn) {
  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  try {
    await page.setContent(html, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);

    // Check DOM overflow per .a4-sheet before printing
    const overflows = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.a4-sheet')).map((el, idx) => ({
        page: idx + 1,
        scrollH: el.scrollHeight,
        clientH: el.clientHeight,
        overflowPx: Math.max(0, el.scrollHeight - el.clientHeight),
      }));
    });
    for (const o of overflows) {
      if (o.overflowPx > 2) {
        throw new Error(`${path.basename(outPdfPath)} page ${o.page} overflows by ${o.overflowPx}px (scrollH=${o.scrollH}, clientH=${o.clientH})`);
      }
    }

    await page.pdf({
      path: outPdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    const parsed = await pdfParse(fs.readFileSync(outPdfPath));
    pageAssertFn(parsed.numpages, path.basename(outPdfPath));

    // Render page-1 PNG (+ extra pages for catalogue) for visual QA via read_file
    const sheets = await page.$$('.a4-sheet');
    for (let i = 0; i < sheets.length; i++) {
      const pngPath = path.join(QA_DIR, `${qaPrefix}_p${i + 1}.png`);
      await sheets[i].screenshot({ path: pngPath });
    }

    const kb = (fs.statSync(outPdfPath).size / 1024).toFixed(1);
    console.log(`✅ Built ${path.relative(ROOT, outPdfPath)} — ${parsed.numpages}p (${kb} KiB) | overflows: ${overflows.map((o) => `p${o.page}:${o.overflowPx}px`).join(', ')}`);
  } finally {
    await page.close();
  }
}

async function main() {
  fs.mkdirSync(PDF_OUT_DIR, { recursive: true });
  fs.mkdirSync(QA_DIR, { recursive: true });

  const { SEO_UNIT_ROUTES } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'seo_routes.js')).href);
  const { UNIT_RESOURCES_CATALOG } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'unit_resources_catalog.js')).href);
  const inv = loadLiveInventory(SEO_UNIT_ROUTES, UNIT_RESOURCES_CATALOG);
  const logoUri = getLogoDataUri();

  console.log(`📊 Live inventory: ${inv.totalCourses} courses | ${inv.totalLessons} lessons | ${inv.totalPdfs} PDFs | ${inv.totalAudio} audio tracks | ${inv.registeredSources} rights entries`);

  const browser = await puppeteer.launch({
    executablePath: resolveChromePath(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    await compileAndVerifyPdf(
      browser,
      buildCatalogueHtml(inv, logoUri),
      path.join(PDF_OUT_DIR, 'historystep_whole_school_course_catalogue.pdf'),
      'catalogue',
      (n, name) => {
        if (n < 2 || n > 4) throw new Error(`${name}: expected 2–4 pages, got ${n}`);
      },
    );
    await compileAndVerifyPdf(
      browser,
      buildDpoSummaryHtml(inv, logoUri),
      path.join(PDF_OUT_DIR, 'historystep_school_dpo_safeguarding_summary.pdf'),
      'dpo_summary',
      (n, name) => {
        if (n !== 1) throw new Error(`${name}: expected strictly 1 page, got ${n}`);
      },
    );
    await compileAndVerifyPdf(
      browser,
      buildHodBriefHtml(inv, logoUri),
      path.join(PDF_OUT_DIR, 'historystep_teacher_hod_brief.pdf'),
      'hod_brief',
      (n, name) => {
        if (n !== 1) throw new Error(`${name}: expected strictly 1 page, got ${n}`);
      },
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌ PDF build failed:', err);
  process.exit(1);
});
