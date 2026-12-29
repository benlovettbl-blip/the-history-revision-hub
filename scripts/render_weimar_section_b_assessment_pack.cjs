#!/usr/bin/env node
/**
 * scripts/render_weimar_section_b_assessment_pack.cjs
 *
 * Compiles the Companion Tier 3 Paper 3 Section B Assessment Pack for
 * Weimar and Nazi Germany, 1918–1939 (Pearson Edexcel GCSE History 1HI0/31):
 *
 *   Deliverable A (8p Loose Duplex Insert):
 *     - HTML: units/weimar_nazi_germany/section_b_sources_insert.html
 *             public/units/weimar_nazi_germany/section_b_sources_insert.html
 *     - PDF : public/pdfs/weimar_nazi_germany_section_b_sources_insert.pdf
 *
 *   Deliverable B (20p Saddle-Stitch Assessment Answer Booklet):
 *     - HTML: units/weimar_nazi_germany/section_b_assessment_booklet.html
 *             public/units/weimar_nazi_germany/section_b_assessment_booklet.html
 *     - PDF : public/pdfs/weimar_nazi_germany_section_b_assessment_booklet.pdf
 *
 *   Deliverable C (Companion Teacher Mark Scheme & Grade 9 WAGOLLs):
 *     - HTML: units/weimar_nazi_germany/section_b_markscheme.html
 *             public/units/weimar_nazi_germany/section_b_markscheme.html
 *     - PDF : public/pdfs/weimar_nazi_germany_section_b_markscheme.pdf
 *
 * Strict invariants:
 *   - 0% source/interpretation overlap with the 12-page KT1–KT4 classroom workbooks
 *   - Uses exclusively WEIMAR_SECTION_B (KT1–KT4) + 8 pre-recorded Studio Audio Tours ($0.00 TTS)
 *   - Does NOT modify data/weimar_nazi_germany.json or mock_notebook_1..3
 *   - Pure #000000 monochrome interior, single-layer mirrored margins, borderless 8.5mm ruled lines
 *   - Passes check_overflows.cjs --strict (8/8 Insert + 20/20 Booklet) & < 18 MiB PDF gates
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const sharp = require('sharp');
const { generateQrSvg } = require('./components/render_standard_cover.cjs');
const {
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const {
  cleanEsc,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');
const { WEIMAR_SECTION_B } = require('./components/weimar_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';
const PUBLIC_UNIT_DIR = path.join(ROOT, 'public', 'units', 'weimar_nazi_germany');
const UNIT_DIR = path.join(ROOT, 'units', 'weimar_nazi_germany');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'weimar_nazi_germany.json'), 'utf8'));
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const KT_META = [
  {
    ktId: 'KT1',
    ktNum: 1,
    dateRange: '1918–1929',
    lessonId: 'lesson_1_2',
    insertFront: 1,
    insertBack: 2,
    bookletStart: 2,
    bookletEnd: 5,
    tourB: 'wng_kt1_wb_src_b',
    tourC: 'wng_kt1_wb_src_c',
    reminderB: 'Kapp Putsch Freikorps photograph, Berlin (March 1920) — armed rebels occupying the government quarter.',
    reminderC: 'Hyperinflation photograph, Berlin (Autumn 1923) — children stacking worthless Reichsbank banknotes.',
  },
  {
    ktId: 'KT2',
    ktNum: 2,
    dateRange: '1919–1933',
    lessonId: 'lesson_2_3',
    insertFront: 3,
    insertBack: 4,
    bookletStart: 6,
    bookletEnd: 9,
    tourB: 'wng_kt2_wb_src_b_note',
    tourC: 'wng_kt2_wb_src_c',
    reminderB: 'Brüning’s Fourth Presidential Emergency Decree (Dec 1931) — 9% salary cuts & 12% benefit cuts under Article 48.',
    reminderC: 'SA stormtrooper parade photograph, Berlin-Spandau (1932) — uniformed ranks marching in election formation.',
  },
  {
    ktId: 'KT3',
    ktNum: 3,
    dateRange: '1933–1939',
    lessonId: 'lesson_3_3',
    insertFront: 5,
    insertBack: 6,
    bookletStart: 10,
    bookletEnd: 13,
    tourB: 'wng_kt3_wb_src_b',
    tourC: 'wng_kt3_wb_src_c_note',
    reminderB: 'Volksempfänger VE301 radio photograph (1933) — cheap state-backed receiver reaching over 70% of homes by 1939.',
    reminderC: 'Düsseldorf Gestapo dossier (14 May 1936) — neighbour denunciation leading to protective custody at Esterwegen.',
  },
  {
    ktId: 'KT4',
    ktNum: 4,
    dateRange: '1933–1939',
    lessonId: 'lesson_4_3',
    insertFront: 7,
    insertBack: 8,
    bookletStart: 14,
    bookletEnd: 17,
    tourB: 'wng_kt4_wb_src_b',
    tourC: 'wng_kt4_wb_src_c_note',
    reminderB: 'Official DAF / Strength Through Joy (KdF) report & emblem (Nov 1937) — subsidised cruises & Beauty of Labour.',
    reminderC: 'Underground Sopade factory report (July 1937) — frozen wages, 20–30% deductions & Work Book limits.',
  },
];

const SECTION_B_IMAGES = [
  '/images/kapp_putsch_freikorps.jpg',
  '/images/weimar_hyperinflation_children_cash_1923.jpg',
  '/images/weimar_sa_parade_berlin_1932.jpg',
  '/images/volksempfaenger_radio_1933.jpg',
  '/images/kdf_emblem_symbol_1938.png',
];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanStem(q) {
  return String(q || '')
    .replace(/^(?:Q?\d+(?:\([a-d]\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /\[(\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?)\]/gi,
    '<span style="white-space: nowrap;">[$1]</span>',
  );
}

function sanitizeArchiveText(s) {
  return String(s || '')
    .replace(/\s*\(Accession[^)]*\)/gi, '')
    .replace(/\s*\((?:Shelfmark|Catalogue|Ref)[^)]*\)/gi, '')
    .replace(/\bBA\s*183-[A-Z0-9-]+/gi, 'Bundesarchiv')
    .replace(/\bBA-KOBLENZ\b/gi, 'Bundesarchiv')
    .trim();
}

function stripEditorialGlossFromSource(src) {
  // Strip trailing editorial gloss outside the primary quote (e.g. KT2 Source B "Hunger Chancellor" gloss)
  return String(src.text || '')
    .replace(/\s*Ruling by emergency decree earned Br[üu]ning the nickname\s*[‘'"]The Hunger Chancellor[’'"]\.?\s*$/i, '')
    .trim();
}

function renderQrBadge(url, label = 'AUDIO TOUR', sizeMm = 14.5) {
  const qrSvg = generateQrSvg(url);
  return `
    <div data-qr-url="${esc(url)}" style="width: ${sizeMm + 3}mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 1.5px;">
      <div style="width: ${sizeMm}mm; height: ${sizeMm}mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff; box-sizing: border-box;">
        ${qrSvg}
      </div>
      <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.15px; color: #000000; text-align: center; line-height: 1.14;">
        ${label}
      </div>
    </div>`;
}

async function buildCompressedImageMap(relPaths) {
  const map = {};
  for (const rel of relPaths) {
    const clean = rel.replace(/^\//, '');
    const diskPath = path.join(ROOT, 'public', clean);
    if (!fs.existsSync(diskPath) || !fs.statSync(diskPath).isFile()) {
      throw new Error(`Missing Section B image asset on disk: ${diskPath}`);
    }
    const isPng = rel.toLowerCase().endsWith('.png');
    const buf = isPng
      ? await sharp(diskPath)
          .flatten({ background: '#ffffff' })
          .resize({ width: 700, height: 700, fit: 'inside', withoutEnlargement: true })
          .grayscale()
          .png({ compressionLevel: 9 })
          .toBuffer()
      : await sharp(diskPath)
          .flatten({ background: '#ffffff' })
          .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
          .grayscale()
          .jpeg({ quality: 82, mozjpeg: true })
          .toBuffer();
    map[rel] = `data:${isPng ? 'image/png' : 'image/jpeg'};base64,${buf.toString('base64')}`;
  }
  return map;
}

const BASE_PRINT_CSS = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #e2e8f0;
    color: #000000;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }
  .page {
    width: 210mm;
    height: 297mm;
    margin: 10px auto;
    background: #ffffff;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    box-shadow: 0 2px 12px rgba(15, 23, 42, 0.16);
  }
  .page.loose-sheet {
    padding: 7mm 8mm;
  }
  .page.verso-page {
    padding: 7mm 9mm 7mm 6mm;
  }
  .page.recto-page {
    padding: 7mm 6mm 7mm 9mm;
  }
  .page.cover-page {
    padding: 0;
  }
  .page-body-full {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .interior-monochrome {
    color: #000000;
    background: #ffffff;
  }
  .header-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #000000;
    padding-bottom: 3px;
    margin-bottom: 6px;
    flex-shrink: 0;
    gap: 8px;
  }
  .header-badge {
    background: #000000;
    color: #ffffff;
    padding: 1.8px 6.5px;
    border-radius: 2px;
    font-family: 'Inter', sans-serif;
    font-size: 7.9pt;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.35px;
    white-space: nowrap;
  }
  .header-right {
    font-family: 'Inter', sans-serif;
    font-size: 7.7pt;
    font-weight: 800;
    text-transform: uppercase;
    color: #000000;
    white-space: nowrap;
  }
  .page-footer-strip {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1.0px solid #000000;
    padding-top: 3px;
    margin-top: 4px;
    flex-shrink: 0;
    font-family: 'Inter', sans-serif;
    font-size: 7.0pt;
    color: #000000;
  }
  .footer-page-num {
    font-weight: 900;
    font-size: 7.5pt;
    white-space: nowrap;
  }
  .footer-quip {
    font-weight: 600;
    font-style: italic;
    color: #000000;
  }
  .task-line, .wb-ruled-line {
    height: 8.5mm !important;
    flex: none !important;
    border-bottom: 0.95px solid #000000;
    width: 100%;
    margin: 0;
    box-sizing: border-box;
    background: transparent;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  svg g { opacity: 1 !important; }
  @media print {
    html, body {
      background: #ffffff !important;
    }
    .page {
      margin: 0 !important;
      box-shadow: none !important;
    }
    .page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
  }
  ${getGcseBackCoverCss()}
`;

function renderFooter(pageNum, text, totalPages) {
  const isEven = pageNum % 2 === 0;
  return isEven
    ? `<div class="page-footer-strip">
         <span class="footer-page-num" style="margin-right: 8px;">${pageNum}/${totalPages}</span>
         <span class="footer-quip" style="text-align: right; flex: 1;">${esc(text)}</span>
       </div>`
    : `<div class="page-footer-strip">
         <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px;">${esc(text)}</span>
         <span class="footer-page-num">${pageNum}/${totalPages}</span>
       </div>`;
}

function renderHeaderBar(badgeText, rightText) {
  return `
    <div class="header-bar">
      <span class="header-badge">${badgeText}</span>
      <span class="header-right">${rightText}</span>
    </div>`;
}

// ============================================================================
// DELIVERABLE A: 8-PAGE LOOSE SOURCE & INTERPRETATION INSERT (4 × 2p DUPLEX)
// ============================================================================
function renderLooseSourcePanel(src, meta, imgMap, tourId, qrLabel) {
  const tourUrl = `${HUB_BASE}/?unit=weimar_nazi_germany&lesson=${meta.lessonId}&tour=${tourId}`;
  const hasImage = Boolean(src.image && imgMap[src.image]);
  const isEmblemAndQuote = meta.ktId === 'KT4' && src.tag === 'SOURCE B';
  const isPhotoOnly = hasImage && !isEmblemAndQuote;

  const topMeta = `
    <div style="flex-shrink: 0;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5px solid #000000; padding-bottom: 2px; margin-bottom: 3px;">
        <strong style="font-family: 'Inter', sans-serif; font-size: 9.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; color: #000000;">${esc(src.tag)}</strong>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; color: #000000;">Edexcel 1HI0/31</span>
      </div>
      <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-style: italic; line-height: 1.24; color: #000000;">
        ${esc(sanitizeArchiveText(src.provenance))}
      </div>
    </div>`;

  let centreHtml = '';
  if (isPhotoOnly) {
    // Centred photograph with wide white pen-annotation margins & ZERO explanatory background paragraph
    centreHtml = `
      <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 24mm;">
        <img src="${imgMap[src.image]}" alt="${esc(src.heading)}" style="max-width: 82mm; max-height: 56mm; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.1); display: block; margin: 0 auto; border: none;" />
      </div>`;
  } else if (isEmblemAndQuote) {
    // KT4 Source B: compact monochrome KdF emblem + brief primary quote, centred with generous pen margins
    const cleanQuote = stripEditorialGlossFromSource(src);
    centreHtml = `
      <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 0;">
        <div style="width: 126mm; max-width: 126mm; border: 1.2px solid #000000; border-top: 2.5px solid #000000; padding: 9px 13px; background: #ffffff;">
          <img src="${imgMap[src.image]}" alt="${esc(src.heading)}" style="max-height: 24mm; max-width: 34mm; width: auto; height: auto; object-fit: contain; display: block; margin: 0 auto 6px; border: none;" />
          <div style="font-family: 'Lora', Georgia, serif; font-size: 9.4pt; line-height: 1.42; color: #000000; text-align: left;">
            ${cleanQuote}
          </div>
        </div>
      </div>`;
  } else {
    // Text-only primary extract centred at 126mm (~34mm clean white annotation margin each side)
    const cleanQuote = stripEditorialGlossFromSource(src);
    centreHtml = `
      <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 0;">
        <div style="width: 126mm; max-width: 126mm; border: 1.2px solid #000000; border-top: 2.5px solid #000000; padding: 10px 14px; background: #ffffff;">
          <div style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.44; color: #000000;">
            ${cleanQuote}
          </div>
        </div>
      </div>`;
  }

  return `
    <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 7px 0;">
      ${topMeta}
      ${centreHtml}
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0;">
        ${renderQrBadge(tourUrl, qrLabel, 14.5)}
      </div>
    </div>`;
}

function buildSourcesInsertHtml(imgMap) {
  const totalPages = 8;
  const pagesHtml = [];

  for (const meta of KT_META) {
    const sb = WEIMAR_SECTION_B[meta.ktId];
    if (!sb) throw new Error(`Missing WEIMAR_SECTION_B.${meta.ktId}`);

    // FRONT (Odd page): Sources B & C Annotation Sheet
    pagesHtml.push(`
  <div class="page loose-sheet interior-monochrome" id="page-${meta.insertFront}">
    <div class="page-body-full">
      ${renderHeaderBar(
        `SECTION B LOOSE INSERT &bull; KEY TOPIC ${meta.ktNum}`,
        `Sources B &amp; C &bull; Use Beside Answer Booklet pp. ${meta.bookletStart}&ndash;${meta.bookletEnd}`,
      )}
      <div style="flex-shrink: 0; margin-bottom: 5px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 4px;">
          3(a) ${formatMarksNowrap(esc(cleanStem(sb.q3a.stem)) + ' [8 marks]')}
        </div>
        <div style="border-top: 1.1px solid #000000; border-bottom: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 8px; font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.26; color: #000000;">
          Lay this loose sheet beside your Answer Booklet. <strong>Annotate directly around Sources B and C</strong> with arrows and pen notes before answering Question 3(a).
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${renderLooseSourcePanel(sb.sourceB, meta, imgMap, meta.tourB, 'SOURCE B<br>AUDIO TOUR')}
        <div style="border-top: 1.8px solid #000000; flex-shrink: 0;"></div>
        ${renderLooseSourcePanel(sb.sourceC, meta, imgMap, meta.tourC, 'SOURCE C<br>AUDIO TOUR')}
      </div>

      ${renderFooter(
        meta.insertFront,
        `Key Topic ${meta.ktNum} (${meta.dateRange}) • Loose Source Sheet • Pair with Answer Booklet pp. ${meta.bookletStart}–${meta.bookletEnd} • HistoryStep`,
        totalPages,
      )}
    </div>
  </div>`);

    // BACK (Even page): Interpretations 1 & 2 Annotation Sheet
    const maxLen = Math.max(sb.interp1.text.length, sb.interp2.text.length);
    const interpFontPt = maxLen > 620 ? '9.15pt' : maxLen > 570 ? '9.35pt' : '9.55pt';
    const interpLineH = maxLen > 620 ? '1.36' : '1.40';

    pagesHtml.push(`
  <div class="page loose-sheet interior-monochrome" id="page-${meta.insertBack}">
    <div class="page-body-full">
      ${renderHeaderBar(
        `SECTION B LOOSE INSERT &bull; KEY TOPIC ${meta.ktNum}`,
        `Interpretations 1 &amp; 2 &bull; Use for Q3(b), Q3(c) &amp; Q3(d)`,
      )}
      <div style="flex-shrink: 0; margin-bottom: 4px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.8pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          Enquiry Focus: Differing Views on ${esc(sb.enquiryTopic.replace(/^The\s+/, 'the '))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.24; color: #000000; border-bottom: 1.1px solid #000000; padding-bottom: 4px;">
          Annotate all around both centred interpretations below with arrows and pen notes, then lay this sheet flat beside <strong>Answer Booklet pp. ${meta.bookletStart + 1}&ndash;${meta.bookletEnd}</strong> to answer Q3(b), Q3(c) and Q3(d).
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 0;">
          <div style="width: 120mm; max-width: 120mm; border: 1.2px solid #000000; border-top: 2.5px solid #000000; padding: 7px 11px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 9.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000; margin-bottom: 1.5px;">${esc(sb.interp1.tag)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 4.5px;">${esc(sb.interp1.author)}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: ${interpFontPt}; line-height: ${interpLineH}; color: #000000;">${sb.interp1.text}</div>
          </div>
        </div>

        <div style="border-top: 1.8px solid #000000; flex-shrink: 0;"></div>

        <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 6px 0;">
          <div style="width: 120mm; max-width: 120mm; border: 1.2px solid #000000; border-top: 2.5px solid #000000; padding: 7px 11px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 9.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000; margin-bottom: 1.5px;">${esc(sb.interp2.tag)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 4.5px;">${esc(sb.interp2.author)}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: ${interpFontPt}; line-height: ${interpLineH}; color: #000000;">${sb.interp2.text}</div>
          </div>
        </div>
      </div>

      <div style="flex-shrink: 0; border-top: 1.8px solid #000000; padding-top: 5px; margin-bottom: 2px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3px;">
          Quick Source Reminder for Q3(c) &bull; Full Annotated Sources B &amp; C on Reverse (Page ${meta.insertFront})
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.28; color: #000000;">
          <div style="border-left: 3px solid #000000; padding-left: 7px;">
            <strong>Source B:</strong> ${esc(meta.reminderB)}
          </div>
          <div style="border-left: 3px solid #000000; padding-left: 7px;">
            <strong>Source C:</strong> ${esc(meta.reminderC)}
          </div>
        </div>
      </div>

      ${renderFooter(
        meta.insertBack,
        `Key Topic ${meta.ktNum} (${meta.dateRange}) • Loose Interpretations Sheet • Cut or Print Duplex on A4 • HistoryStep`,
        totalPages,
      )}
    </div>
  </div>`);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Weimar &amp; Nazi Germany — Paper 3 Section B Loose Source &amp; Interpretation Insert (8p, 1HI0/31)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  <style>${BASE_PRINT_CSS}</style>
</head>
<body>
${pagesHtml.join('\n')}
</body>
</html>`;
}

// ============================================================================
// DELIVERABLE B: 20-PAGE SECTION B ASSESSMENT ANSWER BOOKLET (5 × A3 SHEETS)
// ============================================================================
async function buildCoverImageDataUri(relPath) {
  const diskPath = path.join(ROOT, 'public', relPath.replace(/^\//, ''));
  if (!fs.existsSync(diskPath) || !fs.statSync(diskPath).isFile()) {
    throw new Error(`Missing Weimar Section B cover image on disk: ${diskPath}`);
  }
  const buf = await sharp(diskPath)
    .flatten({ background: '#ffffff' })
    .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

function renderAssessmentFrontCover(coverImgDataUri) {
  const hubQr = generateQrSvg(`${HUB_BASE}/?unit=weimar_nazi_germany`);
  const suiteRows = KT_META.map((m) => {
    const sb = WEIMAR_SECTION_B[m.ktId];
    return `
      <tr style="border-bottom: 0.9px solid #cbd5e1;">
        <td style="padding: 6px 7px; border-right: 1px solid #cbd5e1; font-weight: 900; white-space: nowrap;">${m.ktId} (${m.dateRange})</td>
        <td style="padding: 6px 7px; border-right: 1px solid #cbd5e1; line-height: 1.26;">${esc(sb.enquiryTopic)}</td>
        <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; text-align: center; font-weight: 800; white-space: nowrap;">pp. ${m.bookletStart}&ndash;${m.bookletEnd}</td>
        <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; text-align: center; font-weight: 800; white-space: nowrap;">pp. ${m.insertFront}&ndash;${m.insertBack}</td>
        <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; text-align: right; font-weight: 900; white-space: nowrap;">&nbsp;&nbsp; / 36</td>
        <td style="padding: 6px 6px;">&nbsp;</td>
      </tr>`;
  }).join('');

  return `
  <div class="page page-container recto-page" id="page-1" style="padding: 7mm 7mm 6mm 9mm !important; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 5px;">

      <!-- 1. Clean Top Brand Rule -->
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.8px solid #0f284e; padding-bottom: 2px; flex-shrink: 0;" data-department-name="The History Department">
        <div style="font-family: 'Inter', sans-serif; display: flex; align-items: baseline; gap: 6px;">
          <span class="school-brand-target" style="font-size: 9.0pt; font-weight: 900; letter-spacing: 1.4px; text-transform: uppercase; color: #0f284e;">The History Department</span>
          <span style="color: #94a3b8; font-weight: 700;">&bull;</span>
          <span style="font-size: 8.2pt; font-weight: 800; letter-spacing: 1.0px; text-transform: uppercase; color: #334155;">HistoryStep</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 800; letter-spacing: 0.25px; text-transform: uppercase; color: #0f172a; white-space: nowrap;">
          For Edexcel GCSE (1HI0/31) &bull; Paper 3: Modern Depth Study
        </span>
      </div>

      <!-- 2. Pupil Name / Class / Teacher Underlines -->
      <div style="display: grid; grid-template-columns: 2.1fr 1fr 1.3fr; gap: 14px; font-family: 'Inter', sans-serif; font-size: 7.9pt; padding: 2px 0 3px; border-bottom: 1px solid #cbd5e1; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Name:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Class:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Teacher:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
      </div>

      <!-- 3. Airy Title Block (No Dark Box) -->
      <div style="text-align: center; padding: 3px 0 2px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; letter-spacing: 0.9px; text-transform: uppercase; color: #991b1b; margin-bottom: 2px;">
          Companion Exam Practice &amp; Assessment Pack &bull; Paper 3 Section B &bull; 144 Marks &bull; 20 Pages
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 19.2pt; font-weight: 900; line-height: 1.08; color: #0f172a; margin: 0;">
          Weimar &amp; Nazi Germany, 1918&ndash;1939
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.8pt; font-style: italic; color: #334155; margin-top: 2px;">
          KT1&ndash;KT4 Unseen Section B Suites (Q3a&ndash;d) &bull; Paired with the 8-Page Loose Source &amp; Interpretation Insert
        </div>
      </div>

      <!-- 4. Snug Uncropped Archival Image + Plain Overview -->
      <div style="display: grid; grid-template-columns: 84mm 1fr; gap: 12px; align-items: center; border-top: 1.4px solid #0f284e; border-bottom: 1.4px solid #0f284e; padding: 6px 0; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column; align-items: center;">
          <div style="display: inline-flex; padding: 1.5mm; border: 1px solid #cbd5e1; background: #ffffff;">
            <img src="${coverImgDataUri}" alt="Philipp Scheidemann proclaims the German Republic from a Reichstag window above crowds in Berlin on 9 November 1918" style="width: auto; height: auto; max-width: 78mm; max-height: 54mm; object-fit: contain; border: 0.8px solid #0f172a; display: block;" />
          </div>
          <div style="margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #475569; text-align: center; line-height: 1.18;">
            Philipp Scheidemann Proclaims the German Republic, 9 Nov 1918 &bull; Bundesarchiv
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: center; gap: 5px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e;">Exam Practice &amp; Assessment Booklet</div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.0pt; font-weight: 900; color: #0f172a; line-height: 1.15;">
            Separate From Lesson Workbooks
          </div>
          <p style="font-family: 'Lora', Georgia, serif; font-size: 9.5pt; line-height: 1.38; color: #0f172a; margin: 0;">
            Use this booklet alongside your four 12-page Skills-First Pupil Workbooks for independent homework, exam practice, or timed closed-book Section B assessments.
          </p>
          <p style="font-family: 'Lora', Georgia, serif; font-size: 9.5pt; line-height: 1.38; color: #0f172a; margin: 0;">
            <strong>Zero overlap</strong> with lesson practice. Lay the matching 2-page <strong>Loose Insert</strong> flat beside this booklet for zero page flipping.
          </p>
        </div>
      </div>

      <!-- 5. Paper 3 Section B Exam Guide Strip -->
      <div style="flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; padding: 2.5px 8px; display: flex; justify-content: space-between;">
          <span>Paper 3 Section B Exam Guide &bull; 32 Marks + 4 SPaG &bull; 50 Mins</span>
          <span>For Edexcel 1HI0/31</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); border: 1.1px solid #0f284e; border-top: none; background: #ffffff;">
          <div style="padding: 4px 6px; border-right: 1px solid #cbd5e1; border-top: 2.5px solid #b45309;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.6pt; color: #0f172a; text-transform: uppercase;">Q3(a) &bull; Utility</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #92400e;">8m &bull; 15m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; line-height: 1.18;">Evaluate Sources B &amp; C on content, provenance &amp; context.</div>
          </div>
          <div style="padding: 4px 6px; border-right: 1px solid #cbd5e1; border-top: 2.5px solid #0284c7;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.6pt; color: #0f172a; text-transform: uppercase;">Q3(b) &bull; Differ</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #0369a1;">4m &bull; 5m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; line-height: 1.18;">Main clash of view + exact quote from each extract.</div>
          </div>
          <div style="padding: 4px 6px; border-right: 1px solid #cbd5e1; border-top: 2.5px solid #0f766e;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.6pt; color: #0f172a; text-transform: uppercase;">Q3(c) &bull; Why?</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #0f766e;">4m &bull; 5m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; line-height: 1.18;">Link contrasting weight of Sources B &amp; C to views.</div>
          </div>
          <div style="padding: 4px 6px; border-top: 2.5px solid #b91c1c;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.6pt; color: #0f172a; text-transform: uppercase;">Q3(d) &bull; Agree?</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #b91c1c;">16+4 &bull; 25m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; line-height: 1.18;">Weigh both views with context + sustained verdict.</div>
          </div>
        </div>
      </div>

      <!-- 6. Assessment Schedule & Loose Insert Map -->
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f172a; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; padding: 3.5px 9px; display: flex; justify-content: space-between;">
          <span>Section B Practice &amp; Assessment Schedule &amp; Loose Insert Map</span>
          <span>Total Available: 144 Marks</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; border: 1.3px solid #0f172a; border-top: none; font-size: 8.3pt; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.1px solid #0f172a; text-transform: uppercase; font-size: 7.5pt;">
              <th style="text-align: left; padding: 5px 7px; border-right: 1px solid #cbd5e1; width: 28mm;">Key Topic</th>
              <th style="text-align: left; padding: 5px 7px; border-right: 1px solid #cbd5e1;">Unified Section B Enquiry Focus</th>
              <th style="text-align: center; padding: 5px 6px; border-right: 1px solid #cbd5e1; width: 19mm;">Booklet</th>
              <th style="text-align: center; padding: 5px 6px; border-right: 1px solid #cbd5e1; width: 19mm;">Insert</th>
              <th style="text-align: center; padding: 5px 6px; border-right: 1px solid #cbd5e1; width: 18mm;">Score</th>
              <th style="text-align: left; padding: 5px 6px; width: 22mm;">Date Sat</th>
            </tr>
          </thead>
          <tbody>
            ${suiteRows}
            <tr style="background: #f8fafc;">
              <td style="padding: 6px 7px; border-right: 1px solid #cbd5e1; font-weight: 800; white-space: nowrap;">Extra Space</td>
              <td style="padding: 6px 7px; border-right: 1px solid #cbd5e1;">Additional Exam Continuation &amp; Redrafting Lines</td>
              <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; text-align: center; font-weight: 800; white-space: nowrap;">pp. 18&ndash;19</td>
              <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; text-align: center;">&mdash;</td>
              <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; text-align: center;">&mdash;</td>
              <td style="padding: 6px 6px;">&nbsp;</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 7. Compact Bottom Hub QR Strip -->
      <div style="border-top: 1.2px solid #cbd5e1; padding-top: 4px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; line-height: 1.32; color: #334155;">
          <strong style="color: #0f172a;">HistoryStep Independent Curriculum Press</strong> &bull; <code>historystep.co.uk</code><br>
          All 8 Source B &amp; C Q3(a) Audio Tours live on the Digital Hub (scan QR badges on the Loose Insert). Saddle-stitch A3 booklet: 5 sheets, 20 pages.
        </div>
        <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
          <div style="width: 13.5mm; height: 13.5mm; border: 1.1px solid #0f172a; padding: 1px; background: #ffffff;">${hubQr}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; color: #0f172a; line-height: 1.18; text-transform: uppercase;">Digital<br>Hub</div>
        </div>
      </div>

      ${renderFooter(1, 'Weimar & Nazi Germany (1918–1939) • Exam Practice & Assessment Pack', 20)}
    </div>
  </div>`;
}

function renderAssessmentBackCover() {
  const hubQr = generateQrSvg(`${HUB_BASE}/?unit=weimar_nazi_germany`);
  const ledgerRows = KT_META.map(
    (m) => `
      <tr>
        <td style="padding: 7px 8px; border-top: 1px solid #000000; border-right: 1px solid #000000; font-weight: 900;">${m.ktId} (${m.dateRange})</td>
        <td style="padding: 7px 8px; border-top: 1px solid #000000; border-right: 1px solid #000000; text-align: center;">&nbsp;&nbsp;&nbsp; / 8</td>
        <td style="padding: 7px 8px; border-top: 1px solid #000000; border-right: 1px solid #000000; text-align: center;">&nbsp;&nbsp;&nbsp; / 4</td>
        <td style="padding: 7px 8px; border-top: 1px solid #000000; border-right: 1px solid #000000; text-align: center;">&nbsp;&nbsp;&nbsp; / 4</td>
        <td style="padding: 7px 8px; border-top: 1px solid #000000; border-right: 1px solid #000000; text-align: center;">&nbsp;&nbsp;&nbsp; / 16</td>
        <td style="padding: 7px 8px; border-top: 1px solid #000000; border-right: 1px solid #000000; text-align: center;">&nbsp;&nbsp;&nbsp; / 4</td>
        <td style="padding: 7px 8px; border-top: 1px solid #000000; text-align: center; font-weight: 900;">&nbsp;&nbsp;&nbsp;&nbsp; / 36</td>
      </tr>`,
  ).join('');

  return `
  <div class="page recto-page interior-monochrome" id="page-20" data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column;">
      <div style="flex-shrink: 0;">
        <div style="border-bottom: 3px solid #0f172a; padding-bottom: 6px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; color: #b45309;">
              Pearson Edexcel 1HI0/31 &bull; Outside Back Cover
            </div>
            <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 19pt; font-weight: 900; margin: 2px 0 0; color: #0f172a;">
              Section B Exam Practice &amp; Assessment Record
            </h2>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 800; color: #0f172a; white-space: nowrap;">
            <span class="school-brand-target">The History Department</span>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; border: 1.5px solid #000000; font-family: 'Inter', sans-serif; font-size: 9.0pt; margin-bottom: 13px;">
          <thead>
            <tr style="background: #0f172a; color: #ffffff;">
              <th style="padding: 8px 9px; text-align: left; border-right: 1px solid #475569;">Assessment Suite</th>
              <th style="padding: 8px 9px; text-align: center; border-right: 1px solid #475569;">Q3(a)</th>
              <th style="padding: 8px 9px; text-align: center; border-right: 1px solid #475569;">Q3(b)</th>
              <th style="padding: 8px 9px; text-align: center; border-right: 1px solid #475569;">Q3(c)</th>
              <th style="padding: 8px 9px; text-align: center; border-right: 1px solid #475569;">Q3(d)</th>
              <th style="padding: 8px 9px; text-align: center; border-right: 1px solid #475569;">SPaG</th>
              <th style="padding: 8px 9px; text-align: center;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${ledgerRows}
            <tr style="background: #f8fafc;">
              <td style="padding: 8px 9px; border-top: 1.6px solid #000000; border-right: 1px solid #000000; font-weight: 900;" colspan="6">Overall Course Section B Total (Optional Cumulative Check)</td>
              <td style="padding: 8px 9px; border-top: 1.6px solid #000000; text-align: center; font-weight: 900;">&nbsp;&nbsp;&nbsp;&nbsp; / 144</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #000000; padding: 11px 13px; margin-bottom: 13px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.2px solid #000000; padding-bottom: 4px; margin-bottom: 7px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 9.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.04em;">
            Teacher Feedback &amp; DIRT Action Plan
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 700;">Date: ______________</span>
        </div>
        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
          <div style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 800; margin-top: 2px; flex-shrink: 0;">Strengths / What Went Well:</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 26mm; display: flex; flex-direction: column;"></div>
        </div>
        <div style="flex: 1.15; min-height: 0; display: flex; flex-direction: column; margin-top: 8px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 800; flex-shrink: 0;">Priority Target / Next Step:</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 30mm; display: flex; flex-direction: column;"></div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-top: 9px; font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 800; flex-shrink: 0;">
          <span>DIRT Redraft Completed: &nbsp;[ &nbsp; ] Yes &nbsp;&nbsp; [ &nbsp; ] In Progress</span>
          <span>Signed: _________________________</span>
        </div>
      </div>

      <div style="flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; color: #0f172a; margin-bottom: 6px;">
          Paper 3 Section B Assessment Quick-Guide (32 Marks + 4 SPaG)
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-bottom: 12px;">
          <div style="border: 1.2px solid #000000; border-top: 3.5px solid #000000; padding: 8px 10px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">Q3(a) Utility &bull; 8m</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.34;">
              Evaluate <strong>Source B</strong> and <strong>Source C</strong> separately: Content + 1 specific Provenance point (Nature, Origin or Purpose) + Contextual Knowledge. Never compare sources or add a conclusion.
            </div>
          </div>
          <div style="border: 1.2px solid #000000; border-top: 3.5px solid #000000; padding: 8px 10px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">Q3(b&ndash;c) Views &amp; Proof &bull; 4+4m</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.34;">
              <strong>3(b):</strong> State ONE clear difference in overall view and quote both extracts (zero provenance). <strong>3(c):</strong> Match contrasting sources (B vs C) to each interpretation to explain why views differ.
            </div>
          </div>
          <div style="border: 1.2px solid #000000; border-top: 3.5px solid #000000; padding: 8px 10px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">Q3(d) Verdict &bull; 16m + 4 SPaG</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.34;">
              Set clear criteria, evaluate <strong>both</strong> interpretations with precise own knowledge, comment on how each historian conveys their view, and deliver a sustained, justified verdict.
            </div>
          </div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 8px 11px; display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 7px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.38;">
            <strong>Revise with HistoryStep Online:</strong> Scan to access interactive source audio tours, Exam Trainer model answers, retrieval quizzes, and flashcards across all four Key Topics.<br>
            <span style="font-weight: 700;">historystep.co.uk/?unit=weimar_nazi_germany</span>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0;">
            <div style="width: 17mm; height: 17mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${hubQr}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; line-height: 1.2;">Full<br>Hub</div>
          </div>
        </div>

        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #334155; text-align: center; line-height: 1.32; margin-bottom: 4px;">
          Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. HistoryStep is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited.
        </div>
        ${renderFooter(20, 'Weimar & Nazi Germany • Paper 3 Section B Exam Practice & Assessment Pack Complete • HistoryStep', 20)}
      </div>
    </div>
  </div>`;
}

function buildAssessmentBookletHtml(coverImgDataUri) {
  const totalPages = 20;
  const pagesHtml = [renderAssessmentFrontCover(coverImgDataUri)];

  for (const meta of KT_META) {
    const sb = WEIMAR_SECTION_B[meta.ktId];
    const p0 = meta.bookletStart;
    const p1 = p0 + 1;
    const p2 = p0 + 2;
    const p3 = p0 + 3;

    // Page +0 (Verso): Q3(a) Source Utility [8m]
    pagesHtml.push(`
  <div class="page verso-page interior-monochrome" id="page-${p0}">
    <div class="page-body-full">
      ${renderHeaderBar(`KEY TOPIC ${meta.ktNum} &bull; QUESTION 3(a) &bull; SOURCE UTILITY`, '8 Marks &bull; 12&ndash;15 Mins')}
      <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase;">Use your Loose Insert &bull; Page ${meta.insertFront} (Sources B &amp; C)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.1pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 4px;">
          3(a) ${formatMarksNowrap(esc(cleanStem(sb.q3a.stem)) + ' [8 marks]')}
        </div>
        <div style="border-top: 1.1px solid #000000; border-bottom: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 8px; font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.26; color: #000000;">
          Evaluate <strong>Source B</strong> and <strong>Source C</strong> separately using your Loose Insert (p. ${meta.insertFront}): integrate <strong>Content + 1 specific Provenance point (Nature, Origin, or Purpose) + Contextual Knowledge.</strong> Do not compare sources or add an overall conclusion. <em>(Extra lines pp. 18&ndash;19.)</em>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      ${renderFooter(p0, `KT${meta.ktNum} Assessment Suite • Q3(a) Source Utility (8m) • Keep Insert p. ${meta.insertFront} Beside Booklet`, totalPages)}
    </div>
  </div>`);

    // Page +1 (Recto): Q3(b) [4m] + Q3(c) [4m]
    pagesHtml.push(`
  <div class="page recto-page interior-monochrome" id="page-${p1}">
    <div class="page-body-full">
      ${renderHeaderBar(`KEY TOPIC ${meta.ktNum} &bull; QUESTIONS 3(b) &amp; 3(c) &bull; INTERPRETATIONS (AO4)`, '4 + 4 Marks &bull; 10 Mins')}

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase;">Question 3(b) &bull; Main Difference (4 Marks &bull; 5 Mins) &bull; Insert p. ${meta.insertBack}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.85pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 3px; flex-shrink: 0;">
          3(b) ${formatMarksNowrap(esc(cleanStem(sb.q3b.stem)) + ' [4 marks]')}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.24; color: #000000; border-top: 0.9px solid #000000; border-bottom: 0.9px solid #000000; padding: 2.5px 0; margin-bottom: 3px; flex-shrink: 0;">
          <strong>AO4 Rule:</strong> State ONE main difference in overall argument, then back BOTH interpretations with brief exact quotes. Zero provenance or own knowledge.
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border-top: 1.8px solid #000000; margin: 7px 0; flex-shrink: 0;"></div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase;">Question 3(c) &bull; Why Views Differ (4 Marks &bull; 5 Mins) &bull; Insert p. ${meta.insertBack}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.85pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 3px; flex-shrink: 0;">
          3(c) ${formatMarksNowrap(esc(cleanStem(sb.q3c.stem)) + ' [4 marks]')}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.24; color: #000000; border-top: 0.9px solid #000000; border-bottom: 0.9px solid #000000; padding: 2.5px 0; margin-bottom: 3px; flex-shrink: 0;">
          <strong>Link Sources to Interpretations:</strong> Match contrasting Sources B &amp; C (Insert p. ${meta.insertFront} / reminder p. ${meta.insertBack}) to Interpretations 1 &amp; 2 with brief quotes. Never guess author bias.
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderFooter(p1, `KT${meta.ktNum} Assessment Suite • Q3(b) & Q3(c) Interpretations (4+4m) • Insert p. ${meta.insertBack}`, totalPages)}
    </div>
  </div>`);

    // Page +2 (Verso): Q3(d) Evaluative Essay (1 of 2)
    pagesHtml.push(`
  <div class="page verso-page interior-monochrome" id="page-${p2}">
    <div class="page-body-full">
      ${renderHeaderBar(`KEY TOPIC ${meta.ktNum} &bull; QUESTION 3(d) &bull; EVALUATIVE ESSAY (1 OF 2)`, '16 Marks + 4 SPaG &bull; 25 Mins')}
      <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 4px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.1pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 4px;">
          3(d) ${formatMarksNowrap(esc(cleanStem(sb.q3d.stem)) + ' [16 marks + 4 SPaG]')}
        </div>
        <div style="border-top: 1.1px solid #000000; border-bottom: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 8px; font-family: 'Inter', sans-serif; font-size: 8.35pt; line-height: 1.26; color: #000000; margin-bottom: 6px;">
          Use your Loose Insert (p. ${meta.insertBack}). Evaluate <strong>BOTH Interpretation 2 and Interpretation 1</strong> with precise contextual knowledge, note <strong>how each historian conveys their view</strong>, and sustain a justified verdict.
        </div>

        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000; margin-bottom: 6px;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 7px; border-right: 1px solid #000000;">Support Interp 2</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 7px; border-right: 1px solid #000000;">Evaluate Interp 1</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 7px;">My Criteria &amp; Verdict</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="height: 24mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
              <td style="height: 24mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
              <td style="height: 24mm; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
            </tr>
          </tbody>
        </table>

        <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 800; color: #000000;">
          Begin your essay below (continues on facing page &bull; extra lines pp. 18&ndash;19):
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      ${renderFooter(p2, `KT${meta.ktNum} Assessment Suite • Q3(d) Planning & Essay (1 of 2) • Insert p. ${meta.insertBack}`, totalPages)}
    </div>
  </div>`);

    // Page +3 (Recto): Q3(d) Continued & Final Verdict (2 of 2)
    pagesHtml.push(`
  <div class="page recto-page interior-monochrome" id="page-${p3}">
    <div class="page-body-full">
      ${renderHeaderBar(`KEY TOPIC ${meta.ktNum} &bull; QUESTION 3(d) CONTINUED &amp; FINAL VERDICT (2 OF 2)`, 'AO4: &nbsp;&nbsp;&nbsp;/ 16 &nbsp;|&nbsp; SPaG: &nbsp;&nbsp;/ 4 &nbsp;|&nbsp; Total: &nbsp;&nbsp;&nbsp;/ 20')}
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 5px;"></div>
      <div style="border: 1.3px solid #000000; border-radius: 2px; padding: 5.5px 9px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; gap: 10px; font-family: 'Inter', sans-serif; font-size: 8.0pt; flex-shrink: 0;">
        <div style="display: flex; gap: 9px; flex-wrap: wrap; align-items: center;">
          <strong>Level 4 Check:</strong>
          <span>[ &nbsp; ] Criteria Stated</span>
          <span>[ &nbsp; ] Both Ints &amp; How Conveyed</span>
          <span>[ &nbsp; ] Contextual Proof</span>
          <span>[ &nbsp; ] Sustained Verdict</span>
        </div>
        <div style="white-space: nowrap; font-weight: 900;">
          Suite Total: &nbsp;&nbsp;&nbsp; / 36
        </div>
      </div>
      ${renderFooter(p3, `KT${meta.ktNum} Assessment Suite Complete • Record Marks on Back Cover Ledger (p. 20)`, totalPages)}
    </div>
  </div>`);
  }

  // Pages 18–19: Additional Exam Continuation & Redrafting Lines
  for (const extraP of [18, 19]) {
    const cls = extraP % 2 === 0 ? 'verso-page' : 'recto-page';
    pagesHtml.push(`
  <div class="page ${cls} interior-monochrome" id="page-${extraP}">
    <div class="page-body-full">
      ${renderHeaderBar('EXAM PRACTICE &amp; ASSESSMENT PACK &bull; CONTINUATION &amp; REDRAFTING', 'KT / Q: ___________')}
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      ${renderFooter(extraP, 'Label Key Topic and Question Number clearly (e.g. KT2 Q3d) • Additional Exam Continuation Lines • HistoryStep', totalPages)}
    </div>
  </div>`);
  }

  // Page 20: Outside Back Cover
  pagesHtml.push(renderAssessmentBackCover());

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Weimar &amp; Nazi Germany — Paper 3 Section B Exam Practice &amp; Assessment Pack (20p, 1HI0/31)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  <style>${BASE_PRINT_CSS}</style>
</head>
<body>
${pagesHtml.join('\n')}
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('.page').forEach(function (pg) {
        var step1 = pg.querySelector('[data-v3-step1]');
        var lineBoxes = pg.querySelectorAll('[data-auto-lines]');
        if (step1 && !step1.dataset.baseMarginSaved) {
          step1.dataset.baseMarginBottom = String(parseFloat(window.getComputedStyle(step1).marginBottom) || 4);
          step1.dataset.baseMarginSaved = '1';
        }
        if (step1) {
          step1.style.marginBottom = step1.dataset.baseMarginBottom + 'px';
        }
        if (step1 && lineBoxes.length > 0) {
          var lineHPx0 = parseFloat(lineBoxes[0].dataset.lineHeight || '8.5') * (96 / 25.4);
          var totalRem = 0;
          lineBoxes.forEach(function (lb) {
            var h = lb.clientHeight;
            totalRem += Math.max(0, h - Math.floor(h / lineHPx0) * lineHPx0);
          });
          if (totalRem > 14) {
            var addPx = Math.min(22, Math.max(0, Math.ceil(totalRem - 10)));
            step1.style.marginBottom = (parseFloat(step1.dataset.baseMarginBottom) + addPx) + 'px';
          }
        }
      });

      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var rows = [];
        for (var i = 0; i < count; i++) {
          rows.push('<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none;"></div>');
        }
        el.innerHTML = rows.join('');
      });
    }
    ${getGcseBackCoverCustomizerScript()}
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(autoFillWritingLines);
    }
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;
}

// ============================================================================
// DELIVERABLE C: COMPANION TEACHER MARK SCHEME & GRADE 9 WAGOLLS
// ============================================================================
function buildMarkSchemeHtml() {
  const escM = cleanEsc;
  const formatProse = (text, mode = 'short') => formatSpacedModelHtml(text, '#047857', mode);

  const sections = KT_META.map((meta, idx) => {
    const sb = WEIMAR_SECTION_B[meta.ktId];
    const capLesson = LESSON_MAP[meta.lessonId];
    if (!capLesson) throw new Error(`Missing lesson ${meta.lessonId}`);
    const qs = (capLesson.exam_practice && capLesson.exam_practice.questions) || [];

    // First utility_8m is the reserved Section B suite (matches WEIMAR_SECTION_B source IDs)
    const q3a = qs.find((q) => q.type === 'utility_8m') || {};
    const q3b = qs.find((q) => q.type === 'interp_diff_4m') || {};
    const q3c = qs.find((q) => q.type === 'interp_why_4m') || {};
    const q3d = qs.find((q) => q.type === 'verdict_16m') || {};

    if (!q3a.sources || q3a.sources[0]?.id !== sb.sourceB.id) {
      throw new Error(`Section B Source B mismatch on ${meta.ktId} (${meta.lessonId})`);
    }

    const tourBUrl = `${HUB_BASE}/?unit=weimar_nazi_germany&lesson=${meta.lessonId}&tour=${meta.tourB}`;
    const tourCUrl = `${HUB_BASE}/?unit=weimar_nazi_germany&lesson=${meta.lessonId}&tour=${meta.tourC}`;

    return `
    <div class="q-card ${idx > 0 ? 'break-page' : ''}" style="border-color: #0f284e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f284e;">Loose Insert pp. ${meta.insertFront}&ndash;${meta.insertBack} &bull; Answer Booklet pp. ${meta.bookletStart}&ndash;${meta.bookletEnd}</span>
        <span class="spec-pill">Key Topic ${meta.ktNum} (${meta.dateRange}) &bull; Digital Lesson: ${escM(meta.lessonId)}</span>
      </div>
      <div class="q-title">Key Topic ${meta.ktNum}: ${escM(sb.title)} &mdash; Section B Mark Scheme (32 Marks + 4 SPaG)</div>
      <div style="font-size: 0.85rem; color: #334155; margin-bottom: 10px; line-height: 1.45;">
        <strong>Unified Enquiry Focus:</strong> ${escM(sb.enquiryTopic)}<br>
        <strong>Studio Audio Tours (0% Overlap with 12p Workbook):</strong>
        <a href="${escM(tourBUrl)}" target="_blank" style="color: #047857; font-weight: 700;">Source B Tour (${escM(meta.tourB)})</a>
        &nbsp;&bull;&nbsp;
        <a href="${escM(tourCUrl)}" target="_blank" style="color: #047857; font-weight: 700;">Source C Tour (${escM(meta.tourC)})</a>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Insert p. ${meta.insertFront} / Booklet p. ${meta.bookletStart} &bull; Question 3(a): Source Utility (Sources B &amp; C)</span>
          <span class="tariff-chip">8 Marks (AO3 Source Evaluation)</span>
        </div>
        <div class="stem-line">${escM(sb.q3a.stem)}</div>
        <div style="font-size: 0.80rem; color: #475569; margin-bottom: 6px;">
          <strong>Printed Sources:</strong> Source B (<em>${escM(sb.sourceB.heading)}</em>) &amp; Source C (<em>${escM(sb.sourceC.heading)}</em>)
        </div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(a) Utility Tariff (8 Marks &mdash; AO3):</strong><br>
          &bull; <strong>Level 1 (1&ndash;2m):</strong> Simple judgements on utility from surface content or undeveloped provenance statements.<br>
          &bull; <strong>Level 2 (3&ndash;5m):</strong> Reasoned judgements supported by content OR provenance evaluation with some contextual knowledge.<br>
          &bull; <strong>Level 3 (6&ndash;8m):</strong> Sustained evaluation of <strong>BOTH Sources B and C</strong> separately for the enquiry, balancing Content + 1 specific Provenance point (Nature, Origin, or Purpose) + Contextual Knowledge. Do not compare sources or add an overall conclusion.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatProse(q3a.model || '', 'utility_8m')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Insert p. ${meta.insertBack} / Booklet p. ${meta.bookletStart + 1} &bull; Question 3(b): Main Difference Between Interpretations 1 &amp; 2</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${escM(sb.q3b.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(b) Tariff (4 Marks &mdash; AO4):</strong><br>
          &bull; <strong>Level 1 (1&ndash;2m):</strong> Identifies a surface detail difference or supports only one interpretation.<br>
          &bull; <strong>Level 2 (3&ndash;4m):</strong> Explains ONE fundamental difference in overall view/argument AND backs BOTH Interpretation 1 and Interpretation 2 with exact quotes or details. Zero provenance or own knowledge.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProse(q3b.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Insert p. ${meta.insertBack} / Booklet p. ${meta.bookletStart + 1} &bull; Question 3(c): Why Interpretations 1 &amp; 2 Give Different Views</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${escM(sb.q3c.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(c) Tariff (4 Marks &mdash; AO4):</strong><br>
          Valid reasons include: historians placed different weight on Sources B &amp; C (match Int 1 to one source and Int 2 to the other), asked different historical questions, or focused on different aspects. Back the link with brief quotes from both interpretations and sources for 4/4. Never guess author bias.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProse(q3c.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Insert p. ${meta.insertBack} / Booklet pp. ${meta.bookletStart + 2}&ndash;${meta.bookletEnd} &bull; Question 3(d): Evaluative Essay on Interpretations</span>
          <span class="tariff-chip">16 Marks (AO4) + 4 SPaG = 20 Marks</span>
        </div>
        <div class="stem-line">${escM(sb.q3d.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(d) Tariff (16 Marks + 4 SPaG):</strong><br>
          &bull; <strong>Level 1 (1&ndash;4m):</strong> Simple agreement/disagreement using generalised statements.<br>
          &bull; <strong>Level 2 (5&ndash;8m):</strong> Explains agreement/disagreement by selecting points from the extracts with limited own knowledge.<br>
          &bull; <strong>Level 3 (9&ndash;12m):</strong> Evaluates both interpretations using accurate contextual knowledge to reach a supported judgement.<br>
          &bull; <strong>Level 4 (13&ndash;16m):</strong> Sustained, criteria-led evaluation judging both interpretations side-by-side with precise own knowledge, showing <strong>how each historian conveys their view (tone, emphasis, or chosen details)</strong>, and delivering a justified verdict.<br>
          &bull; <strong>SPaG (0&ndash;4m):</strong> Threshold (1m) &bull; Intermediate (2&ndash;3m) &bull; High performance with specialist historical terminology (4m).
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Evaluative Essay WAGOLL (16 / 16 + 4 SPaG):</div>
          ${formatProse(q3d.model || '', 'evaluative_essay_16m')}
        </div>
      </div>
    </div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Paper 3 Section B Exam Practice &amp; Assessment Pack — Teacher Mark Scheme &amp; Grade 9 WAGOLLs (KT1&ndash;KT4)</title>
  <style>
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #334155 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; border-bottom: 4px solid #b45309; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.80rem; font-weight: 800; color: #047857; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 1px 7px; border-radius: 4px; font-size: 0.71rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 7px; line-height: 1.38; }
    .clue-box { background: #f0fdf4; border-left: 4px solid #059669; padding: 8px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 11px 13px; border-radius: 6px; font-size: 0.87rem; line-height: 1.56; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #047857; margin-bottom: 4px; letter-spacing: 0.03em; }
    .print-btn { background: #0f172a; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    ${buildGcseNqtPrintCss('#047857')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=weimar_nazi_germany&view=lessons" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Weimar &amp; Nazi Germany Hub</a>
    <button class="print-btn" onclick="window.print()">Print Section B Mark Scheme &amp; WAGOLLs</button>
  </div>
  <div class="banner">
    <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fcd34d; font-weight: 800;">
      HistoryStep &bull; Companion Paper 3 Section B Exam Practice &amp; Assessment Pack &bull; Teacher Mark Scheme
    </div>
    <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
      Weimar &amp; Nazi Germany (1918&ndash;1939): Key Topics 1&ndash;4 Section B Suites
    </h1>
    <div style="font-size: 0.88rem; color: #e2e8f0;">
      Pearson Edexcel GCSE History Paper 3 Option 31 (1HI0/31) &bull; Matches 8p Loose Insert + 20p Answer Booklet Page-for-Page &bull; 16 Calibrated Grade 9 WAGOLLs &bull; 8 Studio Audio Tours
    </div>
  </div>
  ${sections}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.73rem; color: #64748b; text-align: center; line-height: 1.5;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. HistoryStep is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited. All practice questions, mark-scheme ladders, and model answers are original works authored by HistoryStep.
  </footer>
</body>
</html>`;
}

function writeDualHtml(fileName, html) {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  const pubPath = path.join(PUBLIC_UNIT_DIR, fileName);
  const unitPath = path.join(UNIT_DIR, fileName);
  fs.writeFileSync(pubPath, html, 'utf8');
  fs.writeFileSync(unitPath, html, 'utf8');
  return { pubPath, unitPath };
}

function writePdfAtomic(pdfPath, buf) {
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  const tmp = `${pdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, buf);
  try { fs.unlinkSync(pdfPath); } catch (_) {}
  fs.renameSync(tmp, pdfPath);
}

async function compile() {
  const imgMap = await buildCompressedImageMap(SECTION_B_IMAGES);
  const coverImgDataUri = await buildCoverImageDataUri('/images/weimar_kt1_cover.jpg');
  const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');

  const insertHtml = buildSourcesInsertHtml(imgMap);
  const bookletHtml = buildAssessmentBookletHtml(coverImgDataUri);
  const msHtml = buildMarkSchemeHtml();

  const insertFiles = writeDualHtml('section_b_sources_insert.html', insertHtml);
  const bookletFiles = writeDualHtml('section_b_assessment_booklet.html', bookletHtml);
  const msFiles = writeDualHtml('section_b_markscheme.html', msHtml);

  // Quick pre-PDF banned copy scan across all 3 HTML bodies
  const banned = [
    [new RegExp('\\b' + ['Meon', 'cross'].join('') + '\\b', 'i'), 'prohibited school identifier'],
    [/\bPEELs?\b/i, 'PEEL'],
    [/\bHinge\b/i, 'Hinge'],
    [/\bHalo\b/i, 'Halo'],
    [/two_features/i, 'two_features'],
    [/COPE Triangle/i, 'COPE Triangle'],
    [/Mini-Judgement/i, 'Mini-Judgement'],
    [/placed such (?:high|great) importance/i, 'placed such high importance'],
    [/events and nature of/i, 'events and nature of'],
    [/The Hunger Chancellor/i, 'The Hunger Chancellor'],
  ];
  for (const [label, html] of [
    ['section_b_sources_insert.html', insertHtml],
    ['section_b_assessment_booklet.html', bookletHtml],
    ['section_b_markscheme.html', msHtml],
  ]) {
    const body = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, name] of banned) {
      if (rx.test(body)) throw new Error(`❌ Banned term "${name}" found in ${label}!`);
    }
  }

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    // 1. Loose Source & Interpretation Insert (8p)
    const pInsert = await browser.newPage();
    await pInsert.goto('file:///' + insertFiles.pubPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await pInsert.evaluateHandle('document.fonts.ready');
    execSync(`node "${checkOverflowsScript}" "${insertFiles.unitPath}" --strict`, { stdio: 'inherit' });
    const insertPdfBuf = await pInsert.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
    await pInsert.close();
    const insertPdfPath = path.join(PDFS_DIR, 'weimar_nazi_germany_section_b_sources_insert.pdf');
    writePdfAtomic(insertPdfPath, insertPdfBuf);

    const insertParsed = await pdfParse(fs.readFileSync(insertPdfPath));
    const insertMiB = fs.statSync(insertPdfPath).size / (1024 * 1024);
    if (insertParsed.numpages !== 8) throw new Error(`Insert expected 8p, got ${insertParsed.numpages}p`);
    if (insertMiB >= 18) throw new Error(`Insert exceeded 18 MiB (${insertMiB.toFixed(2)} MiB)`);
    console.log(`✅ Deliverable A (Loose Insert): ${insertParsed.numpages}/8 pages, ${insertMiB.toFixed(2)} MiB -> ${insertPdfPath}`);

    // 2. Assessment Answer Booklet (20p)
    const pBooklet = await browser.newPage();
    await pBooklet.goto('file:///' + bookletFiles.pubPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await pBooklet.evaluateHandle('document.fonts.ready');
    await pBooklet.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });
    execSync(`node "${checkOverflowsScript}" "${bookletFiles.unitPath}" --strict`, { stdio: 'inherit' });
    const bookletPdfBuf = await pBooklet.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
    await pBooklet.close();
    const bookletPdfPath = path.join(PDFS_DIR, 'weimar_nazi_germany_section_b_assessment_booklet.pdf');
    writePdfAtomic(bookletPdfPath, bookletPdfBuf);

    const bookletParsed = await pdfParse(fs.readFileSync(bookletPdfPath));
    const bookletMiB = fs.statSync(bookletPdfPath).size / (1024 * 1024);
    if (bookletParsed.numpages !== 20) throw new Error(`Booklet expected 20p, got ${bookletParsed.numpages}p`);
    if (bookletMiB >= 18) throw new Error(`Booklet exceeded 18 MiB (${bookletMiB.toFixed(2)} MiB)`);
    console.log(`✅ Deliverable B (Answer Booklet): ${bookletParsed.numpages}/20 pages, ${bookletMiB.toFixed(2)} MiB -> ${bookletPdfPath}`);

    // 3. Companion Teacher Mark Scheme & Grade 9 WAGOLLs
    const pMs = await browser.newPage();
    await pMs.goto('file:///' + msFiles.pubPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await pMs.evaluateHandle('document.fonts.ready');
    const msPdfBuf = await pMs.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
    await pMs.close();
    const msPdfPath = path.join(PDFS_DIR, 'weimar_nazi_germany_section_b_markscheme.pdf');
    writePdfAtomic(msPdfPath, msPdfBuf);

    const msParsed = await pdfParse(fs.readFileSync(msPdfPath));
    const msMiB = fs.statSync(msPdfPath).size / (1024 * 1024);
    if (msParsed.numpages < 8) throw new Error(`Mark Scheme suspiciously short (${msParsed.numpages}p < 8p)`);
    if (msMiB >= 18) throw new Error(`Mark Scheme exceeded 18 MiB (${msMiB.toFixed(2)} MiB)`);
    console.log(`✅ Deliverable C (Mark Scheme): ${msParsed.numpages} pages, ${msMiB.toFixed(2)} MiB -> ${msPdfPath}`);
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  compile().catch((err) => {
    console.error('❌ Fatal error compiling Weimar Section B Assessment Pack:', err);
    process.exit(1);
  });
}

module.exports = { compile };
