/**
 * scripts/sync_visual_story_sheets.cjs
 *
 * Universal 1-Page Visual Story Sheet HTML & Manifest Synchronizer (Zero TTS / $0.00 Offline Compiler).
 *
 * Synchronizes `lesson.visual_story_sheet` in canonical `data/<unit_id>.json` ->
 *   1. `public/units/<unit_id>/visual_sheets/*.html`
 *   2. `units/<unit_id>/visual_sheets/*.html` (when `units/<unit_id>` exists)
 *   3. `public/data/infographics_manifest.json`
 *
 * Safeguards:
 *  - Preserves exact HTML filenames referenced in `public/data/infographics_manifest.json`
 *    (e.g. `cme_new` `lesson_00_visual_story.html`..`lesson_11_visual_story.html`,
 *    standard `lesson_01_visual_story.html`..`lesson_XX_visual_story.html`) and exact audio paths.
 *  - Handles both 4-card (KS2 / OCR Ancient) and 6-card (KS3 / GCSE) `cards` schemas identically
 *    to `sync_unit_studio_media.mjs`.
 *  - Never overwrites bespoke non-`visual-story-sheet` SVG/custom HTML layouts: if a file on disk
 *    uses a custom layout without `id="visual-story-sheet"` (or if `lesson.visual_story_sheet` lacks
 *    a canonical 4-or-6 `cards` array), syncs `public/units/<unit>/visual_sheets/` <->
 *    `units/<unit>/visual_sheets/` non-destructively instead.
 *
 * Usage:
 *   node scripts/sync_visual_story_sheets.cjs <unit_id>
 *   node scripts/sync_visual_story_sheets.cjs --all
 *   node scripts/sync_visual_story_sheets.cjs <unit_id> --dry-run
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const MANIFEST_PATH = path.join(ROOT, 'public', 'data', 'infographics_manifest.json');

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCardVisual(card) {
  if (card.mode === 'split-bar' && card.splitConfig) {
    const sc = card.splitConfig;
    return `
          <div class="card-visual partition-visual">
            <img src="${card.img}" alt="${escHtml(card.heading)}" />
            <div class="partition-bars">
              <div class="p-bar-title">${sc.barTitle}</div>
              <div class="split-track">
                <div class="split-jewish" style="width:${sc.leftWidth}%;">${escHtml(sc.leftLabel)}</div>
                <div class="split-arab" style="width:${sc.rightWidth}%;">${escHtml(sc.rightLabel)}</div>
              </div>
              <div class="p-legend">
                ${sc.bullets.map((b) => `• ${b}`).join('<br/>')}
              </div>
            </div>
          </div>`;
  }

  if (card.mode === 'contain-light') {
    return `
          <div class="card-visual light-matte">
            <img class="archival-contain" src="${card.img}" alt="${escHtml(card.heading)}" />
          </div>`;
  }

  if (card.mode === 'contain') {
    return `
          <div class="card-visual">
            <img class="bg-blur" src="${card.img}" alt="" aria-hidden="true" />
            <img class="archival-contain" src="${card.img}" alt="${escHtml(card.heading)}" />
          </div>`;
  }

  const extraBg = card.mode === 'landscape-light' ? ' style="background:#f8fafc;"' : '';
  const posStyle = card.pos ? ` style="object-position: ${card.pos};"` : '';
  return `
          <div class="card-visual"${extraBg}>
            <img class="archival-landscape" src="${card.img}"${posStyle} alt="${escHtml(card.heading)}" />
          </div>`;
}

function renderCard(card, idx, colorClass) {
  const badgeCls = card.isOutcome || colorClass === 'card-outcome' ? 'step-badge outcome-badge' : 'step-badge';
  return `
        <article class="story-card ${colorClass}" id="card-${idx}" onclick="jumpToStage(${idx})">
          <div class="card-top">
            <div class="card-meta-row">
              <span class="${badgeCls}">${card.badge}</span>
              <div class="card-top-right">
                <span class="step-date">${escHtml(card.date)}</span>
                <button type="button" class="card-speak-btn no-print" onclick="event.stopPropagation(); jumpToStage(${idx});" title="Listen from ${escHtml(card.badge)}">🔊</button>
              </div>
            </div>
            <h2 class="step-heading">${escHtml(card.heading)}</h2>
          </div>${renderCardVisual(card)}
          <div class="stat-strip">
            <span class="stat-dot"></span>
            <span>${escHtml(card.stat)}</span>
          </div>
          <div class="card-body">
            <p class="story-text">${card.html}</p>
          </div>
        </article>`;
}

function formatBridgeHtml(label) {
  const words = String(label || '').trim().split(/\s+/);
  if (words.length === 2) return `${escHtml(words[0])}<br/>${escHtml(words[1])}`;
  if (words.length >= 3) {
    const mid = Math.ceil(words.length / 2);
    return `${escHtml(words.slice(0, mid).join(' '))}<br/>${escHtml(words.slice(mid).join(' '))}`;
  }
  return escHtml(label);
}

function escHtmlWithItalics(s) {
  return escHtml(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function stripPlainSpeech(s) {
  return String(s || '')
    .replace(/<short pause>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderVisualStorySheetHtml(unitId, courseFooterTitle, sheet) {
  const prefix = `l${sheet.num}`;
  const c = sheet.cards;
  const b = sheet.bridges;
  const audioBase = `/audio/visual_sheets/${unitId}`;
  const isFourCard = c.length === 4;
  const stepSrc = (suffix) => {
    const diskMp3 = path.join(ROOT, 'public', 'audio', 'visual_sheets', unitId, `${prefix}_${suffix}.mp3`);
    return fs.existsSync(diskMp3) ? `'${audioBase}/${prefix}_${suffix}.mp3'` : 'null';
  };
  const stepText = (cardOrTakeaway, isTakeaway = false) => {
    const raw = isTakeaway
      ? sheet.spokenTakeaway || sheet.takeaway || ''
      : (cardOrTakeaway && (cardOrTakeaway.spoken || `${cardOrTakeaway.heading || ''}. ${cardOrTakeaway.html || ''}`)) || '';
    return JSON.stringify(stripPlainSpeech(raw));
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="/icon-192.svg" />
  <title>${escHtml(sheet.ktBadge)}: ${escHtml(sheet.title)} | The History Revision Hub</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&family=Lora:ital,wght@0,700;1,600&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 landscape; margin: 0; }
    :root { --paper: #fcfbf7; --ink: #0f172a; --muted: #475569; --border: #cbd5e1; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #0b1120;
      color: var(--ink);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      width: 100vw; height: 100vh; overflow: hidden;
      display: flex; align-items: center; justify-content: center; padding: 0;
    }
    .mat-container {
      width: 1123px; height: 794px; flex-shrink: 0;
      transform-origin: center center;
      background: var(--paper); border-radius: 10px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
      padding: 12px 18px 10px;
      display: flex; flex-direction: column; justify-content: space-between;
      gap: 6px; position: relative; overflow: hidden; border: 2px solid #e2e8f0;
    }
    .sheet-header {
      display: flex; align-items: center; justify-content: space-between; gap: 14px;
      background: #0f172a; color: #ffffff; padding: 8px 15px;
      border-radius: 8px; border-bottom: 4px solid #f59e0b; flex-shrink: 0;
    }
    .header-left { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .eyebrow-row {
      display: flex; align-items: center; gap: 8px;
      font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em;
    }
    .pill-kt { background: #f59e0b; color: #0f172a; padding: 2px 8px; border-radius: 4px; }
    .pill-dates {
      background: rgba(56, 189, 248, 0.2); color: #7dd3fc;
      border: 1px solid rgba(125, 211, 252, 0.4); padding: 2px 8px; border-radius: 4px;
    }
    .eyebrow-brand { color: #cbd5e1; font-weight: 700; }
    .sheet-title {
      font-family: 'Lora', Georgia, serif; font-size: 19.5px; font-weight: 700;
      line-height: 1.18; color: #ffffff;
    }
    .header-actions { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
    .action-btn {
      border: 1px solid rgba(255, 255, 255, 0.25); background: #1e293b; color: #f8fafc;
      font-family: inherit; font-size: 11.5px; font-weight: 800; padding: 6px 12px;
      border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      transition: all 0.15s ease;
    }
    .action-btn:hover { background: #0284c7; border-color: #7dd3fc; }
    .action-btn.primary-listen { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: #7dd3fc; }
    .action-btn.speaking { background: #d97706; border-color: #fde68a; color: #ffffff; }
    .action-btn.stop-btn {
      background: rgba(239, 68, 68, 0.2); border-color: rgba(248, 113, 113, 0.5);
      color: #fca5a5; padding: 6px 9px; display: none;
    }
    .story-rows {
      flex: 1; min-height: 0; display: flex; flex-direction: column;
      justify-content: space-between; gap: 0;
    }
    .story-row {
      flex: 1; min-height: 0; display: grid;
      grid-template-columns: 1fr 72px 1fr 72px 1fr; align-items: stretch;
    }
    .arrow-col {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 4px; padding: 0 2px;
    }
    .arrow-pill {
      font-size: 8.3px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.03em;
      color: #0f172a; background: #e2e8f0; border: 1.5px solid #94a3b8;
      padding: 3px 5px; border-radius: 5px; text-align: center; line-height: 1.15;
      transition: all 0.2s ease;
    }
    .arrow-pill.active-bridge, .row-turn-badge.active-bridge {
      background: #f59e0b !important; color: #0f172a !important;
      border-color: #b45309 !important; transform: scale(1.07);
      box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.28);
    }
    .arrow-svg { width: 28px; height: 18px; }
    .row-turn-connector {
      height: 22px; flex: 0 0 22px; position: relative;
      display: flex; align-items: center; justify-content: center;
    }
    .row-turn-svg { width: 100%; height: 22px; display: block; }
    .row-turn-badge {
      position: absolute; background: #fef3c7; color: #92400e; border: 1.5px solid #d97706;
      font-size: 8.8px; font-weight: 900; letter-spacing: 0.04em; text-transform: uppercase;
      padding: 1.5px 10px; border-radius: 999px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08); transition: all 0.2s ease;
    }
    .story-card {
      background: #ffffff; border: 2px solid #cbd5e1; border-top-width: 5px;
      border-radius: 9px; display: flex; flex-direction: column; overflow: hidden;
      cursor: pointer; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
      transition: box-shadow 0.18s ease, outline 0.18s ease, border-color 0.18s ease;
    }
    .story-card:hover { border-color: #94a3b8; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.1); }
    .story-card.active-reading, .takeaway-box.active-reading {
      outline: 3.5px solid #f59e0b; box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.25);
    }
    .card-c1 { border-top-color: #0284c7; --accent: #0369a1; --accent-soft: #e0f2fe; }
    .card-c2 { border-top-color: #d97706; --accent: #b45309; --accent-soft: #fef3c7; }
    .card-c3 { border-top-color: #dc2626; --accent: #b91c1c; --accent-soft: #fee2e2; }
    .card-c4 { border-top-color: #7c3aed; --accent: #6d28d9; --accent-soft: #ede9fe; }
    .card-c5 { border-top-color: #0d9488; --accent: #0f766e; --accent-soft: #ccfbf1; }
    .card-outcome {
      border-color: #1e3a8a; border-top-width: 5px; border-top-color: #1e3a8a;
      background: #f8fafc; --accent: #1e3a8a; --accent-soft: #dbeafe;
    }
    .card-top {
      display: flex; flex-direction: column; gap: 3px; padding: 5px 9px 5px;
      background: #f8fafc; border-bottom: 1px solid #e2e8f0; flex-shrink: 0;
    }
    .card-outcome .card-top { background: #eff6ff; border-bottom-color: #bfdbfe; }
    .card-meta-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .step-badge {
      height: 18px; padding: 0 6px; border-radius: 4px; background: var(--accent); color: #ffffff;
      font-size: 9.2px; font-weight: 900; letter-spacing: 0.04em; text-transform: uppercase;
      display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .step-badge.outcome-badge { background: #1e3a8a; color: #fde68a; }
    .card-top-right { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
    .step-date {
      font-size: 9.4px; font-weight: 800; background: var(--accent-soft); color: var(--accent);
      padding: 1.5px 7px; border-radius: 999px; white-space: nowrap;
    }
    .card-speak-btn {
      width: 19px; height: 19px; border-radius: 4px; border: 1px solid #cbd5e1;
      background: #ffffff; color: #334155; font-size: 10px; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; transition: all 0.15s ease;
    }
    .card-speak-btn:hover, .card-speak-btn.playing {
      background: #f59e0b; border-color: #d97706; color: #0f172a;
    }
    .step-heading {
      font-size: 12.6px; font-weight: 900; color: #0f172a; line-height: 1.18; white-space: nowrap;
    }
    .card-visual {
      height: 112px; background: #0f172a; position: relative; overflow: hidden;
      flex-shrink: 0; display: flex; align-items: center; justify-content: center;
    }
    .card-visual.light-matte { background: #f8fafc; padding: 3px; }
    .card-visual .bg-blur {
      position: absolute; inset: -12px; width: calc(100% + 24px); height: calc(100% + 24px);
      object-fit: cover; filter: blur(10px) brightness(0.42); pointer-events: none;
    }
    .card-visual img.archival-contain {
      position: relative; z-index: 1; max-width: 100%; max-height: 100%;
      width: auto; height: 100%; object-fit: contain; display: block;
    }
    .card-visual img.archival-landscape {
      width: 100%; height: 100%; object-fit: cover; display: block;
    }
    .stat-strip {
      background: #f1f5f9; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #e2e8f0;
      color: #0f172a; font-size: 9.6px; font-weight: 800; padding: 2.5px 9px;
      display: flex; align-items: center; gap: 5px; flex-shrink: 0; letter-spacing: 0.01em;
      white-space: nowrap; overflow: hidden;
    }
    .stat-dot { width: 6.5px; height: 6.5px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
    .partition-visual {
      background: #f8fafc; display: grid; grid-template-columns: 82px 1fr;
      align-items: center; padding: 4px 8px; gap: 8px;
    }
    .partition-visual img {
      width: 78px; height: 104px; object-fit: contain; background: #ffffff;
      border: 1px solid #cbd5e1; border-radius: 4px;
    }
    .partition-bars { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .p-bar-title { font-size: 8.8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; color: #0f766e; }
    .split-track {
      display: flex; height: 21px; border-radius: 5px; overflow: hidden;
      border: 1.5px solid #0f172a; font-size: 9.2px; font-weight: 900; white-space: nowrap;
    }
    .split-jewish {
      background: #ea580c; color: #ffffff; display: flex; align-items: center; justify-content: center; padding: 0 3px;
    }
    .split-arab {
      background: repeating-linear-gradient(-45deg, #fef08a, #fef08a 5px, #fde047 5px, #fde047 10px);
      color: #0f172a; display: flex; align-items: center; justify-content: center;
      border-left: 1.5px solid #0f172a; padding: 0 3px;
    }
    .p-legend { font-size: 9.3px; line-height: 1.24; color: #1e293b; font-weight: 600; }
    .card-body { padding: 6px 9px; flex: 1; display: flex; flex-direction: column; justify-content: center; }
    .story-text { font-size: 11.7px; line-height: 1.35; color: #1e293b; font-weight: 500; }
    .story-text strong {
      color: #0f172a; font-weight: 800; background: #fef9c3; padding: 0 1.5px; border-radius: 2px;
    }
    .bottom-strip { display: grid; grid-template-columns: 1.12fr 1.38fr; gap: 12px; flex-shrink: 0; }
    .takeaway-box {
      background: #eff6ff; border: 2px solid #1e3a8a; border-left-width: 6px; border-radius: 8px;
      padding: 6px 11px; display: flex; flex-direction: column; justify-content: center; gap: 2px;
      cursor: pointer; transition: outline 0.18s ease, box-shadow 0.18s ease;
    }
    .strip-label { font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em; color: #1e3a8a; }
    .takeaway-text { font-size: 11.6px; line-height: 1.32; font-weight: 700; color: #0f172a; }
    .vocab-box {
      background: #ffffff; border: 2px solid #cbd5e1; border-radius: 8px; padding: 6px 10px;
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; align-items: center;
    }
    .vocab-item { border-left: 3px solid #f59e0b; padding-left: 7px; font-size: 10.3px; line-height: 1.24; color: #334155; }
    .vocab-item strong { display: block; font-size: 11px; font-weight: 900; color: #0f172a; margin-bottom: 1px; }
    .sheet-footer {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 8.6px; color: #64748b; font-weight: 600; padding: 0 2px; flex-shrink: 0;
    }
    @media print {
      html, body { background: #ffffff; width: auto; height: auto; overflow: visible; padding: 0; display: block; }
      .mat-container {
        transform: none !important; box-shadow: none; border: none; border-radius: 0;
        background: #ffffff; width: 297mm; height: 210mm;
      }
      .sheet-header {
        background: #ffffff !important; color: #0f172a !important;
        border: 2px solid #0f172a !important; border-bottom: 4px solid #0f172a !important;
      }
      .sheet-title { color: #0f172a !important; }
      .pill-dates { background: #f1f5f9 !important; color: #0f172a !important; border-color: #64748b !important; }
      .eyebrow-brand { color: #334155 !important; }
      .card-visual { background: #f1f5f9 !important; }
      .card-visual .bg-blur { display: none !important; }
      .story-text strong { background: none !important; text-decoration: underline; text-decoration-thickness: 1.5px; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body data-self-fit="true">
  <main class="mat-container" id="visual-story-sheet">
    <header class="sheet-header">
      <div class="header-left">
        <div class="eyebrow-row">
          <span class="pill-kt">${escHtml(sheet.ktBadge)}</span>
          <span class="pill-dates">${escHtml(sheet.datesBadge)}</span>
          <span class="eyebrow-brand">1-Page Visual Story Sheet • Tap Any Stage to Listen</span>
        </div>
        <h1 class="sheet-title" style="font-size:${
          String(sheet.title || '').length <= 62
            ? '19.5px'
            : String(sheet.title || '').length <= 76
              ? '17.2px'
              : String(sheet.title || '').length <= 90
                ? '15.4px'
                : '14.1px'
        };">${escHtml(sheet.title)}</h1>
      </div>
      <div class="header-actions no-print">
        <button type="button" class="action-btn primary-listen" id="btn-read-aloud" onclick="toggleFullStoryAudio()">
          <span id="read-icon">🎙️</span> <span id="read-label">Listen to Story</span>
        </button>
        <button type="button" class="action-btn stop-btn" id="btn-stop-aloud" onclick="stopAllAudio()" title="Stop Narration">
          ⏹️
        </button>
        <button type="button" class="action-btn" onclick="window.print()">
          🖨️ Print 1-Page A4
        </button>
      </div>
    </header>

    <section class="story-rows" aria-label="${isFourCard ? 'Three lesson stages and final outcome' : 'Five lesson stages and final outcome'}">${
      isFourCard
        ? `
      <style>
        .story-row { grid-template-columns: 1fr 90px 1fr; }
        .card-visual { height: 132px; }
        .step-heading { font-size: 13.8px; }
        .story-text { font-size: 13px; line-height: 1.4; }
        .stat-strip { font-size: 10.4px; padding: 3.5px 11px; }
      </style>
      <div class="story-row">${renderCard(c[0], 0, 'card-c1')}
        <div class="arrow-col" aria-hidden="true">
          <span class="arrow-pill" id="bridge-1">${formatBridgeHtml(b[0])}</span>
          <svg class="arrow-svg" viewBox="0 0 28 18" fill="none"><path d="M2 9h22m0 0l-6-6m6 6l-6 6" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>${renderCard(c[1], 1, 'card-c2')}
      </div>

      <div class="row-turn-connector" aria-hidden="true">
        <svg class="row-turn-svg" viewBox="0 0 1087 22" preserveAspectRatio="none">
          <path d="M 830 0 L 830 11 L 256 11 L 256 20" fill="none" stroke="#d97706" stroke-width="2.5" stroke-dasharray="6 4" />
          <polygon points="256,22 250,15 262,15" fill="#d97706" />
        </svg>
        <span class="row-turn-badge" id="bridge-2">${escHtml(b[1])}</span>
      </div>

      <div class="story-row">${renderCard(c[2], 2, 'card-c3')}
        <div class="arrow-col" aria-hidden="true">
          <span class="arrow-pill" id="bridge-3">${formatBridgeHtml(b[2])}</span>
          <svg class="arrow-svg" viewBox="0 0 28 18" fill="none"><path d="M2 9h22m0 0l-6-6m6 6l-6 6" stroke="#1e3a8a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>${renderCard(c[3], 3, 'card-outcome')}
      </div>`
        : `
      <div class="story-row">${renderCard(c[0], 0, 'card-c1')}
        <div class="arrow-col" aria-hidden="true">
          <span class="arrow-pill" id="bridge-1">${formatBridgeHtml(b[0])}</span>
          <svg class="arrow-svg" viewBox="0 0 28 18" fill="none"><path d="M2 9h22m0 0l-6-6m6 6l-6 6" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>${renderCard(c[1], 1, 'card-c2')}
        <div class="arrow-col" aria-hidden="true">
          <span class="arrow-pill" id="bridge-2">${formatBridgeHtml(b[1])}</span>
          <svg class="arrow-svg" viewBox="0 0 28 18" fill="none"><path d="M2 9h22m0 0l-6-6m6 6l-6 6" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>${renderCard(c[2], 2, 'card-c3')}
      </div>

      <div class="row-turn-connector" aria-hidden="true">
        <svg class="row-turn-svg" viewBox="0 0 1087 22" preserveAspectRatio="none">
          <path d="M 930 0 L 930 11 L 156 11 L 156 20" fill="none" stroke="#d97706" stroke-width="2.5" stroke-dasharray="6 4" />
          <polygon points="156,22 150,15 162,15" fill="#d97706" />
        </svg>
        <span class="row-turn-badge" id="bridge-3">${escHtml(b[2])}</span>
      </div>

      <div class="story-row">${renderCard(c[3], 3, 'card-c4')}
        <div class="arrow-col" aria-hidden="true">
          <span class="arrow-pill" id="bridge-4">${formatBridgeHtml(b[3])}</span>
          <svg class="arrow-svg" viewBox="0 0 28 18" fill="none"><path d="M2 9h22m0 0l-6-6m6 6l-6 6" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>${renderCard(c[4], 4, 'card-c5')}
        <div class="arrow-col" aria-hidden="true">
          <span class="arrow-pill" id="bridge-5">${formatBridgeHtml(b[4])}</span>
          <svg class="arrow-svg" viewBox="0 0 28 18" fill="none"><path d="M2 9h22m0 0l-6-6m6 6l-6 6" stroke="#1e3a8a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>${renderCard(c[5], 5, 'card-outcome')}
      </div>`
    }
    </section>

    <section class="bottom-strip">
      <div class="takeaway-box" id="takeaway-box" onclick="jumpToStage(${c.length})">
        <span class="strip-label">💡 The Big Story in One Sentence</span>
        <p class="takeaway-text">${escHtml(sheet.takeaway)}</p>
      </div>
      <div class="vocab-box" aria-label="Three key words">
        ${(sheet.vocab || [])
          .map((v) => {
            const term = Array.isArray(v) ? v[0] : v.term;
            const def = Array.isArray(v) ? v[1] : v.def || v.desc || v.definition || '';
            return `<div class="vocab-item">
          <strong>${escHtml(term)}</strong>
          ${escHtmlWithItalics(def)}
        </div>`;
          })
          .join('\n        ')}
      </div>
    </section>

    <footer class="sheet-footer">
      <span>The History Revision Hub • ${escHtml(courseFooterTitle)} (${escHtml(sheet.ktBadge)})</span>
      <span>Authentic Archival Sources: ${escHtml(sheet.provenanceNote)}</span>
    </footer>
  </main>

  <script>
    function fitSheetToViewport() {
      const sheet = document.getElementById('visual-story-sheet');
      if (!sheet) return;
      const pad = 16;
      const availW = Math.max(320, window.innerWidth - pad);
      const availH = Math.max(240, window.innerHeight - pad);
      const scale = Math.min(availW / 1123, availH / 794, 1.18);
      sheet.style.transform = \`scale(\${scale.toFixed(4)})\`;
    }
    window.addEventListener('resize', fitSheetToViewport);
    window.addEventListener('DOMContentLoaded', fitSheetToViewport);
    fitSheetToViewport();

    const AUDIO_STEPS = [
${
  isFourCard
    ? `      { src: ${stepSrc('s1')}, text: ${stepText(c[0])}, cardId: 'card-0', bridgeId: null, bridgeHoldMs: 0 },
      { src: ${stepSrc('s2')}, text: ${stepText(c[1])}, cardId: 'card-1', bridgeId: 'bridge-1', bridgeHoldMs: 1900 },
      { src: ${stepSrc('s3')}, text: ${stepText(c[2])}, cardId: 'card-2', bridgeId: 'bridge-2', bridgeHoldMs: 2200 },
      { src: ${stepSrc('s4')}, text: ${stepText(c[3])}, cardId: 'card-3', bridgeId: 'bridge-3', bridgeHoldMs: 1900 },
      { src: ${stepSrc('takeaway')}, text: ${stepText(null, true)}, cardId: 'takeaway-box', bridgeId: null, bridgeHoldMs: 0 },`
    : `      { src: ${stepSrc('s1')}, text: ${stepText(c[0])}, cardId: 'card-0', bridgeId: null, bridgeHoldMs: 0 },
      { src: ${stepSrc('s2')}, text: ${stepText(c[1])}, cardId: 'card-1', bridgeId: 'bridge-1', bridgeHoldMs: 1900 },
      { src: ${stepSrc('s3')}, text: ${stepText(c[2])}, cardId: 'card-2', bridgeId: 'bridge-2', bridgeHoldMs: 1900 },
      { src: ${stepSrc('s4')}, text: ${stepText(c[3])}, cardId: 'card-3', bridgeId: 'bridge-3', bridgeHoldMs: 2300 },
      { src: ${stepSrc('s5')}, text: ${stepText(c[4])}, cardId: 'card-4', bridgeId: 'bridge-4', bridgeHoldMs: 2100 },
      { src: ${stepSrc('s6')}, text: ${stepText(c[5])}, cardId: 'card-5', bridgeId: 'bridge-5', bridgeHoldMs: 2100 },
      { src: ${stepSrc('takeaway')}, text: ${stepText(null, true)}, cardId: 'takeaway-box', bridgeId: null, bridgeHoldMs: 0 },`
}
    ];

    const player = new Audio();
    player.preload = 'none';
    let mode = 'idle';
    let usingSynth = false;
    let currentStepIdx = 0;
    let bridgeTimer = null;

    function clearVisualHighlights() {
      if (bridgeTimer) {
        clearTimeout(bridgeTimer);
        bridgeTimer = null;
      }
      document.querySelectorAll('.story-card, .takeaway-box').forEach((el) => el.classList.remove('active-reading'));
      document.querySelectorAll('.arrow-pill, .row-turn-badge').forEach((el) => el.classList.remove('active-bridge'));
      document.querySelectorAll('.card-speak-btn').forEach((el) => el.classList.remove('playing'));
    }

    function updateHeaderButtons() {
      const btnMain = document.getElementById('btn-read-aloud');
      const icon = document.getElementById('read-icon');
      const label = document.getElementById('read-label');
      const btnStop = document.getElementById('btn-stop-aloud');
      if (!btnMain || !icon || !label || !btnStop) return;

      if (mode === 'playing') {
        btnMain.classList.add('speaking');
        icon.textContent = '⏸️';
        label.textContent = 'Pause Story';
        btnStop.style.display = 'inline-flex';
      } else if (mode === 'paused') {
        btnMain.classList.add('speaking');
        icon.textContent = '▶️';
        label.textContent = 'Resume Story';
        btnStop.style.display = 'inline-flex';
      } else {
        btnMain.classList.remove('speaking');
        icon.textContent = '🎙️';
        label.textContent = 'Listen to Story';
        btnStop.style.display = 'none';
      }
    }

    function applyStepHighlight(idx, skipBridgeLead) {
      clearVisualHighlights();
      const step = AUDIO_STEPS[idx];
      if (!step) return;
      const cardEl = document.getElementById(step.cardId);
      const cardBtns = document.querySelectorAll('.card-speak-btn');
      if (idx < cardBtns.length) cardBtns[idx].classList.add('playing');

      if (!skipBridgeLead && step.bridgeId) {
        const bEl = document.getElementById(step.bridgeId);
        if (bEl) bEl.classList.add('active-bridge');
        bridgeTimer = setTimeout(() => {
          if (bEl) bEl.classList.remove('active-bridge');
          if (cardEl) cardEl.classList.add('active-reading');
        }, step.bridgeHoldMs);
      } else if (cardEl) {
        cardEl.classList.add('active-reading');
      }
    }

    function speakFallbackStep(idx) {
      const step = AUDIO_STEPS[idx];
      if (!step || !('speechSynthesis' in window) || !step.text) {
        stopAllAudio();
        return;
      }
      usingSynth = true;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(step.text);
      utter.lang = 'en-GB';
      utter.rate = 0.97;
      utter.onend = () => {
        if (mode === 'playing' && currentStepIdx === idx) {
          playStepAt(idx + 1, false);
        }
      };
      utter.onerror = () => stopAllAudio();
      window.speechSynthesis.speak(utter);
    }

    function playStepAt(idx, jumpedDirectly) {
      if (idx < 0 || idx >= AUDIO_STEPS.length) {
        stopAllAudio();
        return;
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      player.pause();
      currentStepIdx = idx;
      mode = 'playing';
      usingSynth = false;
      updateHeaderButtons();
      applyStepHighlight(idx, Boolean(jumpedDirectly));

      const step = AUDIO_STEPS[idx];
      if (!step.src) {
        speakFallbackStep(idx);
        return;
      }
      player.onended = () => {
        if (mode === 'playing') {
          playStepAt(idx + 1, false);
        }
      };
      player.onerror = () => speakFallbackStep(idx);
      player.src = step.src;
      player.play().catch(() => speakFallbackStep(idx));
    }

    function jumpToStage(targetIdx) {
      if (mode === 'playing' && currentStepIdx === targetIdx) {
        if (usingSynth && 'speechSynthesis' in window) window.speechSynthesis.pause();
        else player.pause();
        mode = 'paused';
        updateHeaderButtons();
        return;
      }
      if (mode === 'paused' && currentStepIdx === targetIdx) {
        mode = 'playing';
        updateHeaderButtons();
        if (usingSynth && 'speechSynthesis' in window) window.speechSynthesis.resume();
        else player.play().catch(() => speakFallbackStep(targetIdx));
        return;
      }
      playStepAt(targetIdx, true);
    }

    function toggleFullStoryAudio() {
      if (mode === 'playing') {
        if (usingSynth && 'speechSynthesis' in window) window.speechSynthesis.pause();
        else player.pause();
        mode = 'paused';
        updateHeaderButtons();
      } else if (mode === 'paused') {
        mode = 'playing';
        updateHeaderButtons();
        if (usingSynth && 'speechSynthesis' in window) window.speechSynthesis.resume();
        else player.play().catch(() => speakFallbackStep(currentStepIdx));
      } else {
        playStepAt(0, false);
      }
    }

    function stopAllAudio() {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      player.pause();
      player.currentTime = 0;
      player.onended = null;
      usingSynth = false;
      mode = 'idle';
      currentStepIdx = 0;
      clearVisualHighlights();
      updateHeaderButtons();
    }

    window.addEventListener('keydown', (e) => {
      if (mode === 'idle') return;
      if (e.key === ' ') {
        e.preventDefault();
        toggleFullStoryAudio();
      } else if (e.key === 'ArrowDown' || (e.key === 'ArrowRight' && e.altKey)) {
        e.preventDefault();
        playStepAt(Math.min(AUDIO_STEPS.length - 1, currentStepIdx + 1), true);
      } else if (e.key === 'ArrowUp' || (e.key === 'ArrowLeft' && e.altKey)) {
        e.preventDefault();
        playStepAt(Math.max(0, currentStepIdx - 1), true);
      }
    });

    window.addEventListener('beforeunload', stopAllAudio);
  </script>
</body>
</html>
`;
}

function writeIfChanged(filePath, content, dryRun) {
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, 'utf8') === content) {
    return false;
  }
  if (!dryRun) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, 'utf8');
  }
  return true;
}

function isCanonicalSheetSchema(sheet) {
  if (!sheet || typeof sheet !== 'object' || !Array.isArray(sheet.cards)) return false;
  if (sheet.cards.length !== 4 && sheet.cards.length !== 6) return false;
  if (!Array.isArray(sheet.bridges) || sheet.bridges.length < sheet.cards.length - 1) return false;
  return sheet.cards.every(
    (c) =>
      c &&
      typeof c === 'object' &&
      typeof c.heading === 'string' &&
      typeof c.img === 'string' &&
      typeof c.html === 'string'
  );
}

function mirrorBespokeDir(pubDir, srcDir, hasUnitsRoot, dryRun) {
  let mirrored = 0;
  const pubExists = fs.existsSync(pubDir);
  const srcExists = fs.existsSync(srcDir);
  if (!pubExists && !srcExists) return 0;

  const fileNames = new Set([
    ...(pubExists ? fs.readdirSync(pubDir).filter((f) => f.endsWith('.html')) : []),
    ...(srcExists ? fs.readdirSync(srcDir).filter((f) => f.endsWith('.html')) : []),
  ]);

  for (const fn of fileNames) {
    const pPub = path.join(pubDir, fn);
    const pSrc = path.join(srcDir, fn);
    const ePub = fs.existsSync(pPub);
    const eSrc = fs.existsSync(pSrc);
    if (ePub && eSrc) {
      const cPub = fs.readFileSync(pPub, 'utf8');
      const cSrc = fs.readFileSync(pSrc, 'utf8');
      if (cPub !== cSrc) {
        const newerContent = fs.statSync(pPub).mtimeMs >= fs.statSync(pSrc).mtimeMs ? cPub : cSrc;
        if (writeIfChanged(pPub, newerContent, dryRun)) mirrored++;
        if (writeIfChanged(pSrc, newerContent, dryRun)) mirrored++;
      }
    } else if (ePub && hasUnitsRoot && fs.existsSync(srcDir)) {
      if (writeIfChanged(pSrc, fs.readFileSync(pPub, 'utf8'), dryRun)) mirrored++;
    } else if (eSrc) {
      if (writeIfChanged(pPub, fs.readFileSync(pSrc, 'utf8'), dryRun)) mirrored++;
    }
  }
  return mirrored;
}

function syncUnitVisualSheets(unitId, manifest, { dryRun = false } = {}) {
  const unitJsonPath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(unitJsonPath)) {
    throw new Error(`Unit file not found: ${unitJsonPath}`);
  }

  const rawJson = JSON.parse(fs.readFileSync(unitJsonPath, 'utf8'));
  const unitPayload = rawJson.data || rawJson;
  const lessons = Array.isArray(unitPayload.lessons) ? unitPayload.lessons : [];
  const courseFooterTitle = String(unitPayload.title || unitId).replace(/^Paper\s+\d+:\s*/i, '');

  const pubSheetDir = path.join(ROOT, 'public', 'units', unitId, 'visual_sheets');
  const unitRootDir = path.join(ROOT, 'units', unitId);
  const srcSheetDir = path.join(unitRootDir, 'visual_sheets');
  const shouldMirrorSrc = fs.existsSync(srcSheetDir) || fs.existsSync(unitRootDir);

  const canonicalLessons = lessons
    .map((l, idx) => ({ lesson: l, idx, sheet: l && l.visual_story_sheet }))
    .filter((entry) => isCanonicalSheetSchema(entry.sheet));

  if (canonicalLessons.length === 0) {
    const mirrored = mirrorBespokeDir(pubSheetDir, srcSheetDir, fs.existsSync(unitRootDir), dryRun);
    return { unitId, mode: 'bespoke-or-none', total: 0, updatedHtml: mirrored, bespokePreserved: 0 };
  }

  const existingManifestList = Array.isArray(manifest[unitId]) ? manifest[unitId] : [];
  const nonStorySheetItems = existingManifestList.filter((it) => it && it.type !== 'visual_story_sheet');
  const nextManifestItems = [];

  let updatedHtml = 0;
  let bespokePreserved = 0;

  for (const { lesson, idx, sheet } of canonicalLessons) {
    const sheetCopy = {
      ...sheet,
      num: sheet.num != null ? String(sheet.num) : String(idx + 1).padStart(2, '0'),
    };

    // Preserve exact filename from infographics_manifest.json when mapped
    const prevManifestEntry = existingManifestList.find(
      (it) =>
        it &&
        it.type === 'visual_story_sheet' &&
        (it.lessonId === lesson.id || (sheetCopy.slug && it.slug === sheetCopy.slug))
    );
    let fileName = `lesson_${sheetCopy.num}_visual_story.html`;
    if (prevManifestEntry && prevManifestEntry.interactiveUrl) {
      const base = path.basename(prevManifestEntry.interactiveUrl);
      if (base.endsWith('.html')) {
        fileName = base;
        const numMatch = base.match(/lesson_(\d+)_visual_story\.html$/);
        if (numMatch && !sheet.num) {
          sheetCopy.num = numMatch[1];
        }
      }
    }

    const pubFile = path.join(pubSheetDir, fileName);
    const srcFile = path.join(srcSheetDir, fileName);

    // Protect bespoke SVG/custom HTML layouts that do not use the canonical #visual-story-sheet template
    if (fs.existsSync(pubFile)) {
      const existingHtml = fs.readFileSync(pubFile, 'utf8');
      if (!existingHtml.includes('id="visual-story-sheet"')) {
        bespokePreserved++;
        if (shouldMirrorSrc && fs.existsSync(srcSheetDir)) {
          writeIfChanged(srcFile, existingHtml, dryRun);
        }
        if (prevManifestEntry) nextManifestItems.push(prevManifestEntry);
        continue;
      }
    }

    for (const card of sheetCopy.cards) {
      if (card.heading && card.heading.length > 36) {
        console.warn(
          `⚠️  [${unitId}/${lesson.id}] Visual sheet card heading is ${card.heading.length} chars (>36): "${card.heading}"`
        );
      }
      const imgRel = String(card.img || '').replace(/^\//, '');
      const imgDisk = path.join(ROOT, 'public', imgRel);
      if (!imgRel || !fs.existsSync(imgDisk)) {
        throw new Error(`[sync_visual_story_sheets] Missing image on disk: ${card.img} (${unitId}/${lesson.id})`);
      }
    }

    const html = renderVisualStorySheetHtml(unitId, courseFooterTitle, sheetCopy);
    const pubChanged = writeIfChanged(pubFile, html, dryRun);
    const srcChanged = shouldMirrorSrc ? writeIfChanged(srcFile, html, dryRun) : false;
    if (pubChanged || srcChanged) updatedHtml++;

    nextManifestItems.push({
      unit: unitId,
      lessonId: lesson.id,
      slug: sheetCopy.slug || `${unitId}_l${sheetCopy.num}_visual_story_sheet`,
      title: `${sheetCopy.title} (${sheetCopy.datesBadge})`,
      topic: sheetCopy.topicLabel || lesson.title,
      type: 'visual_story_sheet',
      aspect: 'landscape',
      image: '',
      thumbUrl: sheetCopy.thumbUrl || lesson.card_image,
      interactiveUrl: `/units/${unitId}/visual_sheets/${fileName}`,
      keyPoints: sheetCopy.cards.map((c) => `${c.badge} (${c.date}): ${c.heading} — ${c.stat}`),
    });
  }

  manifest[unitId] = [...nextManifestItems, ...nonStorySheetItems];

  return {
    unitId,
    mode: 'canonical',
    total: canonicalLessons.length,
    updatedHtml,
    bespokePreserved,
  };
}

function main() {
  const args = process.argv.slice(2);
  const runAll = args.includes('--all');
  const dryRun = args.includes('--dry-run') || args.includes('--check');
  const unitArgs = args.filter((a) => !a.startsWith('-'));

  if (!runAll && unitArgs.length === 0) {
    console.error('Usage: node scripts/sync_visual_story_sheets.cjs <unit_id> | --all [--dry-run]');
    process.exit(1);
  }

  const manifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : {};
  const beforeManifestStr = JSON.stringify(manifest, null, 2) + '\n';

  let targetUnits = unitArgs;
  if (runAll) {
    const NON_UNIT_FILES = new Set([
      'american_west.json',
      'anglo_saxon_norman.json',
      'henry_viii_ministers.json',
      'migrants_britain.json',
      'database.json',
      'curriculum_facts_manifest.json',
      'temp_water_backup.json',
      'banner_captions_patch.json',
    ]);
    targetUnits = fs
      .readdirSync(DATA_DIR)
      .filter((f) => f.endsWith('.json') && !NON_UNIT_FILES.has(f))
      .filter((f) => {
        const d = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
        return Array.isArray((d.data || d).lessons);
      })
      .map((f) => f.replace(/\.json$/, ''));
  }

  let totalSheets = 0;
  let totalUpdated = 0;
  for (const u of targetUnits) {
    const res = syncUnitVisualSheets(u, manifest, { dryRun });
    totalSheets += res.total;
    totalUpdated += res.updatedHtml;
    const tag = dryRun ? '[DRY-RUN]' : '✅';
    if (res.mode === 'canonical') {
      console.log(
        `${tag} [Visual Story Sheets · ${u}] ${res.total} sheet(s) verified (${res.updatedHtml} HTML file(s) ${dryRun ? 'would update' : 'updated'}${res.bespokePreserved ? `, ${res.bespokePreserved} bespoke preserved` : ''}).`
      );
    } else {
      console.log(`${tag} [Visual Story Sheets · ${u}] No canonical 4/6-card schema (${res.updatedHtml} bespoke HTML mirrored).`);
    }
  }

  const afterManifestStr = JSON.stringify(manifest, null, 2) + '\n';
  if (afterManifestStr !== beforeManifestStr) {
    if (!dryRun) {
      fs.writeFileSync(MANIFEST_PATH, afterManifestStr, 'utf8');
      console.log(`📦 Updated public/data/infographics_manifest.json.`);
    } else {
      console.log(`📦 [DRY-RUN] public/data/infographics_manifest.json has pending updates.`);
    }
  }

  console.log(
    `\n🎨 Sync complete across ${targetUnits.length} unit(s): ${totalSheets} Visual Story Sheet(s) verified, ${totalUpdated} HTML update(s), $0.00 TTS cost.`
  );
}

main();
