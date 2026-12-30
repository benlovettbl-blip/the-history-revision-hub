#!/usr/bin/env node
/**
 * scripts/generate_praise_postcards.mjs
 *
 * HISTORYSTEP — Praise Postcards Compiler (Series I Universal + 4-Page Unit Packs).
 * Pure Public Domain / CC0 / OGL archival plates with HistoryStep Evergreen QR codes.
 * Supports Postal vs. Hand-Delivery back mode (--mode=postal|hand) and batch compilation.
 *
 * Usage:
 *   node scripts/generate_praise_postcards.mjs
 *   node scripts/generate_praise_postcards.mjs --unit=edexcel_medicine
 *   node scripts/generate_praise_postcards.mjs --all-units --preview=temp_backups/postcards_preview_v3
 *   node scripts/generate_praise_postcards.mjs --all --preview=temp_backups/postcards_preview_v3
 *   node scripts/generate_praise_postcards.mjs --unit=eee --mode=hand
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');
const QRCode = require('qrcode');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEPARTMENT_NAME = 'The History Department';

function parseArgs(argv) {
  const out = {
    series: '1',
    unit: null,
    allUnits: false,
    all: false,
    mode: 'postal',
    duplex: 'short',
    ink: 'colour',
    cards: null,
    preview: null,
    guide: true,
    outDir: null,
  };
  for (const a of argv) {
    if (a === '--all-units') out.allUnits = true;
    else if (a === '--all') out.all = true;
    else if (a === '--no-guide') out.guide = false;
    else if (a.startsWith('--series=')) out.series = a.slice('--series='.length).trim();
    else if (a.startsWith('--unit=')) out.unit = a.slice('--unit='.length).trim();
    else if (a.startsWith('--mode=')) out.mode = a.slice('--mode='.length).trim().toLowerCase();
    else if (a.startsWith('--duplex=')) out.duplex = a.slice('--duplex='.length).trim().toLowerCase();
    else if (a.startsWith('--ink=')) out.ink = a.slice('--ink='.length).trim().toLowerCase();
    else if (a.startsWith('--cards=')) {
      out.cards = a
        .slice('--cards='.length)
        .split(',')
        .map((x) => x.trim().padStart(2, '0'))
        .filter(Boolean);
    } else if (a.startsWith('--preview=')) out.preview = a.slice('--preview='.length).trim();
    else if (a.startsWith('--out-dir=')) out.outDir = a.slice('--out-dir='.length).trim();
  }
  if (!['short', 'long'].includes(out.duplex)) {
    throw new Error(`Invalid --duplex value "${out.duplex}". Use "short" or "long".`);
  }
  if (!['colour', 'mono'].includes(out.ink)) {
    throw new Error(`Invalid --ink value "${out.ink}". Use "colour" or "mono".`);
  }
  if (!['postal', 'hand'].includes(out.mode)) {
    throw new Error(`Invalid --mode value "${out.mode}". Use "postal" or "hand".`);
  }
  return out;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildFontFaceCss() {
  const fontsDir = path.join(ROOT, 'public', 'fonts');
  const cssPath = path.join(fontsDir, 'editorial-fonts.css');
  let css = fs.readFileSync(cssPath, 'utf8');
  const dirUrl = `file:///${fontsDir.replace(/\\/g, '/')}/`;
  css = css.replace(/url\(\/fonts\//g, `url(${dirUrl}`);
  return css;
}

const STRICT_PD_CC0_ONLY = true;

function loadVerifiedRightsMap() {
  const rightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const db = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
  const byAsset = new Map();
  for (const unit of Object.values(db.units || {})) {
    for (const s of unit.sources || []) {
      const ap = s.asset_path || s.image || '';
      if (!ap) continue;
      const existing = byAsset.get(ap);
      if (!existing || (existing.commercial_use_permitted !== true && s.commercial_use_permitted === true)) {
        byAsset.set(ap, s);
      }
    }
  }
  return byAsset;
}

function assertStrictRightsRecord(card, record, packLabel) {
  const tag = `${packLabel} #${card.num} (${card.image})`;
  if (!record) return `${tag}: missing from master_rights_database.json`;
  if (record.commercial_use_permitted !== true) return `${tag}: commercial_use_permitted !== true`;

  if (STRICT_PD_CC0_ONLY) {
    const rs = String(record.rights_status || '');
    const creator = String(record.creator || '');
    const url = String(record.source_url || '');
    const credit = String(card.credit || '');

    if (/cc[\s-]*by/i.test(rs)) {
      return `${tag}: blocked CC BY / CC BY-SA licence ("${rs}")`;
    }
    if (!/public domain|cc0|crown copyright expired|17 u\.s\.c|open government licence/i.test(rs)) {
      return `${tag}: lacks explicit PD/CC0/Crown/US-Govt/OGL basis ("${rs}")`;
    }
    if (/wikimedia commons contributor/i.test(creator)) {
      return `${tag}: placeholder creator ("${creator}")`;
    }
    if (/\/wiki\/(banner_unit_hero|great_sphinx_giza_khafre|abu_simbel|tutankhamun_painted|cordoba_great_mosque)/i.test(url)) {
      return `${tag}: placeholder Wikimedia URL ("${url}")`;
    }
    if (/cc[\s-]*by/i.test(credit)) {
      return `${tag}: printed credit contains CC BY tag ("${credit}")`;
    }
    if (/wikimedia/i.test(credit)) {
      return `${tag}: printed credit must not mention Wikimedia ("${credit}")`;
    }
  }
  return null;
}

const HARD_EXCLUDED_UNITS = new Set(['the_shoah', 'cme_new']);
const SAFEGUARDING_GRAPHIC_RE = /swastika|nazi_rally|auschwitz|birkenau|holocaust|gallows|(?<![a-z])hanging(?![a-z])|guillotine|execution|torture|ku_klux|\bkkk\b|lynch|corpse|massacre/i;
const SAFEGUARDING_DICTATOR_RE = /\bhitler\b|\bstalin\b|mao_zedong|\bmao zedong\b/i;

function assertSafeguardingCard(card, packLabel) {
  const allText = [card.title, card.curatorsNote, card.motto, card.image].filter(Boolean).join(' ');
  const gMatch = allText.match(SAFEGUARDING_GRAPHIC_RE);
  if (gMatch) {
    return `${packLabel} #${card.num} (${card.title}): blocked safeguarding motif "${gMatch[0]}"`;
  }
  const subjectText = [card.title, card.image].filter(Boolean).join(' ');
  const dMatch = subjectText.match(SAFEGUARDING_DICTATOR_RE);
  if (dMatch) {
    return `${packLabel} #${card.num} (${card.title}): blocked dictator subject "${dMatch[0]}"`;
  }
  return null;
}

function verifyCommercialRights(cards, rightsMap, packLabel) {
  const missingDisk = [];
  const rightsFailures = [];
  const safeguardingFailures = [];
  for (const c of cards) {
    const rel = String(c.image || '').replace(/^\/+/, '');
    const full = path.join(ROOT, 'public', rel);
    if (!fs.existsSync(full)) missingDisk.push(`${packLabel} #${c.num}: ${c.image}`);
    const failure = assertStrictRightsRecord(c, rightsMap.get(c.image), packLabel);
    if (failure) rightsFailures.push(failure);
    const sgFailure = assertSafeguardingCard(c, packLabel);
    if (sgFailure) safeguardingFailures.push(sgFailure);
  }
  if (missingDisk.length) {
    throw new Error(`Missing image files on disk:\n- ${missingDisk.join('\n- ')}`);
  }
  if (rightsFailures.length) {
    throw new Error(`STRICT PD/CC0 RIGHTS GATE FAILED:\n- ${rightsFailures.join('\n- ')}`);
  }
  if (safeguardingFailures.length) {
    throw new Error(`SAFEGUARDING MOTIF GATE FAILED:\n- ${safeguardingFailures.join('\n- ')}`);
  }
}

async function encodeImageDataUri(publicRelPath, width = 1280, quality = 88) {
  const full = path.join(ROOT, 'public', publicRelPath.replace(/^\/+/, ''));
  const buf = await sharp(full)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

async function ensureQrSvg(packObj, fallbackUrl) {
  if (packObj.qrSvg && /<svg[\s>]/i.test(packObj.qrSvg)) return packObj.qrSvg;
  const raw = await QRCode.toString(packObj.qrUrl || fallbackUrl || 'https://historystep.co.uk/', {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark: '#000000', light: '#ffffff' },
  });
  return raw
    .replace(/<\?xml[^>]*\?>\s*/i, '')
    .replace(/\s+width="[^"]*"|\s+height="[^"]*"/gi, '')
    .replace(/<svg\b/, '<svg width="100%" height="100%" aria-hidden="true"')
    .trim();
}

function postmarkSvg(uid, isHand = false) {
  const topArcId = `pm-top-${uid}`;
  const botArcId = `pm-bot-${uid}`;
  const cancelLines = isHand
    ? ''
    : `
      <path d="M 76,29 Q 83,25 90,29 T 104,29 T 111,27" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M 77,37 Q 84,33 91,37 T 104,37 T 111,35" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M 77,45 Q 84,41 91,45 T 104,45 T 111,43" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M 77,53 Q 84,49 91,53 T 104,53 T 111,51" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M 76,61 Q 83,57 90,61 T 104,61 T 111,59" fill="none" stroke="#222" stroke-width="0.9" stroke-linecap="round"/>`;
  const viewBox = isHand ? '0 0 84 84' : '0 0 112 92';
  const cx = 42;
  const cy = isHand ? 42 : 46;
  const rot = isHand ? 0 : -7;
  const topD = `M ${cx - 27.5},${cy} A 27.5,27.5 0 1,1 ${cx + 27.5},${cy}`;
  const botD = `M ${cx - 32},${cy} A 32,32 0 0,0 ${cx + 32},${cy}`;
  const sizeAttr = isHand ? 'width="22mm" height="22mm"' : 'width="28.5mm" height="23.4mm"';
  return `
  <svg class="postmark-svg" viewBox="${viewBox}" ${sizeAttr} aria-hidden="true">
    <defs>
      <path id="${topArcId}" d="${topD}" />
      <path id="${botArcId}" d="${botD}" />
    </defs>
    <g transform="rotate(${rot} ${cx} ${cy})">
      ${cancelLines}
      <circle cx="${cx}" cy="${cy}" r="35" fill="none" stroke="#111" stroke-width="1.35"/>
      <circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#111" stroke-width="0.75"/>
      <line x1="${cx - 23.5}" y1="${cy - 6.5}" x2="${cx + 23.5}" y2="${cy - 6.5}" stroke="#111" stroke-width="0.75"/>
      <line x1="${cx - 23.5}" y1="${cy + 6.5}" x2="${cx + 23.5}" y2="${cy + 6.5}" stroke="#111" stroke-width="0.75"/>
      <text x="${cx}" y="${cy + 2.1}" text-anchor="middle" font-family="Inter, sans-serif" font-size="5.8" font-weight="800" letter-spacing="0.45" fill="#111">HISTORY DEPT</text>
      <text font-family="Cinzel, serif" font-size="4.85" font-weight="700" letter-spacing="0.55" fill="#111">
        <textPath href="#${topArcId}" startOffset="50%" text-anchor="middle">★ COMMENDATION ★</textPath>
      </text>
      <text font-family="Cinzel, serif" font-size="4.85" font-weight="700" letter-spacing="0.95" fill="#111">
        <textPath href="#${botArcId}" startOffset="50%" text-anchor="middle">EXCELLENCE</textPath>
      </text>
    </g>
  </svg>`;
}

function cutGuidesHtml(tone = 'front') {
  const lineCol = tone === 'front' ? '#cbd5e1' : '#d4d4d8';
  const tickCol = tone === 'front' ? '#94a3b8' : '#a1a1aa';
  return `
    <div class="cut-v" style="border-left-color:${lineCol}"></div>
    <div class="cut-h" style="border-top-color:${lineCol}"></div>
    <div class="tick tick-t" style="background:${tickCol}"></div>
    <div class="tick tick-b" style="background:${tickCol}"></div>
    <div class="tick tick-l" style="background:${tickCol}"></div>
    <div class="tick tick-r" style="background:${tickCol}"></div>
    <div class="crosshair-v" style="background:${tickCol}"></div>
    <div class="crosshair-h" style="background:${tickCol}"></div>`;
}

function renderFrontCard(card, imgUri, opts, packMeta) {
  const accent = opts.ink === 'mono' ? '#111827' : card.accentHex || packMeta.accentHex || '#1e293b';
  const fit = card.fit === 'contain' ? 'contain' : 'cover';
  const matStyle = fit === 'contain' ? `background:${esc(card.matColor || '#171412')};` : 'background:#f5f2eb;';
  const imgFilter = opts.ink === 'mono' ? 'grayscale(100%) contrast(1.06)' : 'none';
  const scale = Number(card.scale || 1);
  const imgTransform = scale !== 1 ? `transform:scale(${scale}); transform-origin:${esc(card.objectPosition || 'center center')};` : '';
  const padClass = fit === 'contain' ? 'pf-img-contain' : '';
  const crestLabel = packMeta.isUnit ? packMeta.crestLabel : 'HISTORY COMMENDATION';
  const numLabel = packMeta.isUnit
    ? `${packMeta.packTag} · NO. ${card.num}/${String(packMeta.totalCards).padStart(2, '0')}`
    : `${packMeta.seriesUpper} · NO. ${card.num}`;

  return `
    <div class="postcard-front" data-card="${esc(card.num)}">
      <div class="pf-frame">
        <div class="pf-art-box ${padClass}" style="${matStyle}">
          <img
            src="${imgUri}"
            alt="${esc(card.title)}"
            class="pf-art-img"
            style="object-fit:${fit}; object-position:${esc(card.objectPosition || 'center center')}; filter:${imgFilter}; ${imgTransform}"
          />
        </div>
        <div class="pf-plinth" style="border-top-color:${esc(accent)};">
          <div class="pf-plinth-left">
            <div class="pf-title">${esc(card.title)}</div>
            <div class="pf-meta">${esc(card.era)} <span class="pf-dot">·</span> <span class="pf-motto" style="color:${esc(accent)};">${esc(card.motto)}</span></div>
          </div>
          <div class="pf-plinth-right-wrap">
            <div class="pf-plinth-right">
              <div class="pf-crest" style="color:${esc(accent)};">${esc(crestLabel)}</div>
              <div class="pf-num">${esc(numLabel)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

function renderBackCard(card, habits, brandUrl, rotate180, packMeta, mode, cardQrMap) {
  const habitItems = habits
    .map(
      (h) => `
      <div class="pb-habit">
        <span class="pb-box"></span>
        <span class="pb-habit-label">${esc(h)}</span>
      </div>`
    )
    .join('');

  const eyebrowLabel = packMeta.isUnit
    ? `HISTORYSTEP · PRAISE POSTCARD · ${packMeta.packTag} · ${card.num}/${String(packMeta.totalCards).padStart(2, '0')}`
    : `HISTORYSTEP · PRAISE POSTCARD · ${packMeta.seriesUpper} · NO. ${card.num}`;

  const qrSvgHtml = (cardQrMap && cardQrMap.get(card.num)) || card.qrSvg || packMeta.qrSvg;
  const qrTargetUrl = card.qrUrl || packMeta.qrUrl;
  const qrPromoLabel = card.qrCaption || packMeta.qrCaption;
  const isHand = mode === 'hand';

  const rightColumnHtml =
    isHand
      ? `
        <div class="pb-right pb-right-hand">
          <div class="pb-hand-seal">${postmarkSvg('hand-' + card.num, true)}</div>
          <div class="pb-award-card">
            <div class="pb-award-kicker">★ AWARDED TO ★</div>
            <div class="pb-award-line"><span class="pb-award-lbl">Pupil:</span><span class="pb-addr-rule"></span></div>
            <div class="pb-award-line"><span class="pb-award-lbl">Class:</span><span class="pb-addr-rule"></span></div>
          </div>
          <div class="pb-collector-box pb-collector-qr">
            <div class="pb-coll-copy">
              <div class="pb-coll-kicker">KEEP &amp; COLLECT</div>
              <div class="pb-coll-pack">${esc(packMeta.shortLabel)} · ${esc(card.num)}/${String(packMeta.totalCards).padStart(2, '0')}</div>
              <div class="pb-coll-promo">${esc(qrPromoLabel)}</div>
              <div class="pb-coll-url">${esc(brandUrl)}</div>
            </div>
            <div class="pb-qr-box pb-qr-box-lg" aria-label="QR code to ${esc(qrTargetUrl)}">${qrSvgHtml}</div>
          </div>
        </div>`
      : `
        <div class="pb-right">
          <div class="pb-postage-row">
            <div class="pb-postmark-wrap">${postmarkSvg(card.num, false)}</div>
            <div class="pb-stamp-box">
              <span>AFFIX</span>
              <span>STAMP</span>
              <span class="pb-stamp-or">OR HAND</span>
              <span>DELIVER</span>
            </div>
          </div>
          <div class="pb-address">
            <div class="pb-addr-line pb-addr-first"><span class="pb-to">To:</span><span class="pb-addr-rule"></span></div>
            <div class="pb-addr-line"><span class="pb-addr-rule"></span></div>
            <div class="pb-addr-line"><span class="pb-addr-rule"></span></div>
            <div class="pb-addr-line"><span class="pb-addr-rule"></span></div>
          </div>
          <!-- Royal Mail machine-sorting clear zone (>= 15mm high, strictly blank white) -->
          <div class="pb-clear-zone" aria-hidden="true"></div>
        </div>`;

  const linesHtml = isHand
    ? `<div class="pb-lines pb-lines-hand"><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div></div>`
    : `<div class="pb-lines"><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div><div class="pb-line"></div></div>`;

  const curatorHtml = isHand
    ? `<div class="pb-curator">
            <div class="pb-curator-copy">
              <div class="pb-curator-text"><strong>${esc(card.title)}:</strong> ${esc(card.curatorsNote)}</div>
              <div class="pb-credit">${esc(card.credit)}</div>
            </div>
          </div>`
    : `<div class="pb-curator">
            <div class="pb-curator-copy">
              <div class="pb-curator-text"><strong>${esc(card.title)}:</strong> ${esc(card.curatorsNote)}</div>
              <div class="pb-credit">${esc(card.credit)}</div>
              <div class="pb-qr-promo">HistoryStep · ${esc(qrPromoLabel)} (${esc(brandUrl)})</div>
            </div>
            <div class="pb-qr-box" aria-label="QR code to ${esc(qrTargetUrl)}">${qrSvgHtml}</div>
          </div>`;

  return `
    <div class="postcard-back ${isHand ? 'postcard-back--hand ' : ''}${rotate180 ? 'rot-180' : ''}" data-card="${esc(card.num)}">
      <div class="pb-inner">
        <div class="pb-left">
          <div class="pb-header-row">
            <div class="pb-header-text">
              <div class="pb-eyebrow">${esc(eyebrowLabel)}</div>
              <div class="pb-dept" data-department-name="${DEPARTMENT_NAME}"><span class="school-brand-target">${DEPARTMENT_NAME}</span></div>
            </div>
          </div>
          <div class="pb-habits">${habitItems}</div>
          ${linesHtml}
          <div class="pb-sig-row">
            <div class="pb-sig-field"><span>Signed:</span><span class="pb-sig-rule"></span></div>
            <div class="pb-sig-field pb-date-field"><span>Date:</span><span class="pb-sig-rule"></span></div>
          </div>
          ${curatorHtml}
        </div>
        <div class="pb-divider"></div>
        ${rightColumnHtml}
      </div>
    </div>`;
}

function renderBlankCell(cls) {
  return `<div class="${cls} blank-slot"></div>`;
}

function buildDeckHtml({ docTitle, cards, imgMap, cardQrMap, habits, brandUrl, opts, packMeta }) {
  const fontCss = buildFontFaceCss();
  const chunks = [];
  for (let i = 0; i < cards.length; i += 4) {
    const slice = cards.slice(i, i + 4);
    while (slice.length < 4) slice.push(null);
    chunks.push(slice);
  }

  let pageNo = 0;
  const pagesHtml = chunks
    .map((chunk, sheetIdx) => {
      const frontPg = ++pageNo;
      const frontCells = chunk
        .map((c) => (c ? renderFrontCard(c, imgMap.get(c.num), opts, packMeta) : renderBlankCell('postcard-front')))
        .join('\n');

      const backPg = ++pageNo;
      const backOrder =
        opts.duplex === 'long'
          ? [chunk[2], chunk[3], chunk[0], chunk[1]]
          : [chunk[1], chunk[0], chunk[3], chunk[2]];
      const rotate180 = opts.duplex === 'long';
      const backCells = backOrder
        .map((c) =>
          c
            ? renderBackCard(c, habits, brandUrl, rotate180, packMeta, opts.mode, cardQrMap)
            : renderBlankCell('postcard-back')
        )
        .join('\n');

      return `
        <section class="sheet sheet-front" data-page="${frontPg}" data-sheet="${sheetIdx + 1}" data-side="front">
          ${frontCells}
          ${cutGuidesHtml('front')}
        </section>
        <section class="sheet sheet-back" data-page="${backPg}" data-sheet="${sheetIdx + 1}" data-side="back">
          ${backCells}
          ${cutGuidesHtml('back')}
        </section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8" />
<title>${esc(docTitle)}</title>
<style>
${fontCss}
@page {
  size: 297mm 210mm;
  margin: 0;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 297mm;
  background: #ffffff;
  color: #111827;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.sheet {
  position: relative;
  width: 297mm;
  height: 210mm;
  display: grid;
  grid-template-columns: 148.5mm 148.5mm;
  grid-template-rows: 105mm 105mm;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
  background: #ffffff;
}
.sheet:last-of-type {
  page-break-after: auto;
  break-after: auto;
}

.cut-v {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 148.5mm;
  width: 0;
  border-left: 0.25pt dashed #cbd5e1;
  pointer-events: none;
  z-index: 10;
}
.cut-h {
  position: absolute;
  left: 0;
  right: 0;
  top: 105mm;
  height: 0;
  border-top: 0.25pt dashed #cbd5e1;
  pointer-events: none;
  z-index: 10;
}
.tick { position: absolute; pointer-events: none; z-index: 12; }
.tick-t { left: calc(148.5mm - 0.18pt); top: 0; width: 0.36pt; height: 4mm; }
.tick-b { left: calc(148.5mm - 0.18pt); bottom: 0; width: 0.36pt; height: 4mm; }
.tick-l { top: calc(105mm - 0.18pt); left: 0; height: 0.36pt; width: 4mm; }
.tick-r { top: calc(105mm - 0.18pt); right: 0; height: 0.36pt; width: 4mm; }
.crosshair-v { position: absolute; left: calc(148.5mm - 0.18pt); top: calc(105mm - 2.5mm); width: 0.36pt; height: 5mm; z-index: 12; pointer-events: none; }
.crosshair-h { position: absolute; top: calc(105mm - 0.18pt); left: calc(148.5mm - 2.5mm); height: 0.36pt; width: 5mm; z-index: 12; pointer-events: none; }

/* FRONT CARD */
.postcard-front {
  width: 148.5mm;
  height: 105mm;
  padding: 6mm 11mm 5.5mm 11mm;
  overflow: hidden;
  background: #ffffff;
}
.pf-frame {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.pf-art-box {
  width: 100%;
  height: 76.5mm;
  border: 0.45pt solid #d4cfc3;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pf-img-contain {
  padding: 1.5mm;
}
.pf-art-img {
  width: 100%;
  height: 100%;
  display: block;
}
.pf-plinth {
  flex: 1;
  margin-top: 2mm;
  border-top: 1.5pt solid #1e293b;
  padding-top: 1.6mm;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 2.5mm;
  overflow: hidden;
}
.pf-plinth-left {
  min-width: 0;
  flex: 1;
}
.pf-title {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 9.6pt;
  font-weight: 700;
  line-height: 1.15;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pf-meta {
  font-family: 'Inter', Arial, sans-serif;
  font-size: 5.8pt;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #475569;
  margin-top: 1mm;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pf-dot {
  margin: 0 0.7mm;
  color: #94a3b8;
}
.pf-motto {
  font-weight: 700;
}
.pf-plinth-right-wrap {
  display: flex;
  align-items: center;
  gap: 1.8mm;
  flex-shrink: 0;
}
.pf-logo {
  width: 7mm;
  height: 7mm;
  object-fit: contain;
  display: block;
  flex-shrink: 0;
}
.pf-plinth-right {
  text-align: right;
  flex-shrink: 0;
  padding-top: 0.35mm;
}
.pf-crest {
  font-family: 'Cinzel', Georgia, serif;
  font-size: 5.2pt;
  font-weight: 700;
  letter-spacing: 0.07em;
  line-height: 1.2;
}
.pf-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 5.15pt;
  font-weight: 500;
  letter-spacing: 0.03em;
  color: #64748b;
  margin-top: 0.9mm;
  line-height: 1.2;
}

/* BACK CARD — PURE #000000 MONOCHROME INK-SAVER */
.postcard-back {
  width: 148.5mm;
  height: 105mm;
  padding: 7.5mm 8.5mm 7mm 8.5mm;
  overflow: hidden;
  background: #ffffff;
  color: #000000;
}
.postcard-back.rot-180 {
  transform: rotate(180deg);
}
.pb-inner {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 70.5mm 0.6pt 1fr;
  column-gap: 4mm;
  overflow: hidden;
}
.pb-left {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.pb-header-row {
  display: flex;
  align-items: center;
  gap: 2.2mm;
}
.pb-logo {
  width: 10.5mm;
  height: 10.5mm;
  object-fit: contain;
  filter: grayscale(100%) contrast(1.12);
  flex-shrink: 0;
  display: block;
}
.pb-header-text {
  min-width: 0;
  flex: 1;
}
.pb-eyebrow {
  font-family: 'JetBrains Mono', monospace;
  font-size: 4.9pt;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #333333;
  text-transform: uppercase;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pb-dept {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 9.4pt;
  font-weight: 700;
  color: #000000;
  line-height: 1.15;
  margin-top: 0.6mm;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pb-habits {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.2mm 2.2mm;
  margin-top: 1.7mm;
  padding: 1.3mm 0 1.2mm 0;
  border-top: 0.45pt solid #444444;
  border-bottom: 0.45pt solid #444444;
}
.pb-habit {
  display: flex;
  align-items: center;
  gap: 1.4mm;
  min-width: 0;
}
.pb-box {
  width: 2.7mm;
  height: 2.7mm;
  border: 0.7pt solid #000000;
  flex-shrink: 0;
  display: inline-block;
  background: #ffffff;
}
.pb-habit-label {
  font-family: 'Inter', Arial, sans-serif;
  font-size: 5.9pt;
  font-weight: 600;
  color: #111111;
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pb-lines {
  margin-top: 1.4mm;
}
.pb-line {
  height: 7.4mm;
  border-bottom: 0.45pt solid #777777;
}
.pb-sig-row {
  display: flex;
  align-items: flex-end;
  gap: 3.5mm;
  margin-top: 2.5mm;
  font-family: 'Inter', Arial, sans-serif;
  font-size: 6pt;
  font-weight: 600;
  color: #222222;
}
.pb-sig-field {
  display: flex;
  align-items: flex-end;
  gap: 1.2mm;
  flex: 1.35;
}
.pb-date-field {
  flex: 0.85;
}
.pb-sig-rule {
  flex: 1;
  border-bottom: 0.45pt solid #555555;
  height: 3.2mm;
}
.pb-curator {
  margin-top: auto;
  padding-top: 1.4mm;
  border-top: 0.4pt solid #999999;
  display: flex;
  align-items: flex-end;
  gap: 2mm;
}
.pb-curator-copy {
  flex: 1;
  min-width: 0;
}
.pb-curator-text {
  font-family: 'Lora', Georgia, serif;
  font-size: 5.4pt;
  line-height: 1.26;
  color: #111111;
}
.pb-curator-text strong {
  font-weight: 700;
  color: #000000;
}
.pb-credit {
  font-family: 'Inter', Arial, sans-serif;
  font-size: 5.1pt;
  line-height: 1.2;
  color: #444444;
  margin-top: 0.5mm;
  letter-spacing: 0.01em;
}
.pb-qr-promo {
  font-family: 'Inter', Arial, sans-serif;
  font-size: 5.2pt;
  font-weight: 700;
  line-height: 1.2;
  color: #111111;
  margin-top: 0.45mm;
}
.pb-qr-box {
  width: 12.2mm;
  height: 12.2mm;
  flex-shrink: 0;
  padding: 0.55mm;
  border: 0.45pt solid #111111;
  background: #ffffff;
}
.pb-qr-box svg {
  width: 100%;
  height: 100%;
  display: block;
}

.pb-divider {
  width: 0.6pt;
  height: 100%;
  background: #222222;
}

.pb-right {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.pb-postage-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.5mm;
  height: 25.5mm;
  flex-shrink: 0;
}
.pb-postmark-wrap {
  padding-top: 1.5mm;
  margin-left: -1mm;
}
.postmark-svg {
  display: block;
}
.pb-stamp-box {
  width: 21mm;
  height: 24.5mm;
  border: 0.6pt dashed #555555;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: 'Inter', Arial, sans-serif;
  font-size: 4.9pt;
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.4;
  color: #555555;
  text-transform: uppercase;
  flex-shrink: 0;
}
.pb-stamp-or {
  margin-top: 1.2mm;
  color: #777777;
}
.pb-address {
  margin-top: 5.5mm;
  flex-shrink: 0;
}
.pb-addr-line {
  height: 8.6mm;
  display: flex;
  align-items: flex-end;
  gap: 1.5mm;
}
.pb-addr-rule {
  flex: 1;
  border-bottom: 0.45pt solid #666666;
  height: 1px;
}
.pb-to {
  font-family: 'Lora', Georgia, serif;
  font-style: italic;
  font-size: 7.2pt;
  color: #222222;
  padding-bottom: 0.5mm;
  line-height: 1;
}
.pb-clear-zone {
  margin-top: auto;
  height: 16mm;
  width: 100%;
  background: #ffffff;
}

/* HAND-DELIVERY PRAISE MODE (right column, pure monochrome) */
.pb-lines-hand .pb-line {
  height: 6.7mm;
}
.pb-right-hand {
  align-items: stretch;
  justify-content: space-between;
  padding: 0.5mm 0 0.3mm;
}
.pb-hand-seal {
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 0.4mm;
}
.pb-hand-seal svg {
  width: 19.5mm;
  height: 19.5mm;
}
.pb-award-card {
  border-top: 0.9pt solid #111111;
  border-bottom: 0.9pt solid #111111;
  padding: 2.8mm 1mm 3.2mm;
  margin-top: 1.4mm;
}
.pb-award-kicker {
  font-family: 'Cinzel', Georgia, serif;
  font-size: 6.2pt;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #111111;
  text-align: center;
  margin-bottom: 2.2mm;
}
.pb-award-line {
  height: 8.2mm;
  display: flex;
  align-items: flex-end;
  gap: 1.8mm;
}
.pb-award-lbl {
  font-family: 'Lora', Georgia, serif;
  font-style: italic;
  font-size: 6.8pt;
  color: #222222;
  padding-bottom: 0.4mm;
}
.pb-collector-box {
  margin-top: auto;
  border: 0.55pt dashed #666666;
  padding: 2.8mm 2mm;
  text-align: center;
}
.pb-collector-qr {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2.2mm;
  padding: 2mm 2.2mm;
  text-align: left;
}
.pb-coll-copy {
  flex: 1;
  min-width: 0;
}
.pb-coll-kicker {
  font-family: 'Cinzel', Georgia, serif;
  font-size: 5.3pt;
  font-weight: 700;
}
.pb-coll-promo {
  font-family: 'Inter', Arial, sans-serif;
  font-size: 5.1pt;
  font-weight: 700;
  color: #111111;
  line-height: 1.2;
  margin-top: 1mm;
}
.pb-qr-box-lg {
  width: 16.5mm;
  height: 16.5mm;
  padding: 0.65mm;
}
  letter-spacing: 0.12em;
  color: #111111;
}
.pb-coll-pack {
  font-family: 'Inter', Arial, sans-serif;
  font-size: 5.5pt;
  font-weight: 600;
  color: #333333;
  margin-top: 0.8mm;
}
.pb-coll-url {
  font-family: 'JetBrains Mono', monospace;
  font-size: 4.8pt;
  color: #666666;
  margin-top: 0.6mm;
}

.blank-slot {
  background: #ffffff;
}
</style>
</head>
<body>
${pagesHtml}
</body>
</html>`;
}

function buildGuideHtml({ data, cards, thumbMap, unitCount = 22 }) {
  const fontCss = buildFontFaceCss();
  const sheetRows = [1, 2, 3, 4]
    .map((sheetNum) => {
      const meta = (data.sheets || []).find((s) => s.sheet === sheetNum) || {
        sheet: sheetNum,
        label: `Sheet ${sheetNum}`,
      };
      const sheetCards = cards.filter((c) => c.sheet === sheetNum);
      const frontPg = (sheetNum - 1) * 2 + 1;
      const backPg = frontPg + 1;
      const thumbsHtml = sheetCards
        .map(
          (c) => `
          <div class="g-card">
            <div class="g-thumb-wrap" style="background:${c.fit === 'contain' ? esc(c.matColor || '#171412') : '#f4f1ea'};">
              <img src="${thumbMap.get(c.num)}" alt="${esc(c.title)}" style="object-fit:${c.fit === 'contain' ? 'contain' : 'cover'}; object-position:${esc(c.objectPosition || 'center center')};" />
            </div>
            <div class="g-card-num" style="color:${esc(c.accentHex)};">NO. ${esc(c.num)}</div>
            <div class="g-card-title">${esc(c.title)}</div>
            <div class="g-card-era">${esc(c.era)}</div>
          </div>`
        )
        .join('');
      return `
        <div class="g-sheet-row">
          <div class="g-sheet-head">
            <span class="g-sheet-title">${esc(meta.label)}</span>
            <span class="g-sheet-pages">PDF Pages ${frontPg}–${backPg} (1 double-sided A4 card sheet)</span>
          </div>
          <div class="g-card-grid">${thumbsHtml}</div>
        </div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8" />
<title>HistoryStep — Praise Postcards Series I Print &amp; Cutting Guide</title>
<style>
${fontCss}
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 210mm; height: 297mm; background: #ffffff; color: #111827; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.guide-page { width: 210mm; height: 297mm; padding: 10mm 13mm 9mm 13mm; display: flex; flex-direction: column; overflow: hidden; background: #ffffff; }
.g-header { border-bottom: 1.5pt solid #1e293b; padding-bottom: 2.6mm; display: flex; justify-content: space-between; align-items: flex-end; gap: 6mm; }
.g-kicker { font-family: 'Cinzel', Georgia, serif; font-size: 6.5pt; font-weight: 700; letter-spacing: 0.12em; color: #7c5a2b; text-transform: uppercase; }
.g-h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 16.5pt; font-weight: 700; line-height: 1.1; color: #0f172a; margin-top: 0.8mm; }
.g-sub { font-family: 'Lora', Georgia, serif; font-size: 7.9pt; color: #475569; margin-top: 0.7mm; }
.g-header-right { text-align: right; flex-shrink: 0; }
.g-dept { font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 700; color: #1e293b; }
.g-meta { font-family: 'JetBrains Mono', monospace; font-size: 6pt; color: #64748b; margin-top: 0.8mm; }
.g-settings { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; margin-top: 3mm; }
.g-stat { border: 0.6pt solid #cbd5e1; border-top: 2pt solid #1e293b; padding: 2mm 2.6mm; background: #f8fafc; }
.g-stat-k { font-family: 'Inter', Arial, sans-serif; font-size: 5.4pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; }
.g-stat-v { font-family: 'Inter', Arial, sans-serif; font-size: 7.6pt; font-weight: 700; color: #0f172a; margin-top: 0.6mm; line-height: 1.18; }
.g-stat-d { font-family: 'Inter', Arial, sans-serif; font-size: 5.8pt; color: #475569; margin-top: 0.5mm; line-height: 1.22; }
.g-diagram-box { margin-top: 3mm; border: 0.6pt solid #cbd5e1; padding: 2.6mm 3.8mm; display: grid; grid-template-columns: 1fr 1.04fr; gap: 4.5mm; align-items: center; background: #ffffff; }
.g-diag-title { font-family: 'Inter', Arial, sans-serif; font-size: 6.4pt; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #0f172a; margin-bottom: 1.2mm; }
.g-tips { list-style: none; display: flex; flex-direction: column; gap: 1.2mm; margin-top: 0.6mm; }
.g-tips li { font-family: 'Inter', Arial, sans-serif; font-size: 6.35pt; line-height: 1.28; color: #1e293b; padding-left: 3mm; position: relative; }
.g-tips li::before { content: "▪"; position: absolute; left: 0; color: #7c5a2b; font-size: 6.4pt; }
.g-catalogue-head { margin-top: 3.4mm; font-family: 'Cinzel', Georgia, serif; font-size: 7.2pt; font-weight: 700; letter-spacing: 0.08em; color: #0f172a; text-transform: uppercase; border-bottom: 0.8pt solid #cbd5e1; padding-bottom: 1mm; }
.g-catalogue { display: flex; flex-direction: column; gap: 2.3mm; margin-top: 2.1mm; flex: 1; }
.g-sheet-row { border: 0.5pt solid #e2e8f0; padding: 1.8mm 2.4mm 2mm 2.4mm; background: #fdfcfa; }
.g-sheet-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.2mm; }
.g-sheet-title { font-family: 'Playfair Display', Georgia, serif; font-size: 7.8pt; font-weight: 700; color: #0f172a; }
.g-sheet-pages { font-family: 'JetBrains Mono', monospace; font-size: 5.5pt; color: #64748b; }
.g-card-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.2mm; }
.g-card { min-width: 0; }
.g-thumb-wrap { width: 100%; height: 19.2mm; border: 0.4pt solid #cbd5e1; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.g-thumb-wrap img { width: 100%; height: 100%; display: block; }
.g-card-num { font-family: 'JetBrains Mono', monospace; font-size: 5.1pt; font-weight: 700; margin-top: 0.7mm; letter-spacing: 0.04em; }
.g-card-title { font-family: 'Playfair Display', Georgia, serif; font-size: 6.35pt; font-weight: 700; color: #0f172a; line-height: 1.15; margin-top: 0.25mm; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.g-card-era { font-family: 'Inter', Arial, sans-serif; font-size: 5.05pt; color: #64748b; margin-top: 0.25mm; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.g-footer { margin-top: 2.2mm; padding-top: 2mm; border-top: 0.6pt solid #cbd5e1; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', Arial, sans-serif; font-size: 5.7pt; color: #64748b; }
</style>
</head>
<body>
<main class="guide-page">
  <header class="g-header">
    <div>
      <div class="g-kicker">HistoryStep · ${esc(data.series)} · Print &amp; Classroom Pack</div>
      <h1 class="g-h1">Praise Postcards: ${esc(data.seriesTitle)}</h1>
      <div class="g-sub">Reprographics, 2-Cut Guillotine Imposition &amp; Visual Catalogue Index</div>
    </div>
    <div class="g-header-right">
      <div class="g-dept" data-department-name="${DEPARTMENT_NAME}"><span class="school-brand-target">${DEPARTMENT_NAME}</span></div>
      <div class="g-meta">16 A6 CARDS · 4× A4 SHEETS</div>
    </div>
  </header>

  <section class="g-settings">
    <div class="g-stat"><div class="g-stat-k">Paper Stock</div><div class="g-stat-v">250–300gsm Card</div><div class="g-stat-d">Uncoated white matte (easiest to write on with ballpoint or ink).</div></div>
    <div class="g-stat"><div class="g-stat-k">Orientation &amp; Scale</div><div class="g-stat-v">A4 Landscape · 100%</div><div class="g-stat-d">Always select Actual Size — never “Fit to Printable Area”.</div></div>
    <div class="g-stat"><div class="g-stat-k">Double-Sided Setup</div><div class="g-stat-v">Flip on Short Edge</div><div class="g-stat-d">Even pages are pre-swapped horizontally for upright backs.</div></div>
    <div class="g-stat"><div class="g-stat-k">Click-Charge Saver</div><div class="g-stat-v">Colour Front / B&amp;W Back</div><div class="g-stat-d">Backs use pure #000000 monochrome ink to cut colour print costs.</div></div>
  </section>

  <section class="g-diagram-box">
    <div>
      <div class="g-diag-title">2-Cut Guillotine Diagram (A4 → 4× A6 Postcards)</div>
      <svg viewBox="0 0 320 128" width="100%" aria-label="2-Cut Guillotine Diagram">
        <rect x="6" y="14" width="132" height="93" fill="#ffffff" stroke="#1e293b" stroke-width="1.2"/>
        <text x="72" y="9" text-anchor="middle" font-family="Inter, sans-serif" font-size="6.8" font-weight="700" fill="#0f172a">FRONT (e.g. Page 1)</text>
        <rect x="13" y="20" width="52" height="34" fill="#eef2f6" stroke="#94a3b8" stroke-width="0.6"/>
        <rect x="79" y="20" width="52" height="34" fill="#eef2f6" stroke="#94a3b8" stroke-width="0.6"/>
        <rect x="13" y="66" width="52" height="34" fill="#eef2f6" stroke="#94a3b8" stroke-width="0.6"/>
        <rect x="79" y="66" width="52" height="34" fill="#eef2f6" stroke="#94a3b8" stroke-width="0.6"/>
        <text x="39" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#1e293b">01</text>
        <text x="105" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#1e293b">02</text>
        <text x="39" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#1e293b">03</text>
        <text x="105" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#1e293b">04</text>
        <line x1="72" y1="11" x2="72" y2="112" stroke="#b91c1c" stroke-width="1" stroke-dasharray="3,2"/>
        <line x1="2" y1="60.5" x2="142" y2="60.5" stroke="#b91c1c" stroke-width="1" stroke-dasharray="3,2"/>
        <text x="72" y="121" text-anchor="middle" font-family="Inter, sans-serif" font-size="5.8" font-weight="700" fill="#b91c1c">CUT 1: 148.5 mm</text>
        <text x="157" y="62.5" text-anchor="middle" font-family="Inter, sans-serif" font-size="4.8" font-weight="700" fill="#b91c1c" transform="rotate(-90 157 60.5)">CUT 2: 105 mm</text>
        <rect x="178" y="14" width="132" height="93" fill="#ffffff" stroke="#1e293b" stroke-width="1.2"/>
        <text x="244" y="9" text-anchor="middle" font-family="Inter, sans-serif" font-size="6.8" font-weight="700" fill="#0f172a">BACK (Page 2 · Short-Edge Swap)</text>
        <rect x="185" y="20" width="52" height="34" fill="#f8fafc" stroke="#64748b" stroke-width="0.6"/>
        <rect x="251" y="20" width="52" height="34" fill="#f8fafc" stroke="#64748b" stroke-width="0.6"/>
        <rect x="185" y="66" width="52" height="34" fill="#f8fafc" stroke="#64748b" stroke-width="0.6"/>
        <rect x="251" y="66" width="52" height="34" fill="#f8fafc" stroke="#64748b" stroke-width="0.6"/>
        <text x="211" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#334155">02</text>
        <text x="277" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#334155">01</text>
        <text x="211" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#334155">04</text>
        <text x="277" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#334155">03</text>
        <line x1="244" y1="11" x2="244" y2="112" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3,2"/>
        <line x1="174" y1="60.5" x2="314" y2="60.5" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3,2"/>
        <text x="244" y="121" text-anchor="middle" font-family="Inter, sans-serif" font-size="5.8" font-weight="600" fill="#475569">4× A6 Postcards (148.5 × 105 mm) · Zero Waste</text>
      </svg>
    </div>
    <div>
      <div class="g-diag-title">Quick Classroom &amp; Multi-School Tips</div>
      <ul class="g-tips">
        <li><strong>20-Second Writing Routine:</strong> Tick 1–2 Historian Habits, write a brief specific sentence on the four open lines, sign and date.</li>
        <li><strong>Royal Mail OR Hand-Delivery:</strong> Default postal backs fit a <strong>63.5 × 38.1 mm</strong> label with a blank clear zone. Toggle <strong>Hand-Delivery Mode</strong> inside <strong>postcards.html</strong> for zero-postage blazer-pocket praise.</li>
        <li><strong>Per-Card Audio Story QR Code:</strong> Every postcard carries its own crisp bottom-left QR code opening the picture’s narrated museum story on <strong>historystep.co.uk</strong> — zero login, zero ads, and clear of the Royal Mail postal zone.</li>
        <li><strong>8-Card Unit Packs:</strong> ${unitCount} curated 8-card unit packs (GCSE, KS3 &amp; KS2) are ready to print as two double-sided A4 card sheets.</li>
        <li><strong>Copier Drift Protection:</strong> Generous white gallery borders conceal minor 2–4 mm duplex shifts during school guillotine trimming.</li>
      </ul>
    </div>
  </section>

  <div class="g-catalogue-head">Series I Visual Sheet Index — Print Any Era Individually</div>
  <section class="g-catalogue">${sheetRows}</section>

  <footer class="g-footer">
    <span>Free for non-commercial school printing · <strong>${esc(data.brandUrl || 'historystep.co.uk')}</strong></span>
    <span>100% Verified Public Domain &amp; CC0 Plates · Provenance: historystep.co.uk/master_rights_register.html</span>
  </footer>
</main>
</body>
</html>`;
}

async function auditRenderedPage(page, expectedPages, kind) {
  return await page.evaluate(
    ({ expectedPages, kind }) => {
      const selector = kind === 'guide' ? '.guide-page' : '.sheet';
      const nodes = Array.from(document.querySelectorAll(selector));
      const overflows = [];
      for (const n of nodes) {
        const dy = Math.max(0, n.scrollHeight - n.clientHeight);
        const dx = Math.max(0, n.scrollWidth - n.clientWidth);
        if (dy > 1 || dx > 1) {
          overflows.push({ page: n.getAttribute('data-page') || 'guide', dx, dy });
        }
      }
      const innerOverflows = [];
      for (const el of Array.from(document.querySelectorAll('.postcard-front, .postcard-back, .pf-frame, .pb-inner, .pb-left, .pb-right'))) {
        const dy = Math.max(0, el.scrollHeight - el.clientHeight);
        const dx = Math.max(0, el.scrollWidth - el.clientWidth);
        if (dy > 1 || dx > 1) {
          const card = el.closest('[data-card]')?.getAttribute('data-card') || '?';
          innerOverflows.push({ cls: el.className, card, dx, dy });
        }
      }
      const brokenImgs = Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.alt || img.src.slice(0, 60));

      const bodyText = document.body.innerText || '';
      const hasBannedSchoolId = new RegExp('meon' + 'cross', 'i').test(bodyText);
      const strayAsterisk = (bodyText.match(/\*/g) || []).length;
      const missingQr = [];
      if (kind === 'deck') {
        for (const back of Array.from(document.querySelectorAll('.postcard-back:not(.blank-slot)'))) {
          const svg = back.querySelector('.pb-qr-box svg');
          if (!svg) {
            missingQr.push(back.getAttribute('data-card') || '?');
          } else {
            const rect = svg.getBoundingClientRect();
            if (rect.width < 20 || rect.height < 20) missingQr.push((back.getAttribute('data-card') || '?') + ':tiny');
          }
        }
      }

      return { pageCount: nodes.length, expectedPages, overflows, innerOverflows, brokenImgs, missingQr, hasBannedSchoolId, strayAsterisk };
    },
    { expectedPages, kind }
  );
}

async function compileDeck(browser, { packLabel, docTitle, cards, habits, brandUrl, opts, packMeta, outPdf, exportPdf, previewDir, verifiedSet }) {
  verifyCommercialRights(cards, verifiedSet, packLabel);

  const imgMap = new Map();
  const cardQrMap = new Map();
  for (const c of cards) {
    imgMap.set(c.num, await encodeImageDataUri(c.image, 1280, 88));
    if (c.qrUrl || c.qrSvg) {
      cardQrMap.set(c.num, await ensureQrSvg(c, packMeta.qrUrl));
    }
  }

  const expectedSheets = Math.ceil(cards.length / 4);
  const expectedPages = expectedSheets * 2;
  const html = buildDeckHtml({ docTitle, cards, imgMap, cardQrMap, habits, brandUrl, opts, packMeta });
  const tmpHtml = path.join(ROOT, 'temp_backups', `postcard_${packLabel}.html`);
  fs.mkdirSync(path.dirname(tmpHtml), { recursive: true });
  fs.writeFileSync(tmpHtml, html, 'utf8');

  fs.mkdirSync(path.dirname(outPdf), { recursive: true });
  if (exportPdf) fs.mkdirSync(path.dirname(exportPdf), { recursive: true });

  const page = await browser.newPage();
  await page.setViewport({ width: 1123, height: 794, deviceScaleFactor: 2 });
  await page.goto(`file:///${tmpHtml.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);

  const audit = await auditRenderedPage(page, expectedPages, 'deck');
  console.log(`[${packLabel}] AUDIT:`, JSON.stringify(audit));

  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    for (let p = 1; p <= expectedPages; p++) {
      const el = await page.$(`.sheet[data-page="${p}"]`);
      if (!el) continue;
      const sheetNum = Math.ceil(p / 2);
      const side = p % 2 === 1 ? 'front' : 'back';
      const outPng = path.join(previewDir, `${packLabel}_s${sheetNum}_${side}.png`);
      await el.screenshot({ path: outPng });
    }
  }

  await page.pdf({
    path: outPdf,
    width: '297mm',
    height: '210mm',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await page.close();

  const pdfBytes = fs.readFileSync(outPdf);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pdfPages = pdfDoc.getPageCount();
  if (exportPdf) fs.copyFileSync(outPdf, exportPdf);
  console.log(`✅ [${packLabel}] PDF: ${outPdf} (${pdfPages}p, ${(pdfBytes.length / 1024 / 1024).toFixed(2)} MB)`);

  const errs = [];
  if (audit.pageCount !== expectedPages || pdfPages !== expectedPages) {
    errs.push(`[${packLabel}] Page count mismatch: dom=${audit.pageCount}, pdf=${pdfPages}, expected=${expectedPages}`);
  }
  if (audit.overflows.length) errs.push(`[${packLabel}] Sheet overflows: ${JSON.stringify(audit.overflows)}`);
  if (audit.innerOverflows.length) errs.push(`[${packLabel}] Card inner overflows: ${JSON.stringify(audit.innerOverflows)}`);
  if (audit.brokenImgs.length) errs.push(`[${packLabel}] Broken images: ${audit.brokenImgs.join(', ')}`);
  if (audit.missingQr && audit.missingQr.length) errs.push(`[${packLabel}] Missing/tiny QR codes: ${audit.missingQr.join(', ')}`);
  if (audit.hasBannedSchoolId) errs.push(`[${packLabel}] Forbidden identifier detected!`);
  if (audit.strayAsterisk > 0) errs.push(`[${packLabel}] Stray '*' characters: ${audit.strayAsterisk}`);
  return errs;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const verifiedSet = loadVerifiedRightsMap();

  const seriesPath = path.join(ROOT, 'public', 'data', `praise_postcards_series${opts.series}.json`);
  const unitsPath = path.join(ROOT, 'public', 'data', 'praise_postcards_units.json');
  const seriesData = JSON.parse(fs.readFileSync(seriesPath, 'utf8'));
  const unitsData = fs.existsSync(unitsPath) ? JSON.parse(fs.readFileSync(unitsPath, 'utf8')) : null;

  const excludedSet = new Set([
    ...HARD_EXCLUDED_UNITS,
    ...((unitsData && unitsData.excludedSafeguarding) || []),
  ]);

  const doSeries = opts.all || (!opts.unit && !opts.allUnits);
  const targetUnits = [];
  if (opts.all || opts.allUnits) {
    if (!unitsData) throw new Error(`Missing unit catalogue: ${unitsPath}`);
    for (const u of unitsData.units) {
      if (excludedSet.has(u.unitId)) {
        throw new Error(`Safeguarding policy: "${u.unitId}" is permanently excluded from Praise Postcards.`);
      }
    }
    targetUnits.push(...unitsData.units);
  } else if (opts.unit) {
    if (!unitsData) throw new Error(`Missing unit catalogue: ${unitsPath}`);
    if (excludedSet.has(opts.unit)) {
      throw new Error(`Safeguarding policy: "${opts.unit}" is permanently excluded from Praise Postcards.`);
    }
    const found = unitsData.units.find((u) => u.unitId === opts.unit);
    if (!found) {
      throw new Error(`Unit "${opts.unit}" not found in ${unitsPath}. Available: ${unitsData.units.map((u) => u.unitId).join(', ')}`);
    }
    targetUnits.push(found);
  }

  const suffix = [
    opts.cards ? '_custom' : '',
    opts.duplex === 'long' ? '_longedge' : '',
    opts.ink === 'mono' ? '_mono' : '',
    opts.mode === 'hand' ? '_hand' : '',
  ].join('');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const allErrs = [];
  try {
    if (doSeries) {
      const habits = seriesData.praiseHabits;
      const qrSvg = await ensureQrSvg(seriesData, 'https://historystep.co.uk/');
      let cards = seriesData.cards || [];
      if (opts.cards && opts.cards.length) {
        cards = opts.cards.map((num) => seriesData.cards.find((c) => c.num === num)).filter(Boolean);
        if (!cards.length) throw new Error('No matching cards found for --cards filter.');
      }
      const stem = `history_praise_postcards_series${opts.series}${suffix}`;
      const outPdf = opts.outDir
        ? path.join(opts.outDir, `${stem}.pdf`)
        : path.join(ROOT, 'public', 'pdfs', `${stem}.pdf`);
      const exportPdf = opts.outDir ? null : path.join(ROOT, 'exports', 'postcards', `${stem}.pdf`);

      const errs = await compileDeck(browser, {
        packLabel: `series${opts.series}`,
        docTitle: `HistoryStep — Praise Postcards (${seriesData.series}: ${seriesData.seriesTitle})`,
        cards,
        habits,
        brandUrl: seriesData.brandUrl || 'historystep.co.uk',
        opts,
        packMeta: {
          isUnit: false,
          seriesUpper: String(seriesData.series || 'Series I').toUpperCase(),
          shortLabel: seriesData.series || 'Series I',
          totalCards: cards.length,
          qrUrl: seriesData.qrUrl || 'https://historystep.co.uk/',
          qrCaption: seriesData.qrCaption || 'Free History revision & museum stories',
          qrSvg,
        },
        outPdf,
        exportPdf,
        previewDir: opts.preview ? path.join(opts.preview, 'series1') : null,
        verifiedSet,
      });
      allErrs.push(...errs);

      if (opts.guide && !opts.cards && !opts.outDir) {
        const thumbMap = new Map();
        for (const c of seriesData.cards) thumbMap.set(c.num, await encodeImageDataUri(c.image, 560, 82));
        const guideStem = `history_praise_postcards_series${opts.series}_guide`;
        const outGuidePdf = path.join(ROOT, 'public', 'pdfs', `${guideStem}.pdf`);
        const exportGuidePdf = path.join(ROOT, 'exports', 'postcards', `${guideStem}.pdf`);
        const tmpGuideHtml = path.join(ROOT, 'temp_backups', `${guideStem}.html`);
        fs.writeFileSync(tmpGuideHtml, buildGuideHtml({ data: seriesData, cards: seriesData.cards, thumbMap, unitCount: unitsData ? unitsData.units.length : 0 }), 'utf8');

        const gPage = await browser.newPage();
        await gPage.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
        await gPage.goto(`file:///${tmpGuideHtml.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
        await gPage.evaluate(() => document.fonts.ready);
        const gAudit = await auditRenderedPage(gPage, 1, 'guide');
        console.log(`[GUIDE AUDIT]`, JSON.stringify(gAudit));
        if (opts.preview) {
          fs.mkdirSync(opts.preview, { recursive: true });
          const el = await gPage.$('.guide-page');
          if (el) await el.screenshot({ path: path.join(opts.preview, 'guide_p01.png') });
        }
        await gPage.pdf({ path: outGuidePdf, width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
        await gPage.close();
        fs.copyFileSync(outGuidePdf, exportGuidePdf);
        const gDoc = await PDFDocument.load(fs.readFileSync(outGuidePdf));
        if (gAudit.pageCount !== 1 || gDoc.getPageCount() !== 1) allErrs.push('Guide page count mismatch');
        if (gAudit.overflows.length) allErrs.push(`Guide overflow: ${JSON.stringify(gAudit.overflows)}`);
        if (gAudit.brokenImgs.length) allErrs.push(`Guide broken images: ${gAudit.brokenImgs.join(', ')}`);
        if (gAudit.hasBannedSchoolId) allErrs.push('Forbidden identifier in guide!');
        if (gAudit.strayAsterisk > 0) allErrs.push(`Stray '*' in guide: ${gAudit.strayAsterisk}`);
        console.log(`✅ [guide] PDF: ${outGuidePdf} (1p)`);
      }
    }

    for (const unit of targetUnits) {
      const habits = unitsData.defaultHabits;
      const qrSvg = await ensureQrSvg(unit, 'https://historystep.co.uk/');
      const stem = `${unit.unitId}_praise_postcards${suffix}`;
      const outPdf = opts.outDir
        ? path.join(opts.outDir, `${stem}.pdf`)
        : path.join(ROOT, 'public', 'pdfs', 'postcards', `${stem}.pdf`);
      const exportPdf = opts.outDir ? null : path.join(ROOT, 'exports', 'postcards', 'units', `${stem}.pdf`);
      const crestLabel = String(unit.shortTitle || 'HISTORY COMMENDATION').toUpperCase();

      const errs = await compileDeck(browser, {
        packLabel: unit.unitId,
        docTitle: `HistoryStep — ${unit.title} Praise Postcards (${Math.ceil(unit.cards.length / 4) * 2}-Page Pack)`,
        cards: unit.cards,
        habits,
        brandUrl: unitsData.brandUrl || 'historystep.co.uk',
        opts,
        packMeta: {
          isUnit: true,
          crestLabel,
          packTag: unit.packTag || unit.unitId.toUpperCase(),
          shortLabel: unit.shortTitle,
          accentHex: unit.accentHex,
          totalCards: unit.cards.length,
          qrUrl: unit.qrUrl || 'https://historystep.co.uk/',
          qrCaption: unit.qrCaption || 'Free History revision & museum stories',
          qrSvg,
        },
        outPdf,
        exportPdf,
        previewDir: opts.preview ? path.join(opts.preview, 'units') : null,
        verifiedSet,
      });
      allErrs.push(...errs);
    }

    if (allErrs.length) {
      throw new Error(`HARD GATE FAILED:\n- ${allErrs.join('\n- ')}`);
    }
    console.log(`🎉 All Praise Postcards automated quality gates passed (${doSeries ? 'Series I + ' : ''}${targetUnits.length} unit packs).`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
