/**
 * scripts/generate_russia_mastery_pack.cjs
 *
 * Compiles FOUR 12-Page Paper 3 Mastery Exam & Grade 9 WAGOLL Packs (KT1–KT4)
 * plus the 48-Page Combined Course Mastery Pack (`mastery_pack_FULL.pdf`) for:
 * Pearson Edexcel GCSE (9–1) History Paper 3 Option 30 (1HI0/30):
 * Russia and the Soviet Union, 1917–41.
 *
 * Strict 1917–41 Specification Grounding (sourced live from `data/russia_soviet_union.json`
 * and `scripts/components/russia_section_b_data.cjs`).
 *
 * Outputs:
 *  - HTMLs in public/units/russia_soviet_union/ & units/russia_soviet_union/:
 *      mastery_pack_KT1.html .. mastery_pack_KT4.html, mastery_pack_full.html
 *  - PDFs:
 *      public/pdfs/russia_soviet_union_mastery_pack_KT1..KT4.pdf
 *      public/pdfs/russia_soviet_union_mastery_pack_FULL.pdf
 *      public/pdfs/russia_soviet_union/russia_soviet_union_kt{1..4}_mastery_pack.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const { RUSSIA_KEY_TOPICS_METADATA } = require('./components/russia_workbook_metadata.cjs');
const RUSSIA_SECTION_B = require('./components/russia_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'russia_soviet_union.json');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'russia_soviet_union');
const UNIT_DIR = path.join(ROOT, 'units', 'russia_soviet_union');
const GLOBAL_PDF_DIR = path.join(ROOT, 'public', 'pdfs');
const UNIT_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'russia_soviet_union');

const CAPSTONE_BY_KT = {
  KT1: { lessonId: 'lesson_1_4', dates: '1917', coverImg: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg', caption: 'Armed soldiers and citizens behind Petrograd street barricades, early 1917 (Public Domain).' },
  KT2: { lessonId: 'lesson_2_2', dates: '1917–1924', coverImg: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg', caption: 'Red Army troops marching through Kharkov during the Civil War, 1920 (Public Domain).' },
  KT3: { lessonId: 'lesson_3_2', dates: '1924–1941', coverImg: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg', caption: 'Joseph Stalin, Molotov and Voroshilov atop Lenin’s Mausoleum, Moscow, 1937 (Public Domain).' },
  KT4: { lessonId: 'lesson_4_2', dates: '1924–1941', coverImg: '/images/russia_soviet_union/cover_kt4_economy_society.jpg', caption: 'Soviet hydroelectric turbine hall constructed under the Five-Year Plans, 1930s (Public Domain).' },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) return '';
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

function formatParagraphs(text) {
  return String(text || '')
    .trim()
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="ex-p">${esc(stripHtml(p))}</p>`)
    .join('\n');
}

function ruledLinesHtml(count) {
  return Array.from({ length: count }, () => '<div class="write-row"></div>').join('');
}

function resolveSectionASource(lesson, q1) {
  const letterMatch = String(q1.source_letter || q1.question || '').match(/Source\s+([A-E])/i);
  const targetLetter = letterMatch ? letterMatch[1].toUpperCase() : 'A';
  const srcObj =
    (lesson.sources || []).find((s) => String(s.title || '').trim().toUpperCase().startsWith(`SOURCE ${targetLetter}`)) ||
    (lesson.sources || [])[0] ||
    {};
  return {
    letter: targetLetter,
    heading: srcObj.title || `Source ${targetLetter}`,
    caption: srcObj.caption || srcObj.type || 'Contemporary Source Extract',
    content: stripHtml(srcObj.content || ''),
    image: srcObj.image || '',
  };
}

function renderKtPages(ktId, lesson, pageOffset = 0, totalPagesDoc = 12) {
  const ktMeta = RUSSIA_KEY_TOPICS_METADATA[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const cap = CAPSTONE_BY_KT[ktId];
  const sb = RUSSIA_SECTION_B[ktId];
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const q1 = qs.find((q) => q.type === '4-mark') || {};
  const q2 = qs.find((q) => q.type === '12-mark') || {};
  const srcA = resolveSectionASource(lesson, q1);
  const srcAImg = srcA.image ? getBase64Image(srcA.image) : '';
  const coverImg = getBase64Image(cap.coverImg);
  const srcBImg = sb.sourceB.isVisual && sb.sourceB.image ? getBase64Image(sb.sourceB.image) : '';
  const srcCImg = sb.sourceC.isVisual && sb.sourceC.image ? getBase64Image(sb.sourceC.image) : '';

  const stim = Array.isArray(q2.bullet_points) && q2.bullet_points.length
    ? q2.bullet_points
    : Array.isArray(q2.stimulus)
      ? q2.stimulus
      : ['Key political causes and decrees', 'Economic and popular pressures'];

  const cleanQ2Stem = String(q2.question || '').replace(/\s*\(\d+\s*marks?\)\s*$/i, '').trim();
  const cleanQ1Stem = String(q1.question || '').replace(/\s*\(\d+\s*marks?\)\s*$/i, '').trim();

  const footer = (localPg) => {
    const pNum = pageOffset + localPg;
    return `
      <footer class="exam-footer">
        <span>Russia &amp; the Soviet Union, 1917–41 (Pearson Edexcel 1HI0/30) &bull; KT${ktNum} Mastery Exam Pack</span>
        <span>Page ${pNum} of ${totalPagesDoc}</span>
      </footer>`;
  };

  // Page 1: Cover & Tariff Breakdown
  const p1 = `
  <div class="a4-page exam-cover" id="page-${pageOffset + 1}">
    <div class="cover-top-strip" data-department-name="The History Department">
      <span><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</span>
      <span>INDEPENDENT PRACTICE PAPER &bull; ALIGNED TO 1HI0/30</span>
    </div>
    <div class="cover-hero-band">
      <div class="cover-pill">KEY TOPIC ${ktNum} MASTERY EXAM PACK &bull; ${esc(cap.dates)}</div>
      <h1>${esc(ktMeta.title)}</h1>
      <p class="cover-sub">Timed 52-Mark Paper 3 Practice Paper (Section A &amp; Section B) + Teacher Mark Schemes &amp; Grade 9 WAGOLLs</p>
    </div>
    <div class="cover-img-panel">
      ${coverImg ? `<img src="${coverImg}" class="cover-plate archival-image" alt="Archival photograph for ${esc(ktMeta.title)}">` : ''}
      <div class="cover-caption">${esc(cap.caption)}</div>
    </div>
    <div class="candidate-strip">
      <div><strong>Candidate Name:</strong><span class="cand-line"></span></div>
      <div><strong>Target:</strong><span class="cand-line small"></span></div>
      <div><strong>Score:</strong><span class="cand-line small"> / 52</span></div>
    </div>
    <table class="tariff-overview-table">
      <thead>
        <tr><th style="width:16%;">Section</th><th style="width:14%;">Question</th><th>Specification Assessment Focus (1HI0/30)</th><th style="width:12%;">Time</th><th style="width:14%;">Marks</th></tr>
      </thead>
      <tbody>
        <tr><td>Section A</td><td><strong>Q1</strong></td><td>Inference from Contemporary Source (${esc(srcA.letter)})</td><td>5 mins</td><td><strong>4</strong></td></tr>
        <tr><td>Section A</td><td><strong>Q2</strong></td><td>Causation ("Explain why...") with 2 stimulus bullets + own knowledge</td><td>18 mins</td><td><strong>12</strong></td></tr>
        <tr><td>Section B</td><td><strong>Q3(a)</strong></td><td>Utility of Sources B &amp; C (${esc(sb.enquiryTopic)})</td><td>15 mins</td><td><strong>8</strong></td></tr>
        <tr><td>Section B</td><td><strong>Q3(b) &amp; 3(c)</strong></td><td>Interpretations 1 &amp; 2: Main Difference (4m) + Why Views Differ (4m)</td><td>12 mins</td><td><strong>8</strong></td></tr>
        <tr><td>Section B</td><td><strong>Q3(d)</strong></td><td>Evaluative Essay ("How far do you agree...") + SPaG</td><td>28 mins</td><td><strong>16 + 4 SPaG</strong></td></tr>
      </tbody>
    </table>
    <div class="exam-rubric-note">
      <strong>Time Management Rule:</strong> 1 Hour 30 Minutes total. Strict 1917–41 chronological focus—write concise inferences on Q1, add a distinct 3rd factor on Q2, apply Content + Own Knowledge + Provenance on Q3(a), quote both historians on Q3(b–d), and deploy specialist Soviet terminology for full SPaG credit. <em>Independent educational resource published by The History Revision Hub — not endorsed by Pearson Education Ltd.</em>
    </div>
    ${footer(1)}
  </div>`;

  // Page 2: Section A Q1 (4m) + Q2 Question & Plan
  const p2 = `
  <div class="a4-page" id="page-${pageOffset + 2}">
    <header class="page-head">
      <span class="ph-left">SECTION A &bull; HISTORICAL KNOWLEDGE &amp; SOURCE INFERENCE</span>
      <span class="ph-right">KT${ktNum} PAPER 3 MOCK (1HI0/30)</span>
    </header>
    <div class="source-box">
      <div class="source-head">SOURCE ${esc(srcA.letter)} &mdash; ${esc(srcA.heading)}</div>
      ${srcAImg ? `<div class="src-img-wrap"><img src="${srcAImg}" class="archival-image" alt="${esc(srcA.heading)}"></div>` : ''}
      ${srcA.content ? `<p class="src-body">${esc(srcA.content)}</p>` : ''}
      <div class="src-prov">Provenance: ${esc(srcA.caption)}</div>
    </div>
    <div class="q-header-bar">
      <span class="q-badge">Question 1</span>
      <span>${esc(cleanQ1Stem)}</span>
      <span class="q-marks">[4 marks]</span>
    </div>
    <div class="infer-block">
      <div class="infer-prompt">(i) What I can infer:</div>
      ${ruledLinesHtml(2)}
      <div class="infer-prompt">Details in the source that tell me this:</div>
      ${ruledLinesHtml(2)}
      <div class="infer-prompt">(ii) What I can infer:</div>
      ${ruledLinesHtml(2)}
      <div class="infer-prompt">Details in the source that tell me this:</div>
      ${ruledLinesHtml(2)}
    </div>
    <div class="q-header-bar" style="margin-top: 8px;">
      <span class="q-badge">Question 2</span>
      <span>${esc(cleanQ2Stem)}</span>
      <span class="q-marks">[12 marks]</span>
    </div>
    <div class="stim-box">
      <div>You may use the following in your answer:</div>
      <ul>
        <li>${esc(stim[0])}</li>
        <li>${esc(stim[1])}</li>
      </ul>
      <div style="font-weight:700; margin-top:2px;">You must also use information of your own.</div>
    </div>
    <div class="lines-zone">${ruledLinesHtml(4)}</div>
    ${footer(2)}
  </div>`;

  // Pages 3–4: Q2 Answer Booklet Pages
  const p3 = `
  <div class="a4-page" id="page-${pageOffset + 3}">
    <header class="page-head">
      <span class="ph-left">SECTION A &bull; QUESTION 2 EXTENDED EXPLANATION (CONTINUED)</span>
      <span class="ph-right">12 MARKS (AO1: 6, AO2: 6)</span>
    </header>
    <div class="mini-stem">${esc(cleanQ2Stem)}</div>
    <div class="lines-zone full">${ruledLinesHtml(24)}</div>
    ${footer(3)}
  </div>`;

  const p4 = `
  <div class="a4-page" id="page-${pageOffset + 4}">
    <header class="page-head">
      <span class="ph-left">SECTION A &bull; QUESTION 2 CONCLUSION &amp; CHECK</span>
      <span class="ph-right">12 MARKS</span>
    </header>
    <div class="mini-stem">${esc(cleanQ2Stem)} (Final Paragraph)</div>
    <div class="lines-zone full">${ruledLinesHtml(21)}</div>
    <div class="self-audit-strip"><strong>Q2 Check:</strong> [&nbsp;] Factor 1 (Stimulus 1) &bull; [&nbsp;] Factor 2 (Stimulus 2) &bull; [&nbsp;] Distinct 3rd Factor (Own Knowledge) &bull; [&nbsp;] Causal links explicit throughout</div>
    ${footer(4)}
  </div>`;

  // Page 5: Section B Dossier (Sources B & C + Interpretations 1 & 2)
  const p5 = `
  <div class="a4-page" id="page-${pageOffset + 5}">
    <header class="page-head">
      <span class="ph-left">SECTION B SOURCES &amp; INTERPRETATIONS BOOKLET</span>
      <span class="ph-right">${esc(sb.enquiryTopic)}</span>
    </header>
    <div class="dossier-grid">
      <div class="source-box compact">
        <div class="source-head">SOURCE B &mdash; ${esc(sb.sourceB.heading)}</div>
        ${srcBImg ? `<div class="src-img-wrap compact"><img src="${srcBImg}" class="archival-image" alt="${esc(sb.sourceB.heading)}"></div>` : ''}
        <p class="src-body">${esc(stripHtml(sb.sourceB.text))}</p>
        <div class="src-prov">${esc(sb.sourceB.provenance)}</div>
      </div>
      <div class="source-box compact">
        <div class="source-head">SOURCE C &mdash; ${esc(sb.sourceC.heading)}</div>
        ${srcCImg ? `<div class="src-img-wrap compact"><img src="${srcCImg}" class="archival-image" alt="${esc(sb.sourceC.heading)}"></div>` : ''}
        <p class="src-body">${esc(stripHtml(sb.sourceC.text))}</p>
        <div class="src-prov">${esc(sb.sourceC.provenance)}</div>
      </div>
    </div>
    <div class="interp-card">
      <div class="interp-head">INTERPRETATION 1 &mdash; ${esc(sb.interp1.historian)}</div>
      <p class="src-body">${esc(stripHtml(sb.interp1.extract))}</p>
    </div>
    <div class="interp-card">
      <div class="interp-head">INTERPRETATION 2 &mdash; ${esc(sb.interp2.historian)}</div>
      <p class="src-body">${esc(stripHtml(sb.interp2.extract))}</p>
    </div>
    ${footer(5)}
  </div>`;

  // Page 6: Section B Q3(a) 8 Marks
  const p6 = `
  <div class="a4-page" id="page-${pageOffset + 6}">
    <header class="page-head">
      <span class="ph-left">SECTION B &bull; QUESTION 3(a): UTILITY OF SOURCES B &amp; C</span>
      <span class="ph-right">8 MARKS (AO3)</span>
    </header>
    <div class="q-header-bar">
      <span class="q-badge">Question 3(a)</span>
      <span>${esc(sb.q3a.stem)}</span>
      <span class="q-marks">[8 marks]</span>
    </div>
    <div class="tip-strip">
      <strong>COPE Strategy:</strong> Source B (${esc(sb.q3a.promptB)}) &bull; Source C (${esc(sb.q3a.promptC)}). Evaluate Content + Own Knowledge + Provenance (NOP) for both.
    </div>
    <div class="lines-zone full">${ruledLinesHtml(22)}</div>
    ${footer(6)}
  </div>`;

  // Page 7: Section B Q3(b) 4m & Q3(c) 4m
  const p7 = `
  <div class="a4-page" id="page-${pageOffset + 7}">
    <header class="page-head">
      <span class="ph-left">SECTION B &bull; QUESTIONS 3(b) &amp; 3(c): INTERPRETATIONS ANALYSIS</span>
      <span class="ph-right">4 + 4 MARKS (AO4)</span>
    </header>
    <div class="q-header-bar">
      <span class="q-badge">Question 3(b)</span>
      <span>${esc(sb.q3b.stem)}</span>
      <span class="q-marks">[4 marks]</span>
    </div>
    <div class="tip-strip">State ONE overarching conceptual difference and support BOTH interpretations with verbatim quotes.</div>
    <div class="lines-zone">${ruledLinesHtml(9)}</div>
    <div class="q-header-bar" style="margin-top: 10px;">
      <span class="q-badge">Question 3(c)</span>
      <span>${esc(sb.q3c.stem)}</span>
      <span class="q-marks">[4 marks]</span>
    </div>
    <div class="tip-strip">Link Interpretation 1 to Source B or C and Interpretation 2 to the contrasting source, showing how differing evidence weight shapes each historian’s argument.</div>
    <div class="lines-zone full">${ruledLinesHtml(9)}</div>
    ${footer(7)}
  </div>`;

  // Pages 8–9: Section B Q3(d) 16m + 4 SPaG Essay
  const p8 = `
  <div class="a4-page" id="page-${pageOffset + 8}">
    <header class="page-head">
      <span class="ph-left">SECTION B &bull; QUESTION 3(d): EVALUATIVE INTERPRETATIONS ESSAY</span>
      <span class="ph-right">16 MARKS + 4 SPaG = 20 MARKS</span>
    </header>
    <div class="q-header-bar">
      <span class="q-badge">Question 3(d)</span>
      <span>${esc(sb.q3d.stem)}</span>
      <span class="q-marks">[16 marks + 4 SPaG]</span>
    </div>
    <div class="tip-strip"><strong>Essay Plan &amp; Criteria:</strong> ${esc(sb.planning3d ? sb.planning3d.thesisPrompt : 'Define clear judgement criteria, test both interpretations with own knowledge, and deliver an explicit final verdict.')}</div>
    <div class="lines-zone full">${ruledLinesHtml(20)}</div>
    ${footer(8)}
  </div>`;

  const p9 = `
  <div class="a4-page" id="page-${pageOffset + 9}">
    <header class="page-head">
      <span class="ph-left">SECTION B &bull; QUESTION 3(d) ESSAY CONTINUED</span>
      <span class="ph-right">16 MARKS + 4 SPaG</span>
    </header>
    <div class="mini-stem">${esc(sb.q3d.stem)} (Balance &amp; Final Verdict)</div>
    <div class="lines-zone full">${ruledLinesHtml(21)}</div>
    <div class="self-audit-strip"><strong>Level 4 Checklist:</strong> [&nbsp;] Explicit Judgement Criteria &bull; [&nbsp;] Quotes from Int 1 &amp; Int 2 &bull; [&nbsp;] Precise 1917–41 Evidence &bull; [&nbsp;] Sustained Verdict + Specialist Terms</div>
    ${footer(9)}
  </div>`;

  // Pages 10–12: Teacher Mark Schemes & Grade 9 WAGOLL Exemplars
  const p10 = `
  <div class="a4-page" id="page-${pageOffset + 10}">
    <header class="page-head ms">
      <span class="ph-left">TEACHER MARK SCHEME &amp; WAGOLL EXEMPLARS &bull; SECTION A</span>
      <span class="ph-right">KEY TOPIC ${ktNum} KEY</span>
    </header>
    <div class="wagoll-card">
      <div class="wc-head"><span>Question 1 Model Answer (Inference)</span><span class="wc-m">4 / 4 Marks (Level 2)</span></div>
      <div class="wc-tariff"><strong>Tariff:</strong> Award 1m per valid inference beyond surface paraphrase (max 2) + 1m per exact supporting quote/detail (max 2).</div>
      ${formatParagraphs(q1.model || '')}
    </div>
    <div class="wagoll-card" style="flex:1;">
      <div class="wc-head"><span>Question 2 Grade 9 Essay WAGOLL (Explain Why)</span><span class="wc-m">12 / 12 Marks (Level 4)</span></div>
      <div class="wc-tariff"><strong>Tariff:</strong> Level 3 (7–9m) multiple causal factors w/ own knowledge; Level 4 (10–12m) sustained multi-causal analysis + interaction across 3 factors.</div>
      ${formatParagraphs(q2.model || '')}
    </div>
    ${footer(10)}
  </div>`;

  const p11 = `
  <div class="a4-page" id="page-${pageOffset + 11}">
    <header class="page-head ms">
      <span class="ph-left">TEACHER MARK SCHEME &amp; WAGOLL EXEMPLARS &bull; Q3(a), Q3(b) &amp; Q3(c)</span>
      <span class="ph-right">KEY TOPIC ${ktNum} KEY</span>
    </header>
    <div class="wagoll-card">
      <div class="wc-head"><span>Question 3(a) Model Answer (Utility of Sources B &amp; C)</span><span class="wc-m">8 / 8 Marks (Level 3)</span></div>
      <div class="wc-tariff"><strong>Tariff:</strong> Must evaluate BOTH Content + Own Knowledge + Provenance (Nature, Origin, Purpose) for Sources B and C.</div>
      ${formatParagraphs(sb.q3a.model || '')}
    </div>
    <div class="wagoll-card">
      <div class="wc-head"><span>Question 3(b) Model Answer (Main Difference)</span><span class="wc-m">4 / 4 Marks (Level 2)</span></div>
      ${formatParagraphs(sb.q3b.model || '')}
    </div>
    <div class="wagoll-card">
      <div class="wc-head"><span>Question 3(c) Model Answer (Why Interpretations Differ)</span><span class="wc-m">4 / 4 Marks (Level 2)</span></div>
      ${formatParagraphs(sb.q3c.model || '')}
    </div>
    ${footer(11)}
  </div>`;

  const p12 = `
  <div class="a4-page" id="page-${pageOffset + 12}">
    <header class="page-head ms">
      <span class="ph-left">TEACHER MARK SCHEME &amp; GRADE 9 WAGOLL &bull; QUESTION 3(d) ESSAY</span>
      <span class="ph-right">16 + 4 SPaG = 20 / 20</span>
    </header>
    <div class="wagoll-card" style="flex:1;">
      <div class="wc-head"><span>Question 3(d) Evaluative Interpretations Essay WAGOLL</span><span class="wc-m">16 / 16 + 4 SPaG (Level 4)</span></div>
      <div class="wc-tariff"><strong>Level 4 Criteria:</strong> Sustained evaluation comparing both interpretations side-by-side using precise 1917–41 contextual evidence, weighing criteria explicitly to justify an overall verdict.</div>
      ${formatParagraphs(sb.q3d.model || '')}
    </div>
    <div class="examiner-traps-box">
      <strong>Top 3 Assessment Pitfalls on Russia &amp; Soviet Union (1HI0/30):</strong>
      (1) <em>Period Creep:</em> Never cite WWII battles (1941–45 Stalingrad/Leningrad) or post-1941 Cold War developments—stop strictly at 1941.
      (2) <em>Source Dismissal:</em> On Pravda posters or NKVD decrees, never write "biased so useless"—explain what official propaganda reveals about regime goals.
      (3) <em>Missing Factor in Q2:</em> Addressing fewer than 3 distinct aspects of content caps your answer at 8/12 (Level 3) under 2024+ mark schemes (the old 5/12 stimulus cap was abolished).
    </div>
    ${footer(12)}
  </div>`;

  return [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12].join('\n');
}

const COMMON_CSS = `
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: #ffffff; color: #0f172a; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .a4-page { width: 210mm; height: 296.4mm; padding: 10mm 13mm 8.5mm 13mm; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden; page-break-after: always; break-after: page; position: relative; }
  .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  @media print { .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; } }

  .cover-top-strip { display: flex; justify-content: space-between; background: #7f1d1d; color: #ffffff; padding: 5px 10px; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; border-radius: 3px; margin-bottom: 8px; }
  .cover-hero-band { border-bottom: 2.5px solid #0f284e; padding-bottom: 6px; margin-bottom: 8px; }
  .cover-pill { display: inline-block; background: #0f284e; color: #ffffff; font-size: 7.6pt; font-weight: 800; padding: 2px 7px; border-radius: 2px; margin-bottom: 4px; letter-spacing: 0.5px; }
  .cover-hero-band h1 { font-family: "Georgia", serif; font-size: 20pt; font-weight: 900; color: #0f284e; line-height: 1.12; margin-bottom: 3px; }
  .cover-sub { font-size: 8.6pt; font-weight: 600; color: #7f1d1d; }
  .cover-img-panel { background: #f8fafc; border: 1.2px solid #cbd5e1; border-radius: 4px; padding: 5px; margin-bottom: 8px; text-align: center; }
  .cover-plate { max-height: 58mm; max-width: 100%; object-fit: contain; display: block; margin: 0 auto 4px auto; border-radius: 2px; }
  .cover-caption { font-size: 7.6pt; color: #475569; font-style: italic; }
  .candidate-strip { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; border: 1.5px solid #0f284e; border-radius: 4px; padding: 7px 10px; font-size: 8.2pt; margin-bottom: 8px; background: #ffffff; }
  .candidate-strip div { display: flex; align-items: baseline; gap: 6px; }
  .cand-line { flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px; }
  .cand-line.small { font-weight: 800; text-align: right; font-size: 7.8pt; }
  .tariff-overview-table { width: 100%; border-collapse: collapse; font-size: 7.6pt; margin-bottom: 8px; }
  .tariff-overview-table th { background: #0f284e; color: #ffffff; text-align: left; padding: 5px 7px; font-weight: 800; font-size: 7.4pt; text-transform: uppercase; border: 1px solid #0f284e; }
  .tariff-overview-table td { padding: 5.5px 7px; border: 1px solid #cbd5e1; vertical-align: middle; }
  .tariff-overview-table tr:nth-child(even) { background: #f8fafc; }
  .exam-rubric-note { background: #fef2f2; border: 1px solid #fecaca; border-left: 3.5px solid #991b1b; padding: 7px 10px; border-radius: 3px; font-size: 7.8pt; line-height: 1.38; color: #1e293b; }

  .page-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 4px; margin-bottom: 7px; font-size: 7.6pt; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.4px; flex-shrink: 0; }
  .page-head.ms { border-bottom-color: #047857; color: #065f46; }
  .source-box { border: 1.4px solid #0f284e; border-radius: 3px; padding: 6px 9px; background: #f8fafc; margin-bottom: 7px; flex-shrink: 0; }
  .source-box.compact { margin-bottom: 0; padding: 5px 8px; }
  .source-head { font-size: 7.8pt; font-weight: 900; color: #7f1d1d; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 4px; }
  .src-img-wrap { max-height: 36mm; text-align: center; margin-bottom: 4px; }
  .src-img-wrap.compact { max-height: 28mm; }
  .src-img-wrap img { max-height: 100%; max-width: 100%; object-fit: contain; }
  .src-body { font-family: "Georgia", serif; font-size: 8.1pt; line-height: 1.34; color: #0f172a; margin-bottom: 3px; }
  .src-prov { font-size: 7.0pt; font-style: italic; color: #475569; }

  .dossier-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
  .interp-card { border: 1.4px solid #7f1d1d; border-left: 4px solid #7f1d1d; border-radius: 3px; padding: 7px 10px; background: #ffffff; margin-bottom: 8px; }
  .interp-head { font-size: 7.8pt; font-weight: 900; color: #0f284e; text-transform: uppercase; margin-bottom: 3px; }

  .q-header-bar { display: flex; align-items: baseline; gap: 7px; border-bottom: 1.5px solid #0f284e; padding-bottom: 3px; margin-bottom: 5px; font-family: "Georgia", serif; font-size: 9.0pt; font-weight: 800; color: #0f172a; flex-shrink: 0; }
  .q-badge { font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; background: #0f284e; color: #ffffff; padding: 2px 6px; border-radius: 2px; white-space: nowrap; }
  .q-marks { font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; color: #7f1d1d; margin-left: auto; white-space: nowrap; }
  .stim-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 4.5px 9px; border-radius: 3px; font-size: 7.6pt; margin-bottom: 5px; flex-shrink: 0; }
  .stim-box ul { padding-left: 18px; margin: 2px 0; }
  .tip-strip { background: #fef2f2; border: 1px solid #fecaca; border-left: 3px solid #991b1b; padding: 4px 8px; font-size: 7.4pt; line-height: 1.3; margin-bottom: 6px; flex-shrink: 0; }
  .mini-stem { font-family: "Georgia", serif; font-size: 8.6pt; font-weight: 700; color: #334155; font-style: italic; margin-bottom: 5px; flex-shrink: 0; }

  .infer-block { margin-bottom: 4px; flex-shrink: 0; }
  .infer-prompt { font-size: 7.6pt; font-weight: 700; color: #0f284e; margin-top: 3px; }
  .lines-zone { display: flex; flex-direction: column; }
  .lines-zone.full { flex: 1; justify-content: space-between; min-height: 0; }
  .write-row { height: 8.5mm; border-bottom: 1px solid #334155; width: 100%; flex-shrink: 0; }
  .self-audit-strip { border: 1.2px solid #0f284e; border-radius: 3px; padding: 4px 8px; font-size: 7.2pt; background: #f8fafc; margin-top: 5px; flex-shrink: 0; }

  .wagoll-card { border: 1.2px solid #bbf7d0; border-left: 4px solid #15803d; border-radius: 4px; padding: 7px 10px; background: #f0fdf4; margin-bottom: 7px; overflow: hidden; }
  .wc-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #bbf7d0; padding-bottom: 3px; margin-bottom: 4px; font-weight: 900; font-size: 8.4pt; color: #14532d; }
  .wc-m { background: #15803d; color: #ffffff; font-size: 7.5pt; padding: 1.5px 6px; border-radius: 2px; }
  .wc-tariff { font-size: 7.55pt; color: #065f46; background: #dcfce7; padding: 3px 6px; border-radius: 2px; margin-bottom: 4px; }
  .ex-p { font-family: "Georgia", serif; font-size: 7.55pt; line-height: 1.3; color: #0f172a; margin-bottom: 4px; text-align: justify; }
  .ex-p:last-child { margin-bottom: 0; }
  .examiner-traps-box { border: 1.4px solid #ca8a04; border-left: 4px solid #ca8a04; background: #fefce8; border-radius: 4px; padding: 5px 9px; font-size: 7.55pt; line-height: 1.32; color: #713f12; margin-top: 4px; flex-shrink: 0; }

  .exam-footer { margin-top: auto; border-top: 1px solid #cbd5e1; padding-top: 3px; display: flex; justify-content: space-between; font-size: 7.5pt; font-weight: 700; color: #64748b; flex-shrink: 0; }
`;

function wrapHtml(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${esc(title)}</title>
<style>${COMMON_CSS}</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

async function compileAll() {
  const unitData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const lessonMap = Object.fromEntries((unitData.lessons || []).map((l) => [l.id, l]));

  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(GLOBAL_PDF_DIR, { recursive: true });
  fs.mkdirSync(UNIT_PDF_DIR, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  const ktPdfPaths = [];
  const fullBodyChunks = [];

  try {
    const kts = ['KT1', 'KT2', 'KT3', 'KT4'];
    for (let i = 0; i < kts.length; i++) {
      const ktId = kts[i];
      const cap = CAPSTONE_BY_KT[ktId];
      const lesson = lessonMap[cap.lessonId];
      if (!lesson) throw new Error(`Missing capstone lesson ${cap.lessonId}`);

      const body = renderKtPages(ktId, lesson, 0, 12);
      fullBodyChunks.push(renderKtPages(ktId, lesson, i * 12, 48));

      const htmlDoc = wrapHtml(`Russia & Soviet Union ${ktId} Mastery Exam Pack (1HI0/30)`, body);
      const htmlPath = path.join(PUB_UNIT_DIR, `mastery_pack_${ktId}.html`);
      fs.writeFileSync(htmlPath, htmlDoc, 'utf8');
      fs.writeFileSync(path.join(UNIT_DIR, `mastery_pack_${ktId}.html`), htmlDoc, 'utf8');

      const page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
      await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');

      const pdfPath = path.join(GLOBAL_PDF_DIR, `russia_soviet_union_mastery_pack_${ktId}.pdf`);
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
      await page.close();

      const aliasPath = path.join(UNIT_PDF_DIR, `russia_soviet_union_${ktId.toLowerCase()}_mastery_pack.pdf`);
      fs.copyFileSync(pdfPath, aliasPath);

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 12) {
        throw new Error(`Mastery Pack ${ktId} page count mismatch: expected 12, got ${parsed.numpages}`);
      }
      ktPdfPaths.push(pdfPath);
      console.log(`✅ Compiled Mastery Pack ${ktId}: ${parsed.numpages}/12 pages -> ${path.basename(pdfPath)} (+ alias)`);
    }

    // Combined 48p Full Mastery Pack
    const fullHtml = wrapHtml('Russia & Soviet Union Complete Course Mastery Exam Pack (1HI0/30)', fullBodyChunks.join('\n'));
    fs.writeFileSync(path.join(PUB_UNIT_DIR, 'mastery_pack_full.html'), fullHtml, 'utf8');
    fs.writeFileSync(path.join(UNIT_DIR, 'mastery_pack_full.html'), fullHtml, 'utf8');

    const merged = await PDFDocument.create();
    for (const p of ktPdfPaths) {
      const sub = await PDFDocument.load(fs.readFileSync(p));
      const copied = await merged.copyPages(sub, sub.getPageIndices());
      copied.forEach((pg) => merged.addPage(pg));
    }
    const fullBytes = await merged.save({ useObjectStreams: true });
    const fullPdfPath = path.join(GLOBAL_PDF_DIR, 'russia_soviet_union_mastery_pack_FULL.pdf');
    fs.writeFileSync(fullPdfPath, fullBytes);
    fs.copyFileSync(fullPdfPath, path.join(UNIT_PDF_DIR, 'russia_soviet_union_mastery_pack_FULL.pdf'));

    const parsedFull = await pdfParse(fs.readFileSync(fullPdfPath));
    const mb = (fullBytes.length / (1024 * 1024)).toFixed(2);
    console.log(`✅ Compiled FULL Mastery Pack: ${parsedFull.numpages}/48 pages (${mb} MiB)`);
  } finally {
    await browser.close();
  }
}

compileAll().catch((err) => {
  console.error('❌ Fatal error compiling Russia Mastery Packs:', err);
  process.exit(1);
});
