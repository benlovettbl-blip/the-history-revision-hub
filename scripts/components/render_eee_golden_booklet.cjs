/**
 * scripts/components/render_eee_golden_booklet.cjs
 *
 * GCSE v3 12-Page Skills-First HTML + Puppeteer PDF Compiler for Pearson Edexcel GCSE (9–1) History
 * Paper 2 (Option B4 / 1HI0/B4): Early Elizabethan England, 1558–88 (KT1, KT2, KT3 — 12 Pages Each).
 *
 * Enforces:
 *  - Exact 12-page saddle-stitch imposition (3 folded A3 sheets; mod 4 === 0) verified via pdf-parse.
 *  - Single-layer mirrored narrow margins (@page margin: 0; .page 210mm x 297mm; verso 7/9/7/6mm; recto 7/6/7/9mm).
 *  - Uncropped Front Cover archival artwork + Official 1HI0/B4 Specification PLC + fixed Q1(a)/(b) · Q2 · Q3/Q4 guide.
 *  - Pure #000000 monochrome interior pages (Pages 2–11) with borderless open 8.5mm ruled lines & unboxed Mark labels.
 *  - Pages 2–3 Open Center-Spine Revision Timeline Canvas (Nodes 1–8) + Page 3 Interactive Timeline Micro-QR.
 *  - Pages 4–5, 6–7, 8–9, 10–11: Left Notes (All-5-at-Top Open Verso, Stage 1 model ONLY on KT1 p. 4)
 *    + Right Paper 2B Skills-First Lab (4 rotated templates, zero stale full-essay cramming, 0% overlap w/ Assessment Pack).
 *  - Page 12 Shared Low-Workload Editorial Back Cover (`edexcel_p2_b4` timing guide, DIRT feedback, 6 Anchor Dates).
 *  - Zero legacy Q4(a)/(b)/(c) or 16-Page references; strict Zero-Truncation + check_overflows.cjs --strict gates.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const {
  renderStandardFrontCover,
  generateQrSvg,
} = require('./render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./render_gcse_editorial_back_cover.cjs');
const { renderGcseOpenVerso, getGcseOpenVersoScript } = require('./render_gcse_open_verso.cjs');
const { EEE_V3_SKILLS_CONFIGS } = require('./eee_v3_skills_configs.cjs');

const HUB_BASE = 'https://historystep.co.uk';

const CENTREFOLD_TITLES = {
  1: {
    left: 'Accession, Religious Settlement & Puritan Disputes (1558–66)',
    right: 'Darnley’s Murder, Mary’s Flight & The 1569 Plot (1567–69)',
  },
  2: {
    left: 'Northern Revolt, Papal Bull, Plots & Drake’s Raids (1569–83)',
    right: 'Nonsuch, Mary’s Execution & Defeat of the Armada (1584–88)',
  },
  3: {
    left: 'Social Order, Poor Relief Laws, Navigation & Theatre (1563–76)',
    right: 'Drake’s Circumnavigation & The Roanoke Colonies (1577–90)',
  },
};

const EEE_ANCHOR_DATES = {
  1: [
    { date: '17 Nov 1558', event: 'Elizabeth Accedes; £300k Crown Debt' },
    { date: 'May 1559', event: 'Acts of Supremacy & Uniformity Passed' },
    { date: '1562–1566', event: 'Crucifix & Vestments Crises Test Church' },
    { date: 'Feb–Jul 1567', event: 'Darnley Murder & Mary Forced to Abdicate' },
    { date: 'Nov–Dec 1568', event: 'Genoese Loan Seized; York Inquiry Opens' },
    { date: 'Autumn 1569', event: 'Norfolk Catholic Marriage Plot Collapses' },
  ],
  2: [
    { date: 'Nov 1569–Jan 1570', event: 'Revolt of the Northern Earls Crushed' },
    { date: '1570–1572', event: 'Papal Bull Regnans in Excelsis & Ridolfi Plot' },
    { date: '1583–1584', event: 'Throckmorton Plot & Treaty of Joinville' },
    { date: 'Aug 1585–1587', event: 'Treaty of Nonsuch; Dudley’s Dutch Campaign' },
    { date: 'Jul 1586–Feb 1587', event: 'Babington Plot & Execution of Mary, Queen of Scots' },
    { date: 'Jul–Aug 1588', event: 'Calais Fireships & Battle of Gravelines' },
  ],
  3: [
    { date: '1563 & 1560s', event: 'Population Rise & Statute of Artificers' },
    { date: '1572 & 1576', event: 'Vagabonds Act & Act for Relief of the Poor' },
    { date: '1576', event: 'Rise of Permanent London Playhouses' },
    { date: 'Dec 1577–Sep 1580', event: 'Francis Drake’s Circumnavigation' },
    { date: '1585–Jun 1586', event: 'First Roanoke Colony Fails Under Ralph Lane' },
    { date: '1587–Aug 1590', event: 'John White Returns to Abandoned ‘CROATOAN’' },
  ],
};

let _cachedEeeLessonsMap = null;
function getEeeLessonsMap(rootDir) {
  if (_cachedEeeLessonsMap) return _cachedEeeLessonsMap;
  const raw = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'eee.json'), 'utf8'));
  _cachedEeeLessonsMap = Object.fromEntries((raw.lessons || []).map((l) => [l.id, l]));
  return _cachedEeeLessonsMap;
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
    .replace(/^(?:Q?\d+(?:\([a-z]+\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /\[(\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?)\]/gi,
    '<span style="white-space: nowrap;">[$1]</span>',
  );
}

function findQuestionByMatch(lessonData, matchSubstr, marksFilter) {
  const qs = (lessonData.exam_practice && lessonData.exam_practice.questions) || [];
  const needle = String(matchSubstr || '').toLowerCase();
  const hit = qs.find((q) => {
    const qText = `${q.question || ''} ${(q.stimulus || []).join(' ')}`.toLowerCase();
    const matchOk = qText.includes(needle);
    const marksOk = marksFilter ? Number(q.marks) === marksFilter : true;
    return matchOk && marksOk;
  });
  if (!hit) {
    throw new Error(`Could not locate question matching "${matchSubstr}" (${marksFilter || 'any'}m) in ${lessonData.id}`);
  }
  return hit;
}

function resolveBase64Asset(rootDir, relSrc) {
  const baseName = path.basename(relSrc || '');
  const candidates = [
    path.join(rootDir, 'public', 'images', baseName),
    path.join(rootDir, 'public', relSrc.replace(/^(\.\.\/)+/, '')),
    path.join(rootDir, 'units', 'eee', 'assets', baseName),
    path.join(rootDir, 'public', 'units', 'eee', 'assets', baseName),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      const b64 = fs.readFileSync(cand).toString('base64');
      return `data:${mime};base64,${b64}`;
    }
  }
  return `/images/${baseName}`;
}

function renderQrBadgeV3(url, label = 'EXAM<br>MODELS', sizeMm = 14.0) {
  const qrSvg = generateQrSvg(url);
  return `
    <div data-qr-url="${esc(url)}" style="width: ${sizeMm + 2.5}mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 1.5px;">
      <div style="width: ${sizeMm}mm; height: ${sizeMm}mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff; box-sizing: border-box;">
        ${qrSvg}
      </div>
      <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.12px; color: #000000; text-align: center; line-height: 1.12;">
        ${label}
      </div>
    </div>`;
}

function fixedLines(count) {
  return Array.from(
    { length: count },
    () => '<div class="task-line wb-ruled-line" style="height: 8.5mm; flex: none;"></div>',
  ).join('');
}

function renderClassicFooter(pageNum, booklet, totalPages = 12) {
  const leftText = 'For Edexcel GCSE History (1HI0/B4) &bull; Early Elizabethan England, 1558–88';
  const rightText = `${esc(booklet.title)} &bull; Skills-First Workbook`;
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${leftText}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${rightText}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

function renderRectoHeaderBar(badgeText, skillLabel, timingLabel) {
  return `
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 6px; flex-shrink: 0;">
      <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #000000;">
        <span style="background: #000000; color: #ffffff; padding: 1.5px 6px; border-radius: 2px; margin-right: 6px;">${badgeText}</span>
        ${skillLabel}
      </span>
      <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; text-transform: uppercase; color: #000000; white-space: nowrap;">
        ${timingLabel}
      </span>
    </div>`;
}

function renderEeeV3SkillsRecto(lesson, lessonData, rightPageNum, booklet, totalPages = 12) {
  const cfg = EEE_V3_SKILLS_CONFIGS[lesson.appLessonId];
  if (!cfg) {
    throw new Error(`Missing EEE_V3_SKILLS_CONFIGS entry for ${lesson.appLessonId}`);
  }
  const trainerUrl = `${HUB_BASE}/?view=exam-trainer&unit=eee&lesson=${lesson.appLessonId}&eq=${cfg.eqIdx || 2}`;

  // ========================================================================
  // TEMPLATE 1 (p. 5): Feature Quick-Shots + Analytical Audit Matrix + Claim
  // ========================================================================
  if (cfg.template === 'feature_audit_lab') {
    const q1a = findQuestionByMatch(lessonData, cfg.q1aStemMatch, 2);
    const q1b = findQuestionByMatch(lessonData, cfg.q1bStemMatch, 2);
    const colTemplate = cfg.auditColWidths.join(' ');

    const rowsHtml = cfg.auditRows
      .map((r, rIdx) => {
        const isLast = rIdx === cfg.auditRows.length - 1;
        const borderBottom = isLast ? 'none' : '1.0px solid #000000';
        const isFourCol = cfg.auditHeaders.length === 4;
        if (isFourCol) {
          return `
            <tr style="border-bottom: ${borderBottom};">
              <td style="padding: 4px 6px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; line-height: 1.2;">${r.label}</td>
              <td style="padding: 1px 6px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(cfg.auditLineCount)}</td>
              <td style="padding: 1px 6px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(cfg.auditLineCount)}</td>
              <td style="padding: 4px 4px; vertical-align: middle; text-align: center; font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 800; color: #000000;">&nbsp;</td>
            </tr>`;
        }
        return `
          <tr style="border-bottom: ${borderBottom};">
            <td style="padding: 4px 6px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; line-height: 1.2;">${r.label}</td>
            <td style="padding: 1px 6px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(cfg.auditLineCount)}</td>
            <td style="padding: 1px 6px 3px; vertical-align: top;">${fixedLines(cfg.auditLineCount)}</td>
          </tr>`;
      })
      .join('');

    const thHtml = cfg.auditHeaders
      .map((h, idx) => {
        const isLast = idx === cfg.auditHeaders.length - 1;
        const align = isLast && cfg.auditHeaders.length === 4 ? 'center' : 'left';
        const br = isLast ? 'none' : '1px solid #000000';
        return `<th style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; text-align: ${align}; padding: 3.5px 5px; border-right: ${br};">${h}</th>`;
      })
      .join('');

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${renderRectoHeaderBar(cfg.badgeLeft, cfg.skillLabel, cfg.timingLabel)}

      <!-- Step 1: Compact Side-by-Side Q1(a) & Q1(b) Rapid Feature Shots -->
      <div style="flex-shrink: 0; border-bottom: 1.7px solid #000000; padding-bottom: 6px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
            Step 1 &bull; Rapid Feature Shots (AO1: 1m Feature + 1m Specific Detail)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; white-space: nowrap;">Total: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div style="display: flex; flex-direction: column;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px;">
              <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase;">1(a) Feature [2 marks]</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; white-space: nowrap;">Mark: &nbsp;&nbsp; / 2</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; line-height: 1.18; color: #000000; margin-bottom: 2px; min-height: 22px;">
              ${esc(cleanStem(q1a.question))}
            </div>
            ${fixedLines(3)}
          </div>

          <div style="display: flex; flex-direction: column; border-left: 1.0px solid #000000; padding-left: 10px;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px;">
              <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase;">1(b) Feature [2 marks]</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; white-space: nowrap;">Mark: &nbsp;&nbsp; / 2</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; line-height: 1.18; color: #000000; margin-bottom: 2px; min-height: 22px;">
              ${esc(cleanStem(q1b.question))}
            </div>
            ${fixedLines(3)}
          </div>
        </div>
      </div>

      <!-- Step 2: Topic-Specific Analytical Audit Matrix -->
      <div style="flex-shrink: 0; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
            ${cfg.step2Title}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 700; color: #000000;">
            ${cfg.step2Subtitle}
          </span>
        </div>

        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <colgroup>
            ${cfg.auditColWidths.map((w) => (w === '1fr' ? '<col>' : `<col style="width: ${w};">`)).join('')}
          </colgroup>
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              ${thHtml}
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>

      <!-- Step 3: Focused Analytical Paragraph over Open 8.5mm Lines -->
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 1.7px solid #000000; padding-top: 5px;">
        <div data-v3-step1 style="display: grid; grid-template-columns: 1fr 17mm; gap: 8px; align-items: start; flex-shrink: 0; margin-bottom: 2px;">
          <div>
            <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 2px;">
              ${cfg.step3Title}
            </strong>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.26; color: #000000;">
              ${cfg.step3Prompt}
            </div>
          </div>
          ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 13.5)}
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
  }

  // ========================================================================
  // TEMPLATE 2: Q2 Explain Why — Faded Worked-Example Progression
  //   mode: 'two_models' (KT1 p.7) | 'one_model' (KT2 p.11) | 'independent' (KT3 p.9)
  // ========================================================================
  if (cfg.template === 'q2_faded_lab') {
    const q2 = findQuestionByMatch(lessonData, cfg.q2StimulusMatch, 12);
    const stim = q2.stimulus || [];

    const stemBlock = `
      <div style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 10px; align-items: start; flex-shrink: 0; margin-bottom: 6px;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 1.5px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
              Question 2 &bull; Causation Lab (AO1 + AO2)
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; white-space: nowrap;">Skill Lab</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.1pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 4px;">
            ${formatMarksNowrap(esc(cleanStem(q2.question)) + ' [12 marks]')}
          </div>
          <div style="border-top: 1.0px solid #000000; border-bottom: 1.0px solid #000000; border-left: 3.2px solid #000000; padding: 3.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.6pt; line-height: 1.26; color: #000000; background: #ffffff;">
            <strong>You may use the following in your answer:</strong>
            &bull; ${esc(stim[0] || '')} &nbsp;&nbsp;&bull;&nbsp;&nbsp; ${esc(stim[1] || '')}
            &nbsp;&nbsp;<em>(You must also use information of your own.)</em>
          </div>
        </div>
        ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
      </div>`;

    let middleHtml = '';
    let bottomHeaderHtml = '';

    if (cfg.mode === 'two_models') {
      middleHtml = `
        <div style="flex-shrink: 0; border-bottom: 1.7px solid #000000; padding-bottom: 6px; margin-bottom: 6px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
              Step 1 &bull; Analyse Two Grade-9 Model Paragraphs
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #000000;">
              ${cfg.modelCue}
            </span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 11px;">
            ${cfg.models
              .map(
                (m) => `
              <div style="border-top: 2.0px solid #000000; padding-top: 3.5px;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.2px; color: #000000; margin-bottom: 2.5px;">
                  ${m.heading}
                </div>
                <div style="font-family: 'Lora', Georgia, serif; font-size: 8.65pt; line-height: 1.32; color: #000000;">
                  ${esc(m.text)}
                </div>
              </div>`,
              )
              .join('')}
          </div>
        </div>`;

      bottomHeaderHtml = `
        <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
          <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 2px;">
            ${cfg.step2Title}
          </strong>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.24; color: #000000; margin-bottom: 4px;">
            ${cfg.step2Cue}
          </div>
          <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.1px solid #000000; margin-bottom: 4px;">
            <tr>
              <td style="width: 44%; padding: 3px 6px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; vertical-align: top;">
                ${cfg.step2PlanLeft}
                <div style="height: 7.5mm; border-bottom: 0.9px solid #000000;"></div>
              </td>
              <td style="width: 56%; padding: 3px 6px; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; vertical-align: top;">
                ${cfg.step2PlanRight}
                <div style="height: 7.5mm; border-bottom: 0.9px solid #000000;"></div>
              </td>
            </tr>
          </table>
        </div>`;
    } else if (cfg.mode === 'one_model') {
      const m = cfg.models[0];
      middleHtml = `
        <div style="flex-shrink: 0; border-bottom: 1.7px solid #000000; padding-bottom: 6px; margin-bottom: 6px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
              Step 1 &bull; Analyse One Grade-9 Model Paragraph
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #000000;">
              ${cfg.modelCue}
            </span>
          </div>
          <div style="border-top: 2.0px solid #000000; padding-top: 3px; margin-bottom: 7px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.2px; color: #000000; margin-bottom: 2px;">
              ${m.heading}
            </div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.8pt; line-height: 1.32; color: #000000;">
              ${esc(m.text)}
            </div>
          </div>

          <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 2.5px;">
            ${cfg.planTitle}
          </strong>
          <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
            <thead>
              <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
                <th style="width: 30mm; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3px 5px; border-right: 1px solid #000000;">Plan Row</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3px 6px; border-right: 1px solid #000000;">${cfg.planHeaders[0]}</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3px 6px;">${cfg.planHeaders[1]}</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1.0px solid #000000;">
                <td style="padding: 4px 5px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; line-height: 1.2;">${cfg.planRow1}</td>
                <td style="padding: 1px 6px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(2)}</td>
                <td style="padding: 1px 6px 3px; vertical-align: top;">${fixedLines(2)}</td>
              </tr>
              <tr>
                <td style="padding: 4px 5px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; line-height: 1.2;">${cfg.planRow2}</td>
                <td style="padding: 1px 6px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(2)}</td>
                <td style="padding: 1px 6px 3px; vertical-align: top;">${fixedLines(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>`;

      bottomHeaderHtml = `
        <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
          <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 2px;">
            ${cfg.step3Title}
          </strong>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.24; color: #000000;">
            ${cfg.step3Cue}
          </div>
        </div>`;
    } else {
      // mode: 'independent' (KT3 p. 9)
      middleHtml = `
        <div style="flex-shrink: 0; border-bottom: 1.7px solid #000000; padding-bottom: 7px; margin-bottom: 7px;">
          <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 3px;">
            ${cfg.step1Title}
          </strong>
          <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
            <thead>
              <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
                <th style="width: 28mm; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 5px; border-right: 1px solid #000000;">Plan Row</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 5px; border-right: 1px solid #000000;">${cfg.planHeaders[0]}</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 5px; border-right: 1px solid #000000;">${cfg.planHeaders[1]}</th>
                <th style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 5px;">${cfg.planHeaders[2]}</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1.0px solid #000000;">
                <td style="padding: 4px 5px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; line-height: 1.2;">${cfg.planRow1}</td>
                <td style="padding: 1px 5px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
                <td style="padding: 1px 5px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
                <td style="padding: 1px 5px 3px; vertical-align: top;">${fixedLines(3)}</td>
              </tr>
              <tr>
                <td style="padding: 4px 5px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; line-height: 1.2;">${cfg.planRow2}</td>
                <td style="padding: 1px 5px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
                <td style="padding: 1px 5px 3px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
                <td style="padding: 1px 5px 3px; vertical-align: top;">${fixedLines(3)}</td>
              </tr>
            </tbody>
          </table>
        </div>`;

      bottomHeaderHtml = `
        <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 2px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
              ${cfg.step2Title}
            </strong>
            <span style="display: inline-flex; align-items: center; gap: 7px; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800;">
              ${(cfg.step2Choices || [])
                .map(
                  (ch) => `<span style="display: inline-flex; align-items: center; gap: 3px;"><span style="display: inline-block; width: 9.5px; height: 9.5px; border: 1.2px solid #000000; background: #ffffff;"></span> ${ch}</span>`,
                )
                .join('')}
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.24; color: #000000;">
            ${cfg.step2Cue}
          </div>
        </div>`;
    }

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${renderRectoHeaderBar(cfg.badgeLeft, cfg.skillLabel, cfg.timingLabel)}
      ${stemBlock}
      ${middleHtml}
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${bottomHeaderHtml}
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
  }

  // ========================================================================
  // TEMPLATE 3: Q3 Weighing & Counter-Argument Lab (16m Skill — 0 SPaG)
  // ========================================================================
  if (cfg.template === 'q3_weighing_lab') {
    const q3 = findQuestionByMatch(lessonData, cfg.q3Match, 16);
    const stim = q3.stimulus || [];

    return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${renderRectoHeaderBar(cfg.badgeLeft, cfg.skillLabel, cfg.timingLabel)}

      <div style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 10px; align-items: start; flex-shrink: 0; margin-bottom: 7px;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 1.5px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
              Question 3 &bull; Evaluative Statement (16 Marks &bull; 0 SPaG)
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; white-space: nowrap;">Skill Lab</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.9pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 4px;">
            ${formatMarksNowrap(esc(cleanStem(q3.question)) + ' [16 marks]')}
          </div>
          <div style="border-top: 1.0px solid #000000; border-bottom: 1.0px solid #000000; border-left: 3.2px solid #000000; padding: 3.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.26; color: #000000; background: #ffffff;">
            <strong>You may use the following in your answer:</strong>
            &bull; ${esc(stim[0] || '')} &nbsp;&nbsp;&bull;&nbsp;&nbsp; ${esc(stim[1] || '')}
            &nbsp;&nbsp;<em>(You must also use information of your own.)</em>
          </div>
        </div>
        ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
      </div>

      <div style="flex-shrink: 0; border-bottom: 1.7px solid #000000; padding-bottom: 8px; margin-bottom: 7px;">
        <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 3.5px;">
          ${cfg.step1Title}
        </strong>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="width: 28mm; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 5px; border-right: 1px solid #000000;">Check</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">${cfg.colForHeader}</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">${cfg.colAgainstHeader}</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1.0px solid #000000;">
              <td style="padding: 4px 5px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; line-height: 1.2;">${cfg.row1Label}</td>
              <td style="padding: 1px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(4)}</td>
              <td style="padding: 1px 6px 4px; vertical-align: top;">${fixedLines(4)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 5px; vertical-align: top; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; line-height: 1.2;">${cfg.row2Label}</td>
              <td style="padding: 1px 6px 4px; vertical-align: top; border-right: 1px solid #000000;">${fixedLines(3)}</td>
              <td style="padding: 1px 6px 4px; vertical-align: top;">${fixedLines(3)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
          <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 2px;">
            ${cfg.step2Title}
          </strong>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.26; color: #000000;">
            ${cfg.step2Cue}
          </div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
  }

  // ========================================================================
  // TEMPLATE 4: Q3 Criteria & Verdict Micro-Lab (16m Level 4 — 0 SPaG)
  // ========================================================================
  const q3 = findQuestionByMatch(lessonData, cfg.q3Match, 16);
  const stim = q3.stimulus || [];

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      ${renderRectoHeaderBar(cfg.badgeLeft, cfg.skillLabel, cfg.timingLabel)}

      <div style="display: grid; grid-template-columns: 1fr 17.5mm; gap: 10px; align-items: start; flex-shrink: 0; margin-bottom: 7px;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 1.5px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
              Question 3 &bull; Sustained Judgement (16 Marks &bull; 0 SPaG)
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; white-space: nowrap;">Micro-Lab</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.85pt; font-weight: 800; line-height: 1.22; color: #000000; margin-bottom: 4px;">
            ${formatMarksNowrap(esc(cleanStem(q3.question)) + ' [16 marks]')}
          </div>
          <div style="border-top: 1.0px solid #000000; border-bottom: 1.0px solid #000000; border-left: 3.2px solid #000000; padding: 3.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.26; color: #000000; background: #ffffff;">
            <strong>You may use the following in your answer:</strong>
            &bull; ${esc(stim[0] || '')} &nbsp;&nbsp;&bull;&nbsp;&nbsp; ${esc(stim[1] || '')}
            &nbsp;&nbsp;<em>(You must also use information of your own.)</em>
          </div>
        </div>
        ${renderQrBadgeV3(trainerUrl, 'EXAM<br>MODELS', 14.0)}
      </div>

      <div style="flex-shrink: 0; border-bottom: 1.7px solid #000000; padding-bottom: 8px; margin-bottom: 7px;">
        <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 3.5px;">
          ${cfg.step1Title}
        </strong>
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1.2px solid #000000;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000; background: #ffffff;">
              <th style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">1. Criteria (How to Judge)</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px; border-right: 1px solid #000000;">${cfg.col2Header}</th>
              <th style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; text-align: left; padding: 3.5px 6px;">${cfg.col3Header}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 3px 6px 5px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.18; margin-bottom: 2px; min-height: 22px;">${cfg.criteriaHint}</div>
                ${fixedLines(4)}
              </td>
              <td style="padding: 3px 6px 5px; vertical-align: top; border-right: 1px solid #000000;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.18; margin-bottom: 2px; min-height: 22px;">State 1 decisive factor + 2 exact facts/dates.</div>
                ${fixedLines(4)}
              </td>
              <td style="padding: 3px 6px 5px; vertical-align: top;">
                <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #000000; line-height: 1.18; margin-bottom: 2px; min-height: 22px;">Name the rival limit with 1 concrete fact.</div>
                ${fixedLines(4)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div data-v3-step1 style="flex-shrink: 0; margin-bottom: 3px;">
          <strong style="display: block; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; margin-bottom: 2px;">
            ${cfg.step2Title}
          </strong>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.26; color: #000000;">
            ${cfg.step2Cue}
          </div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderLessonSpread(lesson, leftPageNum, rightPageNum, booklet, lessonsMap, totalPages = 12) {
  const isWorkedPage4 = booklet.keyTopicNum === 1 && leftPageNum === 4;
  const lessonData = lessonsMap[lesson.appLessonId];
  if (!lessonData) throw new Error(`Missing lesson data in data/eee.json for ${lesson.appLessonId}`);

  const versoHtml = renderGcseOpenVerso({
    unitId: 'eee',
    lessonId: lesson.slug,
    pageNum: leftPageNum,
    totalPages,
    code: lesson.code,
    inquiryQuestion: lesson.enquiryQuestion,
    subTitle: lesson.title,
    textbookPages: String(lesson.textbookSpread || '').replace(/^Textbook\s+/i, ''),
    hubUrl: lesson.qrUrl,
    stages: lesson.stages,
    spineMode: lesson.spineMode,
    vocabBank: lesson.vocabBank,
    workedCue: isWorkedPage4 ? '17 Nov 1558' : '',
    workedNote: isWorkedPage4
      ? 'Mary I died &rarr; Elizabeth (25) inh. &pound;300k debt, Calais lost &amp; French/Catholic threat'
      : '',
    footerHtml: renderClassicFooter(leftPageNum, booklet, totalPages),
  });

  const rectoHtml = renderEeeV3SkillsRecto(lesson, lessonData, rightPageNum, booklet, totalPages);
  return versoHtml + '\n' + rectoHtml;
}

function renderCentrefoldTimeline(booklet, leftPageNum = 2, rightPageNum = 3, totalPages = 12) {
  const cf = booklet.centrefold;
  const titles = CENTREFOLD_TITLES[booklet.keyTopicNum] || {
    left: `Key Topic ${booklet.keyTopicNum} Chronological Spine (Part 1)`,
    right: `Key Topic ${booklet.keyTopicNum} Chronological Spine (Part 2)`,
  };
  const timelineQrSvg = generateQrSvg(cf.qrUrl);
  const leftNodes = cf.nodes.slice(0, 4);
  const rightNodes = cf.nodes.slice(4, 8);

  const renderNodes = (nodes) =>
    nodes
      .map(
        (n) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; color: #000000; text-transform: uppercase; letter-spacing: 0.15px; line-height: 1.15;">
              &#9666; Causes &amp; Key Details
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 10px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5.5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5.5px; border-radius: 10px; font-size: 6.7pt; font-weight: 900;">${n.num}. ${n.date}</span>
              <span style="color: #ffffff;">${n.title}</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; color: #000000; text-transform: uppercase; letter-spacing: 0.15px; line-height: 1.15;">
              Direct Consequences &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

  return `
  <!-- PAGE ${leftPageNum} (LEFT / VERSO): REVISION TIMELINE SPINE (PART 1) -->
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.35px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px; white-space: nowrap;">
            Revision Timeline Spine &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000; text-align: right;">
            Key Topic ${booklet.keyTopicNum} Master Timeline (${booklet.dateRange})
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; color: #000000; margin: 1px 0 2.5px 0; font-weight: 900; line-height: 1.15;">
          ${titles.left}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.3pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. ${leftPageNum}–${rightPageNum}):</strong> At the end of each lesson, branch out each milestone across the open page (Causes, Individuals &amp; Key Details to the left &bull; Direct Consequences &amp; Significance to the right).
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 8px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 18px; bottom: 18px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(leftNodes)}
      </div>

      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 2px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Specification Spine Continues on Page ${rightPageNum} &#10132;
        </span>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <!-- PAGE ${rightPageNum} (RIGHT / RECTO): REVISION TIMELINE SPINE (PART 2) -->
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 5px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.35px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Revision Timeline Spine &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Interactive Timeline QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; color: #000000; margin: 1px 0 2.5px 0; font-weight: 900; line-height: 1.15;">
            ${titles.right}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.3pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Use your completed mind-map branches across pp. ${leftPageNum}–${rightPageNum} to rehearse causal chains and key dates across Key Topic ${booklet.keyTopicNum}.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 13.5mm; height: 13.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">
            ${timelineQrSvg}
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 5.0pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Timeline Hub</span>
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 8px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 18px; bottom: 18px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(rightNodes)}
      </div>

      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 2px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Key Topic ${booklet.keyTopicNum} Chronological Spine Complete &#10132;
        </span>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function buildEeeGoldenBookletHtml(booklet) {
  const rootDir = path.resolve(__dirname, '../..');
  const totalPages = 12;
  const lessonsMap = getEeeLessonsMap(rootDir);
  const coverSrc = resolveBase64Asset(rootDir, booklet.cover.src);
  const cleanCoverTitle = booklet.title.replace(/^Key Topic \d+:\s*/i, '');

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Early Elizabethan England (${booklet.dateRange}) — Key Topic ${booklet.keyTopicNum} Skills-First Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    @page {
      size: A4 portrait;
      margin: 0;
    }
    body {
      font-family: 'Georgia', 'Garamond', serif;
      font-size: 8.8pt;
      line-height: 1.3;
      color: #000000;
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body { padding: 18px 0; }
      .page {
        background: #ffffff;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
        margin: 0 auto 20px auto !important;
      }
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .page {
        margin: 0 !important;
        box-shadow: none !important;
        page-break-after: always;
        break-after: page;
      }
      .page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    .page {
      width: 210mm;
      height: 297mm;
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      background: #ffffff;
    }
    .verso-page {
      padding: 7mm 9mm 7mm 6mm !important;
    }
    .recto-page {
      padding: 7mm 6mm 7mm 9mm !important;
    }
    .page-body-full {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .archival-image { object-fit: contain !important; }
    svg g { opacity: 1 !important; }
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    .page-footer-strip {
      border-top: 1.2px solid #000000;
      padding-top: 2px;
      margin-top: 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-page-num { font-weight: 900; white-space: nowrap; }
    .footer-quip { font-weight: 600; color: #000000; }
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]):not([data-department-name="History Department"]) .school-brand-target {
      display: inline-block;
      font-size: 0 !important;
    }
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]):not([data-department-name="History Department"]) .school-brand-target::after {
      content: attr(data-department-name);
      font-size: 10.8pt !important;
      letter-spacing: 1.8px;
    }
    ${getGcseBackCoverCss()}
  </style>
</head>
<body>
`;

const {
  getCanonicalGCSESpec,
} = require('./get_canonical_spec.cjs');

const EEE_COVER_EDITORIAL = {
  1: {
    credit: 'Queen Elizabeth I (‘The Coronation Portrait’), 1559 (c. 1600 copy) &bull; NPG 2607',
    overviewTitle: 'Accession, Faith &amp; Rival Claims',
    p1: 'Crowned at twenty-five in January 1559, Elizabeth inherited a bankrupt Treasury, religious division, and foreign threats from Catholic France and Scotland.',
    p2: 'This Key Topic traces how her 1559 Religious Settlement aimed for a Protestant ‘middle way’, how Puritans and Catholics challenged it, and why Mary, Queen of Scots’ arrival trapped England.',
  },
  2: {
    credit: 'The Armada Portrait, attributed to George Gower, c. 1588 &bull; Woburn Abbey',
    overviewTitle: 'Plots, Rivalry &amp; the Armada',
    p1: 'Between 1569 and 1587, Catholic rebellions and plots—from the Northern Earls to Ridolfi, Throckmorton, and Babington—tested Elizabeth’s survival and pushed Mary Stuart to execution.',
    p2: 'Meanwhile, religious tension, New World privateering, and English intervention in the Netherlands drew England and Philip II’s Spain into open war, culminating in the 1588 Armada.',
  },
  3: {
    credit: '‘A cheife Herowan’ at Roanoke, John White watercolour, 1585 &bull; British Museum',
    overviewTitle: 'Society, Poverty &amp; Exploration',
    p1: 'Elizabethan society balanced strict Tudor hierarchy with rapid cultural change—expanding grammar schools and permanent London playhouses while poverty and vagabondage grew sharply.',
    p2: 'New ships and navigation drove oceanic trade and Drake’s 1577–80 circumnavigation, inspiring Sir Walter Raleigh’s ill-fated 1585 and 1587 colonies at Roanoke, Virginia.',
  },
};

function renderEeeThreeZoneCover(booklet, coverSrc, totalPages = 12) {
  const ed = EEE_COVER_EDITORIAL[booklet.keyTopicNum] || EEE_COVER_EDITORIAL[1];
  const cleanCoverTitle = booklet.title.replace(/^Key Topic \d+:\s*/i, '');
  const spec = getCanonicalGCSESpec('eee', booklet.keyTopicNum);
  const subtopics = (spec && spec.subtopics) || [];
  const isPortrait = booklet.keyTopicNum === 1 || booklet.keyTopicNum === 3;
  const imgMaxW = isPortrait ? '56mm' : '82mm';
  const imgColW = isPortrait ? '64mm' : '88mm';

  const specRowsHtml = subtopics
    .map((sub, sIdx) => {
      const cleanSubTitle = String(sub.title || '').replace(/^\d+[\.\s]+/, '').trim();
      const headerRow = `
        <tr style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; color: #0f284e;">
            ${booklet.keyTopicNum}.${sIdx + 1} &bull; ${esc(cleanSubTitle)}
          </td>
        </tr>`;
      const itemRows = (sub.items || [])
        .map(
          (item) => `
        <tr style="border-bottom: 0.8px solid #e2e8f0; background: #ffffff;">
          <td style="padding: 4.5px 9px; font-family: 'Inter', sans-serif; font-size: 8.6pt; line-height: 1.24; color: #0f172a; border-right: 1px solid #cbd5e1;">
            ${item}
          </td>
          <td style="width: 16mm; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1; padding: 2px;">
            <span style="display: inline-block; width: 13px; height: 13px; border: 1.3px solid #0f284e; border-radius: 2px; background: #ffffff;"></span>
          </td>
          <td style="width: 16mm; text-align: center; vertical-align: middle; padding: 2px;">
            <span style="display: inline-block; width: 13px; height: 13px; border: 1.3px solid #0f284e; border-radius: 2px; background: #ffffff;"></span>
          </td>
        </tr>`,
        )
        .join('');
      return headerRow + itemRows;
    })
    .join('');

  return `
  <!-- ====================================================================
       PAGE 1: PRACTICAL CLASSROOM FRONT COVER (SPEC CHECKLIST + ZERO SOURCE QUESTIONS)
       ==================================================================== -->
  <div class="page page-container recto-page" id="page-1" style="padding: 7mm 7mm 6mm 9mm !important; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 4.5px;">

      <!-- 1. Clean Top Brand Rule -->
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.8px solid #0f284e; padding-bottom: 2px; flex-shrink: 0;" data-department-name="The History Department">
        <div style="font-family: 'Inter', sans-serif; display: flex; align-items: baseline; gap: 6px;">
          <span class="school-brand-target" style="font-size: 9.0pt; font-weight: 900; letter-spacing: 1.4px; text-transform: uppercase; color: #0f284e;">The History Department</span>
          <span style="color: #94a3b8; font-weight: 700;">&bull;</span>
          <span style="font-size: 8.2pt; font-weight: 800; letter-spacing: 1.0px; text-transform: uppercase; color: #334155;">HistoryStep</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 800; letter-spacing: 0.25px; text-transform: uppercase; color: #0f172a; white-space: nowrap;">
          For Edexcel GCSE (1HI0/B4) &bull; Paper 2B: British Depth Study
        </span>
      </div>

      <!-- 2. Pupil Name / Class / Teacher Underlines -->
      <div style="display: grid; grid-template-columns: 2.1fr 1fr 1.3fr; gap: 14px; font-family: 'Inter', sans-serif; font-size: 7.9pt; padding: 2px 0 3px; border-bottom: 1px solid #cbd5e1; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Name:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Class:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <strong style="text-transform: uppercase; color: #0f172a; font-weight: 900;">Teacher:</strong>
          <div style="flex: 1; border-bottom: 1px solid #0f172a; height: 12px;"></div>
        </div>
      </div>

      <!-- 3. Airy Title Block (No Dark Box) -->
      <div style="text-align: center; padding: 3px 0 2px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; letter-spacing: 0.9px; text-transform: uppercase; color: #991b1b; margin-bottom: 2px;">
          Key Topic ${booklet.keyTopicNum} &bull; ${esc(booklet.dateRange)} &bull; 12-Page Skills-First Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 19.5pt; font-weight: 900; line-height: 1.08; color: #0f172a; margin: 0;">
          Key Topic ${booklet.keyTopicNum}: ${esc(cleanCoverTitle)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9.0pt; font-style: italic; color: #334155; margin-top: 2px;">
          ${esc(booklet.subtitle)}
        </div>
      </div>

      <!-- 4. Snug Uncropped Artwork (Zero Black Bars) + Plain Overview (Zero Source Questions) -->
      <div style="display: grid; grid-template-columns: ${imgColW} 1fr; gap: 12px; align-items: center; border-top: 1.4px solid #0f284e; border-bottom: 1.4px solid #0f284e; padding: 6px 0; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <div style="display: inline-flex; padding: 1.5mm; border: 1px solid #cbd5e1; background: #ffffff;">
            <img src="${coverSrc}" alt="${esc(booklet.cover.alt)}" class="archival-image" style="width: auto; height: auto; max-width: ${imgMaxW}; max-height: 62mm; object-fit: contain; border: 0.8px solid #0f172a; display: block;" />
          </div>
          <div style="margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #475569; text-align: center; line-height: 1.18;">
            ${ed.credit}
          </div>
        </div>

        <div style="display: flex; flex-direction: column; justify-content: center; gap: 5px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e;">British Depth Study Overview</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; border: 0.8px solid #cbd5e1; padding: 0.5px 5px; border-radius: 2px;">${esc(booklet.dateRange)}</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.0pt; font-weight: 900; color: #0f172a; line-height: 1.15;">
            ${ed.overviewTitle}
          </div>
          <p style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.38; color: #0f172a; margin: 0;">
            ${ed.p1}
          </p>
          <p style="font-family: 'Lora', Georgia, serif; font-size: 9.7pt; line-height: 1.38; color: #0f172a; margin: 0;">
            ${ed.p2}
          </p>
        </div>
      </div>

      <!-- 5. Paper 2B Exam Guide Strip (32 Marks • 55 Mins • Zero SPaG) -->
      <div style="flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; padding: 2.5px 8px; display: flex; justify-content: space-between;">
          <span>Paper 2B Exam Guide &bull; 32 Marks &bull; 55 Mins &bull; Zero SPaG</span>
          <span>For Edexcel 1HI0/B4</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); border: 1.1px solid #0f284e; border-top: none; background: #ffffff;">
          <div style="padding: 4px 7px; border-right: 1px solid #cbd5e1; border-top: 2.5px solid #0284c7;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.8pt; color: #0f172a; text-transform: uppercase;">Q1(a)/(b) &bull; Features</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #0369a1;">4m &bull; 5m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #334155; line-height: 1.2;">Two 2m features: valid feature (1m) + specific detail (1m).</div>
          </div>
          <div style="padding: 4px 7px; border-right: 1px solid #cbd5e1; border-top: 2.5px solid #0f766e;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.8pt; color: #0f172a; text-transform: uppercase;">Q2 &bull; Explain Why</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #0f766e;">12m &bull; 15m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #334155; line-height: 1.2;">3 linked causal paragraphs + own knowledge beyond bullets.</div>
          </div>
          <div style="padding: 4px 7px; border-top: 2.5px solid #b91c1c;">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; font-family: 'Inter', sans-serif;">
              <strong style="font-size: 7.8pt; color: #0f172a; text-transform: uppercase;">Q3 / Q4 &bull; Agree?</strong>
              <span style="font-size: 7.5pt; font-weight: 900; color: #b91c1c;">16m &bull; 25m</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; color: #334155; line-height: 1.2;">Pick Q3 or Q4. Weigh both sides + criteria-led verdict.</div>
          </div>
        </div>
      </div>

      <!-- 6. Verbatim Edexcel 1HI0/B4 Specification Checklist -->
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f172a; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; padding: 3.5px 9px; display: grid; grid-template-columns: 1fr 16mm 16mm; align-items: center;">
          <span>Topic Checklist &bull; Verbatim Edexcel 1HI0/B4 Specification (Key Topic ${booklet.keyTopicNum})</span>
          <span style="text-align: center;">Learnt</span>
          <span style="text-align: center;">Revised</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; border: 1.3px solid #0f172a; border-top: none; flex: 1;">
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, booklet, totalPages)}
    </div>
  </div>`;
}

  // PAGE 1: Light, Photocopier-Safe 3-Zone Editorial Cover
  html += renderEeeThreeZoneCover(booklet, coverSrc, totalPages);

  // Pages 2–3: Open Center-Spine Revision Timeline Canvas
  html += renderCentrefoldTimeline(booklet, 2, 3, totalPages);

  // Pages 4–5, 6–7, 8–9, 10–11: Lessons 1–4 (Left Notes + Right Skills-First Lab)
  html += renderLessonSpread(booklet.lessons[0], 4, 5, booklet, lessonsMap, totalPages);
  html += renderLessonSpread(booklet.lessons[1], 6, 7, booklet, lessonsMap, totalPages);
  html += renderLessonSpread(booklet.lessons[2], 8, 9, booklet, lessonsMap, totalPages);
  html += renderLessonSpread(booklet.lessons[3], 10, 11, booklet, lessonsMap, totalPages);

  // PAGE 12: Outside Editorial Back Cover (`edexcel_p2_b4` Q1/Q2/Q3-Q4 preset)
  const backCoverLessons = booklet.lessons.map((l, idx) => ({
    ...l,
    id: l.appLessonId,
    pages: `pp. ${4 + idx * 2}–${5 + idx * 2}`,
    subTitle: String(l.title || '').replace(/–/g, '\u2060–\u2060'),
  }));

  html += renderGcseEditorialBackCover({
    unitId: 'eee',
    examCode: 'Edexcel 1HI0/B4',
    keyTopicNum: booklet.keyTopicNum,
    title: String(booklet.title || '').replace(/–/g, '\u2060–\u2060'),
    marginBox: false,
    lessons: backCoverLessons,
    anchorDates: EEE_ANCHOR_DATES[booklet.keyTopicNum] || [],
    examGuideKey: 'edexcel_p2_b4',
    totalPages,
    footerHtml: renderClassicFooter(totalPages, booklet, totalPages),
  });

  html += `
  <script>
    ${getGcseOpenVersoScript()}
    ${getGcseBackCoverCustomizerScript()}
  </script>
</body>
</html>
`;

  return html;
}

async function compileAndVerifyEeeBooklet(ktId, booklet) {
  const rootDir = path.resolve(__dirname, '../..');
  const html = buildEeeGoldenBookletHtml(booklet);

  const publicHtml = path.join(rootDir, 'public', 'units', 'eee', `pupil_workbook_${ktId}.html`);
  const unitHtml = path.join(rootDir, 'units', 'eee', `pupil_workbook_${ktId}.html`);
  const publicLegacyHtml = path.join(rootDir, 'public', 'units', 'eee', `workbook_${ktId}.html`);
  const unitLegacyHtml = path.join(rootDir, 'units', 'eee', `workbook_${ktId}.html`);
  fs.mkdirSync(path.dirname(publicHtml), { recursive: true });
  fs.mkdirSync(path.dirname(unitHtml), { recursive: true });
  fs.writeFileSync(publicHtml, html, 'utf8');
  fs.writeFileSync(unitHtml, html, 'utf8');
  fs.writeFileSync(publicLegacyHtml, html, 'utf8');
  fs.writeFileSync(unitLegacyHtml, html, 'utf8');

  const pdfPath = path.join(rootDir, 'public', 'pdfs', `eee_pupil_workbook_${ktId}.pdf`);
  const unitPdfMirror = path.join(rootDir, 'public', 'units', 'eee', `workbook_${ktId}.pdf`);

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

  const expectedPages = 12;

  try {
    const page = await browser.newPage();
    await page.goto('file:///' + publicHtml.replace(/\\/g, '/'), {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });
    await page.evaluateHandle('document.fonts.ready');

    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') {
        window.autoFillWritingLines();
      }
    });

    // Zero-Truncation DOM Gate across every page & element
    const truncations = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('.page').forEach((pg, idx) => {
        pg.querySelectorAll('*').forEach((el) => {
          const cs = getComputedStyle(el);
          const text = (el.innerText || '').trim().replace(/\s+/g, ' ');
          if (!text) return;
          if (
            (cs.textOverflow === 'ellipsis' || cs.overflowX === 'hidden' || cs.whiteSpace === 'nowrap') &&
            el.scrollWidth > el.clientWidth + 1
          ) {
            out.push({
              page: idx + 1,
              type: 'H-TRUNC',
              tag: el.tagName,
              clientW: el.clientWidth,
              scrollW: el.scrollWidth,
              text: text.slice(0, 120),
            });
          }
          if (
            (cs.overflowY === 'hidden' || cs.overflow === 'hidden') &&
            !el.classList.contains('page') &&
            el.scrollHeight > el.clientHeight + 2
          ) {
            out.push({
              page: idx + 1,
              type: 'V-TRUNC',
              tag: el.tagName,
              clientH: el.clientHeight,
              scrollH: el.scrollHeight,
              text: text.slice(0, 120),
            });
          }
        });
      });
      return out;
    });

    if (truncations.length > 0) {
      throw new Error(
        `[Zero-Truncation Gate Failed] ${ktId} has ${truncations.length} truncated element(s): ${JSON.stringify(truncations, null, 2)}`,
      );
    }

    // Strict DOM overflow gate
    const checkOverflowsScript = path.join(rootDir, 'scripts', 'check_overflows.cjs');
    execSync(`node "${checkOverflowsScript}" "${publicHtml}" --strict`, { stdio: 'inherit' });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });
  } finally {
    await browser.close();
  }

  // Skia PDF physical page count gate (strictly 12 pages)
  const pdfParse = require('pdf-parse');
  const pdfBuf = fs.readFileSync(pdfPath);
  const parsed = await pdfParse(pdfBuf);
  if (parsed.numpages !== expectedPages) {
    throw new Error(
      `[Skia Spillover Gate Failed] ${ktId} compiled to ${parsed.numpages} physical pages (expected strictly ${expectedPages})!`,
    );
  }

  fs.copyFileSync(pdfPath, unitPdfMirror);
  const lowerMirror = path.join(rootDir, 'public', 'units', 'eee', `pupil_workbook_${ktId.toLowerCase()}.pdf`);
  if (fs.existsSync(path.dirname(lowerMirror))) {
    fs.copyFileSync(pdfPath, lowerMirror);
  }
  console.log(
    `✅ [EEE ${ktId}] Compiled & Verified: ${expectedPages}/${expectedPages} Skia pages, 0 truncations, 0px overflow -> ${pdfPath}`,
  );
  return { publicHtml, pdfPath };
}

module.exports = {
  buildEeeGoldenBookletHtml,
  compileAndVerifyEeeBooklet,
  EEE_ANCHOR_DATES,
};
