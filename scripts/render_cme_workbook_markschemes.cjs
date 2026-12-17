/**
 * scripts/render_cme_workbook_markschemes.cjs
 *
 * Compiles:
 *  1. Page-Matched Teacher Mark Schemes & Grade 9 WAGOLL Booklets for CME Pupil Workbooks:
 *     - pupil_workbook_KT1_markscheme.html + cme_new_pupil_workbook_KT1_markscheme.pdf
 *     - pupil_workbook_KT2_markscheme.html + cme_new_pupil_workbook_KT2_markscheme.pdf
 *     - pupil_workbook_KT3_markscheme.html + cme_new_pupil_workbook_KT3_markscheme.pdf
 *     - pupil_workbook_master_markscheme.html + cme_new_pupil_workbook_master_markscheme.pdf
 *  2. Standalone Classroom-Projection Mini-Mock QP + Mark Scheme HTMLs for CME's Mock Exams tab:
 *     - cme_workbook_minimock_kt1.html + cme_workbook_minimock_kt1_mark_scheme.html
 *     - cme_workbook_minimock_kt2.html + cme_workbook_minimock_kt2_mark_scheme.html
 *     - cme_workbook_minimock_kt3.html + cme_workbook_minimock_kt3_mark_scheme.html
 *  3. Synchronizes legacy workbook_KT*.html mirrors in public/units/cme_new/.
 */

const fs = require('fs');
const path = require('path');
const { CME_BOOKLETS } = require('./cme_workbook_master_data.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'cme_new');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'cme_new');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

function renderLessonMarkSchemeSection(lesson, leftPage, rightPage) {
  const isNarrative = lesson.extended.type === 'narrative_8';
  const extRubric = isNarrative
    ? `<strong>Edexcel Q2 Narrative Tariff (8 Marks — AO1: 4, AO2: 4):</strong> Level 1 (1–2m): Simple statements • Level 2 (3–5m): Chronological description with implicit links • <strong>Level 3 (6–8m): Organised beginning–middle–outcome sequence with explicit causal links &amp; own knowledge beyond the two stimulus points.</strong>`
    : `<strong>Edexcel Q3 Importance Tariff (8 Marks — AO1: 4, AO2: 4):</strong> Level 1 (1–2m): Generalised assertions • Level 2 (3–5m): Descriptive account with limited link to importance • <strong>Level 3 (6–8m): Two distinct, factually supported analytical paragraphs directly explaining why X mattered for Y.</strong>`;

  const stageCribHtml = renderGcseStageCribTable(
    'cme_new',
    { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug },
    leftPage,
    '#047857',
  );

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages ${leftPage}–${rightPage}</span>
        <span class="spec-pill">${cleanEsc(lesson.code)} &bull; Textbook ${cleanEsc(lesson.textbookPages)}</span>
      </div>
      <div class="q-title">${cleanEsc(lesson.subTitle)}</div>
      <div style="font-size: 0.88rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${leftPage}):</strong> ${cleanEsc(lesson.inquiryQuestion)}
      </div>

      ${stageCribHtml}

      <!-- Page ${rightPage}: Q1 [4m] -->
      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Question 1 [4 Marks]</span>
            <span class="tariff-chip">Level 1: 1–2m | Level 2: 3–4m (AO1 + AO2)</span>
          </div>
          <div class="stem-line">${cleanEsc(lesson.q1.question)}</div>
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(lesson.q1.wagoll, '#047857', 'short')}
        </div>
      </div>

      <!-- Page ${rightPage}: Q2 or Q3 [8m] -->
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; ${cleanEsc(lesson.extended.tariff)}</span>
            <span class="tariff-chip">8 Marks</span>
          </div>
          <div class="stem-line">${cleanEsc(lesson.extended.stem)}</div>
        </div>
        ${
          isNarrative && Array.isArray(lesson.extended.stimulus)
            ? `<div style="font-size: 0.82rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets printed:</strong> &bull; ${cleanEsc(lesson.extended.stimulus[0])} &bull; ${cleanEsc(lesson.extended.stimulus[1])}</div>`
            : ''
        }
        <div class="clue-box">${extRubric}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatSpacedModelHtml(lesson.extended.wagoll, '#047857', 'short')}
        </div>
      </div>
    </div>`;
}

function renderCentrefoldTimelineKeySection(booklet) {
  const cf = booklet.centrefold;
  const allBoxes = [...cf.leftBoxes, ...cf.rightBoxes];
  const is12p = (booklet.totalPages || 16) === 12;
  const cfLeft = is12p ? 6 : 8;
  const cfRight = is12p ? 7 : 9;

  const rowsHtml = allBoxes
    .map(
      (b) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 72px;">Node ${b.boxNum}</td>
        <td style="font-weight: 700; width: 170px;">${b.date}<br><span style="color: #0369a1;">${b.title}</span> (${b.kt})</td>
        <td><strong>&#9666; ${b.leftCue || 'Causes & Key Details'}:</strong><br>${b.teacherLeft}</td>
        <td><strong>${b.rightCue || 'Direct Consequences'} &#9656;:</strong><br>${b.teacherRight}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Centrefold Pages ${cfLeft}–${cfRight}</span>
        <span class="spec-pill">Key Topic ${booklet.keyTopicNum} Open Center-Spine Mind-Map Canvas (Nodes 1–8)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Centrefold Mind-Map Spine (${booklet.dateRange})</div>
      <div style="font-size: 0.86rem; color: #475569; margin-bottom: 10px;">
        Quick-reference whiteboard guide for checking or scaffolding pupil mind-map branches across <strong>Nodes 1–4 (Page ${cfLeft} Left)</strong> and <strong>Nodes 5–8 (Page ${cfRight} Right)</strong>.
      </div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Branch (Causes, Leaders &amp; Key Details)</th>
            <th>Right Branch (Direct Consequences)</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>`;
}

function renderColdMiniMockKeySection(booklet, { standalone = false } = {}) {
  const mm = booklet.miniMock;
  const totalPages = booklet.totalPages || 16;
  const mmLeft = totalPages - 2;
  const mmRight = totalPages - 1;
  return `
    <div class="q-card${standalone ? '' : ' break-page'}" style="border: 2px solid #0f766e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f766e;">Printed Workbook Pages ${mmLeft}–${mmRight} &bull; Cold Mini-Mock</span>
        <span class="spec-pill">16 Marks Total &bull; 25 Minutes &bull; Record Score on Page ${totalPages} Back Cover</span>
      </div>
      <div class="q-title">${mm.title}</div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${mmLeft} &bull; Question 1(a) &amp; 1(b): Explain One Consequence Each [8 Marks — 2 &times; 4m]</span>
          <span class="tariff-chip">Mark 1(a) &amp; 1(b) Independently out of 4</span>
        </div>
        <div class="stem-line"><strong>1(a)</strong> ${mm.q1.stemA || mm.q1.stem}</div>
        <div class="stem-line" style="margin-top: 4px;"><strong>1(b)</strong> ${mm.q1.stemB || mm.q1.stem}</div>
        <div class="clue-box">
          <strong>Pearson Edexcel 2025+ Paper 2 Q1 Marking Rule:</strong> Mark <em>1(a)</em> (0–4 marks) and <em>1(b)</em> (0–4 marks) separately. Level 1 (1–2m): Simple/general statement • Level 2 (3–4m): Specific factual detail + explained causal outcome.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Question 1(a) — Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(mm.q1.wagoll1, '#0f766e', 'short')}
          <div class="wagoll-label" style="margin-top: 10px;">Question 1(b) — Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(mm.q1.wagoll2, '#0f766e', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${mmRight} &bull; ${mm.extended.tariff} (Unscaffolded)</span>
          <span class="tariff-chip">8 Marks (AO1: 4 + AO2: 4)</span>
        </div>
        <div class="stem-line">${mm.extended.stem}</div>
        <div class="clue-box">
          <strong>Level 3 (6–8 Marks):</strong> Two distinct, well-evidenced analytical paragraphs consistently explaining <em>why</em> the first factor mattered specifically for the second part of the question stem.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatSpacedModelHtml(mm.extended.wagoll, '#0f766e', 'short')}
        </div>
      </div>
    </div>`;
}

function renderWorkoutKeySection(booklet) {
  const wk = booklet.kt1Workout;
  if (!wk) return '';
  const seqRows = (wk.chronologyItems || [])
    .slice()
    .sort((a, b) => a.answerOrder - b.answerOrder)
    .map(
      (it) =>
        `<tr><td style="font-weight:800;width:60px;">#${it.answerOrder} (${it.letter})</td><td style="font-weight:700;width:110px;">${it.answerDate}</td><td>${it.event}</td></tr>`,
    )
    .join('\n');
  const ccRows = (wk.causeConsequenceRows || [])
    .map((r) => `<tr><td style="font-weight:700;width:45%;">${r.cause}</td><td>${r.answer}</td></tr>`)
    .join('\n');
  return `
    <div class="q-card break-page">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages 12–13 &bull; Consolidation Workout</span>
        <span class="spec-pill">Key Topic ${booklet.keyTopicNum} Chronology, Causation &amp; Consequence Drills</span>
      </div>
      <div class="q-title">${cleanEsc(wk.titleLeft)}</div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>Order</th><th>Date</th><th>Event</th></tr></thead>
        <tbody>${seqRows}</tbody>
      </table>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>Trigger / Cause</th><th>Direct Historical Consequence</th></tr></thead>
        <tbody>${ccRows}</tbody>
      </table>
      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page 13 &bull; Consequence Drill 1 [4 Marks]</span></div>
        <div class="stem-line">${cleanEsc(wk.drill1.question)}</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(wk.drill1.wagoll, '#047857', 'short')}</div>
      </div>
      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-header"><span>Page 13 &bull; Consequence Drill 2 [4 Marks]</span></div>
        <div class="stem-line">${cleanEsc(wk.drill2.question)}</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(wk.drill2.wagoll, '#047857', 'short')}</div>
      </div>
    </div>`;
}

function renderBookletMarkSchemeBody(booklet) {
  const totalPages = booklet.totalPages || 16;
  const pagePairs = totalPages === 12
    ? [[2, 3], [4, 5], [8, 9]]
    : [[2, 3], [4, 5], [6, 7], [10, 11], [12, 13]];
  const overviewItems = (booklet.lessons || []).map((lesson, idx) => {
    const pair = pagePairs[idx] || [2, 3];
    return {
      spread: `pp. ${pair[0]}–${pair[1]}`,
      title: `${lesson.code}: ${lesson.subTitle}`,
      hint: { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug },
    };
  });

  let out = `
    <div class="gcse-p1-wrap">
      <div class="banner" data-department-name="The History Department">
        <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep Page-Matched Teacher Mark Scheme &amp; Grade 9 WAGOLLs
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.5rem;">
          Key Topic ${booklet.keyTopicNum}: ${cleanEsc(booklet.subtitle.replace(/^Key Topic \d:\s*/i, ''))}
        </h1>
        <div style="font-size: 0.9rem; color: #ecfdf5;">
          Matches ${totalPages}-Page Printed Pupil Workbook Page-for-Page (Pages 1–${totalPages}) &bull; Pearson Edexcel GCSE History (1HI0/P5)
        </div>
      </div>

      ${renderGcsePage1OverviewCard('cme_new', overviewItems, {
        coverLabel: 'Printed Cover Page 1',
        coverCredit: `${booklet.cover.title} (${booklet.cover.date})`,
        coverPrompt: booklet.cover.hingeQuestion,
        yearBadge: `KT${booklet.keyTopicNum} • Edexcel 1HI0/P5`,
        accentHex: '#047857',
        howToUse: `Each lesson begins on a fresh printable page matching its pupil workbook spread, pairing <strong>5-Stage Verso factual cribs</strong> with Grade 9 WAGOLLs, followed by the <strong>Centrefold Mind-Map Key</strong>${booklet.kt1Workout ? ', <strong>Consolidation Workout Key</strong>,' : ''} and <strong>Closed-Book Mini-Mock</strong>.`,
      })}
    </div>
  `;

  if (totalPages === 12) {
    out += renderLessonMarkSchemeSection(booklet.lessons[0], 2, 3);
    out += renderLessonMarkSchemeSection(booklet.lessons[1], 4, 5);
    out += renderCentrefoldTimelineKeySection(booklet);
    out += renderLessonMarkSchemeSection(booklet.lessons[2], 8, 9);
  } else {
    out += renderLessonMarkSchemeSection(booklet.lessons[0], 2, 3);
    out += renderLessonMarkSchemeSection(booklet.lessons[1], 4, 5);
    out += renderLessonMarkSchemeSection(booklet.lessons[2], 6, 7);
    out += renderCentrefoldTimelineKeySection(booklet);
    out += renderLessonMarkSchemeSection(booklet.lessons[3], 10, 11);
    if (booklet.lessons[4]) {
      out += renderLessonMarkSchemeSection(booklet.lessons[4], 12, 13);
    } else if (booklet.kt1Workout) {
      out += renderWorkoutKeySection(booklet);
    }
  }

  out += renderColdMiniMockKeySection(booklet);
  return out;
}

function wrapMarkSchemeHtml(docTitle, innerBodyHtml, backHref = '/?unit=cme_new&view=workbooks') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${docTitle}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #065f46 0%, #047857 100%); color: #ffffff; padding: 22px 26px; border-radius: 10px; margin-bottom: 20px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 18px 20px; margin-bottom: 18px; box-shadow: 0 2px 5px rgba(15, 23, 42, 0.04); }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.74rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.12rem; color: #0f172a; margin-bottom: 6px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; font-weight: 800; color: #047857; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 1px 7px; border-radius: 4px; font-size: 0.72rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.95rem; color: #0f172a; margin-bottom: 8px; }
    .clue-box { background: #f0fdf4; border-left: 4px solid #059669; padding: 8px 12px; border-radius: 4px; font-size: 0.83rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px 14px; border-radius: 6px; font-size: 0.9rem; line-height: 1.6; color: #0f172a; }
    .wagoll-label { font-size: 0.78rem; font-weight: 800; text-transform: uppercase; color: #047857; margin-bottom: 4px; letter-spacing: 0.03em; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.82rem; line-height: 1.45; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #047857; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .q-card { box-shadow: none; break-inside: avoid; page-break-inside: avoid; }
    }
    ${buildGcseNqtPrintCss('#047857')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="${backHref}" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Conflict in the Middle East Hub</a>
    <button class="print-btn" onclick="window.print()">🖨️ Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerBodyHtml}
  <footer style="max-width: 900px; margin: 20px auto 0 auto; padding-top: 10px; border-top: 1px solid #cbd5e1; text-align: center; font-size: 0.72rem; color: #475569;">
    <strong>HistoryStep</strong> &bull; Independent Practice Material &bull; Not endorsed by Pearson Education Ltd.
  </footer>
  ${GCSE_PAGE1_AUTOFIT_SCRIPT}
</body>
</html>`;
}

function buildStandaloneMiniMockQpHtml(booklet) {
  const mm = booklet.miniMock;
  const totalPages = booklet.totalPages || 16;
  const mmLeft = totalPages - 2;
  const mmRight = totalPages - 1;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${mm.title} — Printed Workbook Pages ${mmLeft}–${mmRight}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap');
    * { box-sizing: border-box; }
    body { margin: 0 auto; padding: 24px; background: #f1f5f9; color: #000000; max-width: 900px; font-family: 'Inter', sans-serif; }
    .sheet { background: #ffffff; border: 2px solid #000000; border-radius: 6px; padding: 24px 28px; margin-bottom: 20px; box-shadow: 0 4px 14px rgba(15,23,42,0.08); }
    .line { border-bottom: 1.2px solid #000000; height: 8mm; width: 100%; }
    .btn { background: #0f172a; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; text-decoration: none; font-size: 0.85rem; display: inline-block; }
    @media print { .no-print { display: none !important; } body { padding: 0; background: #ffffff; } .sheet { box-shadow: none; page-break-after: always; } .sheet:last-of-type { page-break-after: avoid; } }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; gap: 10px; flex-wrap: wrap;">
    <a href="/?unit=cme_new&view=mock-exams" style="color: #0f172a; text-decoration: none; font-weight: 800;">&larr; Back to Mock Exams Hub</a>
    <div style="display: flex; gap: 8px;">
      <a class="btn" style="background: #047857;" href="/units/cme_new/cme_workbook_minimock_kt${booklet.keyTopicNum}_mark_scheme.html">✓ Open Teacher Mark Scheme &amp; WAGOLLs</a>
      <button class="btn" onclick="window.print()">🖨️ Print Mini-Mock</button>
    </div>
  </div>

  <!-- Printed Workbook Page ${mmLeft} -->
  <div class="sheet">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
      <span style="background: #000000; color: #ffffff; padding: 3px 10px; border-radius: 3px; font-size: 0.78rem; font-weight: 900; text-transform: uppercase;">
        Key Topic ${booklet.keyTopicNum} Pupil Workbook &bull; Printed Page ${mmLeft} (Closed Book)
      </span>
      <span style="font-size: 0.85rem; font-weight: 900;">25 Minutes &bull; Total Score: _____ / 16</span>
    </div>
    <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.35rem; margin: 0 0 14px 0;">${mm.title}</h1>

    <div style="border: 1.5px solid #000000; border-radius: 4px; padding: 12px 16px; margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; font-weight: 900; font-size: 0.92rem; margin-bottom: 6px; gap: 10px;">
        <span>1 (a) &nbsp;${mm.q1.stemA || mm.q1.stem}</span>
        <span style="white-space: nowrap;">Mark: _____ / 4</span>
      </div>
      ${'<div class="line"></div>'.repeat(8)}
    </div>

    <div style="border: 1.5px solid #000000; border-radius: 4px; padding: 12px 16px;">
      <div style="display: flex; justify-content: space-between; font-weight: 900; font-size: 0.92rem; margin-bottom: 6px; gap: 10px;">
        <span>1 (b) &nbsp;${mm.q1.stemB || mm.q1.stem}</span>
        <span style="white-space: nowrap;">Mark: _____ / 4</span>
      </div>
      ${'<div class="line"></div>'.repeat(8)}
    </div>
  </div>

  <!-- Printed Workbook Page ${mmRight} -->
  <div class="sheet">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
      <span style="background: #000000; color: #ffffff; padding: 3px 10px; border-radius: 3px; font-size: 0.78rem; font-weight: 900; text-transform: uppercase;">
        Key Topic ${booklet.keyTopicNum} Pupil Workbook &bull; Printed Page ${mmRight} (Unscaffolded)
      </span>
      <span style="font-size: 0.85rem; font-weight: 900;">Mark: _____ / 8</span>
    </div>
    <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.08rem; font-weight: 800; margin-bottom: 14px;">
      ${mm.extended.questionNum} &nbsp;${mm.extended.stem}
    </div>
    <div style="margin-bottom: 18px;">
      ${'<div class="line"></div>'.repeat(16)}
    </div>
    <div style="border: 1.5px solid #000000; background: #f8fafc; padding: 10px 14px; border-radius: 4px; font-size: 0.84rem; font-weight: 700;">
      <div style="text-transform: uppercase; font-weight: 900; margin-bottom: 6px;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</div>
      <div style="margin-bottom: 8px;">Strength (WWW): _________________________________________________________________________</div>
      <div>Target / Missing Spec Detail to Add (EBI): ____________________________________________________</div>
    </div>
  </div>
  <footer style="max-width: 820px; margin: 16px auto 0 auto; padding-top: 10px; border-top: 1px solid #cbd5e1; text-align: center; font-size: 0.72rem; color: #475569;">
    <strong>HistoryStep</strong> &bull; Independent Practice Material &bull; Not endorsed by Pearson Education Ltd.
  </footer>
</body>
</html>`;
}

async function compileHtmlToPdf(browser, htmlPath, pdfPath) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 718, height: 1055, deviceScaleFactor: 1 });
    await page.emulateMediaType('print');
    await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => window.__autoFitGcsePage1 && window.__autoFitGcsePage1());
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });
  } finally {
    await page.close();
  }
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  // 1. Keep legacy workbook_KT*.html mirrors synced with pupil_workbook_KT*.html
  for (const ktId of ['KT1', 'KT2', 'KT3']) {
    const srcHtml = path.join(PUBLIC_UNIT_DIR, `pupil_workbook_${ktId}.html`);
    if (fs.existsSync(srcHtml)) {
      fs.copyFileSync(srcHtml, path.join(PUBLIC_UNIT_DIR, `workbook_${ktId}.html`));
      fs.copyFileSync(srcHtml, path.join(UNIT_DIR, `workbook_${ktId}.html`));
    }
  }

  // 2. Write KT1, KT2, KT3, and Master Mark Scheme HTMLs + Standalone Mini-Mocks
  const masterBodies = [];
  const pdfJobs = [];

  for (const ktId of ['KT1', 'KT2', 'KT3']) {
    const booklet = CME_BOOKLETS[ktId];
    const bodyHtml = renderBookletMarkSchemeBody(booklet);
    masterBodies.push(bodyHtml);

    const msHtml = wrapMarkSchemeHtml(
      `Teacher Mark Scheme & WAGOLLs — Conflict in the Middle East ${ktId} Pupil Workbook`,
      bodyHtml,
    );
    const pubMsPath = path.join(PUBLIC_UNIT_DIR, `pupil_workbook_${ktId}_markscheme.html`);
    const unitMsPath = path.join(UNIT_DIR, `pupil_workbook_${ktId}_markscheme.html`);
    fs.writeFileSync(pubMsPath, msHtml, 'utf8');
    fs.writeFileSync(unitMsPath, msHtml, 'utf8');

    pdfJobs.push({
      htmlPath: pubMsPath,
      pdfPath: path.join(PDFS_DIR, `cme_new_pupil_workbook_${ktId}_markscheme.pdf`),
    });

    // Standalone Classroom Mini-Mock QP + MS for Mock Exams Tab
    const lowerKt = ktId.toLowerCase();
    const ktTotalPages = booklet.totalPages || 16;
    const ktMmPages = `${ktTotalPages - 2}–${ktTotalPages - 1}`;
    const mmQpHtml = buildStandaloneMiniMockQpHtml(booklet);
    const mmMsBody = `
      <div class="banner">
        <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
          Printed Pupil Workbook (${ktId} &bull; Pages ${ktMmPages}) &bull; Teacher Mark Scheme &amp; Grade 9 WAGOLLs
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.45rem;">${booklet.miniMock.title}</h1>
        <div style="font-size: 0.9rem; color: #ecfdf5;">16 Marks Total &bull; 25 Minutes &bull; Closed-Book End-of-Topic Assessment</div>
      </div>
      ${renderColdMiniMockKeySection(booklet, { standalone: true })}
    `;
    const mmMsHtml = wrapMarkSchemeHtml(
      `Teacher Mark Scheme — ${booklet.miniMock.title}`,
      mmMsBody,
      '/?unit=cme_new&view=mock-exams',
    );

    for (const dir of [PUBLIC_UNIT_DIR, UNIT_DIR]) {
      fs.writeFileSync(path.join(dir, `cme_workbook_minimock_${lowerKt}.html`), mmQpHtml, 'utf8');
      fs.writeFileSync(
        path.join(dir, `cme_workbook_minimock_${lowerKt}_mark_scheme.html`),
        mmMsHtml,
        'utf8',
      );
    }
  }

  // 3. Compile Mark Scheme PDFs via Puppeteer
  const puppeteer = require('puppeteer');
  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const job of pdfJobs) {
      await compileHtmlToPdf(browser, job.htmlPath, job.pdfPath);
      console.log(`✅ Compiled Mark Scheme PDF -> ${job.pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  console.log('🎉 All CME Workbook Mark Schemes & Standalone Mini-Mocks compiled cleanly!');
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Failed to compile CME Workbook Mark Schemes:', err);
    process.exit(1);
  });
}

module.exports = { run };

