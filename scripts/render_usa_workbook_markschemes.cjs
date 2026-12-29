#!/usr/bin/env node
/**
 * scripts/render_usa_workbook_markschemes.cjs
 *
 * Compiles the FIVE Page-Matched Teacher Mark Scheme & Grade 9 WAGOLL Booklets for
 * Pearson Edexcel GCSE (9–1) History Paper 3 (Option 33 / 1HI0/33):
 * Conflict at Home and Abroad: the USA, 1954–1975 (GCSE v3 12-Page Skills Edition).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const {
  cleanEsc,
  highlightScanAnchors,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');
const {
  COVER_DETAILS,
  USA_SPINE_CANVAS,
} = require('./render_usa_twopage_workbook.cjs');
const { USA_KEY_TOPICS_METADATA } = require('./components/usa_workbook_metadata.cjs');
const { USA_ENQUIRY_CONFIGS } = require('./components/usa_enquiry_configs.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'usa');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'usa');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'usa.json'), 'utf8'));
const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'usa.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const CAPSTONE_LESSON_BY_KT = {
  KT1: 'lesson_1_3',
  KT2: 'lesson_2_4',
  KT3: 'lesson_3_3',
  KT4: 'lesson_4_1',
};

const esc = cleanEsc;
function formatProseHtml(text, mode = 'short') {
  return formatSpacedModelHtml(text, '#047857', mode);
}

const V3_MS_META = {
  lesson_1_1: {
    kind: 'q1',
    qIdx: 3,
    noteCrib: '(1) <em>Size &amp; Permanence</em> — bold overhead metal sign shows segregation as routine; (2) <em>Direction Arrow</em> — painted arrow directs Black passengers away from white spaces; (3) <em>Public Setting</em> — open display proves formal local enforcement; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_2_1: {
    kind: 'q1',
    qIdx: 0,
    noteCrib: '(1) <em>Clothing &amp; Bearing</em> — coats, collars &amp; upright seated posture project calm discipline; (2) <em>Books &amp; Focus</em> — reading quietly signals non-violent determination; (3) <em>White Onlookers</em> — standing crowd behind contrasts with calm protesters; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_3_1: {
    kind: 'q1',
    qIdx: 3,
    noteCrib: '(1) <em>Setting &amp; Flag</em> — speaking directly beneath the US flag signals high official status; (2) <em>Audience Size</em> — crowded chamber rows prove broad attention from lawmakers; (3) <em>Top Leaders Behind</em> — senior US figures preside behind him; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_4_1: {
    kind: 'q1',
    qIdx: 0,
    noteCrib: '(1) <em>Glass Drum &amp; Capsules</em> — clear drum suggests an officially random public draw; (2) <em>Officials&rsquo; Expressions</em> — formal suits &amp; solemn faces reflect gravity of conscription; (3) <em>Microphone &amp; Flag</em> — staged beside the US flag for national broadcast; (4) <em>Exact Visual Detail</em> — cite concrete details directly (no outside facts).',
  },
  lesson_1_2: { kind: 'q2' },
  lesson_2_2: { kind: 'q2' },
  lesson_3_2: { kind: 'q2' },
  lesson_4_2: { kind: 'q2' },
  lesson_1_3: {
    kind: 'q3a_lab',
    qIdx: 6,
    sourcesDesc: 'Source B (<em>Rosa Parks Police Arrest Report, 1 Dec 1955</em>) &amp; Source C (<em>Rev. B.J. Simms Carpool Oral History, 1972</em>)',
    auditPoints: '&bull; <strong>Source B (Police Report):</strong> Records Warrant #14254 &amp; Chapter 6, Section 11 charge; Origin (typed arrest-night form) reliable on date/law, though omits wider Black frustration.<br>&bull; <strong>Source C (Carpool Account):</strong> Details 300+ cars, 48 dispatch stations &amp; insurer cancellations; Oral history recorded 1972 may polish smoothness and omit ordinary walkers.',
  },
  lesson_2_3: {
    kind: 'q3a_lab',
    qIdx: 3,
    sourcesDesc: 'Source B (<em>Malcolm X &amp; Muhammad Speaks Photo, c.1963–64</em>) &amp; Source C (<em>Black Panther Ten-Point Programme, 15 Oct 1966</em>)',
    auditPoints: '&bull; <strong>Source B (Malcolm X Photo):</strong> Shows headline &ldquo;OUR FREEDOM CAN&rsquo;T WAIT!&rdquo; rejecting slow integration; Staged press shot highlights media urgency rather than internal Nation of Islam split.<br>&bull; <strong>Source C (Ten-Point Programme):</strong> Lists freedom, jobs, housing &amp; end to police brutality; Recruitment platform declares ideals boldly while omitting armed confrontations and FBI response.',
  },
  lesson_3_3: {
    kind: 'q3a_lab',
    qIdx: 6,
    sourcesDesc: 'Source B (<em>US Army &lsquo;Tunnel Rats&rsquo; Photo, Cu Chi 1967</em> — Tour <code>usa_l11_src</code>) &amp; Source C (<em>MACV Field Manual FM 5-31, 1967</em>)',
    auditPoints: '&bull; <strong>Source B (Tunnel Rats Photo):</strong> Depicts cramped shaft &amp; demolition packs; Official US Army photo reliable on physical risk, spotlights US bravery over destroyed villages.<br>&bull; <strong>Source C (MACV Manual):</strong> Explains bamboo punji stakes causing infection on jungle tracks; Training purpose focuses strictly on enemy traps and omits napalm or Agent Orange.',
  },
  lesson_4_3: {
    kind: 'q3a_lab',
    qIdx: 2,
    sourcesDesc: 'Source B (<em>Paris Peace Accords Signing Photo, 27 Jan 1973</em> — Tour <code>usa_l15_src</code>) &amp; Source C (<em>Agreement Articles 2, 3 &amp; 5</em>)',
    auditPoints: '&bull; <strong>Source B (Signing Photo):</strong> Formal diplomats, pens &amp; official setting underline high-stakes settlement; Hides deep distrust and fragile ceasefire ahead.<br>&bull; <strong>Source C (Treaty Text):</strong> Sets ceasefire, US bombing halt &amp; 60-day US troop withdrawal; Official text records legal exit cleanly while omitting Saigon&rsquo;s vulnerability.',
  },
  lesson_1_4: {
    kind: 'q3b',
    qIdx: 3,
    auditNotes: '<em>Interpretation 1</em> stresses violent racial terror (KKK bombings, Emmett Till, all-white jury impunity). <em>Interpretation 2</em> stresses respectable institutional obstruction (White Citizens&rsquo; Councils, 101-signature Southern Manifesto, weakened 1957 Act).',
  },
  lesson_2_4: {
    kind: 'q3c',
    qIdx: 6,
    auditNotes: 'Match <em>Source B (1968 Fair Housing Act Section 804)</em> to <strong>Interpretation 1</strong> (historic legal milestones 1964–68), and <em>Source C (Tommy Jacquette Watts statement, Aug 1965)</em> to <strong>Interpretation 2</strong> (persistent urban poverty, housing bias &amp; frustration).',
  },
  lesson_3_4: {
    kind: 'q3d_micro',
    qIdx: 5,
    auditNotes: 'Criteria = whether Vietnamisation failed chiefly on the battlefield (ARVN morale, Lam Son 719) or via political/domestic pressures (Nixon&rsquo;s Cambodia incursion, Kent State, shrinking US support).',
  },
  lesson_4_4: {
    kind: 'q3d_micro',
    qIdx: 5,
    auditNotes: 'Criteria = decisive cause of US failure. Weigh Vietnamese guerrilla endurance, tunnels &amp; Ho Chi Minh Trail against loss of US public backing, TV war, draft resistance &amp; Congressional aid cuts.',
  },
};

const RESERVED_PACK_SUMMARY = {
  KT1: '<em>Jo Ann Robinson WPC flyer (2 Dec 1955) &amp; MLK Holt Street speech (5 Dec 1955) — 0% overlap with KT1 classroom workbook</em>',
  KT2: '<em>Kerner Commission Report (Mar 1968) &amp; Stokely Carmichael Chicago speech (Jul 1966) — 0% overlap with KT2 classroom workbook</em>',
  KT3: '<em>Philip Caputo combat memoir (1977) &amp; Vo Thi Mo Cu Chi oral history (1982) — 0% overlap with KT3 classroom workbook</em>',
  KT4: '<em>Walter Cronkite CBS broadcast (27 Feb 1968) &amp; SDS anti-draft flyer (Oct 1969) — 0% overlap with KT4 classroom workbook</em>',
};

function renderStageCribTable(lessonData, startPage) {
  const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lessonData.id]) || [];
  const rowsHtml = (lessonData.workbook_stages || [])
    .map((st, idx) => {
      const cribObj = stageCribArr[idx] || {};
      const bullets = (cribObj.passage || []).map((p) => `<li>${highlightScanAnchors(p.bullet)}</li>`).join('');
      const badge = st.date || st.theme || '';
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
        <thead><tr><th>Stage</th><th>Printed Stage Question</th><th>Expected Pupil Shorthand Facts &amp; Mechanisms</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function renderTimelineKeySection(ktId, ktNum, ktMeta) {
  const spineCfg = USA_SPINE_CANVAS[ktId];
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
    <div class="q-card break-page" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 2–3 &bull; Revision Timeline &amp; Era Atlas Key</span>
        <span class="spec-pill">Key Topic ${ktNum}: ${esc(ktMeta.title)} (${esc(ktMeta.dateRange)})</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Revision Timeline &amp; Consolidate Branches</div>
      <table class="level-table">
        <thead><tr><th>Node</th><th>Specification Turning Point</th><th>Left Margin Branch</th><th>Right Margin Branch</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderV3LessonMarkScheme(cfg, lessonData, ktNum, idxInKt) {
  const p1 = 4 + idxInKt * 2;
  const p2 = p1 + 1;
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
  const meta = V3_MS_META[cfg.id];
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  let rightBlockHtml = '';
  if (meta.kind === 'q1') {
    const qVis = qs[meta.qIdx] || qs[0] || {};
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page ${p2} &bull; Step 1: Source A Visual Notes Crib</span><span class="tariff-chip">AO3 Visual Inspection</span></div>
        <div class="clue-box"><strong>4 Source Note Prompts:</strong> ${meta.noteCrib}</div>
      </div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page ${p2} &bull; Step 2: Question 1 — Source A Inference</span><span class="tariff-chip">4 Marks (AO3)</span></div>
        <div class="stem-line">${esc(qVis.question || '')}</div>
        <div class="clue-box"><strong>Edexcel Paper 3 Q1 Tariff (4 Marks):</strong> 2 &times; (1m valid inference in own words + 1m exact visual detail). Zero credit for outside knowledge.</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatProseHtml(qVis.model || '')}</div>
      </div>`;
  } else if (meta.kind === 'q2') {
    const q2 = qs.find((q) => q.type === 'causation_12m') || qs[1] || {};
    const stim = q2.stimulus || cfg.stimulus || [];
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page ${p2} &bull; Question 2: Explain Why (Causation)</span><span class="tariff-chip">12 Marks (AO1: 6, AO2: 6)</span></div>
        <div class="stem-line">${esc(q2.question || cfg.examStem)}</div>
        <div style="font-size: 0.81rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets:</strong> &bull; ${esc(stim[0] || '')} &nbsp;&bull;&nbsp; ${esc(stim[1] || '')}</div>
        <div class="clue-box"><strong>Level 4 (10–12m):</strong> Coherent, sustained explanation across 3 linked causal paragraphs tied directly to the question focus with precise own knowledge. No ranking required.</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Essay (12 / 12 Marks):</div>${formatProseHtml(q2.model || (q2.model_tiers && q2.model_tiers.tier_12m && q2.model_tiers.tier_12m.text) || '', 'explain_why_12')}</div>
      </div>`;
  } else if (meta.kind === 'q3a_lab') {
    const q3a = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page ${p2} &bull; Source B &amp; C AO3 Utility Notes Crib</span><span class="tariff-chip">AO3 Single-Source Utility Lab</span></div>
        <div style="font-size: 0.80rem; color: #475569; margin-bottom: 6px;"><strong>Printed Sources:</strong> ${meta.sourcesDesc}</div>
        <div class="clue-box">${meta.auditPoints}<br>&bull; <strong>Step 3:</strong> Evaluate <em>one</em> source separately — never combine sources in a Q3(a) paragraph.</div>
        <div class="model-box"><div class="wagoll-label">Reference Grade 9 Utility Benchmark (8 / 8 Marks):</div>${formatProseHtml(q3a.model || (q3a.model_tiers && q3a.model_tiers.tier_8m && q3a.model_tiers.tier_8m.text) || '', 'utility_8m')}</div>
      </div>`;
  } else if (meta.kind === 'q3b') {
    const q3b = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block"><div class="sub-q-header"><span>Page ${p2} &bull; Step 1: Comparison Audit Crib</span><span class="tariff-chip">AO4 Practice Audit</span></div><div class="clue-box">${meta.auditNotes}</div></div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page ${p2} &bull; Step 2: Question 3(b) — Main Difference</span><span class="tariff-chip">4 Marks (AO4)</span></div>
        <div class="stem-line">${esc(q3b.question || '')}</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatProseHtml(q3b.model || (q3b.model_tiers && q3b.model_tiers.tier_4m && q3b.model_tiers.tier_4m.text) || '')}</div>
      </div>`;
  } else if (meta.kind === 'q3c') {
    const q3c = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block"><div class="sub-q-header"><span>Page ${p2} &bull; Step 1: Evidence-Matching Crib</span><span class="tariff-chip">AO4 Source-to-View Matching</span></div><div class="clue-box">${meta.auditNotes}</div></div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page ${p2} &bull; Step 2: Question 3(c) — Why Views Differ</span><span class="tariff-chip">4 Marks (AO4)</span></div>
        <div class="stem-line">${esc(q3c.question || '')}</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatProseHtml(q3c.model || (q3c.model_tiers && q3c.model_tiers.tier_4m && q3c.model_tiers.tier_4m.text) || '')}</div>
      </div>`;
  } else {
    const q3d = qs[meta.qIdx] || {};
    rightBlockHtml = `
      <div class="sub-q-block"><div class="sub-q-header"><span>Page ${p2} &bull; Step 1: Criteria &amp; Balance Plan Crib</span><span class="tariff-chip">AO4 Micro-Lab</span></div><div class="clue-box">${meta.auditNotes}</div></div>
      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page ${p2} &bull; Step 2: Question 3(d) — Verdict Micro-Lab</span><span class="tariff-chip">Full 16m+4 SPaG in Assessment Pack</span></div>
        <div class="stem-line">${esc(q3d.question || '')}</div>
        <div class="model-box"><div class="wagoll-label">Reference Grade 9 Essay WAGOLL (16 / 16 + 4 SPaG):</div>${formatProseHtml(q3d.model || (q3d.model_tiers && q3d.model_tiers.tier_16m && q3d.model_tiers.tier_16m.text) || '', 'evaluative_essay_16m')}</div>
      </div>`;
  }

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${p1}–${p2}</span>
        <span class="spec-pill">KT ${ktNum}.${cfg.lessonNum} &bull; GCSE v3 Skills-First Spread</span>
      </div>
      <div class="q-title">${esc(subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;"><strong>Enquiry Question (Page ${p1}):</strong> ${esc(lessonData.enquiry || cfg.enquiryQuestion)}</div>
      ${renderStageCribTable(lessonData, p1)}
      ${rightBlockHtml}
    </div>`;
}

function renderKtMarkSchemeBody(ktId) {
  const ktMeta = USA_KEY_TOPICS_METADATA[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const cover = COVER_DETAILS[ktId];
  const cfgs = USA_ENQUIRY_CONFIGS[ktId] || [];

  const anchorRows = (ktMeta.milestones || [])
    .map((m) => `<tr><td style="font-weight: 800; width: 130px; white-space: nowrap;">${esc(m.date)}</td><td>${esc(m.title)}</td></tr>`)
    .join('\n');

  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
        HistoryStep &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">Key Topic ${ktNum}: ${esc(ktMeta.title)}</h1>
      <div style="font-size: 0.88rem; color: #ecfdf5;">Matches 12-Page Printed Pupil Workbook Page-for-Page (Pages 1–12) &bull; Pearson Edexcel GCSE History Paper 3 (Option 33 / 1HI0/33)</div>
    </div>
    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Front Cover (p.1) &amp; Back Cover (p.12)</span>
        <span class="spec-pill">${esc(cover.title)} (${esc(cover.date)})</span>
      </div>
      <div style="font-size: 0.87rem; line-height: 1.52; margin-bottom: 10px;"><strong>Cover Class Discussion Prompt:</strong> <em>${esc(cover.discussionPrompt)}</em></div>
      <table class="level-table"><thead><tr><th>Anchor Date (p.12)</th><th>Core Specification Event to Know Cold</th></tr></thead><tbody>${anchorRows}</tbody></table>
    </div>`;

  out += renderTimelineKeySection(ktId, ktNum, ktMeta);
  cfgs.forEach((cfg, idxInKt) => {
    const lessonData = LESSON_MAP[cfg.id];
    out += renderV3LessonMarkScheme(cfg, lessonData, ktNum, idxInKt);
  });

  const capLessonId = CAPSTONE_LESSON_BY_KT[ktId];
  out += `
    <div class="q-card break-page" style="border-color: #0f284e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f284e;">Companion Tier 3 &bull; Paper 3 Assessment Pack</span>
        <span class="spec-pill">Key Topic ${ktNum} &bull; Zero Source Overlap with KT${ktNum} Workbook</span>
      </div>
      <div class="q-title">Full Section B Exam Suite (Q3a&ndash;Q3d, 32 Marks + 4 SPaG)</div>
      <div style="font-size: 0.87rem; line-height: 1.5; color: #1e293b;">
        The full uninterrupted <strong>Q3(a)&ndash;Q3(d)</strong> exam suite for Key Topic ${ktNum} (${RESERVED_PACK_SUMMARY[ktId]}) is published separately in the companion <strong>Paper 3 Assessment Pack &amp; Loose Insert</strong> and remains available inside digital lesson <code>${esc(capLessonId)}</code>.
      </div>
    </div>`;
  return out;
}

function wrapMarkSchemeHtml(docTitle, innerBodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(docTitle)}</title>
  <style>
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #065f46 0%, #047857 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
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
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #047857; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    ${buildGcseNqtPrintCss('#047857')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=usa&view=lessons" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to USA 1954–75 Hub</a>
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

  const allKtIds = ['KT1', 'KT2', 'KT3', 'KT4'];
  const masterBodies = [];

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
    for (const ktId of allKtIds) {
      const bodyHtml = renderKtMarkSchemeBody(ktId);
      masterBodies.push(bodyHtml);
      const msHtml = wrapMarkSchemeHtml(`Teacher Mark Scheme & WAGOLLs — USA 1954–75 ${ktId} Workbook`, bodyHtml);
      const pubMsPath = path.join(PUBLIC_UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      fs.writeFileSync(pubMsPath, msHtml, 'utf8');
      fs.writeFileSync(path.join(UNIT_DIR, `workbook_markscheme_${ktId}.html`), msHtml, 'utf8');

      const pdfPath = path.join(PDFS_DIR, `usa_pupil_workbook_${ktId}_markscheme.pdf`);
      const page = await browser.newPage();
      await page.goto('file:///' + pubMsPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      const pdfBuf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
      await page.close();
      const tmpPdf = `${pdfPath}.tmp.${process.pid}`;
      fs.writeFileSync(tmpPdf, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch (_) {}
      fs.renameSync(tmpPdf, pdfPath);

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
      console.log(`✅ Compiled USA Mark Scheme ${ktId}: ${parsed.numpages} pages (${szMiB.toFixed(2)} MiB)`);
    }
  } finally {
    await browser.close();
  }

  const masterMsHtml = wrapMarkSchemeHtml(
    'Complete Teacher Mark Scheme & WAGOLLs — USA 1954–75 (KT1–KT4)',
    masterBodies.join('\n<div style="page-break-before: always; break-before: page;"></div>\n'),
  );
  fs.writeFileSync(path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterMsHtml, 'utf8');
  fs.writeFileSync(path.join(UNIT_DIR, 'workbook_markscheme_MASTER.html'), masterMsHtml, 'utf8');

  const mergedMs = await PDFDocument.create();
  for (const k of allKtIds) {
    const p = path.join(PDFS_DIR, `usa_pupil_workbook_${k}_markscheme.pdf`);
    const doc = await PDFDocument.load(fs.readFileSync(p));
    (await mergedMs.copyPages(doc, doc.getPageIndices())).forEach((pg) => mergedMs.addPage(pg));
  }
  const masterPdfPath = path.join(PDFS_DIR, 'usa_pupil_workbook_master_markscheme.pdf');
  const masterBytes = await mergedMs.save({ useObjectStreams: true });
  const tmpMaster = `${masterPdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpMaster, masterBytes);
  try { fs.unlinkSync(masterPdfPath); } catch (_) {}
  fs.renameSync(tmpMaster, masterPdfPath);
  const masterMiB = masterBytes.length / (1024 * 1024);
  console.log(`✅ Merged USA Master Mark Scheme (${mergedMs.getPageCount()} pages, ${masterMiB.toFixed(2)} MiB)`);
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in USA mark scheme generator:', err);
    process.exit(1);
  });
}

module.exports = { run };
