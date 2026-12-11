/**
 * scripts/render_medicine_workbook_markschemes.cjs
 *
 * Compiles the 6 Page-Matched Teacher Mark Scheme & Grade 9 WAGOLL Booklets for
 * Pearson Edexcel GCSE (9–1) History Paper 1 (Option 11 / 1HI0/11):
 * Medicine in Britain, c1250–present and The British Sector of the Western Front, 1914–18.
 *
 * Outputs:
 *  - HTMLs in public/units/edexcel_medicine/ & units/edexcel_medicine/:
 *      workbook_markscheme_{medieval,renaissance,18th_19th,modern,western_front,MASTER}.html
 *  - PDFs in public/pdfs/ (strictly < 24 MiB per unit; MASTER < 18 MiB):
 *      edexcel_medicine_pupil_workbook_{medieval,renaissance,18th_19th,modern,western_front,master}_markscheme.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');

const { buildBookletConfig: buildMedieval } = require('./render_medicine_medieval_twopage_workbook.cjs');
const { buildBookletConfig: buildRenaissance } = require('./render_medicine_renaissance_twopage_workbook.cjs');
const { buildBookletConfig: build18th19th } = require('./render_medicine_18th_19th_twopage_workbook.cjs');
const { buildBookletConfig: buildModern } = require('./render_medicine_modern_twopage_workbook.cjs');
const { wfConfigs } = require('./render_medicine_western_front_twopage_workbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'edexcel_medicine');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'edexcel_medicine');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'edexcel_medicine.json'), 'utf8'));
const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'edexcel_medicine.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const ERA_BUILDERS = [
  { key: 'medieval', label: 'Medieval Medicine (c1250–c1500)', getBooklet: buildMedieval },
  { key: 'renaissance', label: 'Renaissance Medicine (c1500–c1700)', getBooklet: buildRenaissance },
  { key: '18th_19th', label: 'Industrial & 19th-Century Medicine (c1700–c1900)', getBooklet: build18th19th },
  { key: 'modern', label: 'Modern Medicine (c1900–present)', getBooklet: buildModern },
];

const WF_TIMELINE_MILESTONES = [
  { num: 1, page: 2, date: 'Oct 1914', title: 'First Battle of Ypres & Ypres Salient', kt: 'KT 5.1', leftCue: '3-sided German salient & flooded clay', rightCue: 'Trench stalemate & shell-crater evac' },
  { num: 2, page: 2, date: 'Apr 1915', title: 'Second Battle of Ypres: Gas & Helmets', kt: 'KT 5.2–5.3', leftCue: 'First German chlorine gas release', rightCue: 'Hypo-helmets, PH hoods & Brodie helmets' },
  { num: 3, page: 2, date: 'Dec 1915', title: 'Thomas Splint Deployed at the Front', kt: 'KT 5.5', leftCue: 'Compound femur shock (80% mortality)', rightCue: 'Rigid traction cuts deaths to ~20%' },
  { num: 4, page: 3, date: 'July 1916', title: 'Battle of the Somme & Carrel-Dakin', kt: 'KT 5.3–5.5', leftCue: '57,000+ casualties on 1 July; deep mud', rightCue: 'Debridement & hypochlorite wound flush' },
  { num: 5, page: 3, date: 'Apr 1917', title: 'Arras Chalk Caves Underground Hospital', kt: 'KT 5.1 & 5.4', leftCue: '700-bed underground RAMC wards', rightCue: 'Electric lights, operating theatres & water' },
  { num: 6, page: 3, date: 'Nov 1917', title: 'Battle of Cambrai: Robertson Blood Bank', kt: 'KT 5.6', leftCue: 'Citrate + glucose cold-stored Type O blood', rightCue: 'Pre-stored shock resuscitation ahead of battle' },
];

const WF_ANCHOR_DATES = [
  { date: 'Oct 1914', event: 'First Ypres; trench stalemate & RAMC evacuation chain established' },
  { date: 'Apr 1915', event: 'Second Ypres: chlorine gas & introduction of Brodie steel helmet' },
  { date: 'Dec 1915', event: 'Thomas Splint adopted, cutting compound femur fracture deaths from 80% to 20%' },
  { date: 'July 1916', event: 'Somme offensive; wound debridement & Carrel-Dakin antiseptic flush scaled up' },
  { date: 'Apr 1917', event: 'Battle of Arras: 700-bed underground hospital carved beneath the town' },
  { date: 'Nov 1917', event: 'Cambrai: Captain Oswald Robertson operates first pre-stored refrigerated Blood Bank' },
];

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

function sanitizeInlineModelHtml(html) {
  let s = String(html || '').trim();
  if (!s) return '';
  const tokens = [];
  const keepTag = (tag) => {
    const idx = tokens.length;
    tokens.push(tag);
    return `__SAFE_TAG_${idx}__`;
  };
  s = s.replace(/<\/?(strong|em|b|i)\s*>/gi, (m) => keepTag(m.toLowerCase()));
  s = s.replace(/<br\s*\/?>/gi, () => keepTag('<br>'));
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\s+([.,;:!?])/g, '$1');
  s = esc(s);
  s = s.replace(/__SAFE_TAG_(\d+)__/g, (_, i) => tokens[Number(i)] || '');
  return s.replace(/(?:\s*<br>\s*){3,}/g, '<br><br>').trim();
}

function getParagraphLabels(mode, count) {
  if (mode === 'explain_why_12') {
    const labels = [
      'Paragraph 1 — Reason 1',
      'Paragraph 2 — Reason 2',
      'Paragraph 3 — Reason 3 (Own Knowledge)',
    ];
    return Array.from({ length: count }, (_, i) => labels[i] || `Paragraph ${i + 1}`);
  }
  if (mode === 'evaluative_essay_16m') {
    const labels = [
      'Introduction — Line of Argument',
      'Paragraph 1 — Stated Factor',
      'Paragraph 2 — Competing Factor',
      'Paragraph 3 — Further Factor / Criteria',
      'Conclusion — Sustained Verdict',
    ];
    return Array.from({ length: count }, (_, i) => labels[i] || `Paragraph ${i + 1}`);
  }
  if (mode === 'utility_8m') {
    const labels = [
      'Source A — Content, Provenance & Context',
      'Source B — Content, Provenance & Context',
      'Overall Comparison',
    ];
    return Array.from({ length: count }, (_, i) => labels[i] || `Paragraph ${i + 1}`);
  }
  return Array.from({ length: count }, (_, i) => `Paragraph ${i + 1}`);
}

function formatModelProseHtml(text, mode = 'short') {
  const raw = String(text || '').trim();
  if (!raw) return '';
  let paras = [];
  if (/<p\b/i.test(raw)) {
    const matches = [...raw.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]);
    if (matches.length) {
      paras = matches;
    } else {
      paras = raw.split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i);
    }
  } else {
    paras = raw.split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i);
  }
  const cleanParas = paras.map(sanitizeInlineModelHtml).filter(Boolean);
  if (!cleanParas.length) return '';
  if (cleanParas.length === 1) {
    return `<p class="wagoll-single-p">${cleanParas[0]}</p>`;
  }
  const labels = getParagraphLabels(mode, cleanParas.length);
  return cleanParas
    .map(
      (p, idx) => `
      <div class="wagoll-para">
        <div class="wagoll-para-tag">${esc(labels[idx])}</div>
        <p>${p}</p>
      </div>`,
    )
    .join('\n');
}

function renderStageCribTable(lessonId, stages, startPage) {
  const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lessonId]) || [];
  const lessonData = LESSON_MAP[lessonId] || {};
  const wbStages = lessonData.workbook_stages || [];
  const isThematic = lessonData.spine_mode === 'thematic';

  const rowsHtml = (stages || wbStages)
    .map((st, idx) => {
      const cribObj = stageCribArr[idx] || {};
      const bullets = (cribObj.passage || []).map((p) => `<li>${esc(p.bullet)}</li>`).join('');
      const stData = wbStages[idx] || {};
      const badge = isThematic
        ? st.theme || stData.theme || st.dates || st.date || ''
        : st.dates || st.date || stData.date || st.theme || '';
      const qText = (st.focusClue || st.questionHeading || st.question || stData.questionHeading || st.title || '').trim();
      return `
        <tr>
          <td style="width: 92px; font-weight: 800; white-space: nowrap;">Stage ${idx + 1}<div style="font-size: 0.74rem; color: #475569; font-weight: 600;">${esc(stripTags(badge))}</div></td>
          <td style="width: 34%; font-weight: 700;">${esc(stripTags(qText))}</td>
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

function renderThematicLessonMarkScheme(cfg, idxInEra, ktNum) {
  const p1 = 4 + idxInEra * 3;
  const p2 = p1 + 1;
  const p3 = p1 + 2;
  const lessonData = LESSON_MAP[cfg.id];
  if (!lessonData) throw new Error(`Missing medicine lesson ${cfg.id}`);
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];

  const q4m = qs.find((q) => q.type === 'similarity_4m' || q.type === 'difference_4m') || {};
  const qExt = qs.find((q) => q.type === 'evaluative_essay_16m' || q.type === 'explain_why_12') || {};
  const isEval16 = /16/.test(String(cfg.tariff || '')) || qExt.type === 'evaluative_essay_16m';
  const fm = cfg.fourMark || {};
  const subTitle = (cfg.title || lessonData.title || '').replace(/^KT\d+\.\d+\s*:\s*/i, '').trim();

  const extLadderHtml = isEval16
    ? `<strong>Edexcel Paper 1 Q5/Q6 Evaluative Essay Tariff (16 Marks + 4 SPaG — AO1: 6, AO2: 10):</strong><br>
       &bull; <strong>Level 1 (1–4m):</strong> Simple or generalised statements; limited factual support.<br>
       &bull; <strong>Level 2 (5–8m):</strong> Descriptive explanation with implicit links to the statement (max 6m without own knowledge beyond stimulus).<br>
       &bull; <strong>Level 3 (9–12m):</strong> Balanced explanation testing both the named factor and alternatives with accurate period detail.<br>
       &bull; <strong>Level 4 (13–16m):</strong> Sustained, criteria-led judgement weighing factors across the period with precise own knowledge and explicit verdict.<br>
       &bull; <strong>SPaG (0–4m):</strong> Threshold (1m) &bull; Intermediate (2–3m) &bull; High accuracy and specialist medical terminology (4m).`
    : `<strong>Edexcel Paper 1 Q4 Explain Why Tariff (12 Marks — AO1: 6, AO2: 6):</strong><br>
       &bull; <strong>Level 1 (1–3m):</strong> Simple generalised statements about causes or lack of change.<br>
       &bull; <strong>Level 2 (4–6m):</strong> Descriptive explanation (capped at 5m without own knowledge beyond the two stimulus bullets).<br>
       &bull; <strong>Level 3 (7–9m):</strong> Multi-factor causal explanation supported by accurate period detail.<br>
       &bull; <strong>Level 4 (10–12m):</strong> Coherent, sustained multi-causal explanation showing factor interaction, integrating precise own knowledge beyond stimulus.`;

  return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${p1}–${p3}</span>
        <span class="spec-pill">KT ${ktNum}.${cfg.lessonNum} &bull; Paper 1 Section B Thematic (1HI0/11)</span>
      </div>
      <div class="q-title">${esc(subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${p1}):</strong> ${esc(cfg.enquiryQuestion)}
      </div>

      ${renderStageCribTable(cfg.id, cfg.stages, p1)}

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages ${p2}–${p3} &bull; ${stripTags(cfg.tariff || (isEval16 ? 'Question 5: Evaluative Essay [16m + 4 SPaG]' : 'Question 4: Explain Why [12m]'))}</span>
          <span class="tariff-chip">${isEval16 ? '16 Marks + 4 SPaG' : '12 Marks'}</span>
        </div>
        <div class="stem-line">${esc(cfg.examStem)}</div>
        ${
          Array.isArray(cfg.stimulus) && cfg.stimulus.length >= 2
            ? `<div style="font-size: 0.81rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets printed:</strong> &bull; ${esc(stripTags(cfg.stimulus[0]))} &nbsp;&bull;&nbsp; ${esc(stripTags(cfg.stimulus[1]))}</div>`
            : ''
        }
        <div class="clue-box">${extLadderHtml}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Essay (${isEval16 ? '16 / 16 + 4 SPaG' : '12 / 12 Marks'}):</div>
          ${formatModelProseHtml(qExt.model || '', isEval16 ? 'evaluative_essay_16m' : 'explain_why_12')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p3} &bull; Question 3: ${esc(fm.type || 'Similarity / Difference')} Comparison</span>
          <span class="tariff-chip">4 Marks (AO1: 2, AO2: 2)</span>
        </div>
        <div class="stem-line">${esc(fm.question || q4m.question || '')}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 1 Q3 Tariff (4 Marks):</strong><br>
          &bull; <strong>1–2 Marks:</strong> Identifies one valid similarity/difference (1m) or illustrates ONLY ONE of the two named eras (2m).<br>
          &bull; <strong>3–4 Marks:</strong> Explains one clear similarity or difference backed by specific factual detail from <strong>BOTH</strong> named historical periods.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatModelProseHtml(q4m.model || '', 'short')}
        </div>
      </div>
    </div>`;
}

function renderEraBookletBody(eraMeta) {
  const booklet = eraMeta.getBooklet();
  const nodes = [
    ...((booklet.spinePart1 && booklet.spinePart1.nodes) || []).map((n, i) => ({ ...n, num: i + 1, page: 2 })),
    ...((booklet.spinePart2 && booklet.spinePart2.nodes) || []).map((n, i) => ({ ...n, num: i + 4, page: 3 })),
  ];

  const anchorRows = (booklet.anchorDates || [])
    .map((d) => `<tr><td style="font-weight: 800; width: 130px; white-space: nowrap;">${esc(stripTags(d.date))}</td><td>${esc(stripTags(d.event))}</td></tr>`)
    .join('\n');

  const nodeRows = nodes
    .map(
      (n) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 64px;">p.${n.page} #${n.num}</td>
        <td style="font-weight: 700; width: 28%;">${esc(stripTags(n.date))}<div style="color: #991b1b;">${esc(stripTags(n.title))}</div><span style="font-size: 0.72rem; color: #64748b;">(${esc(stripTags(n.kt))})</span></td>
        <td><strong>&#9666; Left Branch:</strong> ${esc(stripTags(n.leftCue))}</td>
        <td><strong>Right Branch &#9656;:</strong> ${esc(stripTags(n.rightCue))}</td>
      </tr>`,
    )
    .join('\n');

  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fecaca; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
        Key Topic ${booklet.keyTopicNum}: ${esc(stripTags(booklet.title))}
      </h1>
      <div style="font-size: 0.88rem; color: #fef2f2;">
        Matches 20-Page Printed Pupil Workbook Page-for-Page (Pages 1–20) &bull; Pearson Edexcel GCSE History Paper 1 (Option 11 / 1HI0/11)
      </div>
    </div>

    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Front Cover (p.1) &amp; Back Cover (p.20)</span>
        <span class="spec-pill">${esc(stripTags(booklet.cover.title))}</span>
      </div>
      <div style="font-size: 0.87rem; line-height: 1.52; margin-bottom: 10px;">
        <strong>Cover Class Discussion Prompt:</strong> <em>${esc(stripTags(booklet.cover.discussionPrompt))}</em>
      </div>
      <table class="level-table">
        <thead><tr><th>Anchor Date (p.20)</th><th>Core Specification Event to Know Cold</th></tr></thead>
        <tbody>${anchorRows}</tbody>
      </table>
    </div>

    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 2–3 &bull; Revision Timeline Mind-Map Key</span>
        <span class="spec-pill">${esc(stripTags(booklet.dateRange))}</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Chronological Spine &amp; Branches</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Turning Point</th>
            <th>Left Margin Branch (Context / Factors)</th>
            <th>Right Margin Branch (Impact / Legacy)</th>
          </tr>
        </thead>
        <tbody>${nodeRows}</tbody>
      </table>
    </div>`;

  (booklet.lessons || []).forEach((cfg, idx) => {
    out += renderThematicLessonMarkScheme(cfg, idx, booklet.keyTopicNum);
  });

  return out;
}

function renderWesternFrontBody() {
  const wfAnchorRows = WF_ANCHOR_DATES
    .map((d) => `<tr><td style="font-weight: 800; width: 120px; white-space: nowrap;">${esc(d.date)}</td><td>${esc(d.event)}</td></tr>`)
    .join('\n');

  const wfNodeRows = WF_TIMELINE_MILESTONES
    .map(
      (n) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 64px;">p.${n.page} #${n.num}</td>
        <td style="font-weight: 700; width: 28%;">${esc(n.date)}<div style="color: #991b1b;">${esc(n.title)}</div><span style="font-size: 0.72rem; color: #64748b;">(${esc(n.kt)})</span></td>
        <td><strong>&#9666; Left Branch:</strong> ${esc(n.leftCue)}</td>
        <td><strong>Right Branch &#9656;:</strong> ${esc(n.rightCue)}</td>
      </tr>`,
    )
    .join('\n');

  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fecaca; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
        Key Topic 5 (Section A): The British Sector of the Western Front, 1914–18
      </h1>
      <div style="font-size: 0.88rem; color: #fef2f2;">
        Matches 28-Page Printed Pupil Workbook Page-for-Page (Pages 1–28) &bull; Pearson Edexcel GCSE History Paper 1 (Option 11 / 1HI0/11)
      </div>
    </div>

    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Cover (p.1), Timeline (pp. 2–3) &amp; Back Cover (p.28)</span>
        <span class="spec-pill">Historic Environment (16-Mark Section A Architecture)</span>
      </div>
      <table class="level-table">
        <thead><tr><th>Anchor Date (p.28)</th><th>Western Front Medical &amp; Surgical Milestone</th></tr></thead>
        <tbody>${wfAnchorRows}</tbody>
      </table>
      <div class="q-title" style="margin-top: 12px;">Pages 2–3 Revision Timeline Mind-Map Key</div>
      <table class="level-table">
        <thead>
          <tr><th>Node</th><th>Milestone</th><th>Left Branch (Problems)</th><th>Right Branch (Solutions)</th></tr>
        </thead>
        <tbody>${wfNodeRows}</tbody>
      </table>
    </div>`;

  wfConfigs.forEach((cfg, idx) => {
    const p1 = 4 + idx * 4;
    const p2 = p1 + 1;
    const p3 = p1 + 2;
    const p4 = p1 + 3;
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing WF lesson ${cfg.id}`);
    const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
    const q1 = qs.find((q) => q.type === 'features_6m') || {};
    const q2a = qs.find((q) => q.type === 'utility_8m') || {};
    const q2bAll = qs.filter((q) => q.type === 'follow_up_4m');
    const q2b1 = q2bAll[0] || {};
    const q2b2 = q2bAll[1] || {};
    const subTitle = (cfg.title || '').replace(/^KT5\.\d+\s*:\s*/i, '').trim();
    const qbData = cfg.q2bData || {};
    const qbSec = cfg.q2bSecond || {};
    const q1a = (cfg.q1Features && cfg.q1Features.a && cfg.q1Features.a.q) || '';
    const q1b = (cfg.q1Features && cfg.q1Features.b && cfg.q1Features.b.q) || '';
    const q1c = (cfg.q1Features && cfg.q1Features.c && cfg.q1Features.c.q) || '';

    out += `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${p1}–${p4}</span>
        <span class="spec-pill">KT 5.${cfg.lessonNum} &bull; Paper 1 Section A Historic Environment</span>
      </div>
      <div class="q-title">${esc(subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${p1}):</strong> ${esc(cfg.enquiryQuestion)}
      </div>

      ${renderStageCribTable(cfg.id, cfg.stages, p1)}

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages ${p2}–${p3} &bull; Question 2(a): Source Utility (Sources A &amp; B) [8 Marks]</span>
          <span class="tariff-chip">AO3 Source Analysis &amp; Evaluation</span>
        </div>
        <div class="stem-line">${esc(q2a.question || 'Study Sources A and B. How useful are Sources A and B for an enquiry into this topic? [8 marks]')}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 1 Q2(a) Utility Tariff (8 Marks — AO3):</strong><br>
          &bull; <strong>Level 1 (1–2m):</strong> Simple judgements based on surface content or undeveloped provenance assertions.<br>
          &bull; <strong>Level 2 (3–5m):</strong> Developed comments on utility using Content OR Provenance with some contextual support.<br>
          &bull; <strong>Level 3 (6–8m):</strong> Sustained evaluation of <strong>BOTH Sources A and B</strong> for the enquiry, balancing Content + Provenance (Nature, Origin, Purpose) + precise Western Front contextual knowledge.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatModelProseHtml(q2a.model || '', 'utility_8m')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p3} &bull; Question 1: 3 &times; Describe One Feature [2 + 2 + 2 = 6 Marks]</span>
          <span class="tariff-chip">1m Valid Feature + 1m Supporting Detail (each)</span>
        </div>
        <div class="stem-line">Feature Drills Printed: 1(a) ${esc(q1a)} &bull; 1(b) ${esc(q1b)}${q1c ? ` &bull; 1(c) ${esc(q1c)}` : ''}</div>
        <div class="model-box">
          <div class="wagoll-label">Verified Grade 9 Feature Models (2m per feature):</div>
          ${formatModelProseHtml(q1.model || '', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p4} &bull; Question 2(b): Follow-Up Source Enquiries [2 &times; 4 = 8 Marks]</span>
          <span class="tariff-chip">4 Boxes &times; 1 Mark (AO3)</span>
        </div>
        <div class="stem-line">2(b)(i) ${esc(q2b1.question || cfg.followUpC?.stem || '')}</div>
        ${q2b2.question || cfg.followUpD?.stem ? `<div class="stem-line" style="margin-top: 6px;">2(b)(ii) ${esc(q2b2.question || cfg.followUpD?.stem || '')}</div>` : ''}
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Follow-Up Models (4 / 4 Marks each):</div>
          ${formatModelProseHtml(q2b1.model || '', 'short')}
          ${q2b2.model ? `<div style="border-top: 1px dashed #cbd5e1; margin: 8px 0;"></div>${formatModelProseHtml(q2b2.model, 'short')}` : ''}
        </div>
      </div>
    </div>`;
  });

  return out;
}

function wrapMarkSchemeHtml(docTitle, innerBodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(docTitle)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.80rem; font-weight: 800; color: #991b1b; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #fef2f2; color: #7f1d1d; border: 1px solid #fecaca; padding: 1px 7px; border-radius: 4px; font-size: 0.71rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 7px; line-height: 1.38; }
    .clue-box { background: #fffbeb; border-left: 4px solid #b45309; padding: 8px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px 14px; border-radius: 7px; font-size: 0.87rem; line-height: 1.58; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #991b1b; margin-bottom: 8px; padding-bottom: 5px; border-bottom: 1px solid #e2e8f0; letter-spacing: 0.03em; }
    .wagoll-para { background: #ffffff; border: 1px solid #e2e8f0; border-left: 3.5px solid #991b1b; border-radius: 5px; padding: 8px 11px; margin: 0 0 10px 0; break-inside: avoid; page-break-inside: avoid; }
    .wagoll-para:last-child { margin-bottom: 0; }
    .wagoll-para-tag { font-size: 0.69rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #991b1b; margin-bottom: 4px; }
    .wagoll-para p, .wagoll-single-p { margin: 0; line-height: 1.58; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #b91c1c; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    @page { size: A4 portrait; margin: 11mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .banner, .clue-box, .wagoll-para, tr { break-inside: avoid; page-break-inside: avoid; }
      .sub-q-header, .stem-line { break-after: avoid; page-break-after: avoid; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=edexcel_medicine&view=lessons" style="color: #b91c1c; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Medicine in Britain Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.73rem; color: #64748b; text-align: center; line-height: 1.5;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. The History Revision Hub is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited. All practice questions, stage cribs, mark-scheme ladders, and model answers are original works authored by The History Revision Hub.
  </footer>
</body>
</html>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const sections = [
    ...ERA_BUILDERS.map((e) => ({ key: e.key, title: e.label, renderBody: () => renderEraBookletBody(e) })),
    { key: 'western_front', title: 'Western Front 1914–18', renderBody: () => renderWesternFrontBody() },
  ];

  const masterBodies = [];
  const partPdfPaths = [];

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

  try {
    for (const sec of sections) {
      const bodyHtml = sec.renderBody();
      masterBodies.push(bodyHtml);

      const msHtml = wrapMarkSchemeHtml(
        `Teacher Mark Scheme & WAGOLLs — Medicine Through Time (${sec.title})`,
        bodyHtml,
      );
      const pubMsPath = path.join(PUBLIC_UNIT_DIR, `workbook_markscheme_${sec.key}.html`);
      const unitMsPath = path.join(UNIT_DIR, `workbook_markscheme_${sec.key}.html`);
      fs.writeFileSync(pubMsPath, msHtml, 'utf8');
      fs.writeFileSync(unitMsPath, msHtml, 'utf8');

      const pdfPath = path.join(PDFS_DIR, `edexcel_medicine_pupil_workbook_${sec.key}_markscheme.pdf`);
      const page = await browser.newPage();
      await page.goto('file:///' + pubMsPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();
      const tmpPdf = `${pdfPath}.tmp.${process.pid}`;
      fs.writeFileSync(tmpPdf, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch (_) {}
      fs.renameSync(tmpPdf, pdfPath);

      const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
      if (szMiB >= 24) {
        throw new Error(`❌ Mark Scheme PDF ${sec.key} exceeded 24 MiB (${szMiB.toFixed(2)} MiB)!`);
      }
      partPdfPaths.push(pdfPath);
      console.log(`✅ Compiled Medicine Mark Scheme [${sec.key}] (${szMiB.toFixed(2)} MiB) -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const masterMsHtml = wrapMarkSchemeHtml(
    'Complete Teacher Mark Scheme & WAGOLLs — Medicine Through Time & Western Front (KT1–KT5)',
    masterBodies.join('\n<div style="page-break-before: always; break-before: page;"></div>\n'),
  );
  const pubMasterMs = path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_MASTER.html');
  const unitMasterMs = path.join(UNIT_DIR, 'workbook_markscheme_MASTER.html');
  fs.writeFileSync(pubMasterMs, masterMsHtml, 'utf8');
  fs.writeFileSync(unitMasterMs, masterMsHtml, 'utf8');

  const mergedMs = await PDFDocument.create();
  for (const p of partPdfPaths) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedMs.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedMs.addPage(pg));
  }
  const masterPdfPath = path.join(PDFS_DIR, 'edexcel_medicine_pupil_workbook_master_markscheme.pdf');
  const masterBytes = await mergedMs.save({ useObjectStreams: true });
  const tmpMaster = `${masterPdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpMaster, masterBytes);
  try { fs.unlinkSync(masterPdfPath); } catch (_) {}
  fs.renameSync(tmpMaster, masterPdfPath);
  const masterMiB = masterBytes.length / (1024 * 1024);
  if (masterMiB >= 18) {
    throw new Error(`❌ Master Mark Scheme PDF exceeded 18 MiB (${masterMiB.toFixed(2)} MiB)!`);
  }
  console.log(
    `✅ Merged Medicine Master Mark Scheme (${mergedMs.getPageCount()} pages, ${masterMiB.toFixed(2)} MiB) -> ${masterPdfPath}`,
  );
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in Medicine mark scheme generator:', err);
    process.exit(1);
  });
}

module.exports = { run };
