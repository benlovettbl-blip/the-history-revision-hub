/**
 * scripts/components/render_paper3_v3_skill_labs.cjs
 *
 * Shared unit-agnostic renderer for the 4 verified Pearson Edexcel GCSE Paper 3
 * v3 12-page Skills-First Right-Hand (Recto) Skill Labs (pp. 5, 7, 9, 11).
 *
 * Factored from the verified Weimar & Nazi Germany (1HI0/31) blueprint so
 * `russia_soviet_union` (1HI0/30), `usa` (1HI0/33), and `maos_china` (1HI0/32)
 * share identical pixel geometry, borderless 8.5mm pitch, and zero-jargon rules.
 */

const { generateQrSvg } = require('./render_standard_cover.cjs');

const PAPER3_TYPE_MAP = {
  // q1 — Source Inference [4m]
  '4-mark': 'q1',
  inference_4m: 'q1',
  edexcel_inference_4: 'q1',
  // q2 — Explain Why [12m]
  '12-mark': 'q2',
  causation_12m: 'q2',
  edexcel_12m_explain: 'q2',
  // q3a — Source Utility [8m]
  utility_8m: 'q3a',
  edexcel_utility_8: 'q3a',
  // q3b — Main Difference [4m]
  interp_diff_4m: 'q3b',
  edexcel_interp_diff_4: 'q3b',
  // q3c — Why Views Differ [4m]
  interp_why_4m: 'q3c',
  edexcel_interp_why_4: 'q3c',
  // q3d — Evaluative Essay [16m + 4 SPaG]
  verdict_16m: 'q3d',
  edexcel_interp_verdict_16: 'q3d',
};

function normalizePaper3QuestionType(rawType) {
  const key = String(rawType || '').trim();
  return PAPER3_TYPE_MAP[key] || key.toLowerCase();
}

function findQuestionByKind(questions, kind, fallbackIdx = 0) {
  const list = Array.isArray(questions) ? questions : [];
  const hit = list.find((q) => normalizePaper3QuestionType(q && q.type) === kind);
  return hit || list[fallbackIdx] || {};
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanStem(q) {
  return String(q || '')
    .replace(/^(?:Q?\d+(?:\([a-d]\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /\[(\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?)\]/gi,
    '<span style="white-space: nowrap;">[$1]</span>',
  );
}

function getCompactSourceExtract(fullText, maxChars = 340) {
  const clean = String(fullText || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return esc(clean);
  const cut = clean.slice(0, maxChars);
  const lastPeriod = cut.lastIndexOf('.');
  return esc(lastPeriod > maxChars * 0.65 ? cut.slice(0, lastPeriod + 1) : cut + '…');
}

function renderQrBadgeV3(url, label = 'AUDIO TOUR', sizeMm = 15.0) {
  const qrSvg = generateQrSvg(url);
  return `
    <div data-qr-url="${esc(url)}" style="width: ${sizeMm + 2.5}mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 1.5px;">
      <div style="width: ${sizeMm}mm; height: ${sizeMm}mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff; box-sizing: border-box;">
        ${qrSvg}
      </div>
      <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.15px; color: #000000; text-align: center; line-height: 1.14;">
        ${label}
      </div>
    </div>`;
}

function detectTargetInterpNum(stemText, overrideNum) {
  if (overrideNum === 1 || overrideNum === 2) return overrideNum;
  const m = String(stemText || '').match(/Interpretation\s+([12])\b/i);
  return m ? Number(m[1]) : 2;
}

function renderPaper3V3SkillLabRecto({
  unitId,
  hubBase = 'https://historystep.co.uk',
  cfg,
  lessonData,
  ktNum,
  pageNum,
  footerText,
  imgMap,
  lab,
  totalPages = 12,
  renderFooter,
}) {
  if (!lab) throw new Error(`Missing v3 lab config for ${cfg.id}`);
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
  const lessonId = cfg.id;

  const fixedLines = (count) =>
    Array.from(
      { length: count },
      () => '<div class="task-line wb-ruled-line" style="height: 8.5mm; flex: none;"></div>',
    ).join('');

  const headerBar = (badgeText, skillLabel, timingLabel) => `
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 6px; flex-shrink: 0;">
      <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000;">
        <span style="background: #000000; color: #ffffff; padding: 1.5px 6px; border-radius: 2px; margin-right: 6px;">${badgeText}</span>
        ${skillLabel}
      </span>
      <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; color: #000000; white-space: nowrap;">
        ${timingLabel}
      </span>
    </div>`;

  const footerHtml = renderFooter(pageNum, footerText, totalPages);

  // ---------- TEMPLATE 1 (p. 5): Source A Visual Notes + Authentic Edexcel 2-Part Q1 ----------
  if (lab.template === 'q1_source_lab') {
    const qVisual = typeof lab.qIdx === 'number' ? (qs[lab.qIdx] || {}) : findQuestionByKind(qs, 'q1', 0);
    const imgSrc = imgMap[lab.imgRel];
    if (!imgSrc) throw new Error(`Missing compressed image in imgMap: ${lab.imgRel}`);
    const qrUrl =
      lab.qrUrl ||
      `${hubBase}/?unit=${unitId}&lesson=${lessonId}&tour=${lab.tourId}`;
    const qrLabel = lab.qrLabel || 'SOURCE A<br>AUDIO TOUR';

    const sourceNoteCard = ([num, title, prompt]) => `
      <div style="display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">${num}. ${title}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.2; color: #000000; margin-bottom: 1px;">${prompt}</div>
        ${fixedLines(3)}
      </div>`;

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Source Lab`, 'Q1 Source Inference (AO3)', '4 Marks &bull; 5 Mins')}

      <div style="flex-shrink: 0; border-bottom: 1.8px solid #000000; padding-bottom: 6px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 1 &bull; Study Source A &amp; Complete the Four Notes Around It
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; color: #000000;">
            ${lab.scopeCue || 'Scan under Source A for Audio Tour'}
          </span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr ${lab.colW} 1fr; gap: 10px; align-items: stretch;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
            ${sourceNoteCard(lab.notes[0])}
            ${sourceNoteCard(lab.notes[1])}
          </div>

          <div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 4px; background: #ffffff;">
            <img src="${imgSrc}" alt="${esc(lab.imgAlt)}" style="width: 100%; max-height: ${lab.imgMaxH}; object-fit: contain; filter: grayscale(100%) contrast(1.08); display: block; border: none;" />
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 700; line-height: 1.18; text-align: center; color: #000000;">
              ${lab.imgCaption}
            </div>
            <div style="margin-top: 2px;">
              ${renderQrBadgeV3(qrUrl, qrLabel, 15.0)}
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
            ${sourceNoteCard(lab.notes[2])}
            ${sourceNoteCard(lab.notes[3])}
          </div>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 2 &bull; Question 1: Source Inference (Edexcel Paper 3 Layout)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 3px; flex-shrink: 0;">
          ${formatMarksNowrap(esc(cleanStem(qVisual.question || qVisual.stem)) + ' [4 marks]')}
        </div>

        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.24; color: #000000; border-top: 0.9px solid #000000; border-bottom: 0.9px solid #000000; padding: 3px 0; margin-bottom: 6px; flex-shrink: 0;">
          <strong>AO3 Method:</strong> Deduce in your own words (never describe literally) and back each point with one exact visual detail. <strong>Zero own knowledge.</strong>
        </div>

        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 5px;">
          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">(i) What I can infer:</div>
              ${fixedLines(3)}
            </div>
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Details in the source that tell me this:</div>
              ${fixedLines(3)}
            </div>
          </div>

          <div style="border-top: 1.3px solid #000000; margin: 4px 0;"></div>

          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">(ii) What I can infer:</div>
              ${fixedLines(3)}
            </div>
            <div>
              <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Details in the source that tell me this:</div>
              ${fixedLines(3)}
            </div>
          </div>
        </div>
      </div>

      ${footerHtml}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 2 (p. 7): Authentic Paper 3 Q2 Causation Lab ----------
  if (lab.template === 'q2_explain_why') {
    const q2 = typeof lab.qIdx === 'number' ? (qs[lab.qIdx] || {}) : findQuestionByKind(qs, 'q2', 1);
    const stimBullets = q2.stimulus || q2.bullet_points || cfg.stimulus || [];
    const trainerUrl = `${hubBase}/?view=exam-trainer&unit=${unitId}&lesson=${lessonId}&eq=${lab.eqIdx}`;

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Exam Practice`, 'Q2 Explain Why (AO1 + AO2)', '12 Marks &bull; 18 Mins')}

      <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 6px;">
        <div style="display: grid; grid-template-columns: 1fr 18mm; gap: 10px; align-items: start; margin-bottom: 8px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Question 2 &bull; Explain Why (Causation)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; font-weight: 800; line-height: 1.24; color: #000000; margin-bottom: 6px;">
              ${formatMarksNowrap(esc(cleanStem(q2.question || q2.stem)) + ' [12 marks]')}
            </div>
            <div style="border-top: 1.1px solid #000000; border-bottom: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 5px 9px; font-family: 'Inter', sans-serif; font-size: 9.1pt; line-height: 1.34; color: #000000; background: #ffffff;">
              <strong>You may use the following in your answer:</strong><br>
              &bull; ${esc(stimBullets[0] || '')} &nbsp;&nbsp;&nbsp;&bull;&nbsp;&nbsp;&nbsp; ${esc(stimBullets[1] || '')}<br>
              <em>You must also use information of your own.</em>
            </div>
          </div>

          <div style="padding-top: 2px;">
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.5)}
          </div>
        </div>

        <div style="margin-bottom: 7px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
              Step 1 &bull; Quick 3-Cause Plan (Zero Pre-Filled Answers)
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; color: #000000;">
              Draw dates &amp; facts from Lesson Notes (p. ${lab.notesPage})
            </span>
          </div>
          <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
            <thead>
              <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
                <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">Cause 1 &bull; Factor</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">Cause 2 &bull; Factor</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px;">Cause 3 &bull; Own Knowledge</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="height: 26mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
                <td style="height: 26mm; border-right: 1px solid #000000; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
                <td style="height: 26mm; padding: 4px 7px; vertical-align: top;">&nbsp;</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="border-top: 1.6px solid #000000; padding-top: 5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 2 &bull; Written Response
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; color: #000000; margin-left: 6px;">
            Write 3 linked causal paragraphs tied to the question focus &mdash; no ranking needed. <em>(Use an exercise sheet if you need extra lines.)</em>
          </span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>

      ${footerHtml}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 3 (p. 9): AO3 Single-Source Utility Notes Practice Lab ----------
  if (lab.template === 'q3a_utility_lab') {
    const srcC = (lessonData.sources || []).find((s) => s.id === lab.srcCId) || {};
    const imgSrc = imgMap[lab.imgRel];
    if (!imgSrc) throw new Error(`Missing compressed image in imgMap: ${lab.imgRel}`);
    const qrUrl =
      lab.qrUrl ||
      `${hubBase}/?unit=${unitId}&lesson=${lessonId}&tour=${lab.tourId}`;
    const qrLabel = lab.qrLabel || 'SOURCE B<br>AUDIO TOUR';
    const rawSrcCText = srcC.text || srcC.content || '';
    const excerptHtml =
      typeof lab.srcCExcerptFormatter === 'function'
        ? lab.srcCExcerptFormatter(srcC)
        : lab.srcCExcerptText
          ? lab.srcCExcerptText
          : getCompactSourceExtract(rawSrcCText, lab.srcCMaxChars || 360);
    const cleanedExcerpt = String(excerptHtml || '')
      .replace(/^\s*(?:&ldquo;|&quot;|[“"])+/, '')
      .replace(/(?:&rdquo;|&quot;|[”"])+\s*$/, '');

    const ao3NoteCard = ([num, title, prompt]) => `
      <div style="display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 900; color: #000000; margin-bottom: 1px;">${num}. ${title}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.2; color: #000000; margin-bottom: 1px;">${prompt}</div>
        ${fixedLines(3)}
      </div>`;

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Utility Lab`, 'AO3 Source Interrogation Practice', lab.badgeRight)}

      <div style="flex-shrink: 0; border-bottom: 1.8px solid #000000; padding-bottom: 7px; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
            Step 1 &bull; Study Source B &amp; Complete the Four Notes Around It
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; color: #000000;">
            ${lab.scopeCue}
          </span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr ${lab.colW} 1fr; gap: 10px; align-items: stretch;">
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 9px;">
            ${ao3NoteCard(lab.srcBNotes[0])}
            ${ao3NoteCard(lab.srcBNotes[1])}
          </div>

          <div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 3px; background: #ffffff;">
            <img src="${imgSrc}" alt="${esc(lab.imgAlt)}" style="width: 100%; max-height: ${lab.imgMaxH}; object-fit: contain; filter: grayscale(100%) contrast(1.1); display: block; border: none;" />
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; line-height: 1.16; text-align: center; color: #000000;">
              ${lab.imgCaption}
            </div>
            <div style="margin-top: 2px;">
              ${renderQrBadgeV3(qrUrl, qrLabel, 14.5)}
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 9px;">
            ${ao3NoteCard(lab.srcBNotes[2])}
            ${ao3NoteCard(lab.srcBNotes[3])}
          </div>
        </div>
      </div>

      <div style="flex-shrink: 0; border-bottom: 1.6px solid #000000; padding-bottom: 7px; margin-bottom: 7px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 2px;">
          ${lab.srcCTitle}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-style: italic; color: #000000; margin-bottom: 4px;">
          ${esc(srcC.intro || srcC.provenance || '')}
        </div>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.36; color: #000000; margin-bottom: 7px;">
          &ldquo;${cleanedExcerpt}&rdquo;
        </div>

        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">${lab.srcCTableHeaders[0]}</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">${lab.srcCTableHeaders[1]}</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">${lab.srcCTableHeaders[2]}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border-right: 1px solid #000000; padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
              <td style="border-right: 1px solid #000000; padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
              <td style="padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 2px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
              Step 3 &bull; Single-Source Utility Paragraph Practice
            </strong>
            <span style="display: inline-flex; align-items: center; gap: 8px; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 800; color: #000000;">
              <span>Choose ONE:</span>
              <span style="display: inline-flex; align-items: center; gap: 3.5px;"><span style="display: inline-block; width: 10.5px; height: 10.5px; border: 1.25px solid #000000; border-radius: 1.2px; background: #ffffff;"></span> Source B</span>
              <span style="display: inline-flex; align-items: center; gap: 3.5px;"><span style="display: inline-block; width: 10.5px; height: 10.5px; border: 1.25px solid #000000; border-radius: 1.2px; background: #ffffff;"></span> Source C</span>
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 600; line-height: 1.24; color: #000000;">
            Write ONE focused utility paragraph on your chosen source for ${lab.step3Topic}: integrate <strong>Content + 1 specific Provenance point (NOP) + Contextual Knowledge.</strong> In the real exam, always evaluate Sources B and C separately&mdash;never combine them. <em>(Full 8-mark Q3(a) exam practice sits in the Paper 3 Assessment Pack.)</em>
          </div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${footerHtml}
    </div>
  </div>`;
  }

  // ---------- TEMPLATE 4 (p. 11): Interpretations Lab (Q3b / Q3c / Q3d Micro-Lab) ----------
  const trainerUrl = `${hubBase}/?view=exam-trainer&unit=${unitId}&lesson=${lessonId}&eq=${lab.eqIdx}`;
  const cleanQuote = (raw) =>
    esc(
      String(raw || '')
        .replace(/^\s*[“"]/, '')
        .replace(/[”"]\s*$/, ''),
    );

  if (lab.mode === 'q3b') {
    const q3b = typeof lab.qIdx === 'number' ? (qs[lab.qIdx] || {}) : findQuestionByKind(qs, 'q3b', 3);
    const interps = q3b.interpretations || [];
    const row2Prompt = lab.q3bRow2Prompt || 'Which groups or evidence back this view &mdash; and what is missed?';

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Interpretations Lab`, 'Q3(b) Main Difference (AO4)', '4 Marks &bull; 5 Mins')}

      <div style="flex-shrink: 0; margin-bottom: 6px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.8pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          ${lab.enquiryHeading}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; line-height: 1.24; color: #000000; border-bottom: 1.0px solid #000000; padding-bottom: 3.5px;">
          Read Interpretations 1 and 2 below, complete the comparison table in Step 1, then answer the 4-mark Question 3(b) main-difference task in Step 2.
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 8px; flex-shrink: 0;">
        ${interps
          .slice(0, 2)
          .map(
            (it, idx) => `
          <div style="border-top: 2.3px solid #000000; padding-top: 4px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #000000;">
              Interpretation ${idx + 1}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
              ${esc(it.provenance || it.author || '')}
            </div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 9.4pt; line-height: 1.35; color: #000000;">
              &ldquo;${cleanQuote(it.content || it.text)}&rdquo;
            </div>
          </div>`,
          )
          .join('')}
      </div>

      <div style="margin-bottom: 8px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3.5px;">
          Step 1 &bull; Audit Both Historians&rsquo; Views (Compare Against p. ${lab.notesPage} Notes)
        </div>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="width: 38mm; font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">AO4 Check</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px; border-right: 1px solid #000000;">Interpretation 1</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 4px 7px;">Interpretation 2</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1.1px solid #000000;">
              <td style="padding: 4px 7px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 900; margin-bottom: 1.5px;">Main View &amp; Quote</div>
                <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.22;">What is the core claim? Lift 1 brief exact quote.</div>
              </td>
              <td style="padding: 2px 7px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
              <td style="padding: 2px 7px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 7px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 900; margin-bottom: 1.5px;">Included &amp; Left Out</div>
                <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.22;">${row2Prompt}</div>
              </td>
              <td style="padding: 2px 7px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
              <td style="padding: 2px 7px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.6px solid #000000; padding-top: 6px;">
        <div data-v3-step1 style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 8px; align-items: start; flex-shrink: 0; margin-bottom: 3px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Step 2 &bull; Question 3(b): Main Difference (4 Marks &bull; 5 Mins)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 2.5px;">
              ${formatMarksNowrap(esc(cleanStem(q3b.question || q3b.stem).replace(/^Question\s+3\(b\):\s*/i, '')) + ' [4 marks]')}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.22; color: #000000;">
              <strong>AO4 Rule:</strong> State the main clash of view in your first sentence, then quote both extracts briefly. Zero provenance or own knowledge.
            </div>
          </div>
          <div>
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
          </div>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${footerHtml}
    </div>
  </div>`;
  }

  if (lab.mode === 'q3c') {
    const q3c = typeof lab.qIdx === 'number' ? (qs[lab.qIdx] || {}) : findQuestionByKind(qs, 'q3c', 4);
    const interps = q3c.interpretations || [];

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Interpretations Lab`, 'Q3(c) Why Views Differ (AO4)', '4 Marks &bull; 5 Mins')}

      <div style="flex-shrink: 0; margin-bottom: 5px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.7pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          ${lab.enquiryHeading}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.22; color: #000000; border-bottom: 1.0px solid #000000; padding-bottom: 3px;">
          Read Interpretations 1 and 2, match Sources B and C to the historian who weighted each piece of evidence (Step 1), then answer Question 3(c) (Step 2).
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 6px; flex-shrink: 0;">
        ${interps
          .slice(0, 2)
          .map(
            (it, idx) => `
          <div style="border-top: 2.3px solid #000000; padding-top: 3.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #000000;">
              Interpretation ${idx + 1}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px;">
              ${esc(it.provenance || it.author || '')}
            </div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 9.0pt; line-height: 1.3; color: #000000;">
              &ldquo;${cleanQuote(it.content || it.text)}&rdquo;
            </div>
          </div>`,
          )
          .join('')}
      </div>

      <div style="margin-bottom: 7px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3px;">
          Step 1 &bull; Match Sources B &amp; C to Each Historian (Check p. ${lab.notesPage} Notes)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 5px;">
          <div style="border: 1.0px solid #000000; padding: 4px 6px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px;">${lab.srcBShortLabel}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.24; color: #000000;">${lab.srcBShortText}</div>
          </div>
          <div style="border: 1.0px solid #000000; padding: 4px 6px; background: #ffffff;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px;">${lab.srcCShortLabel}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.24; color: #000000;">${lab.srcCShortText}</div>
          </div>
        </div>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">Link Source to Interp 1 &amp; Quote</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">Link Source to Interp 2 &amp; Quote</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 2px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
              <td style="padding: 2px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.6px solid #000000; padding-top: 5px;">
        <div data-v3-step1 style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 8px; align-items: start; flex-shrink: 0; margin-bottom: 3px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Step 2 &bull; Question 3(c): Why Views Differ (4 Marks &bull; 5 Mins)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 2px;">
              ${formatMarksNowrap(esc(cleanStem(q3c.question || q3c.stem).replace(/^Question\s+3\(c\):\s*/i, '')) + ' [4 marks]')}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.22; color: #000000;">
              <strong>AO4 Rule:</strong> Link each historian to the contrasting evidence they weighted (Source B vs Source C) with brief quotes. Never guess author bias.
            </div>
          </div>
          <div>
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
          </div>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${footerHtml}
    </div>
  </div>`;
  }

  // q3d_micro
  const q3d = typeof lab.qIdx === 'number' ? (qs[lab.qIdx] || {}) : findQuestionByKind(qs, 'q3d', 5);
  const interps = q3d.interpretations || [];
  const supportNum = detectTargetInterpNum(q3d.question || q3d.stem, lab.supportInterpNum);
  const counterNum = supportNum === 1 ? 2 : 1;

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${headerBar(`KT ${ktNum}.${cfg.lessonNum} &bull; Interpretations Lab`, 'Q3(d) Verdict Micro-Lab (AO4)', 'Skill Practice &bull; 10 Mins')}

      <div style="flex-shrink: 0; margin-bottom: 5px;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; font-weight: 900; line-height: 1.18; color: #000000; margin-bottom: 2px;">
          ${lab.enquiryHeading}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.22; color: #000000; border-bottom: 1.0px solid #000000; padding-bottom: 3px;">
          Read Interpretations 1 and 2, plan criteria and counter-evidence in Step 1, then draft ONE balanced judgement paragraph in Step 2.
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 7px; flex-shrink: 0;">
        ${interps
          .slice(0, 2)
          .map(
            (it, idx) => `
          <div style="border-top: 2.3px solid #000000; padding-top: 3.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #000000;">
              Interpretation ${idx + 1}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-style: italic; color: #000000; border-bottom: 0.9px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px;">
              ${esc(it.provenance || it.author || '')}
            </div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.95pt; line-height: 1.3; color: #000000;">
              &ldquo;${cleanQuote(it.content || it.text)}&rdquo;
            </div>
          </div>`,
          )
          .join('')}
      </div>

      <div style="margin-bottom: 7px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 3px;">
          Step 1 &bull; Plan Your Criteria &amp; Weigh Both Historians (Compare Against p. ${lab.notesPage} Notes)
        </div>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">1. Criteria (How to Judge)</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">2. Support Interp ${supportNum} + Proof</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">3. Counter with Interp ${counterNum} + Proof</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 2px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.16; margin-bottom: 1px;">${lab.criteriaHint}</div>
                ${fixedLines(3)}
              </td>
              <td style="padding: 2px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.16; margin-bottom: 1px;">1 quote + 1 precise fact &amp; date.</div>
                ${fixedLines(3)}
              </td>
              <td style="padding: 2px 6px 4px; vertical-align: top;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.16; margin-bottom: 1px;">1 quote + 1 precise fact &amp; date.</div>
                ${fixedLines(3)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.6px solid #000000; padding-top: 5px;">
        <div data-v3-step1 style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 8px; align-items: start; flex-shrink: 0; margin-bottom: 3px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
                Step 2 &bull; Q3(d) Balanced Verdict Paragraph Practice (Skill Micro-Lab)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; white-space: nowrap;">Micro-Lab</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 2px;">
              ${formatMarksNowrap(esc(cleanStem(q3d.question || q3d.stem).replace(/^Question\s+3\(d\):\s*/i, '')))}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.05pt; line-height: 1.22; color: #000000;">
              <strong>AO4 Micro-Lab:</strong> Write ONE balanced judgement paragraph stating your criteria, weighing both interpretations with precise context, and noting how one historian conveys their view. <em>(Full 16m+4 SPaG essays sit in the Paper 3 Assessment Pack.)</em>
            </div>
          </div>
          <div>
            ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
          </div>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${footerHtml}
    </div>
  </div>`;
}

function getAutoFillWritingLinesScript() {
  return `
    function autoFillWritingLines() {
      document.querySelectorAll('.page').forEach(function (pg) {
        var step1 = pg.querySelector('[data-v3-step1]');
        var lineBoxes = pg.querySelectorAll('[data-auto-lines]');
        if (step1 && !step1.dataset.baseMarginSaved) {
          step1.dataset.baseMarginBottom = String(parseFloat(window.getComputedStyle(step1).marginBottom) || 5);
          step1.dataset.baseMarginSaved = '1';
        }
        if (step1) {
          step1.style.marginBottom = step1.dataset.baseMarginBottom + 'px';
        }
        if (step1 && lineBoxes.length > 0) {
          var lineHPx0 = parseFloat(lineBoxes[0].dataset.lineHeight || '8.5') * (96 / 25.4);
          var totalRem = 0;
          lineBoxes.forEach(function (lb) {
            var h = lb.clientHeight;
            totalRem += Math.max(0, h - Math.floor(h / lineHPx0) * lineHPx0);
          });
          if (totalRem > 14) {
            var addPx = Math.min(22, Math.max(0, Math.ceil(totalRem - 10)));
            step1.style.marginBottom = (parseFloat(step1.dataset.baseMarginBottom) + addPx) + 'px';
          }
        }
      });

      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedMargin = el.dataset.workedMargin || '16';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: ' + workedMargin + 'mm; flex-shrink: 0; padding: 0 4px 0 0; font-size: ' + (workedMargin === '26' ? '7.6pt' : '5.9pt') + '; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: ' + (workedMargin === '26' ? '7.9pt' : '6.75pt') + '; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>'
            );
          } else {
            rows.push('<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none;"></div>');
          }
        }
        el.innerHTML = rows.join('');
      });
    }`;
}

module.exports = {
  normalizePaper3QuestionType,
  findQuestionByKind,
  esc,
  cleanStem,
  formatMarksNowrap,
  getCompactSourceExtract,
  renderQrBadgeV3,
  renderPaper3V3SkillLabRecto,
  getAutoFillWritingLinesScript,
};
