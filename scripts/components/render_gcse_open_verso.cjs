/**
 * scripts/components/render_gcse_open_verso.cjs
 *
 * Shared All-5-at-Top Open Exercise-Book Verso Canvas for GCSE Pupil Workbooks.
 * Modeled directly on the proven Dec 2026 Richard & John / Western Front layout:
 *  - Pure #000000 monochrome interior
 *  - Compact top header + optional Textbook page pill + Playfair Inquiry Question + QR Hub
 *  - Narrative Questions 1-5 grouped cleanly in one compact top panel
 *  - Uninterrupted open 8.5mm ruled writing canvas with 16mm vertical left cue margin
 *  - Optional Lesson 1 Stage 1 worked Cornell shorthand inside Row 1
 *  - Bottom 10-term shuffled specification vocabulary tick strip (5x2 grid)
 */

const { renderVersoLessonQr } = require('./render_standard_cover.cjs');

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getGcseOpenVersoScript() {
  return `
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(2, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.0pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.8pt; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' +
                workedNote +
                '</span></div>'
            );
          } else {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box;"></div>'
            );
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  `;
}

function renderGcseOpenVerso({
  unitId,
  lessonId,
  pageNum,
  totalPages = 16,
  code = 'KT1.1',
  inquiryQuestion = '',
  subTitle = '',
  textbookPages = '',
  hubUrl = '',
  stages = [],
  spineMode = 'chronological',
  vocabBank = [],
  workedCue = '',
  workedNote = '',
  footerHtml = '',
  pageClass = 'page page-container verso-page interior-monochrome',
  pageStyle = '',
}) {
  const isThematic = spineMode === 'thematic';
  const resolvedHubUrl =
    hubUrl || `https://historystep.co.uk/?view=lessons&unit=${unitId}${lessonId ? `&lesson=${lessonId}` : ''}`;

  const roadmapRowsHtml = (stages || [])
    .slice(0, 5)
    .map((st, idx, arr) => {
      const stepNum = st.step || idx + 1;
      const pillText = isThematic ? st.theme || st.date || st.dates || '' : st.date || st.dates || st.theme || '';
      const qText = st.questionHeading || st.question || '';
      return `
        <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.22; border-bottom: ${idx < arr.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${idx < arr.length - 1 ? '1.8px' : '0'};">
          <span style="font-weight: 900; font-size: 7.5pt; min-width: 18px; color: #000000;">Q${stepNum}.</span>
          <span style="font-weight: 800; font-size: 7.2pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(pillText)}</span>
          <span style="font-weight: 700; color: #000000; flex: 1;">${esc(qText)}</span>
        </div>`;
    })
    .join('\n');

  const workedAttr =
    workedNote
      ? `data-worked-cue="${esc(workedCue || 'Q1.')}" data-worked-note="${esc(workedNote)}"`
      : '';

  const vocabItemsHtml = (vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 4px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; color: #000000; line-height: 1.22;">
          <span style="display: inline-block; width: 10px; height: 10px; border: 1.2px solid #000000; border-radius: 1.2px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  const tbBadge = textbookPages
    ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">Textbook ${esc(textbookPages)}</span>`
    : '';

  return `
  <div class="${pageClass}" id="page-${pageNum}"${pageStyle ? ` style="${pageStyle}"` : ''}>
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${esc(code)} &bull; Start Here
            </span>
            ${tbBadge}
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.0pt; color: #000000; margin: 0 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${esc(inquiryQuestion)}
          </h2>
          ${subTitle ? `<div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 600; color: #000000; line-height: 1.16;">${esc(subTitle)}</div>` : ''}
        </div>
        ${renderVersoLessonQr({
          unitId,
          lessonId,
          hubUrl: resolvedHubUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.0,
        })}
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span style="color: #ffffff;">Narrative Questions 1&ndash;5</span>
          <span style="color: #ffffff;">Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 3.5px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span style="color: #ffffff;">Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span style="color: #ffffff;">${Math.min(10, (vocabBank || []).length)} Core Terms</span>
        </div>
        <div style="padding: 4px 7px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px 8px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${footerHtml}
    </div>
  </div>`;
}

module.exports = {
  renderGcseOpenVerso,
  getGcseOpenVersoScript,
};
