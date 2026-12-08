/**
 * scripts/components/render_medicine_thematic_gold.cjs
 *
 * Shared Dec 2026 Gold-Standard HTML + Puppeteer PDF Compiler for Pearson Edexcel GCSE (9–1) History
 * Paper 1 Option 11 (1HI0/11): Medicine in Britain, c1250–present (KT1 Medieval, KT2 Renaissance,
 * KT3 18th–19th Century, KT4 Modern — Uniform 20-Page Saddle-Stitch Booklets).
 *
 * Models directly on:
 *  - `scripts/render_crime_punishment_workbooks.cjs` (Split-Column Cover + Cover Legibility Gate,
 *    All-5-at-Top Narrative Questions 1–5, Borderless Open 8.5mm Exercise-Book Lines,
 *    Editorial DIRT Back Cover)
 *  - `scripts/render_medicine_western_front_twopage_workbook.cjs` (KT5 Section A Gold Standard)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const sharp = require('sharp');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const {
  renderVersoLessonQr,
  getCoverAutoFitScript,
} = require('./render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./render_gcse_editorial_back_cover.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const SPEC_JSON = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, 'public', 'data', 'specifications', 'paper1_11_medicine_britain.json'),
    'utf8',
  ),
);

const SHUFFLE_ORDER = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];

const PROVENANCE_PILL_ROTATION = [
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
  { cls: 'forecast', text: '★ High-Yield Forecast' },
];

const BASE_STYLE = `
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    @page {
      size: A4 portrait;
      margin: 0;
    }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 8.8pt;
      line-height: 1.3;
      color: #000000;
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    @media screen {
      body { padding: 18px 0; }
      .page {
        background: #ffffff;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
        margin: 0 auto 20px auto !important;
      }
    }
    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
      .page {
        margin: 0 !important;
        box-shadow: none !important;
        page-break-after: always;
        break-after: page;
      }
      .page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 7mm 7.5mm;
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      background: #ffffff;
    }
    .page.verso-page {
      padding: 7mm 9mm 7mm 6mm !important;
    }
    .page.recto-page {
      padding: 7mm 6mm 7mm 9mm !important;
    }
    .page-body-full {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .archival-image {
      object-fit: contain !important;
    }
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    .exam-provenance-pill {
      font-family: 'Inter', sans-serif;
      font-size: 6.1pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      padding: 1px 6px;
      border-radius: 2px;
      border: 1.2px solid #000000;
      background: #ffffff;
      color: #000000;
      white-space: nowrap;
      display: inline-block;
    }
    .exam-provenance-pill.forecast {
      background: #000000;
      color: #ffffff;
    }
    .exam-provenance-pill.unexamined {
      background: #f4f4f5;
      color: #000000;
    }
    .page-footer-strip {
      border-top: 1.2px solid #000000;
      padding-top: 2px;
      margin-top: 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-page-num {
      font-weight: 900;
      white-space: nowrap;
    }
    .footer-quip {
      font-weight: 600;
      color: #000000;
    }
    /* Commercial School Brand Customizer */
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]):not([data-department-name="History Department"]) .school-brand-target {
      display: inline-block;
      font-size: 0 !important;
    }
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]):not([data-department-name="History Department"]) .school-brand-target::after {
      content: attr(data-department-name);
      font-size: 9.8pt !important;
      letter-spacing: 1.2px;
    }
  </style>
`;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeBasicEntities(s) {
  return String(s ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&bull;/g, '•')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“');
}

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^(?:\d+(?:\/\d+)?(?:\([a-b]\))?\.?\s*)+/i, '')
    .replace(/(?:\s*\[\d+(?:\s*\+\s*\d+)?\s*marks?(?:\s*\+\s*\d+\s*(?:marks\s*)?SPaG)?\])+\s*$/gi, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /(\[\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks\s*)?SPaG)?\])/gi,
    '<span style="white-space: nowrap;">$1</span>',
  );
}

function resolveDiskImage(relPath) {
  if (!relPath) return null;
  const clean = relPath.replace(/^\//, '');
  const candidates = [
    path.join(ROOT, 'public', clean),
    path.join(ROOT, clean),
    path.join(ROOT, 'public', 'images', path.basename(clean)),
    path.join(ROOT, 'units', 'edexcel_medicine', 'assets', path.basename(clean)),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      return cand;
    }
  }
  return null;
}

async function loadCompressedCoverBase64(relPath) {
  const diskPath = resolveDiskImage(relPath);
  if (!diskPath) {
    throw new Error(`Missing Medicine cover asset on disk: ${relPath}`);
  }
  const buf = await sharp(diskPath)
    .resize({ width: 920, height: 920, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

function buildMedicineSpecBox(keyTopicNum) {
  const sec = SPEC_JSON.sections[keyTopicNum - 1];
  if (!sec) {
    throw new Error(`Specification section missing for KT${keyTopicNum}`);
  }
  return {
    title: `Hub GCSE Topic Checklist • Aligned to Edexcel 1HI0/11 (Key Topic ${keyTopicNum})`,
    subtopics: (sec.topics || []).map((t) => ({
      title: String(t.title || '').replace(/^\d+[\.\s]+/, '').trim(),
      items: t.points || [],
    })),
  };
}

function parseShuffledVocab10(wordBankRaw) {
  const clean = decodeBasicEntities(stripTags(wordBankRaw));
  const raw = clean
    .split(/•/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);
  if (raw.length <= 1) return raw;
  const shuffled = SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
  return shuffled.length > 0 ? shuffled : raw;
}

function renderClassicFooter(pageNum, booklet, totalPages = 20) {
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${esc(booklet.runningFooterLeft)}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${esc(booklet.runningFooterRight)}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

// ============================================================================
// PAGE 1: SPLIT-COLUMN COLOUR FRONT COVER (COVER LEGIBILITY GATE PASS)
// ============================================================================
function renderFrontCover(booklet, coverB64) {
  const c = booklet.cover;
  const specBox = buildMedicineSpecBox(booklet.keyTopicNum);
  const totalPages = booklet.totalPages || 20;

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #0f284e;">
            ${booklet.keyTopicNum}.${sIdx + 1} &bull; ${esc(sub.title)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 9.0pt; line-height: 1.24; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
          <td style="width: 48px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 48px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const guideCardsHtml = `
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0284c7; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q3 &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Similarity or Difference</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Explain one clear similarity or difference across two eras, supporting BOTH periods with exact detail.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0f766e; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q4 &bull; 12 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">18 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Explain Why (Causation)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Write 3 PEEL paragraphs (own facts beyond stimulus), ending each with a mini-judgement.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #b91c1c; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q5/Q6 &bull; 16m + 4</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">30 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Verdict Essay (+ SPaG)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Choose Q5 or Q6. Weigh the stated factor against rival factors across the era to reach a sustained judgement.</div>
      </div>`;

  const imgColW = c.isLandscape ? '84mm' : '64mm';
  const heroBoxH = c.isLandscape ? '76mm' : '84mm';
  const titlePt = booklet.title.length > 50 ? '17.6pt' : '18.8pt';

  return `
  <!-- ====================================================================
       PAGE 1: SPLIT-COLUMN COLOUR FRONT COVER (ZERO SIDEBARS)
       ==================================================================== -->
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 4.5px;">

      <!-- Top Department & Specification Header Strip -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          Edexcel GCSE (1HI0/11) &bull; Paper 1 Section B: Thematic Study
        </span>
      </div>

      <!-- Pupil Identification Strip -->
      <div style="padding: 1px 0 2px 0; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.2pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 60px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
        </div>
      </div>

      <!-- Main Title Block -->
      <div style="text-align: center; margin: 0; flex-shrink: 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 1px;">
          Key Topic ${booklet.keyTopicNum} &bull; ${esc(booklet.dateRange)} &bull; ${totalPages}-Page Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${titlePt}; line-height: 1.1; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(booklet.title)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(booklet.subtitle)}
        </div>
      </div>

      <!-- Clean Split-Column Archival Plate + Overview (Uncropped Contain) -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: ${imgColW} 1fr; height: ${heroBoxH}; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; padding: 3.5px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(c.alt)}" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div data-cover-hero-right style="padding: 8px 12px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; height: 100%; min-height: 0; box-sizing: border-box; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.7px; text-transform: uppercase; color: #0f284e;">
                  Thematic Period Overview
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(booklet.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.6pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.14;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0 0 5px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.3; color: #0f172a; margin-top: 4px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(c.discussionPrompt)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2.5px 8px; border-top: 1.4px solid #0f284e; background: #ffffff; gap: 8px;">
          <span><em>${esc(c.title)}</em> &mdash; ${esc(c.creator)} (${esc(c.date)})</span>
          <span style="font-weight: 700; color: #334155; white-space: nowrap;">${esc(c.repository)}</span>
        </div>
      </div>

      <!-- Paper 1 Exam Guide Strip -->
      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 3px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #ffffff;">
            Paper 1 Section B Exam Guide &bull; 36 Marks &bull; 55 Mins
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            Edexcel 1HI0/11
          </span>
        </div>
        <div style="padding: 4px 6px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: #f8fafc;">
          ${guideCardsHtml}
        </div>
      </div>

      <!-- Official 1HI0/11 Course Topic Checklist -->
      <div data-cover-checklist-box style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 3.5px 9px; text-align: left; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; border-right: 1px solid rgba(255,255,255,0.25);">
                ${esc(specBox.title)}
              </th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 2–3: CENTER-SPINE SPECIFICATION MIND-MAP CANVAS (PURE #000000)
// ============================================================================
function renderTimelineSpread(booklet) {
  const totalPages = booklet.totalPages || 20;
  const renderPart = (pageNum, partCfg) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const nodesHtml = (partCfg.nodes || [])
      .map(
        (n) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; color: #000000; text-transform: uppercase; letter-spacing: 0.25px; white-space: nowrap;">
              ${n.leftCue}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4.5px 14px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 7px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 6.5px; border-radius: 10px; font-size: 7.1pt; font-weight: 900;">${n.date}</span>
              <span>${n.title}</span>
              <span style="font-size: 6.8pt; font-weight: 700; color: #ffffff;">(${n.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; color: #000000; text-transform: uppercase; letter-spacing: 0.25px; white-space: nowrap;">
              ${n.rightCue}
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    return `
  <!-- PAGE ${pageNum}: CENTER-SPINE SPECIFICATION MIND-MAP CANVAS -->
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            ${partCfg.badge}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${partCfg.periodTag}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.5pt; color: #000000; margin: 1px 0 3px 0; font-weight: 900; line-height: 1.15;">
          ${partCfg.heading}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.2pt; color: #000000; line-height: 1.24;">
          <strong>REVISION MIND-MAP CANVAS:</strong> ${partCfg.instruction}
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; Branch key individuals, breakthroughs &amp; factors outward into the white space</span>
        <span>${pageNum === 2 ? 'Specification Spine Continues on Page 3 &rarr;' : 'Add key dates, individuals &amp; factors after each lesson &#9656;'}</span>
      </div>

      ${renderClassicFooter(pageNum, booklet, totalPages)}
    </div>
  </div>`;
  };

  return renderPart(2, booklet.spinePart1) + renderPart(3, booklet.spinePart2);
}

// ============================================================================
// LESSON PAGE 1: ALL-5-AT-TOP NARRATIVE ROADMAP + OPEN 8.5MM EXERCISE BOOK
// ============================================================================
function renderEnquirySpinePage(cfg, idx, pageNum, booklet, totalPages = 20) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=edexcel_medicine&lesson=${cfg.id}`;
  const isWorkedKt1Lesson1 = booklet.keyTopicNum === 1 && idx === 0;
  const isThematic = cfg.spineMode === 'thematic';
  const code = `KT${booklet.keyTopicNum}.${cfg.lessonNum}`;
  const subTitleClean = String(cfg.title || '').replace(/^KT\d+\.\d+:\s*/i, '');
  const pEnd = pageNum + 2;

  const roadmapRowsHtml = (cfg.stages || [])
    .map((st, sIdx) => {
      const stageDate = isThematic
        ? st.theme || st.dates || st.date || ''
        : st.dates || st.date || st.theme || '';
      const qText = st.questionHeading || st.question || st.title || '';
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.24; border-bottom: ${sIdx < cfg.stages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < cfg.stages.length - 1 ? '1.8px' : '0'};">
              <span style="font-weight: 900; font-size: 7.6pt; min-width: 18px; color: #000000;">Q${st.step || sIdx + 1}.</span>
              <span style="font-weight: 800; font-size: 7.3pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(decodeBasicEntities(stageDate))}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(decodeBasicEntities(qText))}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedKt1Lesson1
    ? `data-worked-cue="Q1 &bull; c1250" data-worked-note="God sent illness to punish sin &rarr; prayer, fasting &amp; pilgrimage [MODELLED STAGE 1]"`
    : '';

  const vocabTerms = parseShuffledVocab10(cfg.wordBank);
  const vocabItemsHtml = vocabTerms
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.05pt; font-weight: 700; color: #000000; line-height: 1.16;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <!-- PAGE ${pageNum}: ${code} NARRATIVE ROADMAP & OPEN 8.5MM EXERCISE BOOK -->
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${code} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (9&ndash;1) &bull; Paper 1 Section B &bull; pp. ${pageNum}&ndash;${pEnd}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.15;">
            ${esc(decodeBasicEntities(cfg.enquiryQuestion))}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #000000; line-height: 1.15;">
            ${esc(decodeBasicEntities(subTitleClean))}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'edexcel_medicine',
            lessonId: cfg.id,
            hubUrl: lessonUrl,
            label: 'Audio &bull; Quiz',
            sizeMm: 13.0,
          })}
        </div>
      </div>

      <!-- Top Narrative Questions 1-5 Roadmap Box -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span style="color: #ffffff;">Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <!-- Borderless Open Exercise-Book Ruled Note-Taking Canvas (8.5mm Pitch + 16mm Cue Margin) -->
      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <!-- 2x5 Specification Vocabulary Checklist -->
      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>${vocabTerms.length} Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(pageNum, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// LESSON PAGES 2–3: PAPER 1 SECTION B EXTENDED PRACTICE + Q3 4-MARK PRACTICE
// ============================================================================
function renderThematicExamPages(cfg, idx, page2Num, page3Num, booklet, totalPages = 20) {
  const p1Num = page2Num - 1;
  const p2Parity = page2Num % 2 === 0 ? 'verso-page' : 'recto-page';
  const p3Parity = page3Num % 2 === 0 ? 'verso-page' : 'recto-page';
  const code = `KT${booklet.keyTopicNum}.${cfg.lessonNum}`;
  const provPill = PROVENANCE_PILL_ROTATION[idx % PROVENANCE_PILL_ROTATION.length];
  const altPill =
    provPill.cls === 'forecast'
      ? { cls: 'unexamined', text: 'Unexamined Spec Target' }
      : { cls: 'forecast', text: '★ High-Yield Forecast' };

  const rawTariff = decodeBasicEntities(cfg.tariff || '');
  const isEval = rawTariff.includes('16') || String(cfg.examStem || '').includes('16');
  const extTariffLabel = isEval
    ? 'Question 5/6 &bull; Evaluative Verdict Essay [16 Marks + 4 SPaG &bull; 30 mins]'
    : 'Question 4 &bull; Explain Why Causation Essay [12 Marks &bull; 18 mins]';
  const scoreBoxText = isEval
    ? 'Mark: &nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; SPaG: &nbsp;&nbsp; / 4'
    : 'Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12';
  const extStemClean = `${cleanQuestionStem(decodeBasicEntities(cfg.examStem))} ${isEval ? '[16 marks + 4 SPaG]' : '[12 marks]'}`;

  const extConnectives = isEval
    ? 'On the one hand, the stated factor was significant because... &bull; Conversely, an equally decisive factor was... &bull; Overall, while... acted as a catalyst, the underlying driver was...'
    : 'One major reason why this occurred was... &bull; This directly led to... because... &bull; Furthermore, this combined with... to accelerate...';

  const fourMarkType = (cfg.fourMark && cfg.fourMark.type) || 'Similarity';
  const fourMarkQuestion = `${cleanQuestionStem(decodeBasicEntities((cfg.fourMark && cfg.fourMark.question) || ''))} [4 marks]`;
  const shortConnectives =
    fourMarkType.toLowerCase() === 'difference'
      ? 'One clear way in which they were different was... &bull; In the earlier period... &bull; By contrast, in the later period...'
      : 'One clear way in which they were similar was... &bull; In the earlier period... &bull; Similarly, in the later period...';

  const stimulusArr = Array.isArray(cfg.stimulus) ? cfg.stimulus : [];
  const extStimulusHtml =
    stimulusArr.length >= 2
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 8px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.24; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(decodeBasicEntities(stimulusArr[0]))} &nbsp;&bull;&nbsp; ${esc(decodeBasicEntities(stimulusArr[1]))}<br>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <!-- PAGE ${page2Num}: ${code} PAPER 1 SECTION B EXTENDED EXAM PRACTICE -->
  <div class="page page-container ${p2Parity} interior-monochrome" id="page-${page2Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 6px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${code} &bull; Edexcel Paper 1 Section B (1HI0/11) Exam Practice
        </span>
        <span class="exam-provenance-pill ${provPill.cls}">${provPill.text}</span>
      </div>

      <!-- Prompt + Stimulus Card (Closed ABOVE open ruled lines) -->
      <div style="padding: 2px 0 4px 0; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            ${extTariffLabel}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            ${scoreBoxText}
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; font-weight: 800; color: #000000; line-height: 1.24;">
          ${formatMarksNowrap(esc(extStemClean))}
        </div>
        ${extStimulusHtml}
      </div>

      <!-- Open Bridge & Analytical Connectives Strip -->
      <div style="border-top: 0.9px solid #999999; border-bottom: 0.9px solid #999999; padding: 2.5px 0; margin-bottom: 3px; font-family: 'Inter', sans-serif; font-size: 6.7pt; line-height: 1.24; color: #000000; flex-shrink: 0;">
        <div><strong>Bridge From Left Page:</strong> Select 3 specific dates, individuals, or medical breakthroughs from Page ${p1Num}. &bull; <em>(Continues on Page ${page3Num} &rarr;)</em></div>
        <div style="margin-top: 1px;"><strong>Analytical Connectives:</strong> <em>${extConnectives}</em></div>
      </div>

      <!-- Borderless Open 8.5mm Writing Lines -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin-bottom: 2px;"></div>

      ${renderClassicFooter(page2Num, booklet, totalPages)}
    </div>
  </div>

  <!-- PAGE ${page3Num}: ${code} EXTENDED CONTINUATION + QUESTION 3 [4 MARKS] -->
  <div class="page page-container ${p3Parity} interior-monochrome" id="page-${page3Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${code} &bull; ${isEval ? 'Q5/6' : 'Q4'} Continued &amp; Paper 1 Section B Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          &#9633; Own knowledge beyond stimulus included
        </span>
      </div>

      <!-- Top Extended Continuation Open 8.5mm Lines -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1.35; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin-bottom: 6px;"></div>

      <!-- Bottom Short Question 3 (Closed Prompt Above Open 8.5mm Lines) -->
      <div style="flex: 0.85; min-height: 0; display: flex; flex-direction: column; border-top: 2px solid #000000; padding-top: 4px; margin-bottom: 3px;">
        <div style="flex-shrink: 0; margin-bottom: 2px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 6px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">
                Question 3 &bull; ${esc(fourMarkType)} Across Eras (5 mins)
              </strong>
              <span class="exam-provenance-pill ${altPill.cls}">
                ${altPill.text}
              </span>
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 800; color: #000000; line-height: 1.22;">
            ${formatMarksNowrap(esc(fourMarkQuestion))}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; color: #000000; border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-top: 2px; line-height: 1.22;">
            <strong>Bridge From Left Page:</strong> Pair a specific fact from Page ${p1Num} with evidence from the comparative era. &bull; <strong>Analytical Connectives:</strong> <em>${shortConnectives}</em>
          </div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(page3Num, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// PAGE 19: BORDERLESS 8.5MM EXERCISE NOTES & EXAMINATION STRATEGY
// ============================================================================
function renderNotesPage19(booklet, totalPages = 20) {
  return `
  <!-- PAGE 19: BRITISH EXERCISE NOTES & EXAMINATION STRATEGY -->
  <div class="page page-container recto-page interior-monochrome" id="page-19">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <h2 style="margin: 0; font-family: 'Inter', sans-serif; font-size: 11.2pt; color: #000000; text-transform: uppercase; font-weight: 900; letter-spacing: 0.45px;">
          Key Topic ${booklet.keyTopicNum} Notes &amp; Examination Strategy
        </h2>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          Factors &bull; Turn Points &bull; Essay Plans
        </span>
      </div>

      <div style="flex: 1; min-height: 0; position: relative; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px;">
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.5px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(19, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// FULL HTML DOCUMENT ASSEMBLY + CLIENT AUTO-FIT SCRIPT
// ============================================================================
function buildMedicineThematicWorkbook(booklet, coverB64) {
  const totalPages = booklet.totalPages || 20;
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic ${booklet.keyTopicNum}: ${esc(booklet.title)} — Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${BASE_STYLE}
  <style>${getGcseBackCoverCss()}</style>
</head>
<body>
`;

  // Page 1: Split-Column Colour Front Cover
  html += renderFrontCover(booklet, coverB64);

  // Pages 2–3: Pure #000000 Center-Spine Specification Mind-Map Canvas
  html += renderTimelineSpread(booklet);

  // Pages 4–18: 5 Dedicated 3-Page Enquiry Modules
  (booklet.lessons || []).forEach((cfg, idx) => {
    const p1 = 4 + idx * 3;
    const p2 = p1 + 1;
    const p3 = p1 + 2;
    html += renderEnquirySpinePage(cfg, idx, p1, booklet, totalPages);
    html += renderThematicExamPages(cfg, idx, p2, p3, booklet, totalPages);
  });

  // Page 19: British Exercise Notes Page
  html += renderNotesPage19(booklet, totalPages);

  // Page 20: Shared Commercial GCSE Editorial Back Cover
  html += renderGcseEditorialBackCover({
    unitId: 'edexcel_medicine',
    examCode: 'Edexcel GCSE (1HI0/11)',
    keyTopicNum: booklet.keyTopicNum,
    title: booklet.title,
    lessons: (booklet.lessons || []).map((cfg, idx) => ({
      ...cfg,
      title: decodeBasicEntities(cfg.title),
      enquiryQuestion: decodeBasicEntities(cfg.enquiryQuestion),
      startPage: 4 + idx * 3,
      endPage: 6 + idx * 3,
    })),
    anchorDates: booklet.anchorDates,
    examGuideKey: 'edexcel_p1_secB',
    totalPages,
    footerHtml: renderClassicFooter(totalPages, booklet, totalPages),
  });

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var lineColor = el.dataset.lineColor || '#000000';
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; border-bottom-color: ' + lineColor + '; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.1pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.95pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>'
            );
          } else {
            rows.push('<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; border-bottom-color: ' + lineColor + ';"></div>');
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    ${getCoverAutoFitScript()}
    ${getGcseBackCoverCustomizerScript()}
    function runWorkbookLayoutPass() {
      autoFitCoverTypography();
      autoFillWritingLines();
    }
    window.addEventListener('DOMContentLoaded', runWorkbookLayoutPass);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runWorkbookLayoutPass);
    }
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

  return html;
}

// ============================================================================
// PUPPETEER COMPILER + STRICT PAGE COUNT & OVERFLOW VERIFICATION
// ============================================================================
async function compileMedicineThematicWorkbook(booklet) {
  const eraKey = booklet.eraKey;
  const expectedPages = booklet.totalPages || 20;
  console.log(`Rendering ${expectedPages}-Page Gold-Standard Pupil Workbook: KT${booklet.keyTopicNum} (${eraKey})...`);

  const coverB64 = await loadCompressedCoverBase64(booklet.cover.imgRel);
  const html = buildMedicineThematicWorkbook(booklet, coverB64);

  const unitDir = path.join(ROOT, 'units', 'edexcel_medicine');
  const pubUnitDir = path.join(ROOT, 'public', 'units', 'edexcel_medicine');
  const pdfsDir = path.join(ROOT, 'public', 'pdfs');
  fs.mkdirSync(unitDir, { recursive: true });
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(pdfsDir, { recursive: true });

  const unitHtmlPath = path.join(unitDir, `pupil_workbook_${eraKey}.html`);
  const pubHtmlPath = path.join(pubUnitDir, `pupil_workbook_${eraKey}.html`);
  const outPdfPath = path.join(pdfsDir, `edexcel_medicine_pupil_workbook_${eraKey}.pdf`);
  const pubPdfCopy = path.join(pubUnitDir, `pupil_workbook_${eraKey}.pdf`);

  fs.writeFileSync(unitHtmlPath, html, 'utf8');
  fs.writeFileSync(pubHtmlPath, html, 'utf8');
  console.log(`[OK] HTML written to: ${pubHtmlPath}`);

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
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtmlPath.replace(/\\/g, '/'), {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFitCoverTypography === 'function') window.autoFitCoverTypography();
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });

    const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
    execSync(`node "${checkOverflowsScript}" "${pubHtmlPath}" --strict`, { stdio: 'inherit' });

    await page.pdf({
      path: outPdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
      timeout: 120000,
    });
  } finally {
    await browser.close();
  }

  const pdfBuf = fs.readFileSync(outPdfPath);
  const parsed = await pdfParse(pdfBuf);
  if (parsed.numpages !== expectedPages) {
    throw new Error(
      `[Skia Spillover Gate Failed] ${eraKey} compiled to ${parsed.numpages} pages (expected strictly ${expectedPages})!`,
    );
  }

  fs.copyFileSync(outPdfPath, pubPdfCopy);
  const sizeMb = (pdfBuf.length / (1024 * 1024)).toFixed(2);
  console.log(
    `✅ [KT${booklet.keyTopicNum} ${eraKey}] Compiled & Verified: ${parsed.numpages}/${expectedPages} pages (${sizeMb} MiB) -> ${outPdfPath}`,
  );
  return { pubHtmlPath, outPdfPath, pubPdfCopy, numpages: parsed.numpages, sizeMb };
}

module.exports = {
  buildMedicineThematicWorkbook,
  compileMedicineThematicWorkbook,
};
