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
const { renderCinemaQuickStoryHtml } = require('./components/render_cinema_quick_story.cjs');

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

function renderCaviglioliIcon(name, cx, cy, color = '#0f172a') {
  const k = String(name || 'dot').toLowerCase();
  if (k === 'crown-x') {
    return `<g transform="translate(${cx - 11},${cy - 9})">
      <path d="M2 15 L4 5 L8 10 L11 3 L14 10 L18 5 L20 15 Z" fill="#fef3c7" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="2" y1="2" x2="20" y2="17" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/>
    </g>`;
  }
  if (k === 'arrow-exit') {
    return `<g transform="translate(${cx - 11},${cy - 9})">
      <rect x="2" y="2" width="10" height="14" rx="2" fill="#e2e8f0" stroke="${color}" stroke-width="1.6"/>
      <path d="M10 9 H20 M16 5 L20 9 L16 13" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
  }
  if (k === 'flag' || k === 'republic') {
    return `<g transform="translate(${cx - 10},${cy - 9})">
      <line x1="3" y1="2" x2="3" y2="17" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      <rect x="4" y="3" width="14" height="3.2" fill="#0f172a"/>
      <rect x="4" y="6.2" width="14" height="3.2" fill="#dc2626"/>
      <rect x="4" y="9.4" width="14" height="3.2" fill="#eab308"/>
      <rect x="4" y="3" width="14" height="9.6" fill="none" stroke="${color}" stroke-width="1.1"/>
    </g>`;
  }
  if (k === 'gov' || k === 'building') {
    return `<g transform="translate(${cx - 10},${cy - 9})">
      <polygon points="10,2 2,7 18,7" fill="#dbeafe" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>
      <line x1="5" y1="7" x2="5" y2="15" stroke="${color}" stroke-width="1.8"/>
      <line x1="10" y1="7" x2="10" y2="15" stroke="${color}" stroke-width="1.8"/>
      <line x1="15" y1="7" x2="15" y2="15" stroke="${color}" stroke-width="1.8"/>
      <line x1="2" y1="15.5" x2="18" y2="15.5" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  }
  if (k === 'shield' || k === 'army') {
    return `<g transform="translate(${cx - 9},${cy - 9})">
      <path d="M9 1.5 L16.5 4.5 V9.5 C16.5 13.5 13 16 9 17.5 C5 16 1.5 13.5 1.5 9.5 V4.5 Z" fill="#fee2e2" stroke="${color}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M9 5 V13 M5.5 9 H12.5" stroke="#b91c1c" stroke-width="1.8" stroke-linecap="round"/>
    </g>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="7" fill="#e0f2fe" stroke="${color}" stroke-width="1.8"/>`;
}

function renderCaviglioliSvg(cfg) {
  const t = String(cfg?.type || 'flow').toLowerCase();
  if (t === 'flow') {
    const steps = Array.isArray(cfg.steps) ? cfg.steps.slice(0, 3) : [];
    const xs = [10, 118, 226];
    const w = 84;
    return `<svg class="caviglioli-svg" viewBox="0 0 320 112" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escHtml(cfg.ariaLabel || 'Cause and effect diagram')}">
      <rect width="320" height="112" fill="#f8fafc"/>
      <rect x="8" y="6" width="304" height="16" rx="4" fill="#fef3c7" stroke="#f59e0b" stroke-width="1"/>
      <text x="160" y="17.2" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.6" font-weight="900" fill="#92400e" letter-spacing="0.6">${escHtml(cfg.kicker || 'CAUSE → EFFECT CHAIN')}</text>
      ${steps
        .map((st, i) => {
          const x = xs[i];
          const fill = st.fill || (i === 2 ? '#eff6ff' : '#ffffff');
          const stroke = st.stroke || (i === 2 ? '#1d4ed8' : '#94a3b8');
          const badgeBg = i === 2 ? '#1e3a8a' : i === 1 ? '#334155' : '#0f172a';
          const arrow =
            i < steps.length - 1
              ? `<path d="M ${x + w + 3} 64 H ${x + w + 19} M ${x + w + 14} 59 L ${x + w + 20} 64 L ${x + w + 14} 69" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
              : '';
          return `<g>
            <rect x="${x}" y="28" width="${w}" height="74" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
            <circle cx="${x + w / 2}" cy="44" r="9.5" fill="${badgeBg}"/>
            <text x="${x + w / 2}" y="47.4" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.5" font-weight="900" fill="#ffffff">${i + 1}</text>
            <text class="${i === 2 ? 'svg-recall' : ''}" x="${x + w / 2}" y="68" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.8" font-weight="900" fill="#0f172a">${escHtml(st.label)}</text>
            <text class="${i === 1 ? 'svg-recall' : ''}" x="${x + w / 2}" y="82" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.2" font-weight="700" fill="#475569">${escHtml(st.sub1 || '')}</text>
            <text x="${x + w / 2}" y="94" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.2" font-weight="700" fill="#475569">${escHtml(st.sub2 || '')}</text>
          </g>${arrow}`;
        })
        .join('')}
    </svg>`;
  }

  if (t === 'pact') {
    return `<svg class="caviglioli-svg" viewBox="0 0 320 112" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escHtml(cfg.ariaLabel || 'Agreement diagram')}">
      <rect width="320" height="112" fill="#f8fafc"/>
      <rect x="8" y="7" width="124" height="68" rx="7" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
      <text class="svg-recall" x="18" y="23" font-family="Inter,sans-serif" font-size="10" font-weight="900" fill="#1e3a8a">${escHtml(cfg.leftTitle || 'Left')}</text>
      <text x="18" y="35" font-family="Inter,sans-serif" font-size="8.1" font-weight="800" fill="#2563eb">${escHtml(cfg.leftRole || '')}</text>
      <line x1="18" y1="41" x2="122" y2="41" stroke="#bfdbfe" stroke-width="1"/>
      <text x="18" y="54" font-family="Inter,sans-serif" font-size="8.4" font-weight="700" fill="#0f172a">• ${escHtml(cfg.leftNeed || '')}</text>
      <text x="18" y="67" font-family="Inter,sans-serif" font-size="8.4" font-weight="700" fill="#0f172a">• ${escHtml(cfg.leftGive || '')}</text>

      <rect x="188" y="7" width="124" height="68" rx="7" fill="#fef2f2" stroke="#dc2626" stroke-width="1.8"/>
      <text class="svg-recall" x="198" y="23" font-family="Inter,sans-serif" font-size="10" font-weight="900" fill="#991b1b">${escHtml(cfg.rightTitle || 'Right')}</text>
      <text x="198" y="35" font-family="Inter,sans-serif" font-size="8.1" font-weight="800" fill="#dc2626">${escHtml(cfg.rightRole || '')}</text>
      <line x1="198" y1="41" x2="302" y2="41" stroke="#fecaca" stroke-width="1"/>
      <text x="198" y="54" font-family="Inter,sans-serif" font-size="8.4" font-weight="700" fill="#0f172a">• ${escHtml(cfg.rightNeed || '')}</text>
      <text x="198" y="67" font-family="Inter,sans-serif" font-size="8.4" font-weight="700" fill="#0f172a">• ${escHtml(cfg.rightGive || '')}</text>

      <rect x="137" y="27" width="46" height="26" rx="13" fill="#0f172a"/>
      <text x="160" y="39" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.2" font-weight="900" fill="#fde68a">${escHtml(cfg.centerLabel || 'PACT')}</text>
      <text x="160" y="49" text-anchor="middle" font-family="Inter,sans-serif" font-size="9" font-weight="900" fill="#ffffff">⇄</text>

      <rect x="8" y="82" width="304" height="22" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
      <text x="160" y="96.2" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.1" font-weight="900" fill="#92400e">${escHtml(cfg.bottomNote || '')}</text>
    </svg>`;
  }

  if (t === 'gauge') {
    const pct = Math.max(5, Math.min(100, Number(cfg.percent || 83)));
    const bigText = cfg.statText ? String(cfg.statText) : `${pct}%`;
    const bigFont = bigText.length >= 5 ? 13.5 : bigText.length === 4 ? 15.5 : 18;
    const r = 34;
    const circ = 2 * Math.PI * r;
    const dash = ((pct / 100) * circ).toFixed(1);
    return `<svg class="caviglioli-svg" viewBox="0 0 320 112" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escHtml(cfg.ariaLabel || 'Stat gauge diagram')}">
      <rect width="320" height="112" fill="#f8fafc"/>
      <g transform="translate(60, 56)">
        <circle r="${r}" fill="#ffffff" stroke="#e2e8f0" stroke-width="10"/>
        <circle r="${r}" fill="none" stroke="${cfg.ringColor || '#7c3aed'}" stroke-width="10" stroke-dasharray="${dash} ${circ.toFixed(1)}" stroke-linecap="round" transform="rotate(-90)"/>
        <text class="svg-recall" x="0" y="2" text-anchor="middle" font-family="Inter,sans-serif" font-size="${bigFont}" font-weight="900" fill="#0f172a">${escHtml(bigText)}</text>
        <text x="0" y="15" text-anchor="middle" font-family="Inter,sans-serif" font-size="7.4" font-weight="800" fill="${cfg.ringColor || '#6d28d9'}">${escHtml(cfg.gaugeLabel || 'TURNOUT')}</text>
      </g>
      <rect x="116" y="10" width="194" height="39" rx="6" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
      <text x="125" y="24" font-family="Inter,sans-serif" font-size="8.4" font-weight="900" fill="#b91c1c">${escHtml(cfg.fromTitle || 'FROM')}</text>
      <text x="125" y="38" font-family="Inter,sans-serif" font-size="8.6" font-weight="700" fill="#334155">${escHtml(cfg.fromSub || '')}</text>

      <path d="M 213 51 V 61 M 208 57 L 213 62 L 218 57" fill="none" stroke="#6d28d9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

      <rect x="116" y="64" width="194" height="39" rx="6" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
      <text x="125" y="78" font-family="Inter,sans-serif" font-size="8.4" font-weight="900" fill="#15803d">${escHtml(cfg.toTitle || 'TO')}</text>
      <text x="125" y="92" font-family="Inter,sans-serif" font-size="8.6" font-weight="700" fill="#0f172a">${escHtml(cfg.toSub || '')}</text>
    </svg>`;
  }

  // Default: 'balance' (Two-column comparison; uses green ✓ ONLY when leftHeader starts with ✓)
  const leftItems = Array.isArray(cfg.leftItems) ? cfg.leftItems.slice(0, 2) : [];
  const rightItems = Array.isArray(cfg.rightItems) ? cfg.rightItems.slice(0, 2) : [];
  const lh = String(cfg.leftHeader || '✓ STRENGTHS');
  const rh = String(cfg.rightHeader || '✗ FATAL FLAWS');
  const isLeftPos = lh.startsWith('✓');
  const isLeftNeg = lh.startsWith('✗');
  const leftStroke = isLeftPos ? '#10b981' : isLeftNeg ? '#ef4444' : '#3b82f6';
  const leftHdrBg = isLeftPos ? '#059669' : isLeftNeg ? '#dc2626' : '#1e40af';
  const leftTitleCol = isLeftPos ? '#065f46' : isLeftNeg ? '#991b1b' : '#1e3a8a';
  const leftGlyph = isLeftPos ? '✓' : isLeftNeg ? '✗' : '•';
  const isRightNeg = rh.startsWith('✗');
  const rightGlyph = isRightNeg ? '✗' : '•';
  return `<svg class="caviglioli-svg" viewBox="0 0 320 112" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escHtml(cfg.ariaLabel || 'Comparison diagram')}">
    <rect width="320" height="112" fill="#f8fafc"/>
    <rect x="8" y="8" width="148" height="96" rx="7" fill="#ffffff" stroke="${leftStroke}" stroke-width="1.8"/>
    <rect x="8" y="8" width="148" height="22" rx="6" fill="${leftHdrBg}"/>
    <text x="82" y="22.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.6" font-weight="900" fill="#ffffff">${escHtml(lh)}</text>
    ${leftItems
      .map((it, i) => {
        const tTxt = typeof it === 'string' ? it : it?.title || '';
        const sTxt = it && typeof it === 'object' && typeof it.sub === 'string' ? it.sub : '';
        return `
      <text class="${i === 0 ? 'svg-recall' : ''}" x="16" y="${46 + i * 30}" font-family="Inter,sans-serif" font-size="9.2" font-weight="900" fill="${leftTitleCol}">${leftGlyph} ${escHtml(tTxt)}</text>
      <text x="27" y="${58 + i * 30}" font-family="Inter,sans-serif" font-size="8.2" font-weight="600" fill="#334155">${escHtml(sTxt)}</text>`;
      })
      .join('')}

    <rect x="164" y="8" width="148" height="96" rx="7" fill="#ffffff" stroke="#ef4444" stroke-width="1.8"/>
    <rect x="164" y="8" width="148" height="22" rx="6" fill="#dc2626"/>
    <text x="238" y="22.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.6" font-weight="900" fill="#ffffff">${escHtml(rh)}</text>
    ${rightItems
      .map((it, i) => {
        const tTxt = typeof it === 'string' ? it : it?.title || '';
        const sTxt = it && typeof it === 'object' && typeof it.sub === 'string' ? it.sub : '';
        return `
      <text class="${i === 1 ? 'svg-recall' : ''}" x="172" y="${46 + i * 30}" font-family="Inter,sans-serif" font-size="9.2" font-weight="900" fill="#991b1b">${rightGlyph} ${escHtml(tTxt)}</text>
      <text x="183" y="${58 + i * 30}" font-family="Inter,sans-serif" font-size="8.2" font-weight="600" fill="#334155">${escHtml(sTxt)}</text>`;
      })
      .join('')}
  </svg>`;
}

function renderCardVisual(card) {
  if (card.mode === 'caviglioli_svg' && card.svgConfig) {
    return `
          <div class="card-visual caviglioli-visual">
            ${renderCaviglioliSvg(card.svgConfig)}
          </div>`;
  }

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

  // Universal Zero-Crop Standard: every archival photo renders 100% uncropped via object-fit: contain
  // over a soft blurred backdrop (zero sliced heads/faces across all 319 Quick Stories).
  if (card.mode === 'landscape-light') {
    return `
          <div class="card-visual light-matte">
            <img class="archival-contain" src="${card.img}" alt="${escHtml(card.heading)}" />
          </div>`;
  }
  return `
          <div class="card-visual">
            <img class="bg-blur" src="${card.img}" alt="" aria-hidden="true" />
            <img class="archival-contain" src="${card.img}" alt="${escHtml(card.heading)}" />
          </div>`;
}

function renderCard(card, idx, colorClass) {
  const badgeCls = card.isOutcome || colorClass === 'card-outcome' ? 'step-badge outcome-badge' : 'step-badge';
  const showStatStrip = card.mode !== 'caviglioli_svg' && card.stat;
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
          </div>${renderCardVisual(card)}${
            showStatStrip
              ? `
          <div class="stat-strip">
            <span class="stat-dot"></span>
            <span>${escHtml(card.stat)}</span>
          </div>`
              : ''
          }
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

function renderVisualStorySheetHtml(unitId, courseFooterTitle, sheet, fileName = '') {
  const prefix = `l${sheet.num}`;
  const canonicalFileBase = String(
    fileName || `lesson_${String(sheet.num || '01').padStart(2, '0')}_visual_story`,
  ).replace(/\.html$/i, '');
  const canonicalUrl = `https://historystep.co.uk/units/${encodeURIComponent(unitId)}/visual_sheets/${encodeURIComponent(canonicalFileBase)}`;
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
  <link rel="canonical" href="${escHtml(canonicalUrl)}" />
  <link rel="icon" type="image/svg+xml" href="/icon-192.svg" />
  <title>${escHtml(sheet.ktBadge)}: ${escHtml(sheet.title)} | HistoryStep</title>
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
    .card-visual.caviglioli-visual { background: #f8fafc; padding: 0; height: 122px; border-bottom: 1px solid #e2e8f0; }
    .caviglioli-svg { width: 100%; height: 100%; display: block; }
    .caviglioli-svg g { opacity: 1 !important; }
    .action-btn.focus-mode-btn {
      background: #4f46e5; border-color: #818cf8; color: #eef2ff;
    }
    .action-btn.focus-mode-btn.is-active {
      background: #f59e0b; border-color: #fde68a; color: #0f172a;
    }
    #focus-nav-bar {
      display: none; align-items: center; justify-content: space-between; gap: 14px;
      background: #0f172a; color: #f8fafc; border-radius: 10px; padding: 10px 16px;
      margin-top: auto; flex-shrink: 0; border: 1.5px solid #334155;
    }
    .focus-nav-btn {
      background: #1e293b; color: #f8fafc; border: 1px solid #475569; border-radius: 7px;
      padding: 7px 14px; font-size: 12.5px; font-weight: 800; cursor: pointer;
      display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s ease;
    }
    .focus-nav-btn:hover:not(:disabled) { background: #334155; border-color: #94a3b8; }
    .focus-nav-btn.primary { background: #0284c7; border-color: #38bdf8; color: #ffffff; }
    .focus-nav-btn.primary:hover:not(:disabled) { background: #0369a1; }
    .focus-nav-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .focus-dots { display: flex; align-items: center; gap: 8px; }
    .focus-dot {
      height: 26px; min-width: 26px; padding: 0 8px; border-radius: 999px;
      border: 1.5px solid #475569; background: #1e293b; color: #cbd5e1;
      font-size: 11px; font-weight: 800; cursor: pointer; transition: all 0.15s ease;
    }
    .focus-dot.is-current {
      background: #f59e0b; border-color: #fde68a; color: #0f172a; transform: scale(1.06);
    }
    .focus-bridge-banner {
      display: none; align-items: center; justify-content: center; gap: 8px;
      background: #fef3c7; border: 1.5px solid #f59e0b; color: #92400e;
      border-radius: 999px; padding: 4px 14px; font-size: 12px; font-weight: 900;
      text-transform: uppercase; letter-spacing: 0.05em; margin: 0 auto 8px; width: fit-content;
    }
    body.qs-focus-mode .story-rows {
      display: flex; flex-direction: column; justify-content: center; align-items: center;
      flex: 1; gap: 6px;
    }
    body.qs-focus-mode .story-row {
      display: contents;
    }
    body.qs-focus-mode .arrow-col,
    body.qs-focus-mode .row-turn-connector,
    body.qs-focus-mode .bottom-strip,
    body.qs-focus-mode .story-card:not(.focus-current) {
      display: none !important;
    }
    body.qs-focus-mode .story-card.focus-current {
      width: 760px; max-width: 100%; border-width: 2.5px; border-top-width: 7px;
      border-radius: 14px; box-shadow: 0 14px 36px rgba(15, 23, 42, 0.14);
      cursor: default;
    }
    body.qs-focus-mode .story-card.focus-current .card-top { padding: 12px 18px 10px; gap: 6px; }
    body.qs-focus-mode .story-card.focus-current .step-badge { height: 24px; padding: 0 10px; font-size: 11.5px; }
    body.qs-focus-mode .story-card.focus-current .step-date { font-size: 12px; padding: 3px 11px; }
    body.qs-focus-mode .story-card.focus-current .card-speak-btn { width: 28px; height: 28px; font-size: 14px; }
    body.qs-focus-mode .story-card.focus-current .step-heading { font-size: 21px; }
    body.qs-focus-mode .story-card.focus-current .card-visual { height: 248px; }
    body.qs-focus-mode .story-card.focus-current .card-visual.caviglioli-visual { height: 262px; }
    body.qs-focus-mode .story-card.focus-current .stat-strip { font-size: 13px; padding: 6px 18px; }
    body.qs-focus-mode .story-card.focus-current .card-body { padding: 16px 20px 18px; }
    body.qs-focus-mode .story-card.focus-current .story-text { font-size: 17.5px; line-height: 1.5; }
    body.qs-focus-mode #focus-nav-bar { display: flex; }
    body.qs-focus-mode .focus-bridge-banner.is-visible { display: inline-flex; }
    @media print {
      #focus-nav-bar, .focus-bridge-banner { display: none !important; }
      body.qs-focus-mode .story-rows { display: flex !important; flex-direction: column !important; align-items: stretch !important; }
      body.qs-focus-mode .story-row { display: grid !important; }
      body.qs-focus-mode .arrow-col,
      body.qs-focus-mode .row-turn-connector,
      body.qs-focus-mode .bottom-strip,
      body.qs-focus-mode .story-card { display: flex !important; }
      body.qs-test-me-active .qs-blank:not(.qs-revealed) {
        background: #ffffff !important;
        border: none !important;
        border-bottom: 1.5px solid #0f172a !important;
        border-radius: 0 !important;
        color: #475569 !important;
        padding: 0 7px !important;
      }
      body.qs-test-me-active .caviglioli-svg .svg-recall:not(.qs-revealed) {
        filter: none !important;
        opacity: 0.12 !important;
      }
    }
    .action-btn.test-me-btn {
      background: #065f46; border-color: #10b981; color: #ecfdf5;
    }
    .action-btn.test-me-btn.is-active {
      background: #10b981; border-color: #6ee7b7; color: #052e16;
    }
    body.qs-test-me-active .qs-blank {
      color: #92400e !important;
      background: #fef3c7 !important;
      border: 1.5px dashed #d97706 !important;
      border-radius: 4px;
      padding: 0 5px !important;
      font-weight: 800;
      letter-spacing: 0.02em;
      cursor: pointer !important;
      user-select: none;
      transition: all 0.16s ease;
    }
    body.qs-test-me-active .qs-blank.qs-revealed {
      color: #065f46 !important;
      background: #d1fae5 !important;
      border: 1.5px solid #10b981 !important;
      letter-spacing: normal;
    }
    body.qs-test-me-active .caviglioli-svg .svg-recall {
      filter: blur(4.2px);
      cursor: pointer;
      transition: filter 0.18s ease;
    }
    body.qs-test-me-active .caviglioli-svg .svg-recall.qs-revealed {
      filter: none;
      fill: #065f46 !important;
    }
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
          <span class="eyebrow-brand">1-Page Quick Story • Tap Any Stage to Listen</span>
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
      <div class="header-actions no-print" style="flex-shrink:0; gap:6px;">
        <button type="button" class="action-btn focus-mode-btn" id="btn-focus-mode" onclick="toggleFocusMode()" style="padding:5px 10px; font-size:11px; white-space:nowrap;" title="Zoom into one stage at a time — calm focus view for pupils or whiteboard">
          <span id="focus-mode-icon">🎬</span> <span id="focus-mode-label">Step-by-Step</span>
        </button>
        <button type="button" class="action-btn test-me-btn" id="btn-test-me" onclick="toggleQuickStoryTestMe()" style="padding:5px 10px; font-size:11px; white-space:nowrap;" title="Hide 2 key terms per card with first-letter cues — tap to check your memory">
          <span id="test-me-icon">🧠</span> <span id="test-me-label">Test Me</span>
        </button>
        <button type="button" class="action-btn primary-listen" id="btn-read-aloud" onclick="toggleFullStoryAudio()" style="padding:5px 10px; font-size:11px; white-space:nowrap;">
          <span id="read-icon">🎙️</span> <span id="read-label">Listen</span>
        </button>
        <button type="button" class="action-btn stop-btn" id="btn-stop-aloud" onclick="stopAllAudio()" title="Stop Narration">
          ⏹️
        </button>
        <button type="button" class="action-btn" onclick="window.print()" style="padding:5px 10px; font-size:11px; white-space:nowrap;">
          🖨️ Print A4
        </button>
      </div>
    </header>

    <section class="story-rows" aria-label="${isFourCard ? 'Three lesson stages and final outcome' : 'Five lesson stages and final outcome'}">
      <div class="focus-bridge-banner no-print" id="focus-bridge-banner"></div>${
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

    <nav id="focus-nav-bar" class="no-print" aria-label="Step-by-Step stage navigation">
      <button type="button" class="focus-nav-btn" id="focus-btn-prev" onclick="stepFocusStage(-1)">← Previous</button>
      <div class="focus-dots" id="focus-dots">
        ${c.map((card, i) => `<button type="button" class="focus-dot${i === 0 ? ' is-current' : ''}" data-focus-idx="${i}" onclick="setFocusStage(${i})">${card.isOutcome ? '⚡' : i + 1}</button>`).join('')}
      </div>
      <button type="button" class="focus-nav-btn primary" id="focus-btn-next" onclick="stepFocusStage(1)">Next Stage →</button>
    </nav>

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
      <span>HistoryStep • ${escHtml(courseFooterTitle)} (${escHtml(sheet.ktBadge)})</span>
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
      if (qsFocusMode && idx < FOCUS_COUNT) {
        setFocusStage(idx);
      }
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

    function speakFallbackStep() {
      stopAllAudio();
    }

    function playStepAt(idx, jumpedDirectly) {
      if (idx < 0 || idx >= AUDIO_STEPS.length) {
        stopAllAudio();
        return;
      }
      player.pause();
      currentStepIdx = idx;
      mode = 'playing';
      usingSynth = false;
      updateHeaderButtons();
      applyStepHighlight(idx, Boolean(jumpedDirectly));

      const step = AUDIO_STEPS[idx];
      if (!step.src) {
        stopAllAudio();
        return;
      }
      player.onended = () => {
        if (mode === 'playing') {
          playStepAt(idx + 1, false);
        }
      };
      player.onerror = () => speakFallbackStep(idx);
      const isLocalHost =
        typeof location !== 'undefined' &&
        (location.hostname === 'localhost' || location.hostname === '127.0.0.1');
      player.src =
        !isLocalHost && String(step.src || '').startsWith('/audio/')
          ? 'https://media.historystep.co.uk' + step.src
          : step.src;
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
      if (qsFocusMode) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepFocusStage(1);
          return;
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepFocusStage(-1);
          return;
        } else if (e.key === 'Escape') {
          toggleFocusMode(false);
          return;
        }
      }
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

    const FOCUS_BRIDGES = ${JSON.stringify(b || [])};
    const FOCUS_COUNT = ${c.length};
    let qsFocusMode = false;
    let qsFocusIdx = 0;

    function setFocusStage(idx) {
      qsFocusIdx = Math.max(0, Math.min(FOCUS_COUNT - 1, idx));
      document.querySelectorAll('.story-card').forEach((card, i) => {
        card.classList.toggle('focus-current', i === qsFocusIdx);
      });
      document.querySelectorAll('.focus-dot').forEach((dot, i) => {
        dot.classList.toggle('is-current', i === qsFocusIdx);
      });
      const prevBtn = document.getElementById('focus-btn-prev');
      const nextBtn = document.getElementById('focus-btn-next');
      if (prevBtn) prevBtn.disabled = qsFocusIdx === 0;
      if (nextBtn) {
        nextBtn.disabled = qsFocusIdx >= FOCUS_COUNT - 1;
        nextBtn.textContent = qsFocusIdx >= FOCUS_COUNT - 1 ? 'Story Complete ✓' : 'Next Stage →';
      }
      const banner = document.getElementById('focus-bridge-banner');
      if (banner) {
        if (qsFocusIdx > 0 && FOCUS_BRIDGES[qsFocusIdx - 1]) {
          banner.textContent = '↳ Because of previous stage: ' + FOCUS_BRIDGES[qsFocusIdx - 1];
          banner.classList.add('is-visible');
        } else {
          banner.classList.remove('is-visible');
        }
      }
    }

    function stepFocusStage(delta) {
      const next = Math.max(0, Math.min(FOCUS_COUNT - 1, qsFocusIdx + delta));
      setFocusStage(next);
      if (mode === 'playing') {
        playStepAt(next, true);
      }
    }

    function toggleFocusMode(forceState) {
      qsFocusMode = typeof forceState === 'boolean' ? forceState : !qsFocusMode;
      document.body.classList.toggle('qs-focus-mode', qsFocusMode);
      const btn = document.getElementById('btn-focus-mode');
      const lbl = document.getElementById('focus-mode-label');
      if (btn) btn.classList.toggle('is-active', qsFocusMode);
      if (lbl) lbl.textContent = qsFocusMode ? 'Show All 6' : 'Step-by-Step';
      if (qsFocusMode) {
        setFocusStage(Math.min(currentStepIdx, FOCUS_COUNT - 1));
      }
    }
    window.toggleFocusMode = toggleFocusMode;
    window.setFocusStage = setFocusStage;
    window.stepFocusStage = stepFocusStage;

    let qsTestMeActive = false;
    function makeFirstLetterCue(str) {
      const KEEP = new Set(['of', 'in', 'to', 'on', 'at', 'by', 'as', 'the', 'and', 'for', 'or']);
      const words = String(str || '').trim().split(/\\s+/).filter(Boolean);
      return words
        .map((w) => {
          const m = w.match(/^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9'’.,%+-]*?)([^A-Za-z0-9%]*)$/);
          if (!m) return w;
          const [, pre, core, post] = m;
          if (KEEP.has(core.toLowerCase()) || core.length <= 2 && !/^\\d+$/.test(core)) return w;
          if (/^\\d/.test(core)) {
            const pct = core.endsWith('%') ? '%' : '';
            if (core.length === 1) return pre + '?' + post;
            return pre + core[0] + '••' + pct + post;
          }
          return pre + core[0] + '•••' + post;
        })
        .join(' ');
    }
    function setQuickStoryTestMe(enabled) {
      qsTestMeActive = Boolean(enabled);
      document.body.classList.toggle('qs-test-me-active', qsTestMeActive);
      const btn = document.getElementById('btn-test-me');
      const lbl = document.getElementById('test-me-label');
      const ico = document.getElementById('test-me-icon');
      if (btn) btn.classList.toggle('is-active', qsTestMeActive);
      if (lbl) lbl.textContent = qsTestMeActive ? 'Show All' : 'Test Me';
      if (ico) ico.textContent = qsTestMeActive ? '👁️' : '🧠';

      document.querySelectorAll('.story-card').forEach((card) => {
        const terms = Array.from(card.querySelectorAll('.story-text strong, .story-text b'));
        const maskedAnswers = [];
        terms.forEach((el, idx) => {
          if (!el.dataset.qsOrig) el.dataset.qsOrig = el.textContent;
          if (qsTestMeActive && idx < 2) {
            el.classList.add('qs-blank');
            el.classList.remove('qs-revealed');
            el.textContent = makeFirstLetterCue(el.dataset.qsOrig);
            const cleanAns = el.dataset.qsOrig.replace(/[^A-Za-z0-9\\s]/g, '').trim().toLowerCase();
            if (cleanAns.length >= 4) maskedAnswers.push(cleanAns);
          } else {
            el.classList.remove('qs-blank', 'qs-revealed');
            el.textContent = el.dataset.qsOrig;
          }
        });
        // Auto-prevent SVG giveaways: if any visible SVG text repeats a masked prose answer, blur it too
        card.querySelectorAll('.caviglioli-svg text').forEach((tEl) => {
          if (qsTestMeActive && maskedAnswers.length > 0 && !tEl.classList.contains('svg-recall')) {
            const txt = String(tEl.textContent || '').replace(/[^A-Za-z0-9\\s]/g, '').toLowerCase();
            if (maskedAnswers.some((ans) => txt.includes(ans))) {
              tEl.classList.add('svg-recall', 'svg-auto-recall');
            }
          } else if (!qsTestMeActive && tEl.classList.contains('svg-auto-recall')) {
            tEl.classList.remove('svg-recall', 'svg-auto-recall', 'qs-revealed');
          }
        });
      });
      if (!qsTestMeActive) {
        document.querySelectorAll('.svg-recall.qs-revealed').forEach((el) => el.classList.remove('qs-revealed'));
      }
    }
    function toggleQuickStoryTestMe() {
      setQuickStoryTestMe(!qsTestMeActive);
    }
    window.setQuickStoryTestMe = setQuickStoryTestMe;

    document.addEventListener('click', (ev) => {
      if (!qsTestMeActive) return;
      const blank = ev.target.closest('.qs-blank');
      if (blank) {
        ev.stopPropagation();
        ev.preventDefault();
        const nowRevealed = blank.classList.toggle('qs-revealed');
        blank.textContent = nowRevealed ? blank.dataset.qsOrig : makeFirstLetterCue(blank.dataset.qsOrig);
        return;
      }
      const svgRec = ev.target.closest('.svg-recall');
      if (svgRec) {
        ev.stopPropagation();
        ev.preventDefault();
        svgRec.classList.toggle('qs-revealed');
      }
    }, true);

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

function stripInlineTags(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickBestStepExamQuestion(lesson) {
  const ep = lesson?.exam_practice;
  const qs = Array.isArray(ep)
    ? ep
    : Array.isArray(ep?.questions)
      ? ep.questions
      : ep && (ep.question || ep.prompt)
        ? [ep]
        : [];
  if (!qs.length) return null;

  const extractMarks = (q) => {
    if (Number.isFinite(Number(q.marks)) && Number(q.marks) > 0) return Number(q.marks);
    const m = String(q.tariff || q.question || q.prompt || '').match(/(\d+)\s*marks?/i);
    return m ? Number(m[1]) : null;
  };
  const cleanQuestionText = (raw) =>
    stripInlineTags(raw)
      .replace(/^(?:Question\s+\d+[a-z()\/]*\s*:\s*|Q\d+[a-z()\/]*\s*(?:\(\d{4}\))?\s*[.:]\s*|\d+(?:\([a-z0-9]+\)|[a-z])*(?:\/\(\d+[a-z]+\))?\s*[.:]\s*|\([a-z0-9]+\)\s*)/i, '')
      .trim();

  const sourceOrUnseenRe = /\b(?:Source\s+[A-F]|Sources\s+[A-F]|Interpretation\s+[A-B1-2]|Interpretations\s+[1-2]|Passage\s+[A-D]|infer\s+from|follow\s+up|How\s+useful|How\s+convincing|How\s+do\s+you\s+know|Which\s+interpretation)\b/i;
  const isDebateLesson = /^(?:(?:KT\s*[\d.]+|Part\s*\d+|Enquiry\s*\d+|Lesson\s*\d+)\s*:\s*)?(?:How far|How successful|Was\b|Were\b|Did\b.*\b(?:truly|really|actually)|To what extent)/i.test(
    String(lesson?.title || '')
  );

  const scoreQuestion = (q) => {
    const raw = stripInlineTags(q.question || q.prompt || '');
    const t = cleanQuestionText(raw);
    if (!t || t.length <= 10 || sourceOrUnseenRe.test(raw) || sourceOrUnseenRe.test(t)) return -1000;
    const m = extractMarks(q) || 0;
    const isJudgementEssay = /(?:^|\s|[’'”"])(?:How far do you agree|Which of the following|Has .* been the main)|^(?:Explain one way in which|Compare\b)/i.test(t);
    let s = 0;
    if (isDebateLesson && isJudgementEssay) s += 105;
    else if (/^Explain why\b/i.test(t)) s += 100;
    else if (/^(?:Write an? (?:narrative )?account|Explain the (?:significance|importance)|Explain what was important|Explain two consequences|Explain one consequence|In what ways)\b/i.test(t)) s += 85;
    else if (isJudgementEssay) s += 75;
    else if (/^(?:Outline|Describe two features|Describe one feature|Describe two)\b/i.test(t)) s += 60;
    else if (m >= 6) s += 55;
    else s += 20;
    if (m >= 8 && m <= 16) s += 15;
    if (m >= 1 && m <= 3) s -= 25;
    return s;
  };

  const ranked = qs
    .map((q) => ({ q, score: scoreQuestion(q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) return null;
  const best = ranked[0].q;
  return {
    id: best.id || null,
    marks: extractMarks(best),
    question: cleanQuestionText(best.question || best.prompt || ''),
  };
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
    .filter((entry) => {
      if (!entry.sheet) return false;
      if (isCanonicalSheetSchema(entry.sheet)) return true;
      if (Array.isArray(entry.sheet.cards)) {
        const cardCount = entry.sheet.cards.length;
        const bridgeCount = Array.isArray(entry.sheet.bridges) ? entry.sheet.bridges.length : 0;
        console.warn(
          `  ⚠️  [${unitId}] Skipping visual_story_sheet on ${entry.lesson.id || `L${entry.idx + 1}`}: unsupported schema (${cardCount} cards, ${bridgeCount} bridges — canonical requires 4 or 6 cards with >= cards-1 bridges).`
        );
      }
      return false;
    });

  if (canonicalLessons.length === 0) {
    const mirrored = mirrorBespokeDir(pubSheetDir, srcSheetDir, fs.existsSync(unitRootDir), dryRun);
    return { unitId, mode: 'bespoke-or-none', total: 0, updatedHtml: mirrored, bespokePreserved: 0 };
  }

  const existingManifestList = Array.isArray(manifest[unitId]) ? manifest[unitId] : [];
  const nonStorySheetItems = existingManifestList.filter((it) => it && it.type !== 'visual_story_sheet');
  const nextManifestItems = [];

  const compiledCinemaPath = path.join(ROOT, 'public', 'data', 'quick_story_cinema', `${unitId}.json`);
  const sourceCinemaPath = path.join(ROOT, 'data', 'quick_story_cinema', `${unitId}.json`);
  const cinemaDoc = fs.existsSync(compiledCinemaPath)
    ? JSON.parse(fs.readFileSync(compiledCinemaPath, 'utf8'))
    : fs.existsSync(sourceCinemaPath)
      ? JSON.parse(fs.readFileSync(sourceCinemaPath, 'utf8'))
      : null;
  const cinemaMap = new Map((cinemaDoc?.lessons || []).map((cl) => [String(cl.lessonId), cl]));

  let updatedHtml = 0;
  let bespokePreserved = 0;

  for (const { lesson, idx, sheet } of canonicalLessons) {
    const sheetCopy = {
      ...sheet,
      num: sheet.num != null ? String(sheet.num) : String(idx + 1).padStart(2, '0'),
    };
    const cinemaLesson = cinemaMap.get(String(lesson.id)) || null;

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

    const seenCardImgs = new Map();
    const dupImgs = [];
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
      if (seenCardImgs.has(card.img)) {
        dupImgs.push(path.basename(card.img));
      } else {
        seenCardImgs.set(card.img, true);
      }
    }
    if (dupImgs.length > 0) {
      throw new Error(
        `[sync_visual_story_sheets] Duplicate card.img in ${unitId}/${lesson.id}: ${Array.from(new Set(dupImgs)).join(', ')}`
      );
    }

    const bestQ = pickBestStepExamQuestion(lesson, cinemaLesson);
    const stepMeta = {
      stepNum: idx + 1,
      stepTotal: canonicalLessons.length,
      lessonIndex: idx,
      fileName,
      takeaway: sheetCopy.takeaway || '',
      examStem: bestQ?.question || '',
      examMarks: bestQ?.marks || null,
      examQuestionId: bestQ?.id || null,
    };
    const html = cinemaLesson
      ? renderCinemaQuickStoryHtml(unitId, courseFooterTitle, sheetCopy, cinemaLesson, stepMeta)
      : renderVisualStorySheetHtml(unitId, courseFooterTitle, sheetCopy, fileName);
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
      ...(cinemaLesson
        ? {
            cinemaMode: true,
            audio: cinemaLesson.audio || `/audio/visual_sheets/${unitId}/l${sheetCopy.num}_cinema.mp3`,
            durationSec: Number(cinemaLesson.durationSec || 160),
          }
        : {}),
      stepNum: idx + 1,
      stepTotal: canonicalLessons.length,
      lessonIndex: idx,
      ktBadge: sheetCopy.ktBadge || '',
      ...(bestQ?.question ? { examStem: bestQ.question } : {}),
      ...(bestQ?.marks ? { examMarks: bestQ.marks } : {}),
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

if (require.main === module) {
  main();
}

module.exports = { renderVisualStorySheetHtml, renderCaviglioliSvg };
