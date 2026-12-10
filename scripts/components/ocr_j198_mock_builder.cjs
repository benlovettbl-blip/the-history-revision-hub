/**
 * scripts/components/ocr_j198_mock_builder.cjs
 *
 * Shared OCR GCSE (9–1) Ancient History (J198) Standalone Mock Paper &
 * Separate Teacher Mark Scheme Compiler.
 *
 * Strictly adheres to:
 *  - OCR Period Study (J198/01 Sec A, J198/02 Sec A): 65 Marks (60 + 5 SPaG), 65 mins, Q1-Q5*
 *  - OCR Depth Study (J198/01 Sec D, J198/02 Sec C): 45 Marks (0 SPaG), 45 mins, Q16-Q20* / Q11-Q15*
 *  - Zero awarding-body trade dress / barcodes / registration marks
 *  - Non-endorsement footer ("The History Revision Hub • Independent Practice Paper • Not endorsed by OCR")
 *  - Green-Quoted Level-5 WAGOLLs (<mark class="ocr-quote-green">) in Teacher Mark Schemes ONLY
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..', '..');
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function allowInlineTags(text) {
  return esc(text)
    .replace(/&lt;(em|strong)&gt;/gi, '<$1>')
    .replace(/&lt;\/(em|strong)&gt;/gi, '</$1>')
    .replace(/&lt;mark class=&quot;ocr-quote-green&quot;&gt;/gi, '<mark class="ocr-quote-green">')
    .replace(/&lt;\/mark&gt;/gi, '</mark>');
}

function cleanStem(stem) {
  return esc(String(stem || '').replace(/\s*\[[^\]]+\]\s*$/, '').trim());
}

function formatParagraphsHtml(text) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  if (/<p\b/i.test(raw)) return raw;
  return raw
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${allowInlineTags(p)}</p>`)
    .join('\n');
}

function ruledLines(n, hMm = 8.4) {
  return Array.from({ length: n }, () => `<div class="ruled-line" style="height:${hMm}mm;"></div>`).join('');
}

const OCR_PAPER_CSS = `
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 0; background: #f1f5f9; color: #000000;
    font-family: Arial, Helvetica, sans-serif;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  @page { size: A4 portrait; margin: 0; }
  .page {
    width: 210mm; height: 297mm; max-height: 297mm; background: #ffffff;
    margin: 12mm auto; padding: 12mm 14mm 12mm 14mm;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.14);
    position: relative; page-break-after: always; break-after: page;
    display: flex; flex-direction: column; overflow: hidden;
  }
  .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  @media print {
    body { background: #ffffff !important; }
    .page {
      margin: 0 !important; padding: 12mm 14mm 12mm 14mm !important; box-shadow: none !important;
      width: 210mm !important; height: 297mm !important; max-height: 297mm !important;
      page-break-after: always !important; break-after: page !important;
    }
    .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  }
  .ocr-frame {
    border: 1.2px solid #3f3f46; border-radius: 6px; padding: 14px 18px;
    flex: 1; min-height: 0; display: flex; flex-direction: column;
    position: relative; background: #ffffff; overflow: hidden;
  }
  .ruled-line { border-bottom: 0.75pt dotted #71717a; width: 100%; flex-shrink: 0; }
  .exam-footer {
    height: 11mm; display: flex; justify-content: space-between; align-items: center;
    padding-top: 4px; flex-shrink: 0;
  }
  .exam-page-num { font-size: 10pt; font-weight: 900; width: 32px; }
  .exam-disclaimer { flex: 1; text-align: center; font-size: 7pt; font-weight: 700; color: #52525b; }
  .exam-right { width: 88px; text-align: right; font-size: 8.5pt; font-weight: 800; font-style: italic; }
  .source-box {
    border: 1.4px solid #000000; border-radius: 4px; padding: 9px 13px; margin-bottom: 10px;
    background: #fafafa; font-size: 8.6pt; line-height: 1.44;
  }
  .source-plate {
    max-width: 100%; width: auto; height: auto; max-height: 54mm;
    object-fit: contain; display: block; margin: 6px auto 3px auto;
    border: 1px solid #cbd5e1; background: #ffffff;
  }
  .plate-cap { font-size: 7.2pt; font-style: italic; color: #3f3f46; text-align: center; margin-bottom: 4px; }
`;

function renderFooter(pNum, turnOver) {
  return `
    <div class="exam-footer">
      <div class="exam-page-num">${pNum}</div>
      <div class="exam-disclaimer">The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by OCR</div>
      <div class="exam-right">${turnOver ? 'Turn over &#9654;' : ''}</div>
    </div>`;
}

function renderSourceBlock(src, maxImgMm = 54) {
  const imgTag = src.image
    ? `<img class="source-plate" style="max-height:${maxImgMm}mm;" src="../../${src.image.replace(/^\/+/, '')}" alt="${esc(src.imageAlt || src.title)}">`
    : '';
  const capTag = src.caption ? `<div class="plate-cap">${esc(src.caption)}</div>` : '';
  return `
    <div class="source-box">
      <div style="font-weight:900;font-size:9.2pt;margin-bottom:2px;">${esc(src.title)}</div>
      ${src.provenance ? `<div style="font-style:italic;color:#3f3f46;font-size:8pt;margin-bottom:4px;">${esc(src.provenance)}</div>` : ''}
      ${imgTag}
      ${capTag}
      ${src.text ? `<div style="font-family:Georgia,serif;color:#09090b;margin-top:3px;">${formatParagraphsHtml(src.text)}</div>` : ''}
    </div>`;
}

function buildPeriodPaperPages(meta, mock) {
  const discreteHtml = mock.q1.parts
    .map(
      (pt) => `
      <div style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.4pt;margin-bottom:3px;">
          <div><strong>(${esc(pt.letter)})</strong> ${esc(pt.stem)}</div>
          <div style="margin-left:8px;white-space:nowrap;">[${pt.marks}]</div>
        </div>
        ${ruledLines(pt.marks >= 2 ? 2 : 1, 7.6)}
      </div>`
    )
    .join('');

  return `
    <!-- PAGE 1: COVER -->
    <div class="page" style="justify-content:space-between;padding:12mm 15mm;">
      <div>
        <div style="font-size:8pt;font-weight:700;text-align:center;margin-bottom:6px;color:#27272a;" data-department-name="The History Department">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Classroom Practice Paper
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:9pt;background:#fff;">
          <tr>
            <td style="border:1.5px solid #000;padding:7px 10px;width:52%;"><strong>Pupil Name:</strong></td>
            <td style="border:1.5px solid #000;padding:7px 10px;width:28%;"><strong>Class:</strong></td>
            <td style="border:1.5px solid #000;padding:7px 10px;width:20%;"><strong>Date:</strong></td>
          </tr>
        </table>
        <div style="font-size:17pt;font-weight:800;margin-bottom:8px;">The History Revision Hub &bull; GCSE (9–1) Practice</div>
        <div style="border:2px solid #000;border-radius:8px;padding:12px 15px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
            <div>
              <div style="font-size:13pt;font-weight:800;margin-bottom:2px;">${esc(mock.paperLabel)}</div>
              <div style="font-size:8.8pt;color:#18181b;">Time allowed: 1 hour 5 minutes (65 minutes)</div>
            </div>
            <div style="border:1.5px solid #000;border-radius:6px;padding:4px 10px;text-align:right;background:#f4f4f5;">
              <div style="font-size:7pt;font-weight:700;text-transform:uppercase;">Syllabus alignment</div>
              <div style="font-size:13pt;font-weight:900;">${esc(meta.paperCodeShort)}</div>
            </div>
          </div>
          <div style="border-top:1.5px solid #000;padding-top:8px;">
            <div style="font-size:17pt;font-weight:900;">Ancient History (Period Study)</div>
            <div style="font-size:10.5pt;font-weight:800;margin-top:2px;">${esc(meta.sectionLabel)}</div>
            <div style="font-size:9.2pt;font-weight:700;margin-top:2px;color:#27272a;">${esc(meta.courseTitle)}</div>
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-bottom:12px;">
          <div style="flex:1;border:1.5px solid #000;border-radius:8px;padding:8px 12px;font-size:8.5pt;">
            <strong>You must have:</strong><br>
            Black ink or ball-point pen &bull; Passage A is printed inside this booklet.
          </div>
          <div style="width:120px;border:1.5px solid #000;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:8pt;font-weight:700;text-align:center;padding:4px;">
            <div>Total Marks</div>
            <div style="font-size:13.5pt;font-weight:900;">65</div>
            <div style="font-size:7pt;">(60 + 5 SPaG)</div>
          </div>
        </div>

        <div style="font-size:8.5pt;line-height:1.45;color:#18181b;">
          <strong>Instructions &amp; Advice</strong>
          <ul style="margin:4px 0 0 0;padding-left:18px;">
            <li>Answer <strong>ALL questions</strong>: Questions 1(a)–(c) [4m], 2 [6m], 3 [10m], 4 [15m], and 5* [20m + 5 SPaG].</li>
            <li>On Questions 3 and 4, use details from <strong>Passage A</strong> alongside your own historical knowledge (source provenance evaluation is not tested on this Period Study section).</li>
            <li>Spelling, punctuation and grammar (SPaG) are assessed on <strong>Question 5*</strong> (up to 5 marks).</li>
            ${meta.twoEraRule ? '<li><strong>Compulsory Span Rule:</strong> On Question 5*, you <strong>must</strong> refer to at least two eras of Roman history.</li>' : ''}
          </ul>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:flex-end;padding-top:8px;border-top:1px solid #d4d4d8;">
        <div style="font-size:7.5pt;color:#52525b;">The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by OCR</div>
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="font-size:8.5pt;font-weight:800;font-style:italic;">Turn over &#9654;</span>
          <span style="font-size:14pt;font-weight:900;font-family:Georgia,serif;">The History Revision Hub</span>
        </div>
      </div>
    </div>

    <!-- PAGE 2: Q1(a)-(c) + Q2 OUTLINE -->
    <div class="page">
      <div class="ocr-frame">
        <div style="text-align:center;font-weight:900;font-size:11pt;border-bottom:1.5px solid #000;padding-bottom:4px;margin-bottom:10px;">
          ${esc(meta.sectionLabel.toUpperCase())} &mdash; PERIOD STUDY
        </div>
        <div style="font-weight:900;font-size:10pt;margin-bottom:4px;">Question 1 <span style="float:right;">[4 marks]</span></div>
        ${discreteHtml}

        <div style="border-top:1.5px solid #000;padding-top:10px;margin-top:8px;">
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.8pt;margin-bottom:6px;">
            <div><span style="font-weight:900;margin-right:6px;">2</span> ${cleanStem(mock.q2.stem)}</div>
            <div style="font-weight:800;margin-left:8px;">[6]</div>
          </div>
          ${ruledLines(13, 8.2)}
        </div>
      </div>
      ${renderFooter(2, false)}
    </div>

    <!-- PAGE 3: PASSAGE A + Q3 START -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;font-weight:800;margin-bottom:6px;">Study Passage A and then answer Questions 3 and 4.</div>
        ${renderSourceBlock(mock.passageA, 48)}
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.8pt;margin-bottom:6px;">
          <div><span style="font-weight:900;margin-right:6px;">3</span> ${cleanStem(mock.q3.stem)}</div>
          <div style="font-weight:800;margin-left:8px;">[10]</div>
        </div>
        ${ruledLines(11, 8.2)}
      </div>
      ${renderFooter(3, true)}
    </div>

    <!-- PAGE 4: Q3 CONTINUED + Q4 START -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;color:#52525b;font-weight:700;margin-bottom:4px;">(Question 3 continued)</div>
        ${ruledLines(11, 8.2)}
        <div style="border-top:1.5px solid #000;padding-top:10px;margin-top:8px;">
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.8pt;margin-bottom:6px;">
            <div><span style="font-weight:900;margin-right:6px;">4</span> ${cleanStem(mock.q4.stem)}</div>
            <div style="font-weight:800;margin-left:8px;">[15]</div>
          </div>
          ${ruledLines(12, 8.2)}
        </div>
      </div>
      ${renderFooter(4, false)}
    </div>

    <!-- PAGE 5: Q4 CONTINUED -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;color:#52525b;font-weight:700;margin-bottom:6px;">(Question 4 continued)</div>
        ${ruledLines(25, 8.3)}
      </div>
      ${renderFooter(5, true)}
    </div>

    <!-- PAGE 6: Q5* START -->
    <div class="page">
      <div class="ocr-frame">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:10pt;margin-bottom:6px;">
          <div>
            <span style="font-weight:900;margin-right:6px;">5*</span> ${cleanStem(mock.q5.stem)}
          </div>
          <div style="font-weight:800;margin-left:8px;white-space:nowrap;">[20 + 5 SPaG]</div>
        </div>
        <div style="border:1px solid #52525b;border-radius:4px;padding:5px 9px;font-size:8.3pt;background:#fafafa;margin-bottom:8px;">
          <strong>SPaG:</strong> Up to 5 additional marks are available for spelling, punctuation and grammar, and use of specialist terminology.
          ${meta.twoEraRule ? ' <strong>You must refer to at least two eras of Roman history.</strong>' : ''}
        </div>
        ${ruledLines(21, 8.3)}
      </div>
      ${renderFooter(6, false)}
    </div>

    <!-- PAGE 7: Q5* CONTINUED -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;color:#52525b;font-weight:700;margin-bottom:6px;">(Question 5* continued)</div>
        ${ruledLines(25, 8.3)}
      </div>
      ${renderFooter(7, true)}
    </div>

    <!-- PAGE 8: Q5* END & SECTION TOTAL -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;color:#52525b;font-weight:700;margin-bottom:6px;">(Question 5* continued)</div>
        ${ruledLines(21, 8.3)}
        <div style="text-align:right;font-size:8.4pt;font-weight:700;margin-top:8px;color:#3f3f46;">
          (Total for Question 5* = 25 marks including 5 SPaG)
        </div>
        <div style="border-top:2px solid #000;padding-top:8px;margin-top:6px;display:flex;justify-content:space-between;font-weight:900;font-size:9.5pt;">
          <div>END OF QUESTION PAPER</div>
          <div>TOTAL MARKS FOR SECTION = 65 (60 + 5 SPaG)</div>
        </div>
      </div>
      ${renderFooter(8, false)}
    </div>`;
}

function buildDepthPaperPages(meta, mock) {
  const nums = meta.qNums; // e.g. ['16', '17', '18', '19', '20*'] or ['11', '12', '13', '14', '15*']
  const discreteHtml = mock.qDiscrete.parts
    .map(
      (pt) => `
      <div style="margin-bottom:7px;">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.3pt;margin-bottom:2px;">
          <div><strong>(${esc(pt.letter)})</strong> ${esc(pt.stem)}</div>
          <div style="margin-left:8px;white-space:nowrap;">[${pt.marks}]</div>
        </div>
        ${ruledLines(pt.marks >= 2 ? 2 : 1, 7.5)}
      </div>`
    )
    .join('');

  return `
    <!-- PAGE 1: COVER -->
    <div class="page" style="justify-content:space-between;padding:12mm 15mm;">
      <div>
        <div style="font-size:8pt;font-weight:700;text-align:center;margin-bottom:6px;color:#27272a;" data-department-name="The History Department">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Classroom Practice Paper
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:9pt;background:#fff;">
          <tr>
            <td style="border:1.5px solid #000;padding:7px 10px;width:52%;"><strong>Pupil Name:</strong></td>
            <td style="border:1.5px solid #000;padding:7px 10px;width:28%;"><strong>Class:</strong></td>
            <td style="border:1.5px solid #000;padding:7px 10px;width:20%;"><strong>Date:</strong></td>
          </tr>
        </table>
        <div style="font-size:17pt;font-weight:800;margin-bottom:8px;">The History Revision Hub &bull; GCSE (9–1) Practice</div>
        <div style="border:2px solid #000;border-radius:8px;padding:12px 15px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
            <div>
              <div style="font-size:13pt;font-weight:800;margin-bottom:2px;">${esc(mock.paperLabel)}</div>
              <div style="font-size:8.8pt;color:#18181b;">Time allowed: 45 minutes</div>
            </div>
            <div style="border:1.5px solid #000;border-radius:6px;padding:4px 10px;text-align:right;background:#f4f4f5;">
              <div style="font-size:7pt;font-weight:700;text-transform:uppercase;">Syllabus alignment</div>
              <div style="font-size:13pt;font-weight:900;">${esc(meta.paperCodeShort)}</div>
            </div>
          </div>
          <div style="border-top:1.5px solid #000;padding-top:8px;">
            <div style="font-size:17pt;font-weight:900;">Ancient History (Depth Study)</div>
            <div style="font-size:10.5pt;font-weight:800;margin-top:2px;">${esc(meta.sectionLabel)}</div>
            <div style="font-size:9.2pt;font-weight:700;margin-top:2px;color:#27272a;">${esc(meta.courseTitle)}</div>
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-bottom:12px;">
          <div style="flex:1;border:1.5px solid #000;border-radius:8px;padding:8px 12px;font-size:8.5pt;">
            <strong>You must have:</strong><br>
            Black ink or ball-point pen &bull; All prescribed set sources are printed inside this paper.
          </div>
          <div style="width:120px;border:1.5px solid #000;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:8pt;font-weight:700;text-align:center;padding:4px;">
            <div>Total Marks</div>
            <div style="font-size:13.5pt;font-weight:900;">45</div>
            <div style="font-size:7pt;">(0 SPaG marks)</div>
          </div>
        </div>

        <div style="font-size:8.5pt;line-height:1.45;color:#18181b;">
          <strong>Instructions &amp; Advice</strong>
          <ul style="margin:4px 0 0 0;padding-left:18px;">
            <li>Answer <strong>ALL questions</strong>: Questions ${nums[0]}(a)–(c) [5m], ${nums[1]} [5m], ${nums[2]} [5m], ${nums[3]} [10m], and ${nums[4]} [20m].</li>
            <li>All source questions draw directly from your OCR Prescribed Set Sources.</li>
            <li>On Question ${nums[4]} (20 marks), half of all available marks reward accurate use and contextual evaluation of the ancient sources you have studied.</li>
            <li>There are no separate SPaG marks on this Depth Study section.</li>
          </ul>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:flex-end;padding-top:8px;border-top:1px solid #d4d4d8;">
        <div style="font-size:7.5pt;color:#52525b;">The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by OCR</div>
        <div style="display:flex;align-items:center;gap:14px;">
          <span style="font-size:8.5pt;font-weight:800;font-style:italic;">Turn over &#9654;</span>
          <span style="font-size:14pt;font-weight:900;font-family:Georgia,serif;">The History Revision Hub</span>
        </div>
      </div>
    </div>

    <!-- PAGE 2: Q16/Q11 + SOURCE A + Q17/Q12 -->
    <div class="page">
      <div class="ocr-frame">
        <div style="text-align:center;font-weight:900;font-size:10.5pt;border-bottom:1.5px solid #000;padding-bottom:3px;margin-bottom:8px;">
          ${esc(meta.sectionLabel.toUpperCase())} &mdash; DEPTH STUDY
        </div>
        <div style="font-weight:900;font-size:9.8pt;margin-bottom:3px;">Question ${nums[0]} <span style="float:right;">[5 marks]</span></div>
        ${discreteHtml}
        <div style="border-top:1.5px solid #000;padding-top:8px;margin-top:4px;">
          ${renderSourceBlock(mock.sourceA, 40)}
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.6pt;margin-bottom:5px;">
            <div><span style="font-weight:900;margin-right:6px;">${nums[1]}</span> ${cleanStem(mock.qLearn.stem)}</div>
            <div style="font-weight:800;margin-left:8px;">[5]</div>
          </div>
          ${ruledLines(7, 8.0)}
        </div>
      </div>
      ${renderFooter(2, false)}
    </div>

    <!-- PAGE 3: SOURCE B + Q18/Q13 ACCURACY -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.5pt;font-weight:800;margin-bottom:5px;">Study Source B below and answer Question ${nums[2]}.</div>
        ${renderSourceBlock(mock.sourceB, 68)}
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.8pt;margin-bottom:6px;">
          <div><span style="font-weight:900;margin-right:6px;">${nums[2]}</span> ${cleanStem(mock.qAccuracy.stem)}</div>
          <div style="font-weight:800;margin-left:8px;">[5]</div>
        </div>
        ${ruledLines(10, 8.2)}
      </div>
      ${renderFooter(3, true)}
    </div>

    <!-- PAGE 4: Q19/Q14 EXPLAIN (10m) -->
    <div class="page">
      <div class="ocr-frame">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.9pt;margin-bottom:8px;">
          <div><span style="font-weight:900;margin-right:6px;">${nums[3]}</span> ${cleanStem(mock.qExplain.stem)}</div>
          <div style="font-weight:800;margin-left:8px;">[10]</div>
        </div>
        ${ruledLines(24, 8.3)}
      </div>
      ${renderFooter(4, false)}
    </div>

    <!-- PAGE 5: SOURCE C + Q20*/Q15* START -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.5pt;font-weight:800;margin-bottom:5px;">Study Source C and answer Question ${nums[4]}.</div>
        ${renderSourceBlock(mock.sourceC, 54)}
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:9.8pt;margin-bottom:6px;">
          <div><span style="font-weight:900;margin-right:6px;">${nums[4]}</span> ${cleanStem(mock.qEssay.stem)}</div>
          <div style="font-weight:800;margin-left:8px;">[20]</div>
        </div>
        ${ruledLines(9, 8.2)}
      </div>
      ${renderFooter(5, true)}
    </div>

    <!-- PAGE 6: Q20*/Q15* CONTINUED -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;color:#52525b;font-weight:700;margin-bottom:6px;">(Question ${nums[4]} continued)</div>
        ${ruledLines(25, 8.3)}
      </div>
      ${renderFooter(6, false)}
    </div>

    <!-- PAGE 7: Q20*/Q15* CONTINUED -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;color:#52525b;font-weight:700;margin-bottom:6px;">(Question ${nums[4]} continued)</div>
        ${ruledLines(25, 8.3)}
      </div>
      ${renderFooter(7, true)}
    </div>

    <!-- PAGE 8: Q20*/Q15* END & SECTION TOTAL -->
    <div class="page">
      <div class="ocr-frame">
        <div style="font-size:8.6pt;color:#52525b;font-weight:700;margin-bottom:6px;">(Question ${nums[4]} continued)</div>
        ${ruledLines(22, 8.3)}
        <div style="border-top:2px solid #000;padding-top:8px;margin-top:8px;display:flex;justify-content:space-between;font-weight:900;font-size:9.5pt;">
          <div>END OF QUESTION PAPER</div>
          <div>TOTAL MARKS FOR SECTION = 45 (0 SPaG)</div>
        </div>
      </div>
      ${renderFooter(8, false)}
    </div>`;
}

function buildOcrMarkSchemeHtml(meta, mock) {
  const isPeriod = meta.studyType === 'period';
  const cards = [];

  if (isPeriod) {
    cards.push({
      title: 'Question 1(a)–(c) • Discrete Factual Recall',
      marks: '4 Marks (AO1: 4 · 0 SPaG)',
      stem: mock.q1.parts.map((p) => `(${p.letter}) ${p.stem} [${p.marks}]`).join(' | '),
      ladder:
        'Point-marked (1 mark per verified historical fact). Reject guessed contradictory additions beside a correct point.',
      note: mock.q1.note,
      model: mock.q1.model,
    });
    cards.push({
      title: 'Question 2 • Period Outline',
      marks: '6 Marks (AO1: 6 · 0 SPaG)',
      stem: mock.q2.stem,
      ladder:
        '<strong>Level 1 (1–2m):</strong> Basic generalised events. <strong>Level 2 (3–4m):</strong> Clear narrative with some accurate detail. <strong>Level 3 (5–6m):</strong> Continuous prose covering 3+ developed, accurate events with specific names, places, and dates BC.',
      note: mock.q2.note,
      model: mock.q2.model,
    });
    cards.push({
      title: 'Question 3 • Passage A + Own Knowledge',
      marks: '10 Marks (AO1: 5, AO3: 5 Limb 1 only · 0 SPaG)',
      stem: mock.q3.stem,
      ladder:
        '<strong>Firewall Rule:</strong> Period Study Q3 tests inference/use of Passage A details (AO3 Limb 1) + accurate own knowledge (AO1). Zero reliability/provenance evaluation credited. <strong>Level 5 (9–10m):</strong> Weaves Passage A quotes directly with exact own knowledge across all aspects to reach a clear judgement.',
      note: mock.q3.note,
      model: mock.q3.model,
    });
    cards.push({
      title: 'Question 4 • Passage A + Second-Order Concept',
      marks: '15 Marks (AO1: 5, AO2: 5, AO3: 5 Limb 1 only · 0 SPaG)',
      stem: mock.q4.stem,
      ladder:
        '<strong>Firewall Rule:</strong> NOT a provenance question. <strong>Level 5 (13–15m):</strong> Analytical thematic paragraphs weaving start/middle/end details from Passage A with precise AO1 and explicit second-order AO2 judgement.',
      note: mock.q4.note,
      model: mock.q4.model,
    });
    cards.push({
      title: 'Question 5* • Evaluative Essay (+5 SPaG)',
      marks: '20 Marks (AO1: 10, AO2: 10) + 5 SPaG',
      stem: mock.q5.stem,
      ladder:
        `<strong>Level 5 (17–20m + up to 5 SPaG):</strong> Sustained analytical comparison across themes reaching a justified conclusion${meta.twoEraRule ? ' explicitly covering at least TWO distinct eras of Roman history' : ''}.`,
      note: mock.q5.note,
      model: mock.q5.model,
    });
  } else {
    const nums = meta.qNums;
    cards.push({
      title: `Question ${nums[0]}(a)–(c) • Discrete Factual Recall`,
      marks: '5 Marks (AO1: 5 · 0 SPaG)',
      stem: mock.qDiscrete.parts.map((p) => `(${p.letter}) ${p.stem} [${p.marks}]`).join(' | '),
      ladder: 'Point-marked (1 mark per accurate fact). Stop cleanly without adding unverified guesses.',
      note: mock.qDiscrete.note,
      model: mock.qDiscrete.model,
    });
    cards.push({
      title: `Question ${nums[1]} • What Can We Learn From Source A?`,
      marks: '5 Marks (AO3: 5 Limb 1 only · 0 SPaG)',
      stem: mock.qLearn.stem,
      ladder:
        '<strong>Pure AO3 Limb 1:</strong> Award Level 3/5 (4–5m) for 2+ explicit historical inferences drawn directly from multiple details in Source A (text or visual details), zero provenance assessment.',
      note: mock.qLearn.note,
      model: mock.qLearn.model,
    });
    cards.push({
      title: `Question ${nums[2]} • How Accurate Is Source B?`,
      marks: '5 Marks (AO3: 5 Limb 2 only · 0 SPaG)',
      stem: mock.qAccuracy.stem,
      ladder:
        '<strong>Pure AO3 Limb 2:</strong> Evaluate strengths and limitations via date, genre, purpose, audience, and cross-checking against prescribed ancient sources. Avoid generic clichés.',
      note: mock.qAccuracy.note,
      model: mock.qAccuracy.model,
    });
    cards.push({
      title: `Question ${nums[3]} • Explain Why / How`,
      marks: '10 Marks (AO1: 5, AO2: 5 · 0 AO3 · 0 SPaG)',
      stem: mock.qExplain.stem,
      ladder:
        '<strong>Level 5 (9–10m):</strong> 3 tight analytical paragraphs explaining causes/impact with exact AO1 detail and explicit links to the question focus (0 AO3 marks here).',
      note: mock.qExplain.note,
      model: mock.qExplain.model,
    });
    cards.push({
      title: `Question ${nums[4]} • Prescribed Set-Source Evaluative Essay`,
      marks: '20 Marks (AO1: 5, AO2: 5, AO3: 10 · 0 SPaG)',
      stem: mock.qEssay.stem,
      ladder:
        '<strong>Critical 1:1:2 Weighting (10/20 Marks = AO3):</strong> Weave Source C alongside at least two additional prescribed ancient sources from memory inside every paragraph, comparing genre, purpose, and reliability to sustain a weighed judgement. (0 SPaG marks on Depth Studies.)',
      note: mock.qEssay.note,
      model: mock.qEssay.model,
    });
  }

  const cardsHtml = cards
    .map(
      (c) => `
    <div class="card">
      <div class="q-head">
        <span class="q-title">${esc(c.title)}</span>
        <span class="marks">${esc(c.marks)}</span>
      </div>
      <div class="stem">${esc(c.stem)}</div>
      <div class="ladder">${c.ladder}</div>
      ${c.note ? `<div class="note-box"><strong>Examiner Standardisation Note:</strong> ${esc(c.note)}</div>` : ''}
      <div class="wagoll">
        <div class="w-label">Level-5 Green-Quoted Model Answer:</div>
        ${formatParagraphsHtml(c.model)}
      </div>
    </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(meta.courseTitle)} (${esc(mock.paperId)}) — Mark Scheme | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 920px; }
    .banner { background: ${esc(meta.accent)}; color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; page-break-inside: avoid; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid ${esc(meta.accent)}; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.95rem; color: ${esc(meta.accent)}; text-transform: uppercase; }
    .marks { background: #ecfdf5; color: #065f46; border: 1px solid #6ee7b7; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.9rem; margin-bottom: 8px; line-height: 1.4; }
    .ladder { background: #f0fdf4; border-left: 4px solid #059669; padding: 7px 11px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .note-box { background: #fffbeb; border-left: 4px solid #b45309; padding: 6px 10px; font-size: 0.78rem; line-height: 1.4; margin-bottom: 8px; color: #451a03; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 5px; font-size: 0.85rem; line-height: 1.56; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #065f46; margin-bottom: 5px; }
    mark.ocr-quote-green { background: #bbf7d0; color: #064e3b; padding: 0 3px; border-radius: 2px; font-weight: 700; }
    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
    @media print { .no-print { display: none !important; } body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
    <a href="/?unit=${esc(meta.unitId)}&view=mock-exams" style="color:${esc(meta.accent)};text-decoration:none;font-weight:700;">&larr; Back to OCR Mock Exams Hub</a>
    <button onclick="window.print()" style="background:${esc(meta.accent)};color:#fff;border:none;padding:8px 14px;border-radius:5px;font-weight:700;cursor:pointer;">Print Teacher Mark Scheme</button>
  </div>

  <div class="banner" data-department-name="The History Department">
    <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:#a7f3d0;letter-spacing:0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper (Not endorsed by OCR)
    </div>
    <h1 style="margin:4px 0;font-size:1.3rem;">${esc(mock.title)} &mdash; Teacher Mark Scheme &amp; Green-Quoted WAGOLLs</h1>
    <div style="font-size:0.85rem;color:#e2e8f0;">
      ${esc(meta.paperCodeShort)} &bull; ${esc(meta.sectionLabel)} &bull; ${esc(meta.marksBanner)} &bull; ${esc(meta.timeMins)} Mins &bull; Green highlights show verbatim source evidence.
    </div>
  </div>

  ${cardsHtml}

  <footer style="text-align:center;font-size:0.72rem;color:#475569;border-top:1px solid #cbd5e1;padding-top:8px;margin-top:12px;">
    <strong>The History Revision Hub</strong> &bull; Independent Practice Material (for OCR J198 Ancient History) &bull; Not endorsed by OCR.
  </footer>
</body>
</html>\n`;
}

async function compileOcrCourseMocks(meta, mocks, previewDir) {
  const pubUnitDir = path.join(ROOT, 'public', 'units', meta.unitId);
  const rootUnitDir = path.join(ROOT, 'units', meta.unitId);
  const mockPdfDir = path.join(ROOT, 'public', 'pdfs', 'mocks', meta.unitId);

  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(rootUnitDir, { recursive: true });
  fs.mkdirSync(mockPdfDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const results = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });

    for (let i = 0; i < mocks.length; i++) {
      const mock = mocks[i];
      const body = meta.studyType === 'period' ? buildPeriodPaperPages(meta, mock) : buildDepthPaperPages(meta, mock);
      const qpHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(meta.courseTitle)} (${esc(mock.paperId)}) | The History Revision Hub</title><style>${OCR_PAPER_CSS}</style></head><body>${body}</body></html>\n`;
      const msHtml = buildOcrMarkSchemeHtml(meta, mock);

      const qpHtmlPath = path.join(pubUnitDir, `${mock.paperId}.html`);
      const msHtmlPath = path.join(pubUnitDir, `${mock.msId}.html`);

      fs.writeFileSync(qpHtmlPath, qpHtml, 'utf8');
      fs.writeFileSync(path.join(rootUnitDir, `${mock.paperId}.html`), qpHtml, 'utf8');
      fs.writeFileSync(msHtmlPath, msHtml, 'utf8');
      fs.writeFileSync(path.join(rootUnitDir, `${mock.msId}.html`), msHtml, 'utf8');

      const qpPdfPath = path.join(mockPdfDir, `${mock.paperId}.pdf`);
      const msPdfPath = path.join(mockPdfDir, `${mock.msId}.pdf`);

      // Compile & gate Question Paper (exact 8 pages, 0px overflow)
      await page.goto(pathToFileURL(qpHtmlPath).href, { waitUntil: 'load', timeout: 30000 });
      await page.evaluate(async () => {
        await Promise.all(
          Array.from(document.querySelectorAll('img')).map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((res) => {
                  img.addEventListener('load', res, { once: true });
                  img.addEventListener('error', res, { once: true });
                  setTimeout(res, 4000);
                })
          )
        );
      });
      await new Promise((r) => setTimeout(r, 200));

      const qpDiag = await page.evaluate(() => {
        const hOverflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
        const frameOverflows = [];
        document.querySelectorAll('.page').forEach((p, idx) => {
          const f = p.querySelector('.ocr-frame');
          if (f && f.scrollHeight > f.clientHeight + 2) frameOverflows.push({ p: idx + 1, excess: f.scrollHeight - f.clientHeight });
          if (p.scrollHeight > p.clientHeight + 2) frameOverflows.push({ p: idx + 1, pageExcess: p.scrollHeight - p.clientHeight });
        });
        return { hOverflow, frameOverflows };
      });
      if (qpDiag.hOverflow > 0 || qpDiag.frameOverflows.length > 0) {
        throw new Error(`OCR QP overflow in ${mock.paperId}: ${JSON.stringify(qpDiag)}`);
      }

      if (previewDir && i === 0) {
        fs.mkdirSync(previewDir, { recursive: true });
        for (const pIdx of [1, 2, 3, 5]) {
          const el = await page.$(`.page:nth-of-type(${pIdx})`);
          if (el) await el.screenshot({ path: path.join(previewDir, `${mock.paperId}_p0${pIdx}.png`) });
        }
      }

      await page.pdf({ path: qpPdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      const qpBuf = fs.readFileSync(qpPdfPath);
      if (qpBuf.length >= 24 * 1024 * 1024) throw new Error(`OCR QP exceeds 24 MiB: ${qpPdfPath}`);
      const qpParsed = await pdfParse(qpBuf);
      if (qpParsed.numpages !== 8) {
        throw new Error(`OCR QP page count mismatch on ${mock.paperId}: got ${qpParsed.numpages}p (expected 8p)`);
      }
      if (!/not endorsed by ocr/i.test(qpParsed.text)) {
        throw new Error(`Missing OCR non-endorsement footer in ${mock.paperId}`);
      }

      // Verify NO model answers leaked into Student Question Paper
      if (/level-5 green-quoted|examiner standardisation note/i.test(qpParsed.text)) {
        throw new Error(`Mark scheme content leaked into Student Question Paper ${mock.paperId}`);
      }

      // Compile Teacher Mark Scheme
      await page.goto(pathToFileURL(msHtmlPath).href, { waitUntil: 'load', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 200));
      const msHOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
      if (msHOverflow > 0) throw new Error(`OCR MS overflow (${msHOverflow}px) in ${mock.msId}`);

      await page.pdf({
        path: msPdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '12mm', right: '12mm', bottom: '15mm', left: '12mm' },
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate:
          '<div style="width:100%;font-family:Arial,sans-serif;font-size:7pt;color:#475569;padding:0 12mm;display:flex;justify-content:space-between;align-items:center;"><span>The History Revision Hub &bull; Independent Practice Material &bull; Not endorsed by OCR</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
      });
      const msBuf = fs.readFileSync(msPdfPath);
      if (msBuf.length >= 24 * 1024 * 1024) throw new Error(`OCR MS exceeds 24 MiB: ${msPdfPath}`);
      const msParsed = await pdfParse(msBuf);
      if (msParsed.numpages < 2) throw new Error(`OCR MS unexpectedly short: ${mock.msId}`);
      if (!/not endorsed by ocr/i.test(msParsed.text)) throw new Error(`Missing OCR non-endorsement footer in ${mock.msId}`);

      results.push({
        id: mock.baseId,
        qpPages: qpParsed.numpages,
        qpMb: (qpBuf.length / 1048576).toFixed(2),
        msPages: msParsed.numpages,
        msMb: (msBuf.length / 1048576).toFixed(2),
      });
      console.log(`✅ ${mock.paperId}: ${qpParsed.numpages}p (${(qpBuf.length / 1048576).toFixed(2)}M) | ${mock.msId}: ${msParsed.numpages}p (${(msBuf.length / 1048576).toFixed(2)}M)`);
    }
  } finally {
    await browser.close();
  }
  return results;
}

module.exports = { compileOcrCourseMocks };
