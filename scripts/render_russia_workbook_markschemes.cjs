/**
 * scripts/render_russia_workbook_markschemes.cjs
 *
 * Compiles the FIVE Page-Matched Teacher Mark Scheme & Grade 9 WAGOLL Booklets for
 * Pearson Edexcel GCSE (9–1) History Paper 3 (Option 30 / 1HI0/30):
 * Russia and the Soviet Union, 1917–41 (KT1–KT4 + MASTER).
 *
 * Outputs:
 *  - HTMLs in public/units/russia_soviet_union/ & units/russia_soviet_union/:
 *      workbook_markscheme_KT1.html .. workbook_markscheme_KT4.html, workbook_markscheme_MASTER.html
 *  - PDFs in public/pdfs/ (< 24 MiB per KT; MASTER < 18 MiB):
 *      russia_soviet_union_workbook_markscheme_KT1.pdf .. KT4.pdf + russia_soviet_union_workbook_markscheme_MASTER.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const {
  COVER_DETAILS,
  RUSSIA_SPINE_CANVAS,
} = require('./render_russia_twopage_workbook.cjs');
const { RUSSIA_KEY_TOPICS_METADATA } = require('./components/russia_workbook_metadata.cjs');
const { RUSSIA_ENQUIRY_CONFIGS } = require('./components/russia_enquiry_configs.cjs');
const RUSSIA_SECTION_B = require('./components/russia_section_b_data.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'russia_soviet_union');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'russia_soviet_union');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'data', 'russia_soviet_union.json'), 'utf8'),
);
const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'russia_soviet_union.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const CAPSTONE_LESSON_BY_KT = {
  KT1: 'lesson_1_4',
  KT2: 'lesson_2_2',
  KT3: 'lesson_3_2',
  KT4: 'lesson_4_2',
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
  return String(text || '')
    .trim()
    .split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p style="margin: 0 0 8px 0;">${p.includes('<p') ? p : esc(stripTags(p))}</p>`)
    .join('\n');
}

function renderStageCribTable(lessonData, startPage) {
  const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lessonData.id]) || [];
  const isThematic = lessonData.spine_mode === 'thematic';
  const rowsHtml = (lessonData.workbook_stages || [])
    .map((st, idx) => {
      const cribObj = stageCribArr[idx] || {};
      const bullets = (cribObj.passage || []).map((p) => `<li>${esc(p.bullet)}</li>`).join('');
      const badge = isThematic ? st.theme || st.date || '' : st.date || st.theme || '';
      const qText = (st.questionHeading || st.question || '').trim();
      return `
        <tr>
          <td style="width: 96px; font-weight: 800; white-space: nowrap;">Stage ${st.step || idx + 1}<div style="font-size: 0.74rem; color: #475569; font-weight: 600;">${esc(badge)}</div></td>
          <td style="width: 34%; font-weight: 700;">${esc(qText)}</td>
          <td><ul style="margin: 0; padding-left: 16px;">${bullets}</ul></td>
        </tr>`;
    })
    .join('\n');

  return `
    <div style="margin-bottom: 12px;">
      <div class="sub-q-header">
        <span>Page ${startPage} &bull; 5-Stage Chronological Spine — Teacher Factual Crib Sheet</span>
        <span class="tariff-chip">1-to-1 Stage Notes Key</span>
      </div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Stage</th>
            <th>Printed Stage Question</th>
            <th>Expected Pupil Shorthand Facts &amp; Mechanisms</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function renderEnquiryLessonMarkScheme(cfg, lessonData, ktNum, idxInKt) {
  const p1 = 4 + idxInKt * 3;
  const p2 = p1 + 1;
  const p3 = p1 + 2;
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
  const q1 = qs.find((q) => q.type === '4-mark') || {};
  const q2 = qs.find((q) => q.type === '12-mark') || {};
  const fm = cfg.fourMark || {};
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${p1}–${p3}</span>
        <span class="spec-pill">KT ${ktNum}.${cfg.lessonNum} &bull; Paper 3 Section A Enquiry</span>
      </div>
      <div class="q-title">${esc(subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${p1}):</strong> ${esc(lessonData.enquiry || cfg.enquiryQuestion)}
      </div>

      ${renderStageCribTable(lessonData, p1)}

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages ${p2}–${p3} &bull; Question 2: Explain Why (Causation)</span>
          <span class="tariff-chip">12 Marks (AO1: 6, AO2: 6)</span>
        </div>
        <div class="stem-line">${esc(cfg.examStem)}</div>
        <div style="font-size: 0.81rem; color: #475569; margin-bottom: 6px;">
          <strong>Stimulus bullets printed:</strong> &bull; ${esc(cfg.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(cfg.stimulus[1])}
        </div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q2 Tariff (12 Marks — AO1: 6, AO2: 6):</strong><br>
          &bull; <strong>Level 1 (1–3m):</strong> Simple or generalised statements about causes.<br>
          &bull; <strong>Level 2 (4–6m):</strong> Descriptive explanation with implicit causal links (capped at 5m without own knowledge beyond the two stimulus bullets).<br>
          &bull; <strong>Level 3 (7–9m):</strong> Directed causal explanation across multiple reasons supported by accurate factual detail.<br>
          &bull; <strong>Level 4 (10–12m):</strong> Coherent, sustained multi-factor explanation showing how causes interacted, integrating precise own knowledge beyond stimulus.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Essay (12 / 12 Marks):</div>
          ${formatProseHtml(q2.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p3} &bull; Question 1: Inference from Source</span>
          <span class="tariff-chip">4 Marks (AO3)</span>
        </div>
        <div class="stem-line">${esc(fm.stem)}</div>
        <div style="font-size: 0.80rem; color: #475569; margin-bottom: 6px; font-style: italic;">
          <strong>Printed Source (${esc(fm.provenance)}):</strong> ${esc(stripTags(fm.sourceExcerpt))}
        </div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q1 Tariff (4 Marks — 2 &times; (1m Valid Inference + 1m Supporting Detail)):</strong><br>
          Award 1 mark for each distinct deduction going beyond surface paraphrase (max 2), plus 1 mark for each matching verbatim quote or precise visual/textual detail supporting it (max 2). Never award credit for quoting without stating an inference.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(q1.model || '')}
        </div>
      </div>
    </div>`;
}

function renderTimelineKeySection(ktId, ktNum, ktMeta) {
  const spineCfg = RUSSIA_SPINE_CANVAS[ktId];
  const allNodes = [
    ...spineCfg.spineLeft.map((n, i) => ({ ...n, num: i + 1, page: 2 })),
    ...spineCfg.spineRight.map((n, i) => ({ ...n, num: i + 5, page: 3 })),
  ];
  const rows = allNodes
    .map(
      (n) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 64px;">p.${n.page} #${n.num}</td>
        <td style="font-weight: 700; width: 28%;">${n.date}<div style="color: #047857;">${n.title}</div><span style="font-size: 0.72rem; color: #64748b;">(${n.kt})</span></td>
        <td><strong>&#9666; Left Branch:</strong> ${n.leftCue}</td>
        <td><strong>Right Branch &#9656;:</strong> ${n.rightCue}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 2–3 &bull; Revision Timeline Mind-Map Key</span>
        <span class="spec-pill">Key Topic ${ktNum}: ${esc(ktMeta.title)} (${esc(ktMeta.dateRange)})</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Revision Timeline &amp; Consolidate Branches</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Margin Branch (Causes &amp; Triggers)</th>
            <th>Right Margin Branch (Impact &amp; Shift)</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderSectionBCapstoneMarkScheme(ktId, ktNum) {
  const sb = RUSSIA_SECTION_B[ktId];
  const capLessonId = CAPSTONE_LESSON_BY_KT[ktId];

  return `
    <div class="q-card" style="border-color: #0f284e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f284e;">Printed Workbook Pages 16–19 &bull; Section B Capstone Key</span>
        <span class="spec-pill">Key Topic ${ktNum} Assessment &bull; Linked Digital Capstone: ${esc(capLessonId)}</span>
      </div>
      <div class="q-title">Section B Capstone Mark Scheme &amp; Grade 9 WAGOLLs (36 Marks + 4 SPaG)</div>
      <div style="font-size: 0.85rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Focus:</strong> ${esc(sb.enquiryTopic)} &bull; Audio tours for Sources B &amp; C live in Digital Hub Lesson <code>${esc(capLessonId)}</code>.
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages 16–17 &bull; Question 3(a): Source Utility (Sources B &amp; C)</span>
          <span class="tariff-chip">8 Marks (AO3 Source Evaluation)</span>
        </div>
        <div class="stem-line">${esc(sb.q3a.stem)}</div>
        <div style="font-size: 0.80rem; color: #475569; margin-bottom: 6px;">
          <strong>Printed Sources:</strong> Source B (<em>${esc(sb.sourceB.heading)}</em>) &amp; Source C (<em>${esc(sb.sourceC.heading)}</em>)
        </div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(a) Utility Tariff (8 Marks — AO3):</strong><br>
          &bull; <strong>Level 1 (1–2m):</strong> Simple judgements on utility from surface content or undeveloped provenance statements.<br>
          &bull; <strong>Level 2 (3–5m):</strong> Reasoned judgements supported by content OR provenance evaluation with some contextual knowledge.<br>
          &bull; <strong>Level 3 (6–8m):</strong> Sustained evaluation of <strong>BOTH Sources B and C</strong> for the enquiry, balancing Content + Provenance (Nature, Origin, Purpose) + Contextual Knowledge (COPE Triangle). Do not dismiss propaganda/partisan bias—explain what its motive reveals.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatProseHtml(sb.q3a.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page 17 &bull; Question 3(b): Main Difference Between Interpretations 1 &amp; 2</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(sb.q3b.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(b) Tariff (4 Marks — AO4):</strong><br>
          &bull; <strong>Level 1 (1–2m):</strong> Identifies a surface detail difference or supports only one interpretation.<br>
          &bull; <strong>Level 2 (3–4m):</strong> Explains ONE fundamental difference in overall view/argument AND backs BOTH Interpretation 1 and Interpretation 2 with exact quotes or details.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(sb.q3b.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page 18 &bull; Question 3(c): Why Interpretations 1 &amp; 2 Give Different Views</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(sb.q3c.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(c) Tariff (4 Marks — AO4):</strong><br>
          Valid reasons include: historians placed different weight on Sources B &amp; C (match Int 1 to one source and Int 2 to the other), asked different historical questions, or wrote from different hindsight/focuses. Back the link with brief quotes from both interpretations and sources for 4/4.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatProseHtml(sb.q3c.model || '')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Pages 18–19 &bull; Question 3(d): Evaluative Essay on Interpretations</span>
          <span class="tariff-chip">16 Marks (AO4) + 4 SPaG = 20 Marks</span>
        </div>
        <div class="stem-line">${esc(sb.q3d.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 3 Q3(d) Tariff (16 Marks + 4 SPaG):</strong><br>
          &bull; <strong>Level 1 (1–4m):</strong> Simple agreement/disagreement using generalised statements.<br>
          &bull; <strong>Level 2 (5–8m):</strong> Explains agreement/disagreement by selecting points from the extracts with limited own knowledge.<br>
          &bull; <strong>Level 3 (9–12m):</strong> Evaluates both interpretations using accurate contextual knowledge to reach a supported judgement.<br>
          &bull; <strong>Level 4 (13–16m):</strong> Sustained, criteria-led evaluation judging both interpretations side-by-side with precise own knowledge and an explicit verdict.<br>
          &bull; <strong>SPaG (0–4m):</strong> Threshold (1m) &bull; Intermediate (2–3m) &bull; High performance with specialist historical terminology (4m).
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Evaluative Essay WAGOLL (16 / 16 + 4 SPaG):</div>
          ${formatProseHtml(sb.q3d.model || '')}
        </div>
      </div>
    </div>`;
}

function renderKtMarkSchemeBody(ktId) {
  const ktMeta = RUSSIA_KEY_TOPICS_METADATA[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const cover = COVER_DETAILS[ktId];
  const cfgs = RUSSIA_ENQUIRY_CONFIGS[ktId] || [];

  const anchorRows = cover.anchorDates
    .map((d) => `<tr><td style="font-weight: 800; width: 130px; white-space: nowrap;">${esc(d.date)}</td><td>${esc(d.event)}</td></tr>`)
    .join('\n');

  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
        Key Topic ${ktNum}: ${esc(ktMeta.title)}
      </h1>
      <div style="font-size: 0.88rem; color: #ecfdf5;">
        Matches 20-Page Printed Pupil Workbook Page-for-Page (Pages 1–20) &bull; Pearson Edexcel GCSE History Paper 3 (Option 30 / 1HI0/30)
      </div>
    </div>

    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Front Cover (p.1) &amp; Back Cover (p.20)</span>
        <span class="spec-pill">${esc(cover.heading)} (${esc(ktMeta.dateRange)})</span>
      </div>
      <div style="font-size: 0.87rem; line-height: 1.52; margin-bottom: 10px;">
        <strong>Front Cover Narrative Overview:</strong> ${esc(cover.para1)} ${esc(cover.para2)}
      </div>
      <div style="font-size: 0.85rem; line-height: 1.48; margin-bottom: 10px; background: #ecfdf5; border-left: 3px solid #047857; padding: 7px 11px; border-radius: 3px;">
        <strong>Cover Class Discussion Launch:</strong> ${esc(cover.discussionPrompt)}
      </div>
      <table class="level-table">
        <thead><tr><th>Anchor Date</th><th>Cover Specification Milestone</th></tr></thead>
        <tbody>${anchorRows}</tbody>
      </table>
    </div>
  `;

  out += renderTimelineKeySection(ktId, ktNum, ktMeta);

  cfgs.forEach((cfg, idx) => {
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);
    out += renderEnquiryLessonMarkScheme(cfg, lessonData, ktNum, idx);
  });

  out += renderSectionBCapstoneMarkScheme(ktId, ktNum);
  return out;
}

function buildHtmlDocument(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${esc(title)} — Teacher Mark Scheme</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,800;1,700&display=swap');
  * { box-sizing: border-box; }
  body {
    font-family: 'Inter', -apple-system, sans-serif;
    line-height: 1.48;
    color: #0f172a;
    margin: 0;
    padding: 0;
    background: #ffffff;
  }
  .banner {
    background: linear-gradient(135deg, #064e3b 0%, #047857 100%);
    color: #ffffff;
    padding: 18px 24px;
    border-radius: 6px;
    margin-bottom: 18px;
  }
  .q-card {
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 16px 20px;
    margin-bottom: 18px;
    background: #ffffff;
    page-break-inside: auto;
  }
  .page-pill-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }
  .page-pill {
    display: inline-block;
    background: #047857;
    color: #ffffff;
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 3px 9px;
    border-radius: 3px;
  }
  .spec-pill {
    display: inline-block;
    background: #e2e8f0;
    color: #1e293b;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 3px 9px;
    border-radius: 3px;
  }
  .q-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 1.15rem;
    font-weight: 800;
    color: #0f172a;
    margin: 4px 0 6px 0;
  }
  .sub-q-block {
    border-top: 1px solid #e2e8f0;
    padding-top: 10px;
    margin-top: 10px;
    page-break-inside: auto;
  }
  .sub-q-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f1f5f9;
    padding: 6px 10px;
    border-radius: 4px;
    font-weight: 700;
    font-size: 0.85rem;
    color: #0f172a;
    margin-bottom: 8px;
  }
  .tariff-chip {
    background: #0f172a;
    color: #ffffff;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 3px;
    white-space: nowrap;
  }
  .stem-line {
    font-weight: 700;
    font-size: 0.90rem;
    color: #0f284e;
    margin-bottom: 6px;
  }
  .clue-box {
    background: #fefce8;
    border: 1px solid #fde047;
    border-left: 4px solid #ca8a04;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 0.81rem;
    color: #713f12;
    margin-bottom: 10px;
    page-break-inside: avoid;
  }
  .model-box {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-left: 4px solid #15803d;
    padding: 10px 14px;
    border-radius: 4px;
    font-size: 0.84rem;
    line-height: 1.54;
    color: #14532d;
  }
  .wagoll-label {
    font-weight: 800;
    color: #15803d;
    text-transform: uppercase;
    font-size: 0.72rem;
    letter-spacing: 0.05em;
    margin-bottom: 5px;
  }
  .level-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.79rem;
    margin-bottom: 8px;
  }
  .level-table th {
    background: #f1f5f9;
    text-align: left;
    padding: 6px 8px;
    border: 1px solid #cbd5e1;
    font-weight: 800;
    color: #0f172a;
  }
  .level-table td {
    padding: 6px 8px;
    border: 1px solid #cbd5e1;
    vertical-align: top;
  }
  .level-table tr {
    page-break-inside: avoid;
  }
  @media print {
    body { margin: 0; }
    .kt-break { page-break-before: always; break-before: page; }
  }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

async function compileAll() {
  const args = process.argv.slice(2);
  const allKts = ['KT1', 'KT2', 'KT3', 'KT4'];
  const requested = args.length > 0 && !args.includes('all') ? args.filter((k) => allKts.includes(k)) : allKts;
  const buildMaster = args.length === 0 || args.includes('all') || args.includes('MASTER');

  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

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

  const compiledKtPdfs = [];
  const ktBodies = [];

  try {
    for (const ktId of requested) {
      const ktMeta = RUSSIA_KEY_TOPICS_METADATA[ktId];
      const body = renderKtMarkSchemeBody(ktId);
      ktBodies.push({ ktId, body });

      const htmlDoc = buildHtmlDocument(
        `Russia & Soviet Union ${ktId}: ${ktMeta.title}`,
        body,
      );
      const htmlName = `workbook_markscheme_${ktId}.html`;
      fs.writeFileSync(path.join(PUBLIC_UNIT_DIR, htmlName), htmlDoc, 'utf8');
      fs.writeFileSync(path.join(UNIT_DIR, htmlName), htmlDoc, 'utf8');

      const page = await browser.newPage();
      await page.setContent(htmlDoc, { waitUntil: ['load', 'networkidle0'] });
      await page.evaluateHandle('document.fonts.ready');

      const pdfPath = path.join(PDFS_DIR, `russia_soviet_union_workbook_markscheme_${ktId}.pdf`);
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate:
          '<div style="width: 100%; font-family: Inter, sans-serif; font-size: 7.5pt; color: #64748b; padding: 0 12mm; display: flex; justify-content: space-between;">' +
          `<span>The History Revision Hub &bull; Russia &amp; Soviet Union (1917–41) &bull; ${ktId} Mark Scheme &amp; WAGOLLs</span>` +
          '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>' +
          '</div>',
      });
      const tmpPdf = pdfPath + '.tmp';
      fs.writeFileSync(tmpPdf, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch {}
      fs.renameSync(tmpPdf, pdfPath);
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      const sizeKb = (fs.statSync(pdfPath).size / 1024).toFixed(0);
      console.log(`✅ Compiled Mark Scheme ${ktId}: ${parsed.numpages} pages (${sizeKb} KB) -> ${path.basename(pdfPath)}`);
      compiledKtPdfs.push(pdfPath);
    }

    if (buildMaster && compiledKtPdfs.length === 4) {
      const masterBody = ktBodies
        .map(({ body }, idx) => (idx === 0 ? body : `<div class="kt-break"></div>\n${body}`))
        .join('\n');
      const masterHtml = buildHtmlDocument(
        'Russia and the Soviet Union, 1917–41 — Complete Teacher Mark Scheme & WAGOLLs',
        masterBody,
      );
      fs.writeFileSync(path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterHtml, 'utf8');
      fs.writeFileSync(path.join(UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterHtml, 'utf8');

      const merged = await PDFDocument.create();
      for (const p of compiledKtPdfs) {
        const sub = await PDFDocument.load(fs.readFileSync(p));
        const copied = await merged.copyPages(sub, sub.getPageIndices());
        copied.forEach((pg) => merged.addPage(pg));
      }
      const masterPdfBytes = await merged.save({ useObjectStreams: true });
      const masterPdfPath = path.join(PDFS_DIR, 'russia_soviet_union_workbook_markscheme_MASTER.pdf');
      const tmpMaster = masterPdfPath + '.tmp';
      fs.writeFileSync(tmpMaster, masterPdfBytes);
      try { fs.unlinkSync(masterPdfPath); } catch {}
      fs.renameSync(tmpMaster, masterPdfPath);
      const parsedMaster = await pdfParse(fs.readFileSync(masterPdfPath));
      const mb = (fs.statSync(masterPdfPath).size / (1024 * 1024)).toFixed(2);
      console.log(`✅ Compiled MASTER Mark Scheme: ${parsedMaster.numpages} pages (${mb} MiB)`);
    }
  } finally {
    await browser.close();
  }
}

compileAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
