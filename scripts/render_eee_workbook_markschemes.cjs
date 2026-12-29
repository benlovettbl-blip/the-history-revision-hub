/**
 * scripts/render_eee_workbook_markschemes.cjs
 *
 * Compiles for Early Elizabethan England, 1558–88 (Pearson Edexcel 1HI0/B4):
 *  1. Page-Matched Teacher Mark Schemes & Grade 9 WAGOLL Booklets (HTML + PDF)
 *     matching the GCSE v3 12-Page Skills-First Workbooks 1-to-1:
 *     - pupil_workbook_KT1_markscheme.html + eee_pupil_workbook_KT1_markscheme.pdf
 *     - pupil_workbook_KT2_markscheme.html + eee_pupil_workbook_KT2_markscheme.pdf
 *     - pupil_workbook_KT3_markscheme.html + eee_pupil_workbook_KT3_markscheme.pdf
 *  2. Preserves Standalone Classroom-Projection Mini-Mock QP + Mark Scheme HTMLs
 *     (now referencing the Companion Assessment Pack) for EEE's Mock Exams tab:
 *     - eee_workbook_minimock_kt1.html + eee_workbook_minimock_kt1_mark_scheme.html
 *     - eee_workbook_minimock_kt2.html + eee_workbook_minimock_kt2_mark_scheme.html
 *     - eee_workbook_minimock_kt3.html + eee_workbook_minimock_kt3_mark_scheme.html
 */

const fs = require('fs');
const path = require('path');
const { EEE_BOOKLETS } = require('./eee_workbook_master_data.cjs');
const { EEE_V3_SKILLS_CONFIGS } = require('./components/eee_v3_skills_configs.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'eee');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'eee');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

function renderTimelineKeySection(booklet) {
  const cf = booklet.centrefold;
  const rowsHtml = cf.nodes
    .map(
      (n) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 70px;">Node ${n.num}<br><span style="font-size: 0.72rem; color: #64748b;">Page ${n.num <= 4 ? 2 : 3}</span></td>
        <td style="font-weight: 700; width: 185px;">${cleanEsc(n.date)}<br><span style="color: #0369a1;">${cleanEsc(n.title)}</span></td>
        <td>
          <ul style="margin: 0; padding-left: 16px;">
            ${n.teacherKey.map((pt) => `<li style="margin-bottom: 3px;">${cleanEsc(pt)}</li>`).join('')}
          </ul>
        </td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Pages 2–3</span>
        <span class="spec-pill">Key Topic ${booklet.keyTopicNum} Open Center-Spine Mind-Map Canvas (Nodes 1–8)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Revision Timeline Spine (${cleanEsc(booklet.dateRange)})</div>
      <div style="font-size: 0.86rem; color: #475569; margin-bottom: 10px;">
        Whiteboard reference guide for checking pupil mind-map branches across <strong>Nodes 1–4 (Page 2 Left)</strong> and <strong>Nodes 5–8 (Page 3 Right)</strong>.
      </div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Core Causes, Key Details &amp; Direct Consequences</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>`;
}

function renderSkillsLabLessonSection(lesson, leftPage, rightPage) {
  const cfg = EEE_V3_SKILLS_CONFIGS[lesson.appLessonId];
  if (!cfg) throw new Error(`Missing EEE_V3_SKILLS_CONFIGS entry for ${lesson.appLessonId}`);

  const stageCribHtml = renderGcseStageCribTable(
    'eee',
    { code: lesson.code, title: lesson.title, id: lesson.id, slug: lesson.slug },
    leftPage,
    '#047857',
  );

  let rectoKeyHtml = '';

  if (cfg.template === 'feature_audit_lab') {
    const auditRowsHtml = cfg.auditRows
      .map((r) => {
        if (cfg.auditHeaders.length === 4) {
          return `
            <tr>
              <td style="font-weight: 800;">${r.label}</td>
              <td>${r.keyCol1}</td>
              <td>${r.keyCol2}</td>
              <td style="font-weight: 900; text-align: center;">${r.keyRank}</td>
            </tr>`;
        }
        return `
          <tr>
            <td style="font-weight: 800;">${r.label}</td>
            <td>${r.keyCol1}</td>
            <td>${r.keyCol2}</td>
          </tr>`;
      })
      .join('');

    rectoKeyHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${rightPage} &bull; Step 1: Rapid Feature Shots [4 Marks — 2 &times; 2m]</span>
          <span class="tariff-chip">1m Valid Feature + 1m Specific Detail</span>
        </div>
        <div class="model-box" style="margin-bottom: 8px;">
          <div class="wagoll-label">1(a) Model Answer (2 / 2 Marks):</div>
          ${formatSpacedModelHtml(cfg.q1aModel, '#047857', 'short')}
        </div>
        <div class="model-box">
          <div class="wagoll-label">1(b) Model Answer (2 / 2 Marks):</div>
          ${formatSpacedModelHtml(cfg.q1bModel, '#047857', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-header">
          <span>Page ${rightPage} &bull; Step 2: Analytical Audit Matrix (Teacher Key)</span>
          <span class="tariff-chip">${cfg.skillLabel.replace(/&bull;/g, '·')}</span>
        </div>
        <table class="level-table">
          <thead>
            <tr>${cfg.auditHeaders.map((h) => `<th>${h}</th>`).join('')}</tr>
          </thead>
          <tbody>${auditRowsHtml}</tbody>
        </table>
      </div>

      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-header">
          <span>Page ${rightPage} &bull; Step 3: Focused Analytical Paragraph</span>
          <span class="tariff-chip">Grade 9 Model</span>
        </div>
        <div class="model-box">
          <div class="wagoll-label">Exemplar Causal / Evaluative Paragraph:</div>
          ${formatSpacedModelHtml(cfg.step3Model, '#047857', 'explain_why_12')}
        </div>
      </div>`;
  } else if (cfg.template === 'q2_faded_lab') {
    const rx = lesson.extended;
    if (cfg.mode === 'two_models') {
      rectoKeyHtml = `
        <div class="sub-q-block">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Step 1: Annotation Key (Model Paragraphs 1 &amp; 2)</span>
            <span class="tariff-chip">Facts + Causal Links</span>
          </div>
          <table class="level-table">
            <thead><tr><th>Model Paragraph</th><th>Key Facts / Dates to Underline</th><th>Causal Link to Circle</th></tr></thead>
            <tbody>
              ${cfg.models
                .map(
                  (m) => `<tr><td style="font-weight: 800;">${m.heading}</td><td>${m.keyFacts}</td><td>${m.keyLink}</td></tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Step 2: Missing Paragraph 3 (Own Knowledge — L4 Unlock)</span>
            <span class="tariff-chip">Grade 9 Model</span>
          </div>
          <div class="model-box">
            <div class="wagoll-label">Exemplar Own-Knowledge Paragraph 3:</div>
            ${formatSpacedModelHtml(cfg.step2Model, '#047857', 'explain_why_12')}
          </div>
        </div>
        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Reference &bull; Full 12/12 Q2 Essay WAGOLL</span>
            <span class="tariff-chip">12 Marks (AO1: 6 + AO2: 6)</span>
          </div>
          <div class="stem-line">${cleanEsc(rx.stem)}</div>
          <div class="model-box">${formatSpacedModelHtml(rx.wagoll, '#047857', 'explain_why_12')}</div>
        </div>`;
    } else if (cfg.mode === 'one_model') {
      const m = cfg.models[0];
      rectoKeyHtml = `
        <div class="sub-q-block">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Step 1 &amp; Step 2: Model Annotation + Plan Key</span>
            <span class="tariff-chip">1 Model + 2-Box Plan</span>
          </div>
          <div class="clue-box"><strong>Model Para 1 Facts:</strong> ${m.keyFacts} &nbsp;&bull;&nbsp; <strong>Causal Link:</strong> ${m.keyLink}</div>
          <table class="level-table">
            <thead><tr><th>Plan Row</th><th>${cfg.planHeaders[0]}</th><th>${cfg.planHeaders[1]}</th></tr></thead>
            <tbody>
              <tr><td style="font-weight: 800;">${cfg.planRow1}</td><td>${cfg.keyPlanCol1Facts}</td><td>${cfg.keyPlanCol2Facts}</td></tr>
              <tr><td style="font-weight: 800;">${cfg.planRow2}</td><td>${cfg.keyPlanCol1Link}</td><td>${cfg.keyPlanCol2Link}</td></tr>
            </tbody>
          </table>
        </div>
        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Step 3: Paragraph 3 (Own Knowledge — L4 Unlock)</span>
            <span class="tariff-chip">Grade 9 Model</span>
          </div>
          <div class="model-box">
            <div class="wagoll-label">Exemplar Own-Knowledge Paragraph 3:</div>
            ${formatSpacedModelHtml(cfg.step3Model, '#047857', 'explain_why_12')}
          </div>
        </div>
        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Reference &bull; Full 12/12 Q2 Essay WAGOLL</span>
            <span class="tariff-chip">12 Marks (AO1: 6 + AO2: 6)</span>
          </div>
          <div class="stem-line">${cleanEsc(rx.stem)}</div>
          <div class="model-box">${formatSpacedModelHtml(rx.wagoll, '#047857', 'explain_why_12')}</div>
        </div>`;
    } else {
      rectoKeyHtml = `
        <div class="sub-q-block">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Step 1: 3-Cause Independent Plan (Teacher Key)</span>
            <span class="tariff-chip">AO1 + AO2</span>
          </div>
          <table class="level-table">
            <thead><tr><th>Plan Row</th><th>${cfg.planHeaders[0]}</th><th>${cfg.planHeaders[1]}</th><th>${cfg.planHeaders[2]}</th></tr></thead>
            <tbody>
              <tr><td style="font-weight: 800;">${cfg.planRow1}</td><td>${cfg.keyFactor1Facts}</td><td>${cfg.keyFactor2Facts}</td><td>${cfg.keyFactor3Facts}</td></tr>
              <tr><td style="font-weight: 800;">${cfg.planRow2}</td><td>${cfg.keyFactor1Link}</td><td>${cfg.keyFactor2Link}</td><td>${cfg.keyFactor3Link}</td></tr>
            </tbody>
          </table>
        </div>
        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Step 2: Exemplar Factor 3 (Own Knowledge) Paragraph</span>
            <span class="tariff-chip">Level 4 Model</span>
          </div>
          <div class="model-box">${formatSpacedModelHtml(cfg.step2Model, '#047857', 'explain_why_12')}</div>
        </div>
        <div class="sub-q-block" style="margin-top: 10px;">
          <div class="sub-q-header">
            <span>Reference &bull; Full 12/12 Q2 Essay WAGOLL</span>
            <span class="tariff-chip">12 Marks (AO1: 6 + AO2: 6)</span>
          </div>
          <div class="stem-line">${cleanEsc(rx.stem)}</div>
          <div class="model-box">${formatSpacedModelHtml(rx.wagoll, '#047857', 'explain_why_12')}</div>
        </div>`;
    }
  } else if (cfg.template === 'q3_weighing_lab') {
    const rx = lesson.extended;
    rectoKeyHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${rightPage} &bull; Step 1: Factor Weighing Grid (Teacher Key)</span>
          <span class="tariff-chip">Q3 16m Skill (0 SPaG)</span>
        </div>
        <table class="level-table">
          <thead><tr><th>Check</th><th>${cfg.colForHeader}</th><th>${cfg.colAgainstHeader}</th></tr></thead>
          <tbody>
            <tr><td style="font-weight: 800;">${cfg.row1Label}</td><td>${cfg.keyForEvidence}</td><td>${cfg.keyAgainstEvidence}</td></tr>
            <tr><td style="font-weight: 800;">${cfg.row2Label}</td><td>${cfg.keyForLimit}</td><td>${cfg.keyAgainstLimit}</td></tr>
          </tbody>
        </table>
      </div>
      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-header">
          <span>Page ${rightPage} &bull; Step 2: Counter-Argument Paragraph Micro-Lab</span>
          <span class="tariff-chip">Grade 9 Model</span>
        </div>
        <div class="model-box">${formatSpacedModelHtml(cfg.step2Model, '#047857', 'evaluative_essay_16m')}</div>
      </div>
      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-header">
          <span>Reference &bull; Full 16/16 Q3 Essay WAGOLL (0 SPaG)</span>
          <span class="tariff-chip">16 Marks</span>
        </div>
        <div class="stem-line">${cleanEsc(rx.stem)}</div>
        <div class="model-box">${formatSpacedModelHtml(rx.wagoll, '#047857', 'evaluative_essay_16m')}</div>
      </div>`;
  } else {
    // q3_verdict_lab
    const rx = lesson.extended;
    rectoKeyHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${rightPage} &bull; Step 1: Criteria &amp; Comparison Table (Teacher Key)</span>
          <span class="tariff-chip">Q3 Level 4 (0 SPaG)</span>
        </div>
        <table class="level-table">
          <thead><tr><th>1. Criteria (How to Judge)</th><th>${cfg.col2Header}</th><th>${cfg.col3Header}</th></tr></thead>
          <tbody>
            <tr><td>${cfg.keyCriteria}</td><td>${cfg.keyCol2}</td><td>${cfg.keyCol3}</td></tr>
          </tbody>
        </table>
      </div>
      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-header">
          <span>Page ${rightPage} &bull; Step 2: Sustained Verdict Paragraph Micro-Lab</span>
          <span class="tariff-chip">Grade 9 Model</span>
        </div>
        <div class="model-box">${formatSpacedModelHtml(cfg.step2Model, '#047857', 'evaluative_essay_16m')}</div>
      </div>
      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-header">
          <span>Reference &bull; Full 16/16 Q3 Essay WAGOLL (0 SPaG)</span>
          <span class="tariff-chip">16 Marks</span>
        </div>
        <div class="stem-line">${cleanEsc(rx.stem)}</div>
        <div class="model-box">${formatSpacedModelHtml(rx.wagoll, '#047857', 'evaluative_essay_16m')}</div>
      </div>`;
  }

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages ${leftPage}–${rightPage}</span>
        <span class="spec-pill">${cleanEsc(lesson.code)} &bull; ${cleanEsc(lesson.textbookSpread)}</span>
      </div>
      <div class="q-title">${cleanEsc(lesson.title)}</div>
      <div style="font-size: 0.88rem; color: #334155; margin-bottom: 6px;">
        <strong>Enquiry Question (Page ${leftPage}):</strong> ${cleanEsc(lesson.enquiryQuestion)}
      </div>
      <div style="font-size: 0.8rem; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; padding: 6px 10px; margin-bottom: 10px;">
        <strong>Page ${leftPage} Word Bank (10 Core Terms):</strong> ${(lesson.vocabBank || []).map((v) => cleanEsc(v)).join(' &bull; ')}
      </div>
      ${stageCribHtml}
      ${rectoKeyHtml}
    </div>`;
}

function renderColdMiniMockKeySection(booklet, { standalone = false } = {}) {
  const mm = booklet.miniMock;
  return `
    <div class="q-card${standalone ? '' : ' break-page'}" style="border: 2px solid #0f766e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f766e;">Companion Assessment Pack &bull; Closed-Book Mini-Mock</span>
        <span class="spec-pill">16 Marks Total &bull; 25 Minutes &bull; Edexcel 1HI0/B4</span>
      </div>
      <div class="q-title">${cleanEsc(mm.title)}</div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Question 1(a) &amp; 1(b): Describe One Feature [4 Marks — 2 &times; 2m]</span>
          <span class="tariff-chip">Mark 1(a) out of 2 and 1(b) out of 2 Independently</span>
        </div>
        <div class="clue-box">
          <strong>Pearson Edexcel 1HI0/B4 Q1 Marking Rule:</strong> Award 1 mark for identifying a valid feature and 1 mark for specific supporting factual detail.
        </div>
        <div class="stem-line">1 (a) &nbsp;${cleanEsc(mm.q1a.stem)}</div>
        <div class="model-box" style="margin-bottom: 10px;">
          <div class="wagoll-label">Question 1(a) — Grade 9 Model Answer (2 / 2 Marks):</div>
          ${formatSpacedModelHtml(mm.q1a.wagoll, '#0f766e', 'short')}
        </div>
        <div class="stem-line">1 (b) &nbsp;${cleanEsc(mm.q1b.stem)}</div>
        <div class="model-box">
          <div class="wagoll-label">Question 1(b) — Grade 9 Model Answer (2 / 2 Marks):</div>
          ${formatSpacedModelHtml(mm.q1b.wagoll, '#0f766e', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>${cleanEsc(mm.q2.tariff)} (Unscaffolded)</span>
          <span class="tariff-chip">12 Marks (AO1: 6 + AO2: 6)</span>
        </div>
        <div class="stem-line">2 &nbsp;${cleanEsc(mm.q2.stem)}</div>
        <div style="font-size: 0.82rem; color: #475569; margin-bottom: 6px;">
          <strong>Stimulus bullets printed:</strong> &bull; ${cleanEsc(mm.q2.stimulus[0])} &bull; ${cleanEsc(mm.q2.stimulus[1])}
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (12 / 12 Marks):</div>
          ${formatSpacedModelHtml(mm.q2.wagoll, '#0f766e', 'explain_why_12')}
        </div>
      </div>
    </div>`;
}

function renderBookletMarkSchemeBody(booklet) {
  const pagePairs = [[4, 5], [6, 7], [8, 9], [10, 11]];
  const overviewItems = (booklet.lessons || []).map((lesson, idx) => {
    const pair = pagePairs[idx] || [4, 5];
    return {
      spread: `pp. ${pair[0]}–${pair[1]}`,
      title: `${lesson.code}: ${lesson.title}`,
      hint: { code: lesson.code, title: lesson.title, id: lesson.id, slug: lesson.slug },
    };
  });

  let out = `
    <div class="gcse-p1-wrap">
      <div class="banner" data-department-name="The History Department">
        <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep Page-Matched Teacher Mark Scheme &amp; Grade 9 WAGOLLs
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.48rem;">
          ${cleanEsc(booklet.title)}
        </h1>
        <div style="font-size: 0.9rem; color: #ecfdf5;">
          Matches 12-Page GCSE v3 Skills-First Pupil Workbook Page-for-Page (Pages 1–12) &bull; Pearson Edexcel GCSE History (1HI0/B4)
        </div>
      </div>

      ${renderGcsePage1OverviewCard('eee', overviewItems, {
        coverLabel: 'Printed Cover Page 1',
        coverCredit: `${booklet.cover.title} (${booklet.cover.repository})`,
        coverPrompt: booklet.cover.hingeQuestion,
        yearBadge: `KT${booklet.keyTopicNum} • Edexcel 1HI0/B4`,
        accentHex: '#047857',
        howToUse: 'Each lesson starts cleanly on a new printable page matching its <strong>12-page Skills-First workbook spread</strong>, pairing the <strong>Revision Timeline Key (pp. 2–3)</strong> with <strong>5-Stage Verso factual cribs</strong>, Skills Lab Teacher Keys, and Grade 9 reference WAGOLLs. <em>(Closed-book Mini-Mocks, Bonus 16m Essays &amp; Q1 Feature Bank live in the separate 16p Companion Assessment Pack Mark Scheme.)</em>',
      })}
    </div>
  `;

  out += renderTimelineKeySection(booklet);
  out += renderSkillsLabLessonSection(booklet.lessons[0], 4, 5);
  out += renderSkillsLabLessonSection(booklet.lessons[1], 6, 7);
  out += renderSkillsLabLessonSection(booklet.lessons[2], 8, 9);
  out += renderSkillsLabLessonSection(booklet.lessons[3], 10, 11);

  return out;
}

function wrapMarkSchemeHtml(docTitle, innerBodyHtml, backHref = '/?unit=eee&view=workbooks') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${docTitle}</title>
  <style>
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
    <a href="${backHref}" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Early Elizabethan England Hub</a>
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
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${mm.title} — Companion Assessment Pack</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0 auto; padding: 24px; background: #f1f5f9; color: #000000; max-width: 900px; font-family: 'Inter', sans-serif; }
    .sheet { background: #ffffff; border: 2px solid #000000; border-radius: 6px; padding: 24px 28px; margin-bottom: 20px; box-shadow: 0 4px 14px rgba(15,23,42,0.08); }
    .line { border-bottom: 1.2px solid #000000; height: 8.5mm; width: 100%; }
    .btn { background: #0f172a; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; text-decoration: none; font-size: 0.85rem; display: inline-block; }
    @media print { .no-print { display: none !important; } body { padding: 0; background: #ffffff; } .sheet { box-shadow: none; page-break-after: always; } .sheet:last-of-type { page-break-after: avoid; } }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; gap: 10px; flex-wrap: wrap;">
    <a href="/?unit=eee&view=mock-exams" style="color: #0f172a; text-decoration: none; font-weight: 800;">&larr; Back to Mock Exams Hub</a>
    <div style="display: flex; gap: 8px;">
      <a class="btn" style="background: #047857;" href="/units/eee/eee_workbook_minimock_kt${booklet.keyTopicNum}_mark_scheme.html">✓ Open Teacher Mark Scheme &amp; WAGOLLs</a>
      <button class="btn" onclick="window.print()">🖨️ Print Mini-Mock</button>
    </div>
  </div>

  <div class="sheet">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
      <span style="background: #000000; color: #ffffff; padding: 3px 10px; border-radius: 3px; font-size: 0.78rem; font-weight: 900; text-transform: uppercase;">
        Key Topic ${booklet.keyTopicNum} &bull; Companion Assessment Pack (Closed Book &bull; 1HI0/B4)
      </span>
      <span style="font-size: 0.85rem; font-weight: 900;">25 Minutes &bull; Total Score: _____ / 16</span>
    </div>
    <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.35rem; margin: 0 0 14px 0;">${mm.title}</h1>

    <div style="margin-bottom: 14px;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 6px;">
        <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.02rem; font-weight: 800;">1 (a) &nbsp;${mm.q1a.stem}</span>
        <span style="font-weight: 900; font-size: 0.85rem; white-space: nowrap;">Mark: _____ / 2</span>
      </div>
      ${'<div class="line"></div>'.repeat(3)}
    </div>

    <div style="margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 6px;">
        <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.02rem; font-weight: 800;">1 (b) &nbsp;${mm.q1b.stem}</span>
        <span style="font-weight: 900; font-size: 0.85rem; white-space: nowrap;">Mark: _____ / 2</span>
      </div>
      ${'<div class="line"></div>'.repeat(3)}
    </div>

    <div style="border-top: 1.6px solid #000000; padding-top: 12px; margin-bottom: 10px;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 6px;">
        <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.05rem; font-weight: 800;">2 &nbsp;${mm.q2.stem}</span>
        <span style="font-weight: 900; font-size: 0.85rem; white-space: nowrap;">Mark: _____ / 12</span>
      </div>
      <div style="border-left: 3px solid #000000; padding: 6px 10px; font-size: 0.85rem;">
        <strong>You may use the following in your answer:</strong> &bull; ${mm.q2.stimulus[0]} &bull; ${mm.q2.stimulus[1]}<br>
        <em>You must also use information of your own.</em>
      </div>
    </div>
    ${'<div class="line"></div>'.repeat(11)}
  </div>

  <div class="sheet">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
      <span style="background: #000000; color: #ffffff; padding: 3px 10px; border-radius: 3px; font-size: 0.78rem; font-weight: 900; text-transform: uppercase;">
        Key Topic ${booklet.keyTopicNum} &bull; Question 2 Continued
      </span>
      <span style="font-size: 0.82rem; font-style: italic;">${mm.q2.stem}</span>
    </div>
    <div style="margin-bottom: 18px;">
      ${'<div class="line"></div>'.repeat(20)}
    </div>
    <div style="border-top: 1.6px solid #000000; padding-top: 10px; font-size: 0.84rem; font-weight: 700;">
      <div style="text-transform: uppercase; font-weight: 900; margin-bottom: 6px;">Post-Mock Reflection &amp; Next Step (DIRT)</div>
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

  // 2. Write KT1, KT2, KT3 Mark Scheme HTMLs + Standalone Mini-Mocks
  const pdfJobs = [];

  for (const ktId of ['KT1', 'KT2', 'KT3']) {
    const booklet = EEE_BOOKLETS[ktId];
    const bodyHtml = renderBookletMarkSchemeBody(booklet);

    const msHtml = wrapMarkSchemeHtml(
      `Teacher Mark Scheme & WAGOLLs — Early Elizabethan England ${ktId} Skills-First Workbook`,
      bodyHtml,
    );
    const pubMsPath = path.join(PUBLIC_UNIT_DIR, `pupil_workbook_${ktId}_markscheme.html`);
    const unitMsPath = path.join(UNIT_DIR, `pupil_workbook_${ktId}_markscheme.html`);
    fs.writeFileSync(pubMsPath, msHtml, 'utf8');
    fs.writeFileSync(unitMsPath, msHtml, 'utf8');

    pdfJobs.push({
      htmlPath: pubMsPath,
      pdfPath: path.join(PDFS_DIR, `eee_pupil_workbook_${ktId}_markscheme.pdf`),
    });

    // Standalone Classroom Mini-Mock QP + MS for Mock Exams Tab
    const lowerKt = ktId.toLowerCase();
    const mmQpHtml = buildStandaloneMiniMockQpHtml(booklet);
    const mmMsBody = `
      <div class="banner">
        <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
          Companion Assessment Pack (${ktId}) &bull; Teacher Mark Scheme &amp; Grade 9 WAGOLLs
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.45rem;">${cleanEsc(booklet.miniMock.title)}</h1>
        <div style="font-size: 0.9rem; color: #ecfdf5;">16 Marks Total &bull; 25 Minutes &bull; Closed-Book End-of-Topic Assessment (1HI0/B4)</div>
      </div>
      ${renderColdMiniMockKeySection(booklet, { standalone: true })}
    `;
    const mmMsHtml = wrapMarkSchemeHtml(
      `Teacher Mark Scheme — ${booklet.miniMock.title}`,
      mmMsBody,
      '/?unit=eee&view=mock-exams',
    );

    for (const dir of [PUBLIC_UNIT_DIR, UNIT_DIR]) {
      fs.writeFileSync(path.join(dir, `eee_workbook_minimock_${lowerKt}.html`), mmQpHtml, 'utf8');
      fs.writeFileSync(
        path.join(dir, `eee_workbook_minimock_${lowerKt}_mark_scheme.html`),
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

  console.log('🎉 All EEE v3 Skills-First Workbook Mark Schemes & Standalone Mini-Mocks compiled cleanly!');
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Failed to compile EEE Workbook Mark Schemes:', err);
    process.exit(1);
  });
}

module.exports = { run };
