/**
 * scripts/generate_maos_china_mastery_pack.cjs
 *
 * Compiles the 4 x 12-Page Edexcel GCSE Paper 3 Option 32 (1HI0/32)
 * Summative Mastery Exam Packs (52 Marks: Section A Q1 4m, Q2 12m; Section B Q3a 8m, Q3b 4m, Q3c 4m, Q3d 16m+4 SPaG)
 * AND the 48-Page Combined Complete Course Mastery Exam Pack.
 *
 * Outputs:
 *   - HTML: public/units/maos_china/mastery_pack_KT1..KT4.html, mastery_pack_full.html (+ units/maos_china/ mirrors)
 *   - PDFs: public/pdfs/maos_china_mastery_pack_KT1..KT4.pdf (12/12p exact via pdf-parse)
 *           public/pdfs/maos_china_mastery_pack_FULL.pdf (48/48p exact via pdf-parse, < 20 MiB)
 *           + public/pdfs/maos_china/maos_china_kt1..kt4_mastery_pack.pdf
 *           + public/pdfs/maos_china/maos_china_mastery_pack_FULL.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const { MAOS_CHINA_KEY_TOPICS_METADATA } = require('./components/maos_china_workbook_metadata.cjs');
const { MAOS_CHINA_ENQUIRY_CONFIGS } = require('./components/maos_china_enquiry_configs.cjs');
const MAOS_CHINA_SECTION_B = require('./components/maos_china_section_b_data.cjs');
const { COVER_DETAILS } = require('./render_maos_china_workbooks.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'maos_china');
const UNIT_DIR = path.join(ROOT, 'units', 'maos_china');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');
const SUB_PDFS_DIR = path.join(PDFS_DIR, 'maos_china');

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'maos_china.json'), 'utf8'));
const LESSON_MAP = {};
(UNIT_DATA.lessons || []).forEach((l, i) => {
  const ktNum = Math.floor(i / 4) + 1;
  const localNum = (i % 4) + 1;
  LESSON_MAP[l.id] = l;
  LESSON_MAP[`lesson_${ktNum}_${localNum}`] = l;
});

const MOCK_LESSON_BY_KT = {
  KT1: { cfgIdx: 1, label: 'KT 1.2 & Section B: Consolidating Communist Rule & Civil War Victory' },
  KT2: { cfgIdx: 2, label: 'KT 2.3 & Section B: Economic Policy, Five-Year Plan & Great Leap Forward' },
  KT3: { cfgIdx: 0, label: 'KT 3.1 & Section B: Cultural Revolution Origins, 1962–66' },
  KT4: { cfgIdx: 1, label: 'KT 4.2 & Section B: Social Change, Family Life & Status of Women' },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatProseHtml(text) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  if (/<p\b/i.test(raw)) {
    const matches = raw.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi);
    if (matches && matches.length) {
      return matches.map((m) => `<p>${esc(stripTags(m))}</p>`).join('');
    }
  }
  return raw
    .split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(stripTags(p))}</p>`)
    .join('');
}

function renderLines(count, heightMm = 8.0) {
  return Array.from({ length: count }, () => `<div class="rule-line" style="height:${heightMm}mm;"></div>`).join('');
}

async function compressImageToDataUri(relPath, maxW = 900) {
  if (!relPath) return '';
  const cleanRel = relPath.replace(/^\/+/, '');
  const fullPath = path.join(ROOT, 'public', cleanRel);
  if (!fs.existsSync(fullPath)) return '';
  try {
    const buf = await sharp(fullPath)
      .resize({ width: maxW, withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch (_) {
    return `data:image/jpeg;base64,${fs.readFileSync(fullPath).toString('base64')}`;
  }
}

function getStyleBlock() {
  return `
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap');
    * { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; padding: 0; background: #e2e8f0; font-family: 'Inter', -apple-system, sans-serif; color: #0f172a; }
    .a4-page {
      width: 210mm;
      height: 297mm;
      margin: 0 auto 10px auto;
      background: #ffffff;
      padding: 8.5mm 10.5mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      position: relative;
      page-break-after: always;
      break-after: page;
    }
    .a4-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
      margin-bottom: 0;
    }
    @media print {
      body { background: #ffffff; }
      .a4-page { margin: 0; box-shadow: none; }
    }
    .masthead { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #7f1d1d; padding-bottom: 4px; margin-bottom: 7px; flex-shrink: 0; }
    .masthead-brand { font-size: 7.4pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; color: #7f1d1d; }
    .masthead-code { font-size: 7.2pt; font-weight: 800; background: #0f172a; color: #ffffff; padding: 2px 7px; border-radius: 2px; }
    .cover-hero-band { background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%); color: #ffffff; border-radius: 5px; padding: 11px 14px; margin-bottom: 8px; flex-shrink: 0; }
    .cover-kt-pill { font-size: 7.2pt; font-weight: 800; letter-spacing: 0.7px; text-transform: uppercase; color: #fecaca; margin-bottom: 3px; }
    .cover-title { font-family: 'Playfair Display', Georgia, serif; font-size: 18pt; font-weight: 900; margin: 0 0 3px 0; line-height: 1.12; }
    .cover-sub { font-size: 8.6pt; font-weight: 600; color: #fef2f2; margin: 0; }
    .cover-img-wrap { border: 1.4px solid #cbd5e1; border-radius: 4px; overflow: hidden; height: 64mm; margin-bottom: 8px; flex-shrink: 0; position: relative; background: #0f172a; }
    .cover-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .cover-img-cap { background: #f8fafc; border-top: 1px solid #cbd5e1; padding: 3px 8px; font-size: 6.7pt; color: #334155; font-style: italic; }
    .cand-box { display: grid; grid-template-columns: 1.4fr 1fr 0.7fr; gap: 8px; border: 1.5px solid #0f172a; border-radius: 4px; padding: 7px 10px; margin-bottom: 8px; background: #f8fafc; flex-shrink: 0; }
    .cand-field { font-size: 7.5pt; font-weight: 800; text-transform: uppercase; color: #334155; }
    .cand-line { border-bottom: 1.2px solid #0f172a; height: 17px; margin-top: 2px; }
    .tariff-table { width: 100%; border-collapse: collapse; font-size: 7.7pt; margin-bottom: 8px; flex-shrink: 0; }
    .tariff-table th, .tariff-table td { border: 1px solid #cbd5e1; padding: 4.5px 7px; text-align: left; }
    .tariff-table th { background: #0f172a; color: #ffffff; font-weight: 800; font-size: 7.2pt; text-transform: uppercase; }
    .instr-box { border: 1.2px solid #cbd5e1; border-left: 4px solid #7f1d1d; background: #fef2f2; padding: 7px 10px; border-radius: 3px; font-size: 7.8pt; line-height: 1.4; flex: 1; min-height: 0; }
    .sec-bar { display: flex; justify-content: space-between; align-items: center; background: #0f172a; color: #ffffff; padding: 3.5px 9px; border-radius: 3px; margin-bottom: 6px; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; flex-shrink: 0; }
    .q-header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.8px solid #000000; padding-bottom: 2px; margin-bottom: 4px; flex-shrink: 0; }
    .q-label { font-size: 8.2pt; font-weight: 900; text-transform: uppercase; color: #000000; }
    .q-mark { font-size: 8.0pt; font-weight: 900; color: #000000; white-space: nowrap; }
    .q-stem { font-family: 'Playfair Display', Georgia, serif; font-size: 9.6pt; font-weight: 800; line-height: 1.22; margin-bottom: 5px; color: #000000; flex-shrink: 0; }
    .source-card { border: 1.2px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 6px; background: #ffffff; flex-shrink: 0; }
    .source-tag { font-size: 7.0pt; font-weight: 900; text-transform: uppercase; color: #ffffff; background: #000000; padding: 1px 6px; border-radius: 2px; display: inline-block; margin-bottom: 3px; }
    .source-prov { font-size: 6.7pt; font-style: italic; color: #334155; margin-bottom: 3px; }
    .source-text { font-family: 'Lora', Georgia, serif; font-size: 7.8pt; line-height: 1.32; color: #0f172a; }
    .source-img { max-height: 44mm; width: auto; max-width: 100%; object-fit: contain; display: block; margin: 4px auto 2px auto; border: 1px solid #cbd5e1; }
    .stim-box { background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 4px 8px; font-size: 7.2pt; margin-bottom: 4px; flex-shrink: 0; }
    .lines-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden; }
    .rule-line { border-bottom: 1.0px solid #475569; width: 100%; flex: none; }
    .interp-card { border: 1.2px solid #000000; border-radius: 3px; padding: 5.5px 8px; margin-bottom: 5px; background: #f8fafc; flex-shrink: 0; }
    .ms-card { border: 1.1px solid #cbd5e1; border-top: 2.5px solid #7f1d1d; border-radius: 3px; padding: 5px 8px; margin-bottom: 5.5px; background: #ffffff; }
    .ms-head { display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; font-weight: 900; color: #7f1d1d; text-transform: uppercase; margin-bottom: 2px; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; }
    .ms-tariff { font-size: 6.8pt; line-height: 1.28; color: #334155; background: #fff7ed; border-left: 3px solid #c2410c; padding: 3px 6px; margin-bottom: 3px; }
    .ms-wagoll { font-family: 'Lora', Georgia, serif; font-size: 7.35pt; line-height: 1.33; color: #0f172a; }
    .ms-wagoll p { margin: 0 0 3.5px 0; }
    .ms-wagoll p:last-child { margin-bottom: 0; }
    .page-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 3px; margin-top: auto; font-size: 6.7pt; color: #475569; font-weight: 600; flex-shrink: 0; }
  </style>`;
}

function buildKtHtmlBody(ktId, imgMap) {
  const ktMeta = MAOS_CHINA_KEY_TOPICS_METADATA[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const cfgs = MAOS_CHINA_ENQUIRY_CONFIGS[ktId];
  const pick = MOCK_LESSON_BY_KT[ktId];
  const cfg = cfgs[pick.cfgIdx];
  const lessonData = LESSON_MAP[cfg.id];
  const sb = MAOS_CHINA_SECTION_B[ktId];
  const cov = COVER_DETAILS[ktId];

  const epArr = Array.isArray(lessonData.exam_practice) ? lessonData.exam_practice : lessonData.exam_practice?.questions || [];
  const q1Obj = epArr.find((q) => parseInt(q.marks, 10) === 4) || epArr[0] || {};
  const q2Obj = epArr.find((q) => parseInt(q.marks, 10) === 12) || epArr[1] || {};
  const q1Model = (q1Obj.model_tiers && q1Obj.model_tiers.tier_4m && q1Obj.model_tiers.tier_4m.text) || '';
  const q2Model = (q2Obj.model_tiers && q2Obj.model_tiers.tier_12m && q2Obj.model_tiers.tier_12m.text) || '';

  const coverUri = imgMap[cov.imgRel] || '';
  const srcAUri = cfg.fourMark.sourceImage ? imgMap[cfg.fourMark.sourceImage] || '' : '';
  const srcBUri = sb.sourceB.image ? imgMap[sb.sourceB.image] || '' : '';

  const footerHtml = (pNum) => `
    <footer class="page-footer">
      <span>Edexcel GCSE (1HI0/32) &bull; Mao’s China, 1945–76 &bull; KT${ktNum} Mastery Exam Pack</span>
      <span>The History Revision Hub &bull; Page ${pNum} of 12</span>
    </footer>`;

  // Page 1: Cover
  const p1 = `
  <div class="a4-page">
    <div class="masthead">
      <span class="masthead-brand" data-department-name="The History Department"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub</span>
      <span class="masthead-code">Paper 3 &bull; Option 32 (1HI0/32) &bull; KT${ktNum} Mock</span>
    </div>
    <div class="cover-hero-band">
      <div class="cover-kt-pill">Key Topic ${ktNum} Summative Assessment &bull; ${esc(ktMeta.dateRange)}</div>
      <h1 class="cover-title">${esc(ktMeta.title)}</h1>
      <p class="cover-sub">${esc(pick.label)} &bull; 52 Marks (48 + 4 SPaG) &bull; 1 Hour 30 Minutes</p>
    </div>
    ${
      coverUri
        ? `<div class="cover-img-wrap"><img src="${coverUri}" alt="${esc(cov.alt)}"></div>`
        : ''
    }
    <div class="cand-box">
      <div class="cand-field">Candidate Surname &amp; Forenames<div class="cand-line"></div></div>
      <div class="cand-field">Class / Form Group<div class="cand-line"></div></div>
      <div class="cand-field">Total / 52<div class="cand-line"></div></div>
    </div>
    <table class="tariff-table">
      <thead>
        <tr><th>Question</th><th>Assessment Focus</th><th>AO Target</th><th>Marks</th><th>Target Time</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Section A &bull; Q1</strong></td><td>Source A Inference (Two Deductions + Details)</td><td>AO3</td><td>4</td><td>5 mins</td></tr>
        <tr><td><strong>Section A &bull; Q2</strong></td><td>Explain Why (Causation + 2 Stimuli + Own Knowledge)</td><td>AO1 / AO2</td><td>12</td><td>18 mins</td></tr>
        <tr><td><strong>Section B &bull; Q3(a)</strong></td><td>How Useful Are Sources B and C? (COPE Triangle)</td><td>AO3</td><td>8</td><td>15 mins</td></tr>
        <tr><td><strong>Section B &bull; Q3(b)</strong></td><td>Main Difference Between Interpretations 1 and 2</td><td>AO4</td><td>4</td><td>6 mins</td></tr>
        <tr><td><strong>Section B &bull; Q3(c)</strong></td><td>Suggest One Reason Why Interpretations 1 and 2 Differ</td><td>AO4</td><td>4</td><td>8 mins</td></tr>
        <tr><td><strong>Section B &bull; Q3(d)</strong></td><td>How Far Do You Agree? Evaluative Essay</td><td>AO4 + SPaG</td><td>16 + 4 SPaG</td><td>28 mins (+10m check)</td></tr>
      </tbody>
    </table>
    <div class="instr-box">
      <strong>Instructions to Candidates:</strong> Write clearly in black ink on the ruled spaces provided. In <strong>Question 2</strong>, you must include knowledge of your own beyond the printed bullet points to reach Levels 3–4. In <strong>Question 3(d)</strong>, up to <strong>4 additional marks</strong> are awarded for Spelling, Punctuation, Grammar and Specialist Terminology (SPaG). Pages 9–11 provide complete Level Descriptors and Grade 9 WAGOLL exemplars for self- or teacher-marking.
    </div>
    ${footerHtml(1)}
  </div>`;

  // Page 2: Section A Q1 + Q2 Start
  const p2 = `
  <div class="a4-page">
    <div class="sec-bar"><span>Section A: Modern Depth Study &bull; Source Inference &amp; Causation</span><span>16 Marks &bull; 23 Minutes</span></div>
    <div class="source-card">
      <div class="source-tag">SOURCE A &bull; ${esc(lessonData.title)}</div>
      <div class="source-prov">${esc(cfg.fourMark.provenance)}</div>
      ${srcAUri ? `<img class="source-img" src="${srcAUri}" alt="Source A visual stimulus">` : ''}
      ${cfg.fourMark.sourceExcerpt ? `<div class="source-text">${esc(cfg.fourMark.sourceExcerpt)}</div>` : ''}
    </div>
    <div class="q-header"><span class="q-label">Question 1 &bull; Source Inference</span><span class="q-mark">[4 marks]</span></div>
    <div class="q-stem">${esc(cfg.fourMark.stem)}</div>
    <div style="font-size:6.9pt;color:#334155;margin-bottom:2px;">Write two separate inferences supported by verbatim quotes or exact visual details from Source A:</div>
    <div style="height:68mm;display:flex;flex-direction:column;justify-content:space-between;margin-bottom:6px;">
      ${renderLines(8, 7.6)}
    </div>
    <div class="q-header"><span class="q-label">Question 2 &bull; Explain Why (Causation)</span><span class="q-mark">[12 marks]</span></div>
    <div class="q-stem">${esc(cfg.examStem)}</div>
    <div class="stim-box"><strong>You may use the following in your answer:</strong> &bull; ${esc(cfg.stimulus[0] || '')} &nbsp;&bull;&nbsp; ${esc(cfg.stimulus[1] || '')} &mdash; <em>You must also use information of your own.</em></div>
    <div class="lines-wrap">${renderLines(7, 8.0)}</div>
    ${footerHtml(2)}
  </div>`;

  // Page 3: Question 2 Continuation
  const p3 = `
  <div class="a4-page">
    <div class="sec-bar"><span>Section A &bull; Question 2 Continued</span><span>Target: 3 Analytical PEEL Paragraphs</span></div>
    <div style="font-size:7.1pt;color:#334155;margin-bottom:4px;"><em>Continue your explanation using precise dates, statistics, named historical actors, and causal connectives (e.g. "Consequently...", "Therefore..."):</em></div>
    <div class="lines-wrap">${renderLines(29, 8.3)}</div>
    ${footerHtml(3)}
  </div>`;

  // Page 4: Section B Sources & Interpretations Dossier
  const p4 = `
  <div class="a4-page">
    <div class="sec-bar"><span>Section B: Enquiry Sources &amp; Interpretations Booklet</span><span>${esc(sb.enquiryTopic)}</span></div>
    <div class="source-card">
      <div class="source-tag">${esc(sb.sourceB.tag)} &bull; ${esc(sb.sourceB.heading)}</div>
      <div class="source-prov">${esc(sb.sourceB.provenance)}</div>
      ${srcBUri ? `<img class="source-img" style="max-height:36mm;" src="${srcBUri}" alt="Source B archival image">` : ''}
      <div class="source-text">${esc(sb.sourceB.text)}</div>
    </div>
    <div class="source-card">
      <div class="source-tag">${esc(sb.sourceC.tag)} &bull; ${esc(sb.sourceC.heading)}</div>
      <div class="source-prov">${esc(sb.sourceC.provenance)}</div>
      <div class="source-text">${esc(sb.sourceC.text)}</div>
    </div>
    <div class="interp-card">
      <div style="font-size:7.2pt;font-weight:900;color:#7f1d1d;text-transform:uppercase;">${esc(sb.interp1.tag)} &mdash; <span style="font-weight:600;color:#334155;text-transform:none;font-style:italic;">${esc(sb.interp1.author)}</span></div>
      <div class="source-text" style="margin-top:2px;">${esc(sb.interp1.text)}</div>
    </div>
    <div class="interp-card">
      <div style="font-size:7.2pt;font-weight:900;color:#7f1d1d;text-transform:uppercase;">${esc(sb.interp2.tag)} &mdash; <span style="font-weight:600;color:#334155;text-transform:none;font-style:italic;">${esc(sb.interp2.author)}</span></div>
      <div class="source-text" style="margin-top:2px;">${esc(sb.interp2.text)}</div>
    </div>
    ${footerHtml(4)}
  </div>`;

  // Page 5: Q3(a) 8 marks
  const p5 = `
  <div class="a4-page">
    <div class="sec-bar"><span>Section B &bull; Question 3(a): Source Utility</span><span>8 Marks (AO3) &bull; 15 Minutes</span></div>
    <div class="q-header"><span class="q-label">Question 3(a)</span><span class="q-mark">[8 marks]</span></div>
    <div class="q-stem">${esc(sb.q3a.stem)}</div>
    <div style="font-size:7.0pt;color:#334155;margin-bottom:4px;">Evaluate <strong>BOTH Source B and Source C</strong> using Content, Provenance (Nature, Origin, Purpose) &amp; Contextual Knowledge:</div>
    <div class="lines-wrap">${renderLines(28, 8.2)}</div>
    ${footerHtml(5)}
  </div>`;

  // Page 6: Q3(b) & Q3(c)
  const p6 = `
  <div class="a4-page">
    <div class="sec-bar"><span>Section B &bull; Questions 3(b) &amp; 3(c): Interpretations Analysis</span><span>4 + 4 = 8 Marks (AO4)</span></div>
    <div class="q-header"><span class="q-label">Question 3(b) &bull; Main Difference Between Views</span><span class="q-mark">[4 marks]</span></div>
    <div class="q-stem">${esc(sb.q3b.stem)}</div>
    <div style="height:82mm;display:flex;flex-direction:column;margin-bottom:8px;">
      ${renderLines(9, 8.2)}
    </div>
    <div class="q-header"><span class="q-label">Question 3(c) &bull; Why Interpretations Differ</span><span class="q-mark">[4 marks]</span></div>
    <div class="q-stem">${esc(sb.q3c.stem)}</div>
    <div class="lines-wrap">${renderLines(10, 8.2)}</div>
    ${footerHtml(6)}
  </div>`;

  // Page 7: Q3(d) Part 1
  const p7 = `
  <div class="a4-page">
    <div class="sec-bar"><span>Section B &bull; Question 3(d): Evaluative Essay</span><span>16 Marks (AO4) + 4 SPaG &bull; 28 Minutes</span></div>
    <div class="q-header"><span class="q-label">Question 3(d)</span><span class="q-mark">[16 marks + 4 SPaG]</span></div>
    <div class="q-stem">${esc(sb.q3d.stem)}</div>
    <div class="stim-box"><strong>Level 4 Checklist:</strong> Define your verdict &bull; Evaluate stated interpretation with own knowledge &bull; Counter-argue using alternative interpretation &amp; context &bull; Reach criteria-led sustained judgement.</div>
    <div class="lines-wrap">${renderLines(25, 8.2)}</div>
    ${footerHtml(7)}
  </div>`;

  // Page 8: Q3(d) Part 2
  const p8 = `
  <div class="a4-page">
    <div class="sec-bar"><span>Section B &bull; Question 3(d) Continued</span><span>Check Spelling, Punctuation &amp; Specialist Terms</span></div>
    <div class="lines-wrap">${renderLines(28, 8.2)}</div>
    <div style="border:1.2px solid #0f172a;padding:4px 8px;margin-top:4px;font-size:6.9pt;display:flex;justify-content:space-between;background:#f8fafc;flex-shrink:0;">
      <span><strong>AO4 &amp; SPaG Check:</strong> [ &nbsp; ] Quoted Int 1 &amp; 2</span>
      <span>[ &nbsp; ] Own Contextual Dates/Stats</span>
      <span>[ &nbsp; ] Explicit Comparative Verdict</span>
    </div>
    ${footerHtml(8)}
  </div>`;

  // Page 9: Mark Scheme Section A (Q1 & Q2)
  const p9 = `
  <div class="a4-page">
    <div class="sec-bar" style="background:#7f1d1d;"><span>Examiner Mark Scheme &amp; Grade 9 WAGOLL &bull; Section A (Q1 &amp; Q2)</span><span>16 Marks</span></div>
    <div class="ms-card">
      <div class="ms-head"><span>Question 1: Inference from Source A [4 Marks &bull; AO3]</span><span>2 &times; (1m Inference + 1m Detail)</span></div>
      <div class="ms-tariff">Award 1 mark per valid deduction going beyond surface copying (max 2), paired with 1 mark per matching detail/quote from Source A (max 2).</div>
      <div class="ms-wagoll"><strong>Grade 9 Model Answer (4/4):</strong> ${formatProseHtml(q1Model)}</div>
    </div>
    <div class="ms-card" style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="ms-head"><span>Question 2: Explain Why (Causation) [12 Marks &bull; AO1/AO2]</span><span>Level 4: 10–12 Marks</span></div>
      <div class="ms-tariff"><strong>L1 (1–3m):</strong> General statements. &bull; <strong>L2 (4–6m):</strong> Descriptive explanation (capped at 5m without own knowledge). &bull; <strong>L3 (7–9m):</strong> Directed multi-factor explanation with precise detail. &bull; <strong>L4 (10–12m):</strong> Analytical explanation showing how causes linked across 3+ factors including own knowledge.</div>
      <div class="ms-wagoll" style="font-size:7.1pt;line-height:1.29;"><strong>Grade 9 Model Essay (12/12):</strong> ${formatProseHtml(q2Model)}</div>
    </div>
    ${footerHtml(9)}
  </div>`;

  // Page 10: Mark Scheme Section B (Q3a, Q3b, Q3c)
  const p10 = `
  <div class="a4-page">
    <div class="sec-bar" style="background:#7f1d1d;"><span>Examiner Mark Scheme &amp; Grade 9 WAGOLL &bull; Section B Q3(a)–Q3(c)</span><span>16 Marks</span></div>
    <div class="ms-card">
      <div class="ms-head"><span>Question 3(a): Source Utility [8 Marks &bull; AO3]</span><span>L3: 6–8 Marks (COPE Triangle)</span></div>
      <div class="ms-tariff"><strong>L1 (1–2m):</strong> Undeveloped surface utility. &bull; <strong>L2 (3–5m):</strong> Content OR provenance with limited context. &bull; <strong>L3 (6–8m):</strong> Sustained utility evaluation of <strong>BOTH Sources B &amp; C</strong> balancing Content, Provenance (Nature/Origin/Purpose), and Context.</div>
      <div class="ms-wagoll" style="font-size:7.1pt;line-height:1.28;">${formatProseHtml(sb.q3a.model)}</div>
    </div>
    <div class="ms-card">
      <div class="ms-head"><span>Question 3(b): Main Difference Between Interpretations [4 Marks &bull; AO4]</span><span>L2: 3–4 Marks</span></div>
      <div class="ms-tariff"><strong>L1 (1–2m):</strong> Surface contrast or 1 view. &bull; <strong>L2 (3–4m):</strong> States ONE clear fundamental difference in view AND illustrates BOTH views with brief quotes.</div>
      <div class="ms-wagoll" style="font-size:7.1pt;line-height:1.28;">${formatProseHtml(sb.q3b.model)}</div>
    </div>
    <div class="ms-card">
      <div class="ms-head"><span>Question 3(c): Why Interpretations Differ [4 Marks &bull; AO4]</span><span>4 Marks</span></div>
      <div class="ms-tariff">Valid historiographical reason linking Interpretation 1 and Interpretation 2 to differing weight on Sources B &amp; C or differing historical focuses, backed with evidence.</div>
      <div class="ms-wagoll" style="font-size:7.1pt;line-height:1.28;">${formatProseHtml(sb.q3c.model)}</div>
    </div>
    ${footerHtml(10)}
  </div>`;

  // Page 11: Mark Scheme Section B (Q3d)
  const p11 = `
  <div class="a4-page">
    <div class="sec-bar" style="background:#7f1d1d;"><span>Examiner Mark Scheme &amp; Grade 9 WAGOLL &bull; Question 3(d)</span><span>16 Marks + 4 SPaG</span></div>
    <div class="ms-card" style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="ms-head"><span>Question 3(d): Evaluative Essay on Historical Interpretations</span><span>Level 4: 13–16 + 4 SPaG</span></div>
      <div class="ms-tariff">
        <strong>L1 (1–4m):</strong> Simple agreement/disagreement. &bull; <strong>L2 (5–8m):</strong> Uses points from extracts with weak own context. &bull; <strong>L3 (9–12m):</strong> Evaluates both views with accurate knowledge &amp; justified conclusion. &bull; <strong>L4 (13–16m):</strong> Sustained evaluation of both views—testing claims with precise own context, noting how authors convey emphasis, and delivering a criteria-led verdict. &bull; <strong>SPaG (0–4m):</strong> 4m for consistent accuracy &amp; specialist CCP/Chinese historical terms.
      </div>
      <div class="ms-wagoll" style="font-size:7.4pt;line-height:1.35;">${formatProseHtml(sb.q3d.model)}</div>
    </div>
    ${footerHtml(11)}
  </div>`;

  // Page 12: Score Breakdown & Target Back Cover
  const anchorList = (cov.anchorDates || [])
    .map((a) => `<tr><td style="font-weight:800;width:95px;">${esc(a.date)}</td><td>${esc(a.event)}</td></tr>`)
    .join('');

  const p12 = `
  <div class="a4-page">
    <div class="masthead">
      <span class="masthead-brand">Paper 3 Self-Assessment &amp; Diagnostic Target Ledger</span>
      <span class="masthead-code">Key Topic ${ktNum} &bull; ${esc(ktMeta.dateRange)}</span>
    </div>
    <table class="tariff-table">
      <thead><tr><th>Question</th><th>Pupil Score</th><th>Max</th><th>Teacher / Peer Action Point (What Lifts Next Band?)</th></tr></thead>
      <tbody>
        <tr><td>Q1 Inference (Source A)</td><td></td><td>4</td><td></td></tr>
        <tr><td>Q2 Explain Why (Causation)</td><td></td><td>12</td><td></td></tr>
        <tr><td>Q3(a) Source Utility (B &amp; C)</td><td></td><td>8</td><td></td></tr>
        <tr><td>Q3(b) Main Difference (Ints 1–2)</td><td></td><td>4</td><td></td></tr>
        <tr><td>Q3(c) Why Views Differ</td><td></td><td>4</td><td></td></tr>
        <tr><td>Q3(d) Evaluative Essay + SPaG</td><td></td><td>20</td><td></td></tr>
        <tr style="background:#fef2f2;"><td><strong>TOTAL PAPER 3 SCORE</strong></td><td></td><td><strong>52</strong></td><td><strong>Indicative Grade Band:</strong></td></tr>
      </tbody>
    </table>
    <div style="font-size:8.0pt;font-weight:900;color:#7f1d1d;text-transform:uppercase;margin:4px 0;">High-Yield KT${ktNum} Date Anchors for Quick Recall</div>
    <table class="tariff-table"><tbody>${anchorList}</tbody></table>
    <div style="border:1.3px solid #0f172a;border-radius:4px;padding:8px 10px;background:#f8fafc;flex:1;min-height:0;display:flex;flex-direction:column;">
      <div style="font-size:7.8pt;font-weight:900;text-transform:uppercase;margin-bottom:4px;">Next-Step Redraft Target (One Paragraph Upgrade):</div>
      <div class="lines-wrap">${renderLines(7, 8.0)}</div>
    </div>
    <div style="font-size:6.7pt;color:#475569;text-align:center;margin-top:6px;line-height:1.35;">
      Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. The History Revision Hub is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited.
    </div>
    ${footerHtml(12)}
  </div>`;

  return p1 + p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9 + p10 + p11 + p12;
}

function wrapHtml(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(title)}</title>
  ${getStyleBlock()}
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

async function run() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });
  fs.mkdirSync(SUB_PDFS_DIR, { recursive: true });

  const imgPaths = new Set();
  const ktIds = ['KT1', 'KT2', 'KT3', 'KT4'];
  for (const ktId of ktIds) {
    const cov = COVER_DETAILS[ktId];
    const sb = MAOS_CHINA_SECTION_B[ktId];
    const cfg = MAOS_CHINA_ENQUIRY_CONFIGS[ktId][MOCK_LESSON_BY_KT[ktId].cfgIdx];
    if (cov && cov.imgRel) imgPaths.add(cov.imgRel);
    if (sb && sb.sourceB && sb.sourceB.image) imgPaths.add(sb.sourceB.image);
    if (cfg && cfg.fourMark && cfg.fourMark.sourceImage) imgPaths.add(cfg.fourMark.sourceImage);
  }

  const imgMap = {};
  for (const rel of imgPaths) {
    imgMap[rel] = await compressImageToDataUri(rel, 900);
  }

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const ktPdfPaths = [];
  const fullBodyChunks = [];

  try {
    for (const ktId of ktIds) {
      const ktLower = ktId.toLowerCase();
      const body = buildKtHtmlBody(ktId, imgMap);
      fullBodyChunks.push(body);

      const html = wrapHtml(`Mao's China 1945–76 — ${ktId} Mastery Exam Pack (1HI0/32)`, body);
      const pubHtmlPath = path.join(PUB_UNIT_DIR, `mastery_pack_${ktId}.html`);
      const unitHtmlPath = path.join(UNIT_DIR, `mastery_pack_${ktId}.html`);
      fs.writeFileSync(pubHtmlPath, html, 'utf8');
      fs.writeFileSync(unitHtmlPath, html, 'utf8');

      const pdfPath = path.join(PDFS_DIR, `maos_china_mastery_pack_${ktId}.pdf`);
      const page = await browser.newPage();
      await page.goto('file:///' + pubHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();

      const tmp = `${pdfPath}.tmp.${process.pid}`;
      fs.writeFileSync(tmp, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch (_) {}
      fs.renameSync(tmp, pdfPath);

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 12) {
        throw new Error(`❌ ${ktId} Mastery Pack page count mismatch: expected 12, got ${parsed.numpages}`);
      }
      const mirrorPdf = path.join(SUB_PDFS_DIR, `maos_china_${ktLower}_mastery_pack.pdf`);
      fs.copyFileSync(pdfPath, mirrorPdf);
      ktPdfPaths.push(pdfPath);

      const miB = fs.statSync(pdfPath).size / (1024 * 1024);
      console.log(`✅ Compiled ${ktId} Mastery Exam Pack: ${parsed.numpages}/12 pages (${miB.toFixed(2)} MiB)`);
    }
  } finally {
    await browser.close();
  }

  const fullHtml = wrapHtml(
    "Complete Course Mastery Exam Pack — Mao's China, 1945–76 (1HI0/32)",
    fullBodyChunks.join('\n'),
  );
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), fullHtml, 'utf8');
  fs.writeFileSync(path.join(UNIT_DIR, 'mastery_pack_full.html'), fullHtml, 'utf8');

  const merged = await PDFDocument.create();
  for (const p of ktPdfPaths) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const fullPdfPath = path.join(PDFS_DIR, 'maos_china_mastery_pack_FULL.pdf');
  const fullBytes = await merged.save({ useObjectStreams: true });
  const tmpFull = `${fullPdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpFull, fullBytes);
  try { fs.unlinkSync(fullPdfPath); } catch (_) {}
  fs.renameSync(tmpFull, fullPdfPath);

  const parsedFull = await pdfParse(fs.readFileSync(fullPdfPath));
  if (parsedFull.numpages !== 48) {
    throw new Error(`❌ FULL Mastery Pack page count mismatch: expected 48, got ${parsedFull.numpages}`);
  }
  const fullMiB = fullBytes.length / (1024 * 1024);
  if (fullMiB >= 20) {
    throw new Error(`❌ FULL Mastery Pack exceeded 20 MiB (${fullMiB.toFixed(2)} MiB)`);
  }
  fs.copyFileSync(fullPdfPath, path.join(SUB_PDFS_DIR, 'maos_china_mastery_pack_FULL.pdf'));
  console.log(`✅ Compiled FULL Mastery Exam Pack: ${parsedFull.numpages}/48 pages (${fullMiB.toFixed(2)} MiB)`);
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in Mao’s China Mastery Pack generator:', err);
    process.exit(1);
  });
}

module.exports = { run };
