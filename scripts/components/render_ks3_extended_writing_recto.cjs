/**
 * scripts/components/render_ks3_extended_writing_recto.cjs
 *
 * Shared Gold-Standard KS3 Extended Writing Page (`P+3` Right Recto).
 * Enforces the KS3 Print vs App Pedagogical Split:
 *   - IN PRINT: Enquiry Question Stem (.recto-task-stem), 1-line content-neutral
 *     Analytical Connectives matched to the essay type, a continuous 26mm left
 *     Para/Plan margin over uniform 8.5mm borderless writing lines, and a compact
 *     Self-Check strip. Strictly ZERO Word Banks, Structure Strips, or Stimulus
 *     giveaways in black print (those stay interactive inside the Digital App for
 *     whiteboard projection and independent home support).
 */

const {
  getKs3MuseumExhibitForLesson,
  getKs3MuseumFieldFindStripCss,
  renderKs3MuseumFieldFindStrip,
} = require('./render_ks3_museum_workbook.cjs');

function esc(s) {
  return String(s || '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|rarr|#\d+|pound);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ESSAY_CONNECTIVE_SETS = {
  how_far_agree:
    'There is strong evidence to agree that... because... &bull; However, a powerful counter-argument is... &bull; Weighing both sides, ... was more decisive because... &bull; Overall, I agree / disagree because...',
  narrative_account:
    'At first, events began when... &bull; This triggered a sharp turning point because... &bull; As a consequence, tensions escalated when... &bull; Ultimately, this resulted in...',
  explain_why:
    'One key reason was... because... &bull; This mattered because it led directly to... &bull; Furthermore, a second decisive driver was... &bull; Consequently, ...',
  default:
    'One decisive point is... because... &bull; Evidence from my notes shows... &bull; This meant that... &bull; Overall, ...',
};

function selectKs3EssayConnectives(questionText, taskType = '') {
  const q = String(questionText || '');
  if (
    taskType === 'evaluative_essay' ||
    /how far do you agree|to what extent|more decisive|main reason|was .* the main/i.test(q)
  ) {
    return ESSAY_CONNECTIVE_SETS.how_far_agree;
  }
  if (
    taskType === 'narrative_account' ||
    /narrative account|trace how|how did .* escalate|how did .* lead to/i.test(q)
  ) {
    return ESSAY_CONNECTIVE_SETS.narrative_account;
  }
  if (/^explain why|why did|what caused/i.test(q)) {
    return ESSAY_CONNECTIVE_SETS.explain_why;
  }
  return ESSAY_CONNECTIVE_SETS.default;
}

function getKs3ExtendedWritingRectoCss() {
  return `
    /* === SHARED KS3 CLEAN EXTENDED WRITING RECTO (ZERO PRINT GIVEAWAYS) === */
    .kew-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .kew-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      border-bottom: 2px solid #000000;
      padding-bottom: 4px;
      margin-bottom: 5px;
    }
    .kew-kicker {
      font-size: 7.2pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: #000000;
    }
    .kew-stem {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 10.8pt;
      font-weight: 900;
      line-height: 1.22;
      margin-top: 2px;
      color: #000000;
    }
    .kew-pill {
      border: 1.2px solid #000000;
      padding: 2.5px 7px;
      font-size: 7.0pt;
      font-weight: 800;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
      color: #000000;
    }
    .kew-connectives {
      border: 1.2px solid #000000;
      border-left: 3.5px solid #000000;
      padding: 4px 8px;
      margin-bottom: 4px;
      font-size: 7.2pt;
      line-height: 1.32;
      color: #000000;
    }
    .kew-col-legend {
      display: flex;
      border-bottom: 1.2px solid #000000;
      font-size: 6.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.25px;
      color: #000000;
    }
    .kew-col-margin-hdr {
      width: 26mm;
      flex-shrink: 0;
      padding: 2px 4px 2px 0;
      border-right: 1.3px solid #000000;
    }
    .kew-col-body-hdr {
      flex: 1;
      padding: 2px 0 2px 7px;
    }
    .kew-ruled-stack {
      position: relative;
      display: flex;
      flex-direction: column;
    }
    .kew-margin-rule {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 26mm;
      width: 1.3px;
      background: #000000;
    }
    .kew-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      border-bottom: 0.85px solid #000000;
    }
    .kew-selfcheck {
      border-top: 1px solid #000000;
      padding: 3px 0 2px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.0pt;
      font-weight: 800;
      color: #000000;
    }
    ${getKs3MuseumFieldFindStripCss()}
  `;
}

function renderKs3ExtendedWritingRecto({
  pageNum,
  totalPages,
  lessonNum,
  unitId = '',
  lessonIndex = null,
  museumExhibit = null,
  includeMuseumFieldFind = false,
  tariff = 'Extended Disciplinary Writing • KS3',
  question = '',
  notesPages = '',
  labPage = null,
  taskType = '',
  lineCount = null,
  footerQuip = null,
  renderFooterStrip = null,
  hubBase = 'https://historystep.co.uk',
}) {
  const connectives = selectKs3EssayConnectives(question, taskType);
  const resolvedLessonIdx =
    typeof lessonIndex === 'number' && Number.isInteger(lessonIndex)
      ? lessonIndex
      : Math.max(0, (Number(lessonNum) || 1) - 1);
  const resolvedExhibit = includeMuseumFieldFind
    ? museumExhibit || (unitId ? getKs3MuseumExhibitForLesson(unitId, resolvedLessonIdx) : null)
    : null;
  const fieldFindHtml = resolvedExhibit
    ? renderKs3MuseumFieldFindStrip({
        unitId: unitId || resolvedExhibit.unitId || '',
        lessonIndex: resolvedLessonIdx,
        exhibit: resolvedExhibit,
        hubBase,
      })
    : '';
  const qLen = String(question || '').trim().length;
  const promptLen = String(resolvedExhibit?.mysteryPrompt || '').trim().length;
  const baseAutoLines = qLen <= 88 ? 29 : qLen <= 250 ? 28 : 27;
  const trimForFind = promptLen > 165 ? 6 : 5;
  const autoLines = fieldFindHtml ? Math.max(18, baseAutoLines - trimForFind) : baseAutoLines;
  const rows = typeof lineCount === 'number' ? lineCount : autoLines;
  const pillLabel = notesPages && labPage
    ? `Use ${notesPages} &amp; Lab p. ${labPage}`
    : labPage
      ? `Use Facing Notes &amp; p. ${labPage}`
      : '26mm Margin &bull; 8.5mm Lines';

  const linesHtml = Array.from({ length: rows })
    .map(() => `<div class="kew-line wb-ruled-line ruled-line"></div>`)
    .join('');

  const defaultFooter = (p, q, t) =>
    `<div class="page-footer-strip"><span class="footer-page-num">Page ${p} of ${t}</span><span class="footer-quip">${esc(q)}</span></div>`;
  const footerFn = typeof renderFooterStrip === 'function' ? renderFooterStrip : defaultFooter;
  const quipText =
    footerQuip ||
    `Enquiry ${lessonNum} Extended Writing • Pull precise dates and evidence from your Cornell Notes and Thinking Lab.`;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}" data-ks3-writing-layout="clean-recto-v1">
    <div class="kew-body page-body-full">
      <div>
        <div class="kew-header">
          <div style="flex: 1; min-width: 0;">
            <div class="kew-kicker">Enquiry ${lessonNum} &bull; ${esc(tariff)}</div>
            <div class="kew-stem recto-task-stem">${esc(question)}</div>
          </div>
          <div class="kew-pill">${pillLabel}</div>
        </div>

        <div class="kew-connectives">
          <strong>Analytical Connectives:</strong> ${connectives}
        </div>

        <div class="kew-col-legend">
          <div class="kew-col-margin-hdr">Para / Plan</div>
          <div class="kew-col-body-hdr">Extended Disciplinary Response &bull; Argument, Evidence From Notes &amp; Judgement</div>
        </div>
        <div class="kew-ruled-stack">
          <div class="kew-margin-rule"></div>
          ${linesHtml}
        </div>
        ${fieldFindHtml}
      </div>

      <div>
        <div class="kew-selfcheck"${fieldFindHtml ? ' style="border-top: none; padding-top: 2px;"' : ''}>
          <span>Self-Check: &#9744; Clear Opening Point</span>
          <span>&#9744; Precise Dates &amp; Evidence From Notes</span>
          <span>&#9744; Causal Link &amp; Clear Judgement</span>
        </div>
        ${footerFn(pageNum, quipText, totalPages)}
      </div>
    </div>
  </div>`;
}

module.exports = {
  getKs3ExtendedWritingRectoCss,
  selectKs3EssayConnectives,
  renderKs3ExtendedWritingRecto,
};
