/**
 * scripts/render_crime_punishment_workbook_markschemes.cjs
 *
 * Compiles the 6 Page-Matched Teacher Mark Scheme & Grade 9 WAGOLL Booklets for
 * Pearson Edexcel GCSE (9–1) History Paper 1 (Option 10 / 1HI0/10):
 * Crime and Punishment in Britain, c1000–present and Whitechapel, c1870–c1900.
 *
 * Outputs:
 *  - HTMLs in public/units/crime_punishment/ & units/crime_punishment/:
 *      workbook_markscheme_KT1.html .. workbook_markscheme_KT5.html, workbook_markscheme_MASTER.html
 *  - PDFs in public/pdfs/ (strictly < 24 MiB):
 *      crime_punishment_workbook_markscheme_KT1.pdf .. KT5.pdf + crime_punishment_workbook_markscheme_MASTER.pdf
 *
 * Includes:
 *  - Cover Page 1 Class Discussion teacher notes
 *  - Complete Stage 1–5 factual crib bullets (15 bullets per lesson from stage_answers/crime_punishment.json)
 *  - Full Level-by-Level Pearson Edexcel mark-scheme ladders & examiner guidance
 *  - Complete Grade 9 WAGOLL essays & tabular follow-up / feature model answers for every printed task
 *  - Page 14 Center-Spine Mind-Map Teacher Key + Page 15 Chronology & Factor/Source Matrix Key
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');
const { buildBookletConfig } = require('./render_crime_punishment_workbooks.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'crime_punishment');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'crime_punishment');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const STAGE_ANSWERS_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', 'crime_punishment.json'), 'utf8'),
);

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

function renderStageCribTable(lesson) {
  const stageCribArr = (STAGE_ANSWERS_JSON.lessons && STAGE_ANSWERS_JSON.lessons[lesson.lessonId]) || [];
  const rowsHtml = lesson.stages
    .map((st, idx) => {
      const cribObj = stageCribArr[idx] || {};
      const bullets = (cribObj.passage || []).map((p) => `<li>${esc(p.bullet)}</li>`).join('');
      return `
        <tr>
          <td style="width: 88px; font-weight: 800; white-space: nowrap;">Stage ${st.step}<div style="font-size: 0.74rem; color: #475569; font-weight: 600;">${esc(st.date)}</div></td>
          <td style="width: 34%; font-weight: 700;">${esc(st.question)}</td>
          <td><ul style="margin: 0; padding-left: 16px;">${bullets}</ul></td>
        </tr>`;
    })
    .join('\n');

  return `
    <div style="margin-bottom: 12px;">
      <div class="sub-q-header">
        <span>Page ${lesson.startPage} &bull; 5-Stage Chronological Spine — Teacher Factual Crib Sheet</span>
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

function renderThematicLessonMarkScheme(lesson) {
  const p2 = lesson.startPage + 1;
  const p3 = lesson.startPage + 2;
  const ext = lesson.extended;
  const st = lesson.shortTask;

  const extLadderHtml = ext.isVerdict16
    ? `<strong>Edexcel Paper 1 ${ext.extQNum} Evaluative Essay Tariff (16 Marks + 4 SPaG — AO1: 6, AO2: 10):</strong><br>
       &bull; <strong>Level 1 (1–4m):</strong> Simple or generalised assertions; limited factual knowledge.<br>
       &bull; <strong>Level 2 (5–8m):</strong> Descriptive explanation with implicit links to the statement (max 6m if lacking own knowledge beyond stimulus).<br>
       &bull; <strong>Level 3 (9–12m):</strong> Analytically explains both the stated factor and competing factors using accurate contextual detail; criteria partially sustained.<br>
       &bull; <strong>Level 4 (13–16m):</strong> Sustained, balanced evaluation across the era using explicit judgement criteria and precise own knowledge beyond stimulus.<br>
       &bull; <strong>SPaG (0–4m):</strong> Threshold (1m) &bull; Intermediate (2–3m) &bull; High performance with specialist historical terminology (4m).`
    : `<strong>Edexcel Paper 1 Q4 Explain Why Tariff (12 Marks — AO1: 6, AO2: 6):</strong><br>
       &bull; <strong>Level 1 (1–3m):</strong> Simple generalised statements about causes.<br>
       &bull; <strong>Level 2 (4–6m):</strong> Descriptive narrative with implicit causal links (capped at 5m without own knowledge beyond stimulus).<br>
       &bull; <strong>Level 3 (7–9m):</strong> Directed causal explanation across multiple reasons supported by accurate factual detail.<br>
       &bull; <strong>Level 4 (10–12m):</strong> Coherent, sustained multi-causal explanation showing how factors interacted, integrating precise own knowledge beyond the two stimulus points.`;

  const shortLadderHtml = st.is12Mark
    ? `<strong>Edexcel Paper 1 Q4 Causation Tariff (12 Marks — AO1: 6, AO2: 6):</strong> Level 1 (1–3m) Simple statements &bull; Level 2 (4–6m) Descriptive causation &bull; Level 3 (7–9m) Explained reasons &bull; <strong>Level 4 (10–12m) Sustained multi-factor causal explanation with own knowledge beyond stimulus.</strong>`
    : `<strong>Edexcel Paper 1 Q3 Similarity / Difference Tariff (4 Marks — AO1: 2, AO2: 2):</strong><br>
       &bull; <strong>1–2 Marks:</strong> Identifies one valid similarity or difference (1m) or supports ONLY ONE of the two named periods with specific detail (2m).<br>
       &bull; <strong>3–4 Marks:</strong> Explains one clear analytical similarity/difference backed by specific factual detail from <strong>BOTH</strong> named historical periods.`;

  return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook ${esc(lesson.pages)}</span>
        <span class="spec-pill">${esc(lesson.code)} &bull; Paper 1 Section B Thematic</span>
      </div>
      <div class="q-title">${esc(lesson.subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${lesson.startPage}):</strong> ${esc(lesson.inquiryQuestion)}
      </div>

      ${renderStageCribTable(lesson)}

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages ${p2}–${p3} &bull; ${ext.tariff}</span>
          <span class="tariff-chip">${ext.isVerdict16 ? '16 Marks + 4 SPaG' : '12 Marks'}</span>
        </div>
        <div class="stem-line">${esc(ext.stem)}</div>
        ${
          Array.isArray(ext.stimulus) && ext.stimulus.length >= 2
            ? `<div style="font-size: 0.81rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets printed:</strong> &bull; ${esc(ext.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(ext.stimulus[1])}</div>`
            : ''
        }
        <div class="clue-box">${extLadderHtml}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Essay (${ext.isVerdict16 ? '16 / 16 + 4 SPaG' : '12 / 12 Marks'}):</div>
          ${formatModelProseHtml(ext.model, ext.isVerdict16 ? 'evaluative_essay_16m' : 'explain_why_12')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p3} &bull; ${esc(st.qLabel)}</span>
          <span class="tariff-chip">${st.marks} Marks</span>
        </div>
        <div class="stem-line">${esc(st.stem)}</div>
        <div class="clue-box">${shortLadderHtml}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (${st.marks} / ${st.marks} Marks):</div>
          ${formatModelProseHtml(st.model, st.is12Mark ? 'explain_why_12' : 'short')}
        </div>
      </div>
    </div>`;
}

function renderWhitechapelLessonMarkScheme(lesson) {
  const p2 = lesson.startPage + 1;
  const p3 = lesson.startPage + 2;
  const p4 = lesson.startPage + 3;

  const featHtml = (lesson.q1.features || [])
    .map(
      (f, idx) => `
      <div class="wagoll-label" style="${idx > 0 ? 'margin-top: 8px;' : ''}">Part (${String.fromCharCode(97 + idx)}) — ${esc(f.name)} (2 / 2 Marks):</div>
      ${formatModelProseHtml(f.answer, 'short')}`,
    )
    .join('\n');

  const renderFollowUpTable = (badgeLabel, stem, ft) => `
      <div style="margin-top: 8px;">
        <div class="stem-line" style="margin-bottom: 4px;">${esc(stem)}</div>
        <table class="level-table">
          <tbody>
            <tr><th style="width: 32%;">1. Detail in ${esc(badgeLabel)} [1m]</th><td>${esc(ft.detail || '')}</td></tr>
            <tr><th>2. Question I would ask [1m]</th><td>${esc(ft.question || '')}</td></tr>
            <tr><th>3. Type of source I could use [1m]</th><td>${esc(ft.source_type || '')}</td></tr>
            <tr><th>4. How this helps answer [1m]</th><td>${esc(ft.how_helps || '')}</td></tr>
          </tbody>
        </table>
      </div>`;

  const fuC = lesson.followUpC || {};
  const fuD = lesson.followUpD || {};

  return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook ${esc(lesson.pages)}</span>
        <span class="spec-pill">${esc(lesson.code)} &bull; Paper 1 Section A: Whitechapel Historic Environment</span>
      </div>
      <div class="q-title">${esc(lesson.subTitle)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${lesson.startPage}):</strong> ${esc(lesson.inquiryQuestion)}
      </div>

      ${renderStageCribTable(lesson)}

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Pages ${p2}–${p3} &bull; Question 2(a): Source Utility Assessment (Sources A &amp; B) [8 Marks]</span>
          <span class="tariff-chip">AO3 Source Analysis &amp; Evaluation</span>
        </div>
        <div class="stem-line">${esc(lesson.q2a.stem)}</div>
        <div class="clue-box">
          <strong>Edexcel Paper 1 Q2(a) Utility Tariff (8 Marks — AO3):</strong><br>
          &bull; <strong>Level 1 (1–2m):</strong> Simple judgements based on surface content or undeveloped provenance assertions.<br>
          &bull; <strong>Level 2 (3–5m):</strong> Judgements on utility supported by developed content OR provenance, with some contextual support.<br>
          &bull; <strong>Level 3 (6–8m):</strong> Sustained evaluation of <strong>BOTH Sources A and B</strong> for the specific enquiry, integrating Content, Provenance (Nature, Origin, Purpose), and precise Whitechapel contextual knowledge.
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatModelProseHtml(lesson.q2a.model, 'utility_8m')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p3} &bull; Question 1(a), (b) &amp; (c): Describe One Feature [6 Marks — 3 &times; 2m]</span>
          <span class="tariff-chip">1m Valid Feature + 1m Supporting Detail (each)</span>
        </div>
        <div class="stem-line">${esc(lesson.q1.intro)} (a) ${esc(lesson.q1.partA)} (b) ${esc(lesson.q1.partB)} (c) ${esc(lesson.q1.partC)}</div>
        <div class="model-box">
          ${featHtml || formatModelProseHtml(lesson.q1.model, 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header">
          <span>Page ${p4} &bull; Question 2(b): 2&times; 4-Row Follow-Up Enquiry Tables (Sources C &amp; D) [8 Marks — 2 &times; 4m]</span>
          <span class="tariff-chip">1 Mark Per Linked Step (AO3)</span>
        </div>
        <div class="clue-box">
          <strong>Examiner Rule:</strong> Award 1 mark each for: (1) Selecting a specific detail from the source, (2) Asking a focused historical question directly linked to that detail, (3) Naming a specific contemporary archival record (not vague &ldquo;police records&rdquo; or &ldquo;newspapers&rdquo;), and (4) Explaining how that record helps answer the question.
        </div>
        ${renderFollowUpTable('Source C', `2(b)(i) ${fuC.stem || ''}`, fuC.followupTable || {})}
        ${renderFollowUpTable('Source D', `2(b)(ii) ${fuD.stem || ''}`, fuD.followupTable || {})}
      </div>
    </div>`;
}

function renderSynopticKeySection(booklet) {
  const spineRows = booklet.spineNodes
    .map(
      (b) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap;">Node ${b.num}</td>
        <td style="font-weight: 700;">${esc(b.date)}<br><span style="color: #0369a1;">${esc(b.title)}</span> (${esc(b.kt)})</td>
        <td><strong>&#9666; ${esc(b.leftCue)}:</strong><br>${esc(b.teacherLeft)}</td>
        <td><strong>${esc(b.rightCue)} &#9656;:</strong><br>${esc(b.teacherRight)}</td>
      </tr>`,
    )
    .join('\n');

  if (booklet.isHistoricEnv) {
    return `
    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 2–3 &bull; Revision Timeline Mind-Map Key</span>
        <span class="spec-pill">Key Topic 5 Specification Turning Points (${esc(booklet.dateRange)})</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Revision Timeline &amp; Mind-Map Canvas</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Margin Branch (Causes, Laws &amp; Environment)</th>
            <th>Right Margin Branch (Policing, Evidence &amp; Impact)</th>
          </tr>
        </thead>
        <tbody>${spineRows}</tbody>
      </table>
    </div>`;
  }

  const sortedSeq = [...booklet.synoptic.chronologyItems].sort((a, b) => a.order - b.order);
  const seqSummary = sortedSeq.map((it) => `<strong>${it.order}. ${it.letter}</strong> (${esc(it.year)})`).join(' &rarr; ');

  const seqRows = booklet.synoptic.chronologyItems
    .map(
      (it) => `
      <tr>
        <td style="font-weight: 800; text-align: center; width: 44px;">${it.letter}</td>
        <td>${esc(it.event)}</td>
        <td style="font-weight: 700; white-space: nowrap; width: 92px;">${esc(it.year)}</td>
        <td style="font-weight: 800; text-align: center; width: 64px;">${it.order}</td>
      </tr>`,
    )
    .join('\n');

  const matRows = booklet.synoptic.matrixRows
    .map(
      (r) => `
      <tr>
        <td style="font-weight: 700; width: 34%;">${esc(r.factor)}<div style="font-weight: 400; font-style: italic; color: #475569; margin-top: 2px;">${esc(r.prompt)}</div></td>
        <td>${esc(r.answer)}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Page 14 &bull; Center-Spine Mind-Map Key</span>
        <span class="spec-pill">Key Topic ${booklet.keyTopicNum} Specification Turning Points (${esc(booklet.dateRange)})</span>
      </div>
      <div class="q-title">Teacher Key &bull; Page 14 Center-Spine Mind-Map Canvas</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Margin Branch (Causes, Laws &amp; Context)</th>
            <th>Right Margin Branch (Enforcement &amp; Impact)</th>
          </tr>
        </thead>
        <tbody>${spineRows}</tbody>
      </table>
    </div>

    <div class="q-card" style="border-color: #334155;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Workbook Page 15 &bull; Synoptic Consolidation Key</span>
        <span class="spec-pill">12 Marks Total (Task A Chronology: 6m &bull; Task B Matrix: 6m)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Page 15 Chronology &amp; ${esc(booklet.synoptic.matrixTitle)}</div>
      <div class="clue-box"><strong>Task A Quick-Mark Sequence (1 &rarr; 6):</strong> ${seqSummary}</div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead>
          <tr><th>ID</th><th>Specification Milestone</th><th>Year</th><th>Order</th></tr>
        </thead>
        <tbody>${seqRows}</tbody>
      </table>
      <table class="level-table">
        <thead>
          <tr><th>Factor / Source Category</th><th>Model Historical Explanation</th></tr>
        </thead>
        <tbody>${matRows}</tbody>
      </table>
    </div>`;
}

function renderBookletMarkSchemeBody(booklet) {
  let out = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched Teacher Mark Scheme, Stage Cribs &amp; Grade 9 WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">
        Key Topic ${booklet.keyTopicNum}: ${esc(booklet.title)}
      </h1>
      <div style="font-size: 0.88rem; color: #ecfdf5;">
        Matches ${booklet.totalPages}-Page Printed Pupil Workbook Page-for-Page (Pages 1–${booklet.totalPages}) &bull; Pearson Edexcel GCSE History Paper 1 (Option 10 / 1HI0/10)
      </div>
    </div>

    <div class="q-card" style="padding: 13px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Cover Page 1</span>
        <span class="spec-pill">${esc(booklet.cover.title)} (${esc(booklet.cover.date)})</span>
      </div>
      <div style="font-size: 0.87rem; line-height: 1.52;">
        <strong>Cover Class Discussion Prompt:</strong> <em>${esc(booklet.cover.discussionPrompt)}</em>
      </div>
    </div>
  `;

  for (const lesson of booklet.lessons) {
    out += lesson.isHistoricEnv
      ? renderWhitechapelLessonMarkScheme(lesson)
      : renderThematicLessonMarkScheme(lesson);
  }

  out += renderSynopticKeySection(booklet);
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
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px 14px; border-radius: 7px; font-size: 0.87rem; line-height: 1.58; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #047857; margin-bottom: 8px; padding-bottom: 5px; border-bottom: 1px solid #e2e8f0; letter-spacing: 0.03em; }
    .wagoll-para { background: #ffffff; border: 1px solid #e2e8f0; border-left: 3.5px solid #047857; border-radius: 5px; padding: 8px 11px; margin: 0 0 10px 0; break-inside: avoid; page-break-inside: avoid; }
    .wagoll-para:last-child { margin-bottom: 0; }
    .wagoll-para-tag { font-size: 0.69rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #047857; margin-bottom: 4px; }
    .wagoll-para p, .wagoll-single-p { margin: 0; line-height: 1.58; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #047857; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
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
    <a href="/?unit=crime_punishment&view=lessons" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Crime &amp; Punishment Hub</a>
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

  const ktIds = ['KT1', 'KT2', 'KT3', 'KT4', 'KT5'];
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
      const booklet = buildBookletConfig(ktId);
      const bodyHtml = renderBookletMarkSchemeBody(booklet);
      masterBodies.push(bodyHtml);

      const msHtml = wrapMarkSchemeHtml(
        `Teacher Mark Scheme & WAGOLLs — Crime & Punishment ${ktId} Workbook`,
        bodyHtml,
      );
      const pubMsPath = path.join(PUBLIC_UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      const unitMsPath = path.join(UNIT_DIR, `workbook_markscheme_${ktId}.html`);
      fs.writeFileSync(pubMsPath, msHtml, 'utf8');
      fs.writeFileSync(unitMsPath, msHtml, 'utf8');

      const pdfPath = path.join(PDFS_DIR, `crime_punishment_workbook_markscheme_${ktId}.pdf`);
      const page = await browser.newPage();
      await page.goto('file:///' + pubMsPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();

      const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
      if (szMiB >= 24) {
        throw new Error(`❌ Mark Scheme PDF ${ktId} exceeded 24 MiB (${szMiB.toFixed(2)} MiB)!`);
      }
      ktPdfPaths.push(pdfPath);
      console.log(`✅ Compiled Mark Scheme ${ktId} (${szMiB.toFixed(2)} MiB) -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  // Write Master Mark Scheme HTML
  const masterMsHtml = wrapMarkSchemeHtml(
    'Complete Teacher Mark Scheme & WAGOLLs — Crime & Punishment (KT1–KT5)',
    masterBodies.join('\n<div style="page-break-before: always; break-before: page;"></div>\n'),
  );
  const pubMasterMs = path.join(PUBLIC_UNIT_DIR, 'workbook_markscheme_MASTER.html');
  const unitMasterMs = path.join(UNIT_DIR, 'workbook_markscheme_MASTER.html');
  fs.writeFileSync(pubMasterMs, masterMsHtml, 'utf8');
  fs.writeFileSync(unitMasterMs, masterMsHtml, 'utf8');

  // Merge KT1..KT5 Mark Scheme PDFs cleanly via pdf-lib into MASTER PDF
  const mergedMs = await PDFDocument.create();
  for (const p of ktPdfPaths) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedMs.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedMs.addPage(pg));
  }
  const masterPdfPath = path.join(PDFS_DIR, 'crime_punishment_workbook_markscheme_MASTER.pdf');
  const masterBytes = await mergedMs.save();
  fs.writeFileSync(masterPdfPath, masterBytes);
  const masterMiB = masterBytes.length / (1024 * 1024);
  if (masterMiB >= 18) {
    throw new Error(`❌ Master Mark Scheme PDF exceeded 18 MiB (${masterMiB.toFixed(2)} MiB)!`);
  }
  console.log(
    `✅ Merged Master Mark Scheme (${mergedMs.getPageCount()} pages, ${masterMiB.toFixed(2)} MiB) -> ${masterPdfPath}`,
  );
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { run };
