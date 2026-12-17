/**
 * scripts/render_migrants_britain_workbook_markschemes.cjs
 *
 * Compiles Page-Matched Teacher Mark Schemes & Grade 9 WAGOLL Booklets for the
 * FIVE Pearson Edexcel GCSE (9–1) History Paper 1 Option 13 (1HI0/13) Pupil Workbooks:
 *  - migrants_britain_pupil_workbook_medieval_markscheme.pdf
 *  - migrants_britain_pupil_workbook_early_modern_markscheme.pdf
 *  - migrants_britain_pupil_workbook_18th_19th_markscheme.pdf
 *  - migrants_britain_pupil_workbook_modern_markscheme.pdf
 *  - migrants_britain_pupil_workbook_notting_hill_markscheme.pdf
 *  - migrants_britain_pupil_workbook_master_markscheme.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { buildBookletConfig } = require('./render_migrants_britain_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'migrants_britain');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'migrants_britain');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

function renderLessonMarkSchemeSection(lesson, leftPage, rightPage) {
  if (lesson.isHistoricEnv) {
    const p1 = lesson.startPage || leftPage;
    const p2 = p1 + 1;
    const p3 = p1 + 2;
    const p4 = p1 + 3;
    const feats = (lesson.q1 && lesson.q1.features) || [];
    const featHtml = feats
      .map(
        (f, idx) => `
        <div class="wagoll-label" style="${idx > 0 ? 'margin-top: 8px;' : ''}">(${String.fromCharCode(97 + idx)}) ${cleanEsc(f.name)} (2 / 2 Marks):</div>
        ${formatSpacedModelHtml(f.answer, '#0f766e', 'short')}`,
      )
      .join('\n');

    const renderFollowUpTable = (badgeLabel, stem, ft) => `
      <div style="margin-top: 8px;">
        <div class="stem-line" style="margin-bottom: 4px;">${cleanEsc(stem)}</div>
        <table class="level-table">
          <tbody>
            <tr><th style="width: 32%;">1. Detail in ${badgeLabel} [1m]</th><td>${cleanEsc(ft.detail || '')}</td></tr>
            <tr><th>2. Question I would ask [1m]</th><td>${cleanEsc(ft.question || '')}</td></tr>
            <tr><th>3. Type of source I could use [1m]</th><td>${cleanEsc(ft.source_type || '')}</td></tr>
            <tr><th>4. How this helps answer [1m]</th><td>${cleanEsc(ft.how_helps || '')}</td></tr>
          </tbody>
        </table>
      </div>`;

    const fuC = lesson.followUpC || {};
    const fuD = lesson.followUpD || {};
    const stageCribHtml = renderGcseStageCribTable(
      'migrants_britain',
      { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug },
      p1,
      '#0f766e',
    );

    return `
      <div class="q-card lesson-card">
        <div class="page-pill-row">
          <span class="page-pill">Printed Workbook ${cleanEsc(lesson.pages)}</span>
          <span class="spec-pill">${cleanEsc(lesson.code)} &bull; Paper 1 Section A: Notting Hill Historic Environment &bull; Textbook ${cleanEsc(lesson.textbookPages)}</span>
        </div>
        <div class="q-title">${cleanEsc(lesson.subTitle)}</div>
        <div style="font-size: 0.88rem; color: #334155; margin-bottom: 10px;">
          <strong>Enquiry Question (Page ${p1}):</strong> ${cleanEsc(lesson.inquiryQuestion)}
        </div>

        ${stageCribHtml}

        <div class="sub-q-block">
          <div class="sub-q-head-wrap">
            <div class="sub-q-header">
              <span>Pages ${p2}–${p3} &bull; Question 2(a): Source Utility (Sources A &amp; B) [8 Marks]</span>
              <span class="tariff-chip">8 Marks (AO3)</span>
            </div>
            <div class="stem-line">${cleanEsc(lesson.q2a.stem)}</div>
          </div>
          <div class="clue-box"><strong>Level 3 (6–8 Marks):</strong> Evaluates BOTH Sources A and B using Content + W11 Own Knowledge + Provenance (Nature, Origin, Purpose) directed at the specific enquiry.</div>
          <div class="model-box">
            <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
            ${formatSpacedModelHtml(lesson.q2a.model, '#0f766e', 'utility_8m')}
          </div>
        </div>

        <div class="sub-q-block" style="margin-top: 12px;">
          <div class="sub-q-head-wrap">
            <div class="sub-q-header">
              <span>Page ${p3} &bull; Question 1(a), (b) &amp; (c): Describe One Feature [6 Marks — 3 &times; 2m]</span>
              <span class="tariff-chip">3 &times; 2m (1m feature + 1m W11 detail)</span>
            </div>
            <div class="stem-line">${cleanEsc(lesson.q1.intro)} (a) ${cleanEsc(lesson.q1.partA)} (b) ${cleanEsc(lesson.q1.partB)} (c) ${cleanEsc(lesson.q1.partC)}</div>
          </div>
          <div class="model-box">
            ${featHtml}
          </div>
        </div>

        <div class="sub-q-block" style="margin-top: 12px;">
          <div class="sub-q-head-wrap">
            <div class="sub-q-header">
              <span>Page ${p4} &bull; Question 2(b): 2&times; 4-Row Follow-Up Enquiry Tables (Sources C &amp; D) [8 Marks]</span>
              <span class="tariff-chip">2 &times; 4 Linked Steps (AO3)</span>
            </div>
          </div>
          ${renderFollowUpTable('Source C', `2(b)(i) ${fuC.stem || ''} [4 marks]`, fuC.followupTable || {})}
          ${renderFollowUpTable('Source D', `2(b)(ii) ${fuD.stem || ''} [4 marks]`, fuD.followupTable || {})}
        </div>
      </div>`;
  }

  const isEval = lesson.extended.type === 'evaluative_16';
  const extRubric = isEval
    ? `<strong>Edexcel Paper 1 Section B Q5/Q6 Evaluative Essay Tariff (16 Marks + 4 SPaG = 20 Marks):</strong> Level 1 (1–4m) &bull; Level 2 (5–8m, capped at 8/16 without own knowledge) &bull; Level 3 (9–12m) &bull; <strong>Level 4 (13–16m) + 4 SPaG: Sustained evaluative judgement testing stated factor against rival factors across the specified period + accurate specialist terminology.</strong>`
    : `<strong>Edexcel Paper 1 Section B Q4 Explain Why Tariff (12 Marks — AO1: 6, AO2: 6):</strong> Level 1 (1–3m) &bull; Level 2 (4–6m) &bull; Level 3 (7–9m, capped at 8/12 without own knowledge) &bull; <strong>Level 4 (10–12m): Three analytical PEEL causation paragraphs consistently directed at the question focus with independent own knowledge, each ending with a mini-judgement back to the exact question (no 4th conclusion needed).</strong>`;

  const stageCribHtml = renderGcseStageCribTable(
    'migrants_britain',
    { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug },
    leftPage,
    '#047857',
  );

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages ${leftPage}–${rightPage}</span>
        <span class="spec-pill">${cleanEsc(lesson.code)} &bull; Section B Thematic &bull; Textbook ${cleanEsc(lesson.textbookPages)}</span>
      </div>
      <div class="q-title">${cleanEsc(lesson.subTitle)}</div>
      <div style="font-size: 0.88rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${leftPage}):</strong> ${cleanEsc(lesson.inquiryQuestion)}
      </div>

      ${stageCribHtml}

      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Question 3: Cross-Period ${lesson.q3.isDifference ? 'Difference' : 'Similarity'} [4 Marks]</span>
            <span class="tariff-chip">AO1: 2m + AO2: 2m</span>
          </div>
          <div class="stem-line">${cleanEsc(lesson.q3.question)}</div>
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(lesson.q3.wagoll, '#047857', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; ${cleanEsc(lesson.extended.tariff)}</span>
            <span class="tariff-chip">${lesson.extended.marks} Marks</span>
          </div>
          <div class="stem-line">${cleanEsc(lesson.extended.stem)}</div>
        </div>
        ${
          Array.isArray(lesson.extended.stimulus) && lesson.extended.stimulus.length >= 2
            ? `<div style="font-size: 0.82rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets printed:</strong> &bull; ${cleanEsc(lesson.extended.stimulus[0])} &bull; ${cleanEsc(lesson.extended.stimulus[1])}</div>`
            : ''
        }
        <div class="clue-box">${extRubric}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (${lesson.extended.marks} / ${lesson.extended.marks} Marks):</div>
          ${formatSpacedModelHtml(lesson.extended.wagoll, '#047857', isEval ? 'evaluative_essay_16m' : 'explain_why_12')}
        </div>
      </div>
    </div>`;
}

function renderCentrefoldTimelineKeySection(booklet) {
  if (booklet.isHistoricEnv) {
    const spineRows = (booklet.spineNodes || [])
      .map(
        (b) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 70px;">Node ${b.num}</td>
        <td style="font-weight: 700; width: 175px;">${b.date}<br><span style="color: #0f766e;">${b.title}</span> (${b.kt})</td>
        <td><strong>&#9666; ${b.leftCue}:</strong><br>${b.teacherLeft}</td>
        <td><strong>${b.rightCue} &#9656;:</strong><br>${b.teacherRight}</td>
      </tr>`,
      )
      .join('\n');

    return `
    <div class="q-card break-page" style="border-color: #0f766e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f766e;">Printed Workbook Pages 2–3 &bull; Revision Timeline &amp; Mind-Map Key</span>
        <span class="spec-pill">Key Topic 5 Notting Hill Milestones (1948–1970)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Revision Timeline Spine (Nodes 1–6)</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Margin Branch (Housing, Laws &amp; Causes)</th>
            <th>Right Margin Branch (Policing, Evidence &amp; Impact)</th>
          </tr>
        </thead>
        <tbody>${spineRows}</tbody>
      </table>
    </div>`;
  }

  const cf = booklet.centrefold;
  const allBoxes = [...cf.leftBoxes, ...cf.rightBoxes];
  const rowsHtml = allBoxes
    .map(
      (b) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 70px;">Node ${b.boxNum}</td>
        <td style="font-weight: 700; width: 175px;">${b.date}<br><span style="color: #0f766e;">${b.title}</span> (${b.kt})</td>
        <td><strong>&#9666; ${b.leftCue}:</strong><br>${b.teacherLeft}</td>
        <td><strong>${b.rightCue} &#9656;:</strong><br>${b.teacherRight}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #0f766e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f766e;">Printed Centrefold Pages 8–9</span>
        <span class="spec-pill">Open Center-Spine Mind-Map Canvas (Nodes 1–8)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Centrefold Mind-Map Spine (${booklet.dateRange})</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Branch (Causes, Actors &amp; Key Details)</th>
            <th>Right Branch (Direct Consequences)</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function renderWorkoutKeySection(booklet) {
  const wk = booklet.workout;
  const sorted = [...wk.chronologyItems].sort((a, b) => a.order - b.order);
  const seqSummary = sorted.map((it) => `<strong>${it.order}. ${it.letter}</strong> (${it.year})`).join(' &rarr; ');

  const seqTableRows = wk.chronologyItems
    .map(
      (it) => `
      <tr>
        <td style="font-weight: 800; text-align: center; width: 44px;">${it.letter}</td>
        <td>${it.event}</td>
        <td style="font-weight: 700; white-space: nowrap; width: 92px;">${it.year}</td>
        <td style="font-weight: 800; text-align: center; width: 64px;">${it.order}</td>
      </tr>`,
    )
    .join('\n');

  const causeRows = wk.causeConsequenceRows
    .map(
      (r) => `
      <tr>
        <td style="font-weight: 700; width: 38%;">${r.cause}<div style="font-weight: 400; font-style: italic; color: #475569; margin-top: 2px;">${r.prompt}</div></td>
        <td>${r.answer}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #475569;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Workbook Pages 12–13 &bull; Consolidation Workout</span>
        <span class="spec-pill">20 Marks Total (Task A: 8m &bull; Task B: 4m &bull; 2&times;4m Drills: 8m)</span>
      </div>
      <div class="q-title">${wk.titleLeft}</div>
      <div class="clue-box"><strong>Task A Quick-Mark Order (1 &rarr; 8):</strong> ${seqSummary}</div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead>
          <tr><th>ID</th><th>Specification Event</th><th>Year</th><th>Order</th></tr>
        </thead>
        <tbody>${seqTableRows}</tbody>
      </table>

      <div class="sub-q-header" style="margin-top: 10px;">
        <span>Page 12 &bull; Task B: Cause &rarr; Direct Consequence Chain [4 Marks]</span>
      </div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead>
          <tr><th>Cause &amp; Prompt</th><th>Model Historical Explanation</th></tr>
        </thead>
        <tbody>${causeRows}</tbody>
      </table>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page 13 &bull; 4-Mark Exam Drill 1</span>
          <span class="tariff-chip">4 Marks</span>
        </div>
        <div class="stem-line">${wk.drill1.question}</div>
        <div class="model-box" style="margin-bottom: 10px;">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(wk.drill1.wagoll, '#047857', 'short')}
        </div>

        <div class="sub-q-header">
          <span>Page 13 &bull; 4-Mark Exam Drill 2</span>
          <span class="tariff-chip">4 Marks</span>
        </div>
        <div class="stem-line">${cleanEsc(wk.drill2.question)}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(wk.drill2.wagoll, '#047857', 'short')}
        </div>
      </div>
    </div>`;
}

function renderColdMiniMockKeySection(booklet) {
  const mm = booklet.miniMock;

  if (booklet.isHistoricEnv) {
    return `
      <div class="q-card break-page" style="border: 2px solid #0f766e;">
        <div class="page-pill-row">
          <span class="page-pill" style="background: #0f766e;">Printed Workbook Pages 14–15 &bull; Closed-Book Section A Mini-Mock</span>
          <span class="spec-pill">16 Marks Total (4m + 8m + 4m) &bull; 25 Minutes</span>
        </div>
        <div class="q-title">${mm.title}</div>

        <div class="sub-q-block">
          <div class="sub-q-header"><span>Page 14 &bull; Question 1(a) &amp; 1(b): Describe Two Features [4 Marks]</span></div>
          <div class="model-box">
            <div class="wagoll-label">(a) ${cleanEsc(mm.q1a)} (2 / 2 Marks):</div>
            ${formatSpacedModelHtml(mm.q1aWagoll, '#0f766e', 'short')}
            <div class="wagoll-label" style="margin-top: 8px;">(b) ${cleanEsc(mm.q1b)} (2 / 2 Marks):</div>
            ${formatSpacedModelHtml(mm.q1bWagoll, '#0f766e', 'short')}
          </div>
        </div>

        <div class="sub-q-block" style="margin-top: 12px;">
          <div class="sub-q-header"><span>Page 14 &bull; Question 2(b): Follow-Up Table [4 Marks]</span></div>
          <div class="stem-line">${mm.q2bStem}</div>
          <div class="model-box">
            <p style="margin:0 0 4px 0;"><strong>1. Detail in Source ${mm.q2bSourceLetter}:</strong> ${mm.q2bDetail}</p>
            <p style="margin:0 0 4px 0;"><strong>2. Question I would ask:</strong> ${mm.q2bQuestion}</p>
            <p style="margin:0 0 4px 0;"><strong>3. Specific archival source:</strong> ${mm.q2bSourceType}</p>
            <p style="margin:0;"><strong>4. How it helps answer:</strong> ${mm.q2bHowHelps}</p>
          </div>
        </div>

        <div class="sub-q-block" style="margin-top: 12px;">
          <div class="sub-q-header"><span>Page 15 &bull; Question 2(a): Source Utility (Sources A &amp; B) [8 Marks]</span></div>
          <div class="stem-line">${mm.q2aStem}</div>
          <div class="model-box">
            <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
            ${formatSpacedModelHtml(mm.q2aWagoll, '#0f766e', 'utility_8m')}
          </div>
        </div>
      </div>`;
  }

  return `
    <div class="q-card break-page" style="border: 2px solid #0f766e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f766e;">Printed Workbook Pages 14–15 &bull; Closed-Book Section B Mini-Mock</span>
        <span class="spec-pill">16 Marks Total (4m + 12m) &bull; 23 Minutes</span>
      </div>
      <div class="q-title">${mm.title}</div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page 14 &bull; Question 3: Cross-Period Comparison [4 Marks]</span>
          <span class="tariff-chip">AO1: 2m + AO2: 2m</span>
        </div>
        <div class="stem-line">3 &nbsp;${mm.q3.stem}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(mm.q3.wagoll, '#0f766e', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page 15 &bull; ${mm.q4.tariff} (Unscaffolded)</span>
          <span class="tariff-chip">12 Marks (AO1: 6 + AO2: 6)</span>
        </div>
        <div class="stem-line">4 &nbsp;${mm.q4.stem}</div>
        ${
          Array.isArray(mm.q4.stimulus) && mm.q4.stimulus.length >= 2
            ? `<div style="font-size: 0.82rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets printed:</strong> &bull; ${mm.q4.stimulus[0]} &bull; ${mm.q4.stimulus[1]}</div>`
            : ''
        }
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (12 / 12 Marks):</div>
          ${formatSpacedModelHtml(mm.q4.wagoll, '#0f766e', 'explain_why_12')}
        </div>
      </div>
    </div>`;
}

function renderBookletMarkSchemeBody(booklet) {
  const pagesLabel = booklet.totalPages === 20 ? '20-Page' : '16-Page';
  const secPagePairs = [[2, 3], [4, 5], [6, 7], [10, 11]];
  const overviewItems = (booklet.lessons || []).map((lesson, idx) => {
    const spread = booklet.isHistoricEnv
      ? (lesson.pages ? lesson.pages.replace(/^Pages\s*/i, 'pp. ') : `pp. ${lesson.startPage}–${lesson.endPage}`)
      : `pp. ${(secPagePairs[idx] || [2, 3])[0]}–${(secPagePairs[idx] || [2, 3])[1]}`;
    return {
      spread,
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
        <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
          ${cleanEsc(booklet.title)}
        </h1>
        <div style="font-size: 0.9rem; color: #ecfdf5;">
          Matches ${pagesLabel} Printed Pupil Workbook Page-for-Page (Pages 1–${booklet.totalPages}) &bull; Pearson Edexcel GCSE History Paper 1 (Option 13 / 1HI0/13)
        </div>
      </div>

      ${renderGcsePage1OverviewCard('migrants_britain', overviewItems, {
        coverLabel: 'Printed Cover Page 1',
        coverCredit: `${booklet.cover.title} (${booklet.cover.date})`,
        coverPrompt: booklet.cover.discussionPrompt || booklet.cover.hingeQuestion || '',
        yearBadge: booklet.isHistoricEnv ? 'Paper 1A • Historic Environment' : 'Paper 1B • Thematic Unit',
        accentHex: booklet.isHistoricEnv ? '#0f766e' : '#047857',
        howToUse: booklet.isHistoricEnv
          ? 'Pages 2–3 key the <strong>Revision Timeline Spine</strong>, followed by dedicated pages for each Historic Environment case study pairing <strong>5-Stage Verso factual cribs</strong> with full <strong>Q2(a) Utility</strong>, <strong>Q1 Feature</strong>, and <strong>Q2(b) Follow-Up</strong> keys.'
          : 'Each lesson starts cleanly on a new printable page matching its pupil workbook spread, pairing <strong>5-Stage Verso factual cribs</strong> with Grade 9 WAGOLLs, plus the <strong>Centrefold Mind-Map Key (pp. 8–9)</strong>, <strong>Consolidation Workout Key (pp. 12–13)</strong>, and <strong>Closed-Book Mini-Mock (pp. 14–15)</strong>.',
      })}
    </div>
  `;

  if (booklet.isHistoricEnv) {
    out += renderCentrefoldTimelineKeySection(booklet);
    for (const lesson of booklet.lessons) {
      out += renderLessonMarkSchemeSection(lesson, lesson.startPage, lesson.endPage);
    }
    return out;
  }

  out += renderLessonMarkSchemeSection(booklet.lessons[0], 2, 3);
  out += renderLessonMarkSchemeSection(booklet.lessons[1], 4, 5);
  out += renderLessonMarkSchemeSection(booklet.lessons[2], 6, 7);
  out += renderCentrefoldTimelineKeySection(booklet);
  out += renderLessonMarkSchemeSection(booklet.lessons[3], 10, 11);
  out += renderWorkoutKeySection(booklet);
  out += renderColdMiniMockKeySection(booklet);
  return out;
}

function wrapMarkSchemeHtml(docTitle, innerBodyHtml) {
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
    .banner { background: linear-gradient(135deg, #065f46 0%, #0f766e 100%); color: #ffffff; padding: 22px 26px; border-radius: 10px; margin-bottom: 20px; }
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
    <a href="/?unit=migrants_britain&view=lessons" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Migrants in Britain &amp; Notting Hill Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 24px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.74rem; color: #64748b; text-align: center; line-height: 1.5;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. HistoryStep is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited. All practice questions, mark-scheme ladders, and model answers are original works authored by HistoryStep.
  </footer>
  ${GCSE_PAGE1_AUTOFIT_SCRIPT}
</body>
</html>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const eraKeys = ['medieval', 'early_modern', '18th_19th', 'modern', 'notting_hill'];
  const masterBodies = [];
  const pdfJobs = [];

  for (const eraKey of eraKeys) {
    const booklet = buildBookletConfig(eraKey);
    const bodyHtml = renderBookletMarkSchemeBody(booklet);
    masterBodies.push(bodyHtml);

    const msHtml = wrapMarkSchemeHtml(
      `Teacher Mark Scheme & WAGOLLs — Migrants in Britain (${eraKey}) Pupil Workbook`,
      bodyHtml,
    );
    const pubMsPath = path.join(PUBLIC_UNIT_DIR, `pupil_workbook_${eraKey}_markscheme.html`);
    const unitMsPath = path.join(UNIT_DIR, `pupil_workbook_${eraKey}_markscheme.html`);
    fs.writeFileSync(pubMsPath, msHtml, 'utf8');
    fs.writeFileSync(unitMsPath, msHtml, 'utf8');

    pdfJobs.push({
      htmlPath: pubMsPath,
      pdfPath: path.join(PDFS_DIR, `migrants_britain_pupil_workbook_${eraKey}_markscheme.pdf`),
    });
  }

  const masterMsHtml = wrapMarkSchemeHtml(
    'Complete Teacher Mark Scheme & WAGOLLs — Migrants in Britain & Notting Hill (KT1–KT5)',
    masterBodies.join('\n<hr style="border: none; border-top: 3px solid #0f172a; margin: 28px 0;">\n'),
  );
  const pubMasterMs = path.join(PUBLIC_UNIT_DIR, 'pupil_workbook_master_markscheme.html');
  const unitMasterMs = path.join(UNIT_DIR, 'pupil_workbook_master_markscheme.html');
  fs.writeFileSync(pubMasterMs, masterMsHtml, 'utf8');
  fs.writeFileSync(unitMasterMs, masterMsHtml, 'utf8');
  pdfJobs.push({
    htmlPath: pubMasterMs,
    pdfPath: path.join(PDFS_DIR, 'migrants_britain_pupil_workbook_master_markscheme.pdf'),
  });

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
    for (const job of pdfJobs) {
      const page = await browser.newPage();
      await page.setViewport({ width: 718, height: 1055, deviceScaleFactor: 1 });
      await page.emulateMediaType('print');
      await page.goto('file:///' + job.htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => window.__autoFitGcsePage1 && window.__autoFitGcsePage1());
      await page.pdf({
        path: job.pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();
      console.log(`✅ Compiled Mark Scheme PDF -> ${job.pdfPath}`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { run };
