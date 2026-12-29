/**
 * scripts/render_maos_china_workbook_markschemes.cjs
 *
 * Compiles the FIVE Page-Matched Teacher Mark Scheme & Grade 9 WAGOLL Booklets for
 * Pearson Edexcel GCSE (9–1) History Paper 3 (Option 32 / 1HI0/32):
 * Mao's China, 1945–76 — GCSE v3 12-Page Skills-First Classroom Workbooks (KT1–KT4 + MASTER).
 *
 * Note: Full Section B Q3(a–d) marks live in the separate Companion Section B Mark Scheme
 * (`maos_china_section_b_markscheme.pdf`).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');
const {
  cleanEsc,
  cleanStrip,
  highlightScanAnchors,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');
const { MAOS_CHINA_KEY_TOPICS_METADATA } = require('./components/maos_china_workbook_metadata.cjs');
const { MAOS_CHINA_ENQUIRY_CONFIGS } = require('./components/maos_china_enquiry_configs.cjs');
const {
  COVER_DETAILS,
  MAOS_CHINA_SPINE_CANVAS,
  MAOS_CHINA_V3_LAB_CONFIGS,
} = require('./render_maos_china_workbooks.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'maos_china');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'maos_china');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'maos_china.json'), 'utf8'));
const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'maos_china.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const esc = cleanEsc;
const stripTags = cleanStrip;

function formatProseHtml(text, mode = 'short') {
  return formatSpacedModelHtml(text, '#991b1b', mode);
}

function renderStageCribTable(lessonData, startPage) {
  const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lessonData.id]) || [];
  const rowsHtml = (lessonData.workbook_stages || [])
    .map((st, idx) => {
      const cribObj = stageCribArr[idx] || {};
      const periodContext = (cribObj.context && cribObj.context[0] && cribObj.context[0].bullet) || '';
      const watchOut = cribObj.watch_out || '';
      const passageBullets = (cribObj.passage || [])
        .map((p) => `<li>${highlightScanAnchors(p.bullet || '')}</li>`)
        .join('');
      const badge = st.date || st.theme || '';
      const qText = (st.questionHeading || st.question || '').trim();
      return `
        <tr>
          <td style="width: 96px; font-weight: 800; white-space: nowrap;">Stage ${st.step || idx + 1}<div style="font-size: 0.74rem; color: #475569; font-weight: 600;">${esc(badge)}</div></td>
          <td style="width: 32%; font-weight: 700;">${esc(qText)}</td>
          <td>
            ${periodContext ? `<div style="font-weight: 700; color: #0f284e; margin-bottom: 3px;">Shorthand Key: ${esc(periodContext)}</div>` : ''}
            ${watchOut ? `<div style="font-size: 0.77rem; color: #334155; margin-bottom: 4px;"><em>Summary:</em> ${esc(watchOut)}</div>` : ''}
            ${passageBullets ? `<ul style="margin: 0; padding-left: 16px;">${passageBullets}</ul>` : ''}
          </td>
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

function renderRectoSkillLabKey(lessonId, lessonData, labPageNum) {
  const lab = MAOS_CHINA_V3_LAB_CONFIGS[lessonId] || {};
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];

  if (lab.template === 'q1_source_lab') {
    const q1 = qs[lab.qIdx] || qs[0] || {};
    const m4 = (q1.model_tiers && q1.model_tiers.tier_4m && q1.model_tiers.tier_4m.text) || q1.model || '';
    return `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${labPageNum} &bull; Q1 Visual Source Inference Lab (AO3)</span>
          <span class="tariff-chip">4 Marks (2 &times; Inference + Detail)</span>
        </div>
        <div class="stem-line">${esc(q1.question || '')}</div>
        <div class="clue-box"><strong>Edexcel Paper 3 Q1 Tariff (4m):</strong> Award 1 mark per valid deduction going beyond literal description (max 2), plus 1 mark per matched visual detail from Source A (max 2). Zero own knowledge credited.</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatProseHtml(m4)}</div>
      </div>`;
  }

  if (lab.template === 'q2_explain_why') {
    const q2 = qs[1] || {};
    const m12 = (q2.model_tiers && q2.model_tiers.tier_12m && q2.model_tiers.tier_12m.text) || q2.model || '';
    return `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${labPageNum} &bull; Q2 Explain Why — Causation Lab (AO1 + AO2)</span>
          <span class="tariff-chip">12 Marks (AO1: 6, AO2: 6)</span>
        </div>
        <div class="stem-line">${esc(q2.question || '')}</div>
        <div class="clue-box"><strong>Edexcel Paper 3 Q2 Tariff (12m):</strong> Level 1 (1–3m) generalised; Level 2 (4–6m) implicit/descriptive (capped at 5m without own knowledge beyond stimulus); Level 3 (7–9m) focused explanation; Level 4 (10–12m) coherent, sustained multi-factor analysis tied to the question.</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Essay (12 / 12 Marks):</div>${formatProseHtml(m12, 'explain_why_12')}</div>
      </div>`;
  }

  if (lab.template === 'q3a_utility_lab') {
    const q3a = qs[2] || {};
    const m8 = (q3a.model_tiers && q3a.model_tiers.tier_8m && q3a.model_tiers.tier_8m.text) || q3a.model || '';
    return `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${labPageNum} &bull; AO3 Single-Source Utility Practice Lab</span>
          <span class="tariff-chip">Skill Practice (Full 8m in Section B Pack)</span>
        </div>
        <div class="stem-line">${esc(q3a.question || '')}</div>
        <div class="clue-box"><strong>Edexcel Paper 3 Q3(a) Marking Focus:</strong> Pupils pick ONE source (Source B OR Source C) and write a single utility paragraph integrating <strong>Content + 1 specific Provenance point (Nature, Origin, Purpose) + Contextual Knowledge</strong>. Full paired model shown below.</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Reference Model (Both Sources — 8 / 8 Marks):</div>${formatProseHtml(m8, 'utility_8m')}</div>
      </div>`;
  }

  const qInt = qs[lab.qIdx] || {};
  if (lab.mode === 'q3b') {
    const m4 = (qInt.model_tiers && qInt.model_tiers.tier_4m && qInt.model_tiers.tier_4m.text) || qInt.model || '';
    return `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${labPageNum} &bull; Q3(b) Main Difference Lab (AO4)</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(qInt.question || '')}</div>
        <div class="clue-box"><strong>Edexcel Paper 3 Q3(b) Tariff (4m):</strong> State the core clash of view cleanly in sentence 1, then quote brief exact details from both Interpretations 1 and 2. Zero provenance or own knowledge.</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatProseHtml(m4)}</div>
      </div>`;
  }
  if (lab.mode === 'q3c') {
    const m4 = (qInt.model_tiers && qInt.model_tiers.tier_4m && qInt.model_tiers.tier_4m.text) || qInt.model || '';
    return `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${labPageNum} &bull; Q3(c) Why Views Differ Lab (AO4)</span>
          <span class="tariff-chip">4 Marks (AO4)</span>
        </div>
        <div class="stem-line">${esc(qInt.question || '')}</div>
        <div class="clue-box"><strong>Edexcel Paper 3 Q3(c) Tariff (4m):</strong> Link each interpretation to the contrasting evidence historians weighted (Source B vs Source C) with brief quotes.</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatProseHtml(m4)}</div>
      </div>`;
  }
  const m16 = (qInt.model_tiers && qInt.model_tiers.tier_16m && qInt.model_tiers.tier_16m.text) || qInt.model || '';
  return `
    <div class="sub-q-block">
      <div class="sub-q-header">
        <span>Page ${labPageNum} &bull; Q3(d) Verdict Micro-Lab (AO4)</span>
        <span class="tariff-chip">Skill Practice (Full 16m+4 SPaG in Section B Pack)</span>
      </div>
      <div class="stem-line">${esc(qInt.question || '')}</div>
      <div class="clue-box"><strong>Micro-Lab Focus:</strong> Pupils draft ONE balanced judgement paragraph stating criteria, weighing both interpretations with context, and noting how one historian conveys their view. Full Grade 9 essay reference below.</div>
      <div class="model-box"><div class="wagoll-label">Grade 9 Reference Essay (16 / 16 + 4 SPaG):</div>${formatProseHtml(m16, 'evaluative_essay_16m')}</div>
    </div>`;
}

function renderEnquiryLessonMarkScheme(cfg, lessonData, ktNum, idxInKt) {
  const p1 = 4 + idxInKt * 2;
  const p2 = p1 + 1;
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  return `
    <div class="q-card lesson-card break-page">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${p1}–${p2}</span>
        <span class="spec-pill">KT ${ktNum}.${cfg.lessonNum} &bull; Paper 3 (1HI0/32) v3 Spread</span>
      </div>
      <div class="q-title">${esc(subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${p1}):</strong> ${esc(lessonData.enquiry || cfg.enquiryQuestion)}
      </div>

      ${renderStageCribTable(lessonData, p1)}
      ${renderRectoSkillLabKey(lessonData.id, lessonData, p2)}
    </div>`;
}

function renderTimelineKeySection(ktId, ktNum, ktMeta) {
  const spineCfg = MAOS_CHINA_SPINE_CANVAS[ktId];
  const allNodes = [
    ...spineCfg.spineLeft.map((n, i) => ({ ...n, num: i + 1, page: 2 })),
    ...spineCfg.spineRight.map((n, i) => ({ ...n, num: i + 5, page: 3 })),
  ];
  const rows = allNodes
    .map(
      (n) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 64px;">p.${n.page} #${n.num}</td>
        <td style="font-weight: 700; width: 28%;">${n.date}<div style="color: #7f1d1d;">${n.title}</div><span style="font-size: 0.72rem; color: #64748b;">(${n.kt})</span></td>
        <td><strong>&#9666; Left Branch:</strong> ${n.leftCue}</td>
        <td><strong>Right Branch &#9656;:</strong> ${n.rightCue}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #991b1b;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #991b1b;">Printed Workbook Pages 2–3 &bull; Chronology Mind-Map Key</span>
        <span class="spec-pill">Key Topic ${ktNum}: ${esc(ktMeta.title)} (${esc(ktMeta.dateRange)})</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Specification Spine &amp; Mind-Map Branches</div>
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

function renderKtMarkSchemeBody(ktId) {
  const ktMeta = MAOS_CHINA_KEY_TOPICS_METADATA[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const cfgs = MAOS_CHINA_ENQUIRY_CONFIGS[ktId] || [];
  const cov = COVER_DETAILS[ktId] || {};

  const anchorRows = (cov.anchorDates || [])
    .map((m) => `<tr><td style="font-weight: 800; width: 145px; white-space: nowrap;">${esc(m.date)}</td><td>${esc(m.event)}</td></tr>`)
    .join('\n');

  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fecaca; font-weight: 800;">
        HistoryStep &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
        Key Topic ${ktNum}: ${esc(ktMeta.title)}
      </h1>
      <div style="font-size: 0.88rem; color: #fef2f2;">
        Matches 12-Page Skills-First Pupil Workbook Page-for-Page (Pages 1–12) &bull; Full Section B Key in Companion Assessment Pack Mark Scheme
      </div>
    </div>

    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Front Cover (p.1) &amp; Back Cover (p.12)</span>
        <span class="spec-pill">${esc(cov.title || '')} (${esc(cov.date || ktMeta.dateRange)})</span>
      </div>
      <div style="font-size: 0.87rem; line-height: 1.52; margin-bottom: 10px;">
        <strong>Cover Class Discussion Focus:</strong> <em>${esc(cov.discussionPrompt || cov.para1 || '')}</em>
      </div>
      <table class="level-table">
        <thead><tr><th>Anchor Date (p.12)</th><th>Core Specification Event to Know Cold</th></tr></thead>
        <tbody>${anchorRows}</tbody>
      </table>
    </div>
  `;

  out += renderTimelineKeySection(ktId, ktNum, ktMeta);

  cfgs.forEach((cfg, idxInKt) => {
    const lessonData = LESSON_MAP[cfg.rawLessonId];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.rawLessonId}`);
    out += renderEnquiryLessonMarkScheme(cfg, lessonData, ktNum, idxInKt);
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
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.80rem; font-weight: 800; color: #991b1b; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #fef2f2; color: #7f1d1d; border: 1px solid #fecaca; padding: 1px 7px; border-radius: 4px; font-size: 0.71rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 7px; line-height: 1.38; }
    .clue-box { background: #fff7ed; border-left: 4px solid #c2410c; padding: 8px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 11px 13px; border-radius: 6px; font-size: 0.87rem; line-height: 1.56; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #7f1d1d; margin-bottom: 4px; letter-spacing: 0.03em; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #991b1b; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    ${buildGcseNqtPrintCss('#991b1b')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=maos_china&view=lessons" style="color: #991b1b; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Mao’s China, 1945–76 Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.73rem; color: #64748b; text-align: center; line-height: 1.5;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. HistoryStep is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited. All practice questions, stage cribs, mark-scheme ladders, and model answers are original works authored by HistoryStep.
  </footer>
</body>
</html>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const ktIds = ['KT1', 'KT2', 'KT3', 'KT4'];
  const masterBodies = [];
  const ktPdfPaths = [];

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
    for (const ktId of ktIds) {
      const bodyHtml = renderKtMarkSchemeBody(ktId);
      masterBodies.push(bodyHtml);

      const msHtml = wrapMarkSchemeHtml(
        `Teacher Mark Scheme & WAGOLLs — Mao’s China 1945–76 ${ktId} (12p v3 Workbook)`,
        bodyHtml,
      );
      const pubMsPath = path.join(PUBLIC_UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      const unitMsPath = path.join(UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      fs.writeFileSync(pubMsPath, msHtml, 'utf8');
      fs.writeFileSync(unitMsPath, msHtml, 'utf8');

      const pdfPath = path.join(PDFS_DIR, `maos_china_workbook_markscheme_${ktId}.pdf`);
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
      if (szMiB >= 24) throw new Error(`Mark Scheme PDF ${ktId} exceeded 24 MiB (${szMiB.toFixed(2)} MiB)`);
      ktPdfPaths.push(pdfPath);
      console.log(`✅ Compiled Mao’s China v3 Mark Scheme ${ktId} (${szMiB.toFixed(2)} MiB) -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const masterMsHtml = wrapMarkSchemeHtml(
    'Complete Teacher Mark Scheme & WAGOLLs — Mao’s China 1945–76 (KT1–KT4 v3 Workbooks)',
    masterBodies.join('\n<div style="page-break-before: always; break-before: page;"></div>\n'),
  );
  fs.writeFileSync(path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterMsHtml, 'utf8');
  fs.writeFileSync(path.join(UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterMsHtml, 'utf8');

  const masterPdfPath = path.join(PDFS_DIR, 'maos_china_workbook_markscheme_MASTER.pdf');
  const mergedMs = await PDFDocument.create();
  for (const p of ktPdfPaths) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedMs.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedMs.addPage(pg));
  }
  const masterBytes = await mergedMs.save({ useObjectStreams: true });
  const tmpMaster = `${masterPdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpMaster, masterBytes);
  try { fs.unlinkSync(masterPdfPath); } catch (_) {}
  fs.renameSync(tmpMaster, masterPdfPath);
  const masterMiB = masterBytes.length / (1024 * 1024);
  if (masterMiB >= 18) throw new Error(`Master Mark Scheme PDF exceeded 18 MiB (${masterMiB.toFixed(2)} MiB)`);
  console.log(`✅ Merged Mao’s China v3 Master Mark Scheme (${mergedMs.getPageCount()} pages, ${masterMiB.toFixed(2)} MiB)`);
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in Mao’s China mark scheme generator:', err);
    process.exit(1);
  });
}

module.exports = { run };
