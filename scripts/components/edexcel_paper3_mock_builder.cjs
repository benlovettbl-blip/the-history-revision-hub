/**
 * scripts/components/edexcel_paper3_mock_builder.cjs
 *
 * Shared Pearson Edexcel GCSE (9–1) History Paper 3 Modern Depth Study
 * Exam-Hall Mock Suite Compiler (16p Question Booklet + 4p Sources Insert
 * + 20p Collated Pack + Separate Teacher Mark Scheme & Grade 9 WAGOLL).
 *
 * Zero trade dress (zero scanner margins, zero reg squares, zero fake barcodes,
 * zero Centre/Candidate digit grids). Explicit Hub non-endorsement footer on every page.
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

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

function stripTags(s) {
  return String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatParagraphsHtml(text) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  if (/<p\b/i.test(raw)) return raw;
  return raw
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const safe = esc(p)
        .replace(/&lt;(em|strong)&gt;/gi, '<$1>')
        .replace(/&lt;\/(em|strong)&gt;/gi, '</$1>');
      return `<p>${safe}</p>`;
    })
    .join('\n');
}

function ruledLines(n) {
  return Array.from({ length: n }, () => '<div class="ruled-line"></div>').join('');
}

const SHARED_EXAM_CSS = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    background: #f1f5f9;
    color: #000000;
    font-family: Arial, Helvetica, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  @page {
    size: A4 portrait;
    margin: 0;
  }
  .page {
    width: 210mm;
    height: 297mm;
    max-height: 297mm;
    background: #ffffff;
    margin: 12mm auto;
    padding: 12mm 14mm 12mm 14mm;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.14);
    position: relative;
    page-break-after: always;
    break-after: page;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .page:last-of-type {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }
  @media print {
    body { background: #ffffff !important; }
    .no-print { display: none !important; }
    .page {
      margin: 0 !important;
      padding: 12mm 14mm 12mm 14mm !important;
      box-shadow: none !important;
      width: 210mm !important;
      height: 297mm !important;
      max-height: 297mm !important;
      page-break-after: always !important;
      break-after: page !important;
    }
    .page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
  }
  .pearson-frame {
    border: 1.2px solid #3f3f46;
    border-radius: 6px;
    padding: 16px 20px;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    position: relative;
    background: #ffffff;
    overflow: hidden;
  }
  .ruled-line {
    height: 8.5mm;
    border-bottom: 0.75pt dotted #71717a;
    width: 100%;
    flex-shrink: 0;
  }
  .exam-page-footer {
    height: 12mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 4px;
    flex-shrink: 0;
  }
  .exam-page-num {
    font-size: 10.5pt;
    font-weight: 900;
    width: 36px;
  }
  .exam-disclaimer-block {
    flex: 1;
    text-align: center;
    font-size: 7pt;
    font-weight: 700;
    color: #52525b;
    letter-spacing: 0.3px;
  }
  .exam-footer-right {
    width: 90px;
    text-align: right;
  }
  .exam-turn-over {
    font-size: 8.5pt;
    font-weight: 800;
    font-style: italic;
  }
  .source-plate {
    max-width: 100%;
    width: auto;
    height: auto;
    max-height: 88mm;
    object-fit: contain;
    display: block;
    margin: 8px auto 4px auto;
    border: 1px solid #d4d4d8;
    background: #ffffff;
  }
  .src-caption {
    font-size: 7.4pt;
    color: #3f3f46;
    font-style: italic;
    text-align: center;
    margin-top: 2px;
  }
`;

function renderFooter(pageNum, turnOver) {
  return `
    <div class="exam-page-footer">
      <div class="exam-page-num">${pageNum}</div>
      <div class="exam-disclaimer-block">
        The History Revision Hub &bull; Independent Practice Paper &bull; Not endorsed by Pearson Education Ltd
      </div>
      <div class="exam-footer-right">
        ${turnOver ? '<span class="exam-turn-over">Turn over &#9654;</span>' : ''}
      </div>
    </div>`;
}

function renderCoverHeader(meta, mock, isSourcesInsert) {
  return `
    <div style="font-size: 8pt; font-weight: 700; text-align: center; margin-bottom: 6px; color: #27272a;" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Classroom Practice Paper
    </div>
    ${
      isSourcesInsert
        ? ''
        : `
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 9pt; background: #fff;">
      <tr>
        <td style="border: 1.5px solid #000; padding: 7px 10px; width: 52%;"><strong>Pupil Name:</strong></td>
        <td style="border: 1.5px solid #000; padding: 7px 10px; width: 28%;"><strong>Class:</strong></td>
        <td style="border: 1.5px solid #000; padding: 7px 10px; width: 20%;"><strong>Date:</strong></td>
      </tr>
    </table>`
    }
    <div style="font-size: 18pt; font-weight: 800; letter-spacing: -0.4px; margin-bottom: 8px;">
      The History Revision Hub &bull; GCSE (9–1) Practice
    </div>
    <div style="border: 2px solid #000; border-radius: 8px; padding: 12px 15px; margin-bottom: 12px; background: #fff;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
        <div>
          <div style="font-size: 13.5pt; font-weight: 800; margin-bottom: 2px;">${esc(mock.paperLabel)}</div>
          <div style="font-size: 8.8pt; color: #18181b;">
            Timed Examination Condition (Time: ${esc(meta.timeText || '1 hour 20 minutes')})
          </div>
        </div>
        <div style="border: 1.5px solid #000; border-radius: 6px; padding: 4px 10px; text-align: right; background: #f4f4f5;">
          <div style="font-size: 7pt; font-weight: 700; text-transform: uppercase;">Syllabus code</div>
          <div style="font-size: 13.5pt; font-weight: 900; letter-spacing: 0.4px;">For ${esc(meta.syllabusCode)}</div>
        </div>
      </div>
      <div style="border-top: 1.5px solid #000; padding-top: 8px;">
        <div style="font-size: 18pt; font-weight: 900; margin: 0; line-height: 1.1;">History</div>
        <div style="font-size: 11pt; font-weight: 800; margin-top: 2px;">Paper 3: Modern depth study</div>
        <div style="font-size: 9.2pt; font-weight: 700; margin-top: 2px; color: #27272a;">
          ${esc(meta.optionTitle)}
        </div>
      </div>
    </div>`;
}

function buildQuestionBookletPages(meta, mock) {
  const sA = mock.sourceA;
  const imgA = sA.image ? `<img class="source-plate" style="max-height: 115mm;" src="../../${sA.image.replace(/^\/+/, '')}" alt="${esc(sA.imageAlt || sA.title)}">` : '';
  const capA = sA.caption ? `<div class="src-caption">${esc(sA.caption)}</div>` : '';
  const q2Bullets = (mock.q2.bullets || []).map((b) => `<li style="margin-bottom: 3px;">${esc(b)}</li>`).join('');

  return `
    <!-- PAGE 1: COVER SHEET -->
    <div class="page" style="justify-content: space-between; padding: 11mm 15mm 11mm 15mm;">
      <div>
        ${renderCoverHeader(meta, mock, false)}
        <div style="display: flex; gap: 10px; margin-bottom: 10px;">
          <div style="flex: 1; border: 1.5px solid #000; border-radius: 8px; padding: 7px 12px; font-size: 8.5pt;">
            <strong>You must have:</strong><br>
            Sources/Interpretations Booklet (enclosed)
          </div>
          <div style="width: 105px; border: 1.5px solid #000; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 8pt; font-weight: 700; text-align: center; padding: 4px;">
            <div>Total Marks</div>
            <div style="font-size: 14pt; font-weight: 900;">52</div>
          </div>
        </div>

        <div style="font-size: 8.5pt; line-height: 1.44; color: #18181b;">
          <div style="margin-bottom: 6px;">
            <strong>Instructions</strong>
            <ul style="margin: 2px 0 0 0; padding-left: 18px;">
              <li>Use black ink or black ball-point pen.</li>
              <li>Fill in the pupil details table at the top of this page.</li>
              <li>There are two sections in this question paper. Answer Questions 1 and 2 from <strong>Section A</strong>. From <strong>Section B</strong>, answer Questions 3(a), 3(b), 3(c) and 3(d).</li>
              <li>Answer the questions in the spaces provided.</li>
            </ul>
          </div>
          <div style="margin-bottom: 6px;">
            <strong>Information</strong>
            <ul style="margin: 2px 0 0 0; padding-left: 18px;">
              <li>The total mark for this paper is 52 (48 + 4 marks for SPaG).</li>
              <li>The marks for each question are shown in brackets &mdash; use this as a guide as to how much time to spend on each question.</li>
              <li>The marks available for spelling, punctuation, grammar and use of specialist terminology are clearly indicated on Question 3(d).</li>
            </ul>
          </div>
          <div>
            <strong>Advice</strong>
            <ul style="margin: 2px 0 0 0; padding-left: 18px;">
              <li>Read each question carefully before you start to answer it.</li>
              <li>Check your answers if you have time at the end.</li>
            </ul>
          </div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: flex-end; padding-top: 8px; border-top: 1px solid #d4d4d8;">
        <div style="font-size: 7.5pt; color: #52525b; line-height: 1.3;">
          The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by Pearson Education Ltd
        </div>
        <div style="display: flex; align-items: center; gap: 14px;">
          <span class="exam-turn-over">Turn over &#9654;</span>
          <span style="font-size: 14pt; font-weight: 900; font-family: Georgia, serif;">The History Revision Hub</span>
        </div>
      </div>
    </div>

    <!-- PAGE 2: SECTION A + SOURCE A -->
    <div class="page">
      <div class="pearson-frame">
        <div style="text-align: center; margin-bottom: 14px;">
          <div style="font-size: 13pt; font-weight: 800; letter-spacing: 0.5px; margin-bottom: 4px;">SECTION A</div>
          <div style="font-size: 9.5pt; font-weight: 700; color: #27272a;">Answer both questions.</div>
          <div style="font-size: 9.5pt; font-weight: 700; color: #27272a; margin-top: 4px;">Study Source A below and then answer Question 1.</div>
        </div>
        <div style="border: 1.5px solid #000; border-radius: 4px; padding: 14px 18px; margin-top: 8px; background: #fafafa; font-size: 9.2pt; line-height: 1.55;">
          <div style="font-weight: 900; margin-bottom: 6px; font-size: 10.5pt;">Source A</div>
          <div style="font-style: italic; color: #27272a; margin-bottom: 8px;">${esc(sA.provenance)}</div>
          ${imgA}
          ${capA}
          ${sA.text ? `<div style="margin-top: 8px; color: #18181b;">${formatParagraphsHtml(sA.text)}</div>` : ''}
        </div>
      </div>
      ${renderFooter(2, false)}
    </div>

    <!-- PAGE 3: QUESTION 1 (4m) -->
    <div class="page">
      <div class="pearson-frame">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 8px;">
          <div><span style="font-weight: 900; margin-right: 8px;">1</span> ${esc(mock.q1.stem)}</div>
          <div style="font-weight: 800; color: #18181b; margin-left: 8px;">(4)</div>
        </div>
        <div style="font-size: 8.5pt; font-style: italic; color: #3f3f46; margin-bottom: 12px;">
          Complete the table below to explain your answer.
        </div>
        <div style="margin-bottom: 14px;">
          <div style="font-size: 9pt; font-weight: 800; margin-bottom: 4px;">(i) What I can infer:</div>
          ${ruledLines(3)}
          <div style="font-size: 9pt; font-weight: 800; margin-top: 8px; margin-bottom: 4px;">Details in the source that tell me this:</div>
          ${ruledLines(3)}
        </div>
        <div style="margin-bottom: 10px;">
          <div style="font-size: 9pt; font-weight: 800; margin-bottom: 4px;">(ii) What I can infer:</div>
          ${ruledLines(3)}
          <div style="font-size: 9pt; font-weight: 800; margin-top: 8px; margin-bottom: 4px;">Details in the source that tell me this:</div>
          ${ruledLines(3)}
        </div>
        <div style="text-align: right; font-weight: 700; font-size: 9pt; margin-top: auto; color: #3f3f46;">
          (Total for Question 1 = 4 marks)
        </div>
      </div>
      ${renderFooter(3, true)}
    </div>

    <!-- PAGE 4: QUESTION 2 (12m) -->
    <div class="page">
      <div class="pearson-frame">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 8px;">
          <div><span style="font-weight: 900; margin-right: 8px;">2</span> ${esc(mock.q2.stem)}</div>
          <div style="font-weight: 800; color: #18181b; margin-left: 8px;">(12)</div>
        </div>
        <div style="margin-left: 16px; border: 1.2px solid #71717a; border-radius: 4px; padding: 8px 12px; margin-bottom: 12px; font-size: 8.6pt; background: #fafafa;">
          <div>You <strong>may</strong> use the following in your answer:</div>
          <ul style="margin: 4px 0 4px 18px; padding: 0;">${q2Bullets}</ul>
          <div>You <strong>must</strong> also use information of your own.</div>
        </div>
        ${ruledLines(17)}
      </div>
      ${renderFooter(4, false)}
    </div>

    <!-- PAGE 5: QUESTION 2 CONTINUED -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 2 continued)</div>
        ${ruledLines(25)}
      </div>
      ${renderFooter(5, true)}
    </div>

    <!-- PAGE 6: QUESTION 2 CONCLUSION & SECTION A TOTAL -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 2 continued)</div>
        ${ruledLines(20)}
        <div style="text-align: right; font-weight: 700; font-size: 9pt; margin-top: 8px; color: #3f3f46;">
          (Total for Question 2 = 12 marks)
        </div>
        <div style="border-top: 1.5px solid #000; padding-top: 8px; margin-top: 8px; text-align: right; font-weight: 900; font-size: 9.5pt;">
          TOTAL FOR SECTION A = 16 MARKS
        </div>
      </div>
      ${renderFooter(6, false)}
    </div>

    <!-- PAGE 7: SECTION B QUESTION 3(a) -->
    <div class="page">
      <div class="pearson-frame">
        <div style="text-align: center; margin-bottom: 10px;">
          <div style="font-size: 11.5pt; font-weight: 800; letter-spacing: 0.5px; margin-bottom: 2px;">SECTION B</div>
          <div style="font-size: 9pt; font-weight: 700; color: #27272a;">For Question 3, refer to the Sources/Interpretations Booklet.</div>
        </div>
        <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 10px;">
          <div>
            <span style="font-weight: 900; margin-right: 6px;">3</span> (a) Study <strong>Sources B and C</strong> in the Sources/Interpretations Booklet.<br>
            <div style="margin-top: 4px;">${esc(mock.q3a.stem)}</div>
            <div style="font-size: 8.5pt; font-weight: 600; color: #3f3f46; margin-top: 3px;">
              Explain your answer, using Sources B and C and your knowledge of the historical context.
            </div>
          </div>
          <div style="font-weight: 800; color: #18181b; margin-left: 8px;">(8)</div>
        </div>
        ${ruledLines(17)}
      </div>
      ${renderFooter(7, true)}
    </div>

    <!-- PAGE 8: QUESTION 3(a) CONTINUED -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 3(a) continued)</div>
        ${ruledLines(22)}
        <div style="text-align: right; font-weight: 700; font-size: 9pt; margin-top: auto; color: #3f3f46;">
          (Total for Question 3(a) = 8 marks)
        </div>
      </div>
      ${renderFooter(8, false)}
    </div>

    <!-- PAGE 9: QUESTION 3(b) -->
    <div class="page">
      <div class="pearson-frame">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 10px;">
          <div>
            <span style="visibility: hidden; margin-right: 6px;">3</span> (b) Study <strong>Interpretations 1 and 2</strong> in the Sources/Interpretations Booklet.<br>
            <div style="margin-top: 4px;">They give different views about ${esc(mock.enquiryTopic)}.</div>
            <div style="font-size: 9.5pt; font-weight: 800; margin-top: 3px;">What is the main difference between these views?</div>
            <div style="font-size: 8.5pt; font-weight: 600; color: #3f3f46; margin-top: 2px;">
              Explain your answer, using details from both interpretations.
            </div>
          </div>
          <div style="font-weight: 800; color: #18181b; margin-left: 8px;">(4)</div>
        </div>
        ${ruledLines(19)}
        <div style="text-align: right; font-weight: 700; font-size: 9pt; margin-top: auto; color: #3f3f46;">
          (Total for Question 3(b) = 4 marks)
        </div>
      </div>
      ${renderFooter(9, true)}
    </div>

    <!-- PAGE 10: QUESTION 3(c) -->
    <div class="page">
      <div class="pearson-frame">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 10px;">
          <div>
            <span style="visibility: hidden; margin-right: 6px;">3</span> (c) Suggest one reason why Interpretations 1 and 2 give different views about ${esc(mock.enquiryTopic)}.<br>
            <div style="font-size: 8.5pt; font-weight: 600; color: #3f3f46; margin-top: 4px;">
              You may use Sources B and C to help explain your answer.
            </div>
          </div>
          <div style="font-weight: 800; color: #18181b; margin-left: 8px;">(4)</div>
        </div>
        ${ruledLines(20)}
        <div style="text-align: right; font-weight: 700; font-size: 9pt; margin-top: auto; color: #3f3f46;">
          (Total for Question 3(c) = 4 marks)
        </div>
      </div>
      ${renderFooter(10, false)}
    </div>

    <!-- PAGE 11: QUESTION 3(d) START -->
    <div class="page">
      <div class="pearson-frame">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; font-weight: 700; font-size: 10pt; margin-bottom: 8px;">
          <div>
            <span style="visibility: hidden; margin-right: 6px;">3</span> (d) How far do you agree with <strong>${esc(mock.q3d.focusInterp || 'Interpretation 2')}</strong> about ${esc(mock.enquiryTopic)}?<br>
            <div style="font-size: 8.5pt; font-weight: 600; color: #3f3f46; margin-top: 4px;">
              Explain your answer, using both interpretations and your knowledge of the historical context.
            </div>
          </div>
          <div style="font-weight: 800; color: #18181b; margin-left: 8px;">(16)</div>
        </div>
        <div style="border: 1px solid #71717a; border-radius: 4px; padding: 6px 10px; margin-bottom: 10px; font-size: 8.5pt; background: #fafafa;">
          Spelling, punctuation, grammar and use of specialist terminology will be assessed in this question.
        </div>
        ${ruledLines(17)}
      </div>
      ${renderFooter(11, true)}
    </div>

    <!-- PAGE 12: QUESTION 3(d) CONTINUED -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 3(d) continued)</div>
        ${ruledLines(25)}
      </div>
      ${renderFooter(12, false)}
    </div>

    <!-- PAGE 13: QUESTION 3(d) CONTINUED -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 3(d) continued)</div>
        ${ruledLines(25)}
      </div>
      ${renderFooter(13, true)}
    </div>

    <!-- PAGE 14: QUESTION 3(d) END & PAPER TOTAL -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 9pt; color: #52525b; font-weight: 600; margin-bottom: 6px;">(Question 3(d) continued)</div>
        ${ruledLines(18)}
        <div style="text-align: right; font-size: 8.2pt; font-weight: 700; color: #3f3f46; margin-top: 8px;">
          (Total for spelling, punctuation, grammar and use of specialist terminology = 4 marks)<br>
          (Total for Question 3(d) = 20 marks)
        </div>
        <div style="border-top: 2px solid #000; padding-top: 8px; margin-top: 8px; display: flex; justify-content: space-between; align-items: center; font-weight: 900; font-size: 9.5pt;">
          <div>TOTAL FOR SECTION B = 36 MARKS</div>
          <div>TOTAL FOR PAPER = 52 MARKS (48 + 4 marks for SPaG)</div>
        </div>
      </div>
      ${renderFooter(14, false)}
    </div>

    <!-- PAGE 15: BLANK PAGE -->
    <div class="page" style="justify-content: space-between;">
      <div style="margin: auto 0; text-align: center;">
        <h2 style="font-size: 16pt; font-weight: 800; letter-spacing: 2px; color: #18181b;">BLANK PAGE</h2>
      </div>
      ${renderFooter(15, false)}
    </div>

    <!-- PAGE 16: BLANK PAGE -->
    <div class="page" style="justify-content: space-between;">
      <div style="margin: auto 0; text-align: center;">
        <h2 style="font-size: 16pt; font-weight: 800; letter-spacing: 2px; color: #18181b;">BLANK PAGE</h2>
      </div>
      ${renderFooter(16, false)}
    </div>`;
}

function renderSourceCard(label, srcObj) {
  const imgTag = srcObj.image
    ? `<img class="source-plate" style="max-height: 76mm;" src="../../${srcObj.image.replace(/^\/+/, '')}" alt="${esc(srcObj.imageAlt || srcObj.provenance)}">`
    : '';
  const capTag = srcObj.caption ? `<div class="src-caption">${esc(srcObj.caption)}</div>` : '';
  return `
    <div style="border: 1.2px solid #000; border-radius: 4px; padding: 8px 11px; margin-bottom: 9px; background: #fff; font-size: 8.2pt; line-height: 1.38;">
      <div style="font-weight: 900; font-size: 9pt; margin-bottom: 3px;">${esc(label)}</div>
      <div style="font-style: italic; color: #27272a; margin-bottom: 5px;">${esc(srcObj.provenance)}</div>
      ${imgTag}
      ${capTag}
      ${srcObj.text ? `<div style="margin-top: 5px; color: #09090b;">${formatParagraphsHtml(srcObj.text)}</div>` : ''}
    </div>`;
}

function buildSourcesBookletPages(meta, mock) {
  return `
    <!-- SOURCES INSERT PAGE 1: COVER -->
    <div class="page" style="justify-content: space-between; padding: 14mm 16mm 12mm 16mm;">
      <div>
        ${renderCoverHeader(meta, mock, true)}
        <div style="border: 2.5px solid #000; border-radius: 10px; padding: 28px 20px; text-align: center; margin: 28px 0; background: #fcfcfc;">
          <h1 style="font-size: 22pt; font-weight: 900; letter-spacing: 0.5px; margin: 0 0 10px 0;">Sources/Interpretations Booklet</h1>
          <p style="font-size: 11pt; font-weight: 700; color: #3f3f46; margin: 0;">Do not return this Booklet with the question paper.</p>
        </div>
        <div style="margin-top: 18px; border-left: 3px solid #000; padding-left: 14px; font-size: 9.5pt; line-height: 1.6; color: #18181b;">
          <strong>Sources/Interpretations for use with Section B.</strong><br>
          This booklet contains Source B, Source C, Interpretation 1 and Interpretation 2 for use with Question 3 on the question paper.
        </div>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: flex-end; padding-top: 10px; border-top: 1px solid #d4d4d8;">
        <div style="font-size: 7.5pt; color: #52525b; line-height: 1.3;">
          The History Revision Hub &bull; Independent Practice Paper<br>Not endorsed by Pearson Education Ltd
        </div>
        <div style="display: flex; align-items: center; gap: 14px;">
          <span class="exam-turn-over">Turn over &#9654;</span>
          <span style="font-size: 14pt; font-weight: 900; font-family: Georgia, serif;">The History Revision Hub</span>
        </div>
      </div>
    </div>

    <!-- SOURCES INSERT PAGE 2: SOURCES B AND C -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 10.5pt; font-weight: 800; border-bottom: 2px solid #000; padding-bottom: 3px; margin-bottom: 5px;">
          Sources/Interpretations for use with Section B.
        </div>
        <div style="font-size: 8.2pt; font-style: italic; color: #52525b; margin-bottom: 8px;">
          Sources for use with Questions 3(a) and 3(c).
        </div>
        ${renderSourceCard('Source B', mock.sourceB)}
        ${renderSourceCard('Source C', mock.sourceC)}
      </div>
      ${renderFooter(2, false)}
    </div>

    <!-- SOURCES INSERT PAGE 3: INTERPRETATIONS 1 AND 2 -->
    <div class="page">
      <div class="pearson-frame">
        <div style="font-size: 10.5pt; font-weight: 800; border-bottom: 2px solid #000; padding-bottom: 3px; margin-bottom: 5px;">
          Interpretations for use with Section B.
        </div>
        <div style="font-size: 8.2pt; font-style: italic; color: #52525b; margin-bottom: 10px;">
          Interpretations for use with Questions 3(b), 3(c) and 3(d).
        </div>
        <div style="border: 1.2px solid #000; border-radius: 4px; padding: 10px 13px; margin-bottom: 12px; background: #fff; font-size: 8.8pt; line-height: 1.48;">
          <div style="font-weight: 900; font-size: 9.5pt; margin-bottom: 4px;">Interpretation 1</div>
          <div style="font-style: italic; color: #27272a; margin-bottom: 6px;">${esc(mock.interp1.provenance)}</div>
          <div>${formatParagraphsHtml(mock.interp1.text)}</div>
        </div>
        <div style="border: 1.2px solid #000; border-radius: 4px; padding: 10px 13px; background: #fff; font-size: 8.8pt; line-height: 1.48;">
          <div style="font-weight: 900; font-size: 9.5pt; margin-bottom: 4px;">Interpretation 2</div>
          <div style="font-style: italic; color: #27272a; margin-bottom: 6px;">${esc(mock.interp2.provenance)}</div>
          <div>${formatParagraphsHtml(mock.interp2.text)}</div>
        </div>
      </div>
      ${renderFooter(3, true)}
    </div>

    <!-- SOURCES INSERT PAGE 4: BLANK PAGE -->
    <div class="page" style="justify-content: space-between;">
      <div style="margin: auto 0; text-align: center;">
        <h2 style="font-size: 16pt; font-weight: 800; letter-spacing: 2px; color: #18181b;">BLANK PAGE</h2>
      </div>
      ${renderFooter(4, false)}
    </div>`;
}

function buildHtmlDocument(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(title)}</title>
  <style>${SHARED_EXAM_CSS}</style>
</head>
<body>
${bodyHtml}
</body>
</html>\n`;
}

function buildMarkSchemeHtml(meta, mock) {
  const renderCard = (title, marksLabel, stem, ladderHtml, modelHtml, note) => `
    <div class="card">
      <div class="q-head">
        <span class="q-title">${esc(title)}</span>
        <span class="marks">${esc(marksLabel)}</span>
      </div>
      <div class="stem">${esc(stem)}</div>
      <div class="ladder">${ladderHtml}</div>
      ${note ? `<div class="note-box"><strong>Examiner Standardisation Guidance:</strong> ${esc(note)}</div>` : ''}
      <div class="wagoll">
        <div class="w-label">Grade 9 Exemplar Model Answer:</div>
        ${formatParagraphsHtml(modelHtml)}
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(meta.optionTitle)} (${esc(mock.id)}) — Teacher Mark Scheme | The History Revision Hub</title>
  <style>
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body { margin: 0 auto; padding: 20px; background: #f8fafc; color: #0f172a; max-width: 920px; }
    .banner { background: ${esc(meta.msAccent || '#1e293b')}; color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 16px; }
    .card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 7px; padding: 14px 18px; margin-bottom: 14px; page-break-inside: avoid; break-inside: avoid; }
    .q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #0f172a; padding-bottom: 5px; margin-bottom: 8px; }
    .q-title { font-weight: 800; font-size: 0.96rem; color: #0f172a; text-transform: uppercase; }
    .marks { background: #e2e8f0; color: #0f172a; border: 1px solid #94a3b8; padding: 2px 8px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; }
    .stem { font-weight: 700; font-size: 0.9rem; margin-bottom: 8px; line-height: 1.4; }
    .ladder { background: #f1f5f9; border-left: 4px solid #0f172a; padding: 7px 11px; font-size: 0.8rem; line-height: 1.45; margin-bottom: 8px; }
    .note-box { background: #fffbeb; border-left: 4px solid #b45309; padding: 6px 10px; font-size: 0.78rem; line-height: 1.4; margin-bottom: 8px; color: #451a03; }
    .wagoll { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 14px; border-radius: 5px; font-size: 0.85rem; line-height: 1.54; }
    .wagoll p { margin: 0 0 8px 0; }
    .wagoll p:last-child { margin-bottom: 0; }
    .w-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #0f172a; margin-bottom: 5px; }
    .spag-grid { width: 100%; border-collapse: collapse; font-size: 0.78rem; margin-top: 10px; }
    .spag-grid th, .spag-grid td { border: 1px solid #cbd5e1; padding: 5px 8px; text-align: left; }
    .spag-grid th { background: #0f172a; color: #fff; }
    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
    @media print { .no-print { display: none !important; } body { padding: 0; background: #fff; max-width: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
    <a href="/?unit=${esc(meta.unitId)}&view=mock-exams" style="color:#0f172a;text-decoration:none;font-weight:700;">&larr; Back to Mock Exams Hub</a>
    <button onclick="window.print()" style="background:#0f172a;color:#fff;border:none;padding:8px 14px;border-radius:5px;font-weight:700;cursor:pointer;">Print Mark Scheme</button>
  </div>

  <div class="banner" data-department-name="The History Department">
    <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #fde68a; letter-spacing: 0.06em;">
      <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub &bull; Independent Practice Paper (Not endorsed by Pearson Education Ltd)
    </div>
    <h1 style="margin: 4px 0; font-size: 1.32rem;">${esc(mock.title)} &mdash; Teacher Mark Scheme &amp; Grade 9 WAGOLLs</h1>
    <div style="font-size: 0.85rem; color: #e2e8f0;">
      Paper 3 (${esc(meta.syllabusCode)}) &bull; ${esc(meta.optionTitle)} &bull; 52 Marks Total (48 + 4 SPaG) &bull; ${esc(meta.timeText || '1 hour 20 minutes')}
    </div>
  </div>

  ${renderCard(
    'Question 1 • Source A Inference',
    '4 Marks (AO3)',
    mock.q1.stem,
    '<strong>Marking Rule (4 Marks):</strong> Award 1m per valid inference in the pupil’s own words (up to 2m) + 1m per supporting detail quoted or closely referenced from Source A (up to 2m). Zero own knowledge credited.',
    mock.q1.model,
    mock.q1.note
  )}

  ${renderCard(
    'Question 2 • Causation ("Explain why...")',
    '12 Marks (AO1/AO2)',
    `${mock.q2.stem} Stimulus: ${(mock.q2.bullets || []).join(' · ')} + own knowledge.`,
    '<strong>Level 1 (1–3m):</strong> Simple/generalised answer. <strong>Level 2 (4–6m):</strong> Explains causes descriptively or relies narrowly on stimulus (max 8m if &lt;3 aspects). <strong>Level 3 (7–9m):</strong> Analytical explanation with specific contextual detail. <strong>Level 4 (10–12m):</strong> Sustained, prioritised causation across 3 distinct aspects (2 stimulus + 1 own) using precise historical knowledge.',
    mock.q2.model,
    mock.q2.note
  )}

  ${renderCard(
    'Question 3(a) • Source Utility (Sources B & C)',
    '8 Marks (AO3)',
    `Study Sources B and C. ${mock.q3a.stem} Explain your answer, using Sources B and C and your knowledge of the historical context.`,
    '<strong>Level 1 (1–2m):</strong> Simple comments or uncontextualised provenance claims. <strong>Level 2 (3–5m):</strong> Evaluates content/context OR provenance in isolation. <strong>Level 3 (6–8m):</strong> Balanced utility evaluation of BOTH Sources B and C integrating content, specific provenance (Nature/Origin/Purpose affecting value), and precise contextual knowledge. No comparison needed.',
    mock.q3a.model,
    mock.q3a.note
  )}

  ${renderCard(
    'Question 3(b) • Main Difference Between Interpretations 1 & 2',
    '4 Marks (AO4)',
    `Study Interpretations 1 and 2. They give different views about ${mock.enquiryTopic}. What is the main difference between these views?`,
    '<strong>Level 1 (1–2m):</strong> Identifies surface difference without supporting detail from both interpretations. <strong>Level 2 (3–4m):</strong> Clearly identifies the fundamental difference of view supported by brief, targeted quotes or details from BOTH Interpretation 1 and Interpretation 2.',
    mock.q3b.model,
    mock.q3b.note
  )}

  ${renderCard(
    'Question 3(c) • Why Interpretations 1 & 2 Give Different Views',
    '4 Marks (AO4)',
    `Suggest one reason why Interpretations 1 and 2 give different views about ${mock.enquiryTopic}. You may use Sources B and C to help explain your answer.`,
    '<strong>Level 1 (1–2m):</strong> Asserts simplistic matching ("Interp 1 used Source B") or guesses author bias. <strong>Level 2 (3–4m):</strong> Clearly explains why the historians reached contrasting views by linking explicit evidence/details from Sources B and C (or differing thematic emphasis) directly to both interpretations.',
    mock.q3c.model,
    mock.q3c.note
  )}

  ${renderCard(
    `Question 3(d) • Evaluative Judgement (${mock.q3d.focusInterp || 'Interpretation 2'})`,
    '16 Marks (AO4) + 4 SPaG',
    `How far do you agree with ${mock.q3d.focusInterp || 'Interpretation 2'} about ${mock.enquiryTopic}? Explain your answer, using both interpretations and your knowledge of the historical context.`,
    '<strong>Level 1 (1–4m):</strong> Simple agreement/rejection. <strong>Level 2 (5–8m):</strong> Limited own knowledge or evaluation of one interpretation. <strong>Level 3 (9–12m):</strong> Evaluates BOTH interpretations using contextual knowledge. <strong>Level 4 (13–16m + 4 SPaG):</strong> Sustained, criteria-led judgement weighing BOTH interpretations with rich own knowledge and explicit comment on HOW each author conveys their argument (tone, selection of detail, or emphasis).',
    mock.q3d.model,
    mock.q3d.note
  )}

  <div class="card">
    <div class="q-head">
      <span class="q-title">Question 3(d) • SPaG Marking Criteria</span>
      <span class="marks">Up to 4 Marks</span>
    </div>
    <table class="spag-grid">
      <tr><th>Marks</th><th>Performance Descriptor</th></tr>
      <tr><td><strong>0</strong></td><td>Nothing written or threshold performance not reached.</td></tr>
      <tr><td><strong>1</strong></td><td>Reasonably accurate spelling and punctuation; limited specialist historical terminology.</td></tr>
      <tr><td><strong>2–3</strong></td><td>Considerable accuracy in spelling, punctuation, and grammar; good range of specialist terms used appropriately.</td></tr>
      <tr><td><strong>4</strong></td><td>High accuracy throughout; wide range of specialist terminology deployed consistently to build sharp historical argument.</td></tr>
    </table>
  </div>

  <footer style="text-align: center; font-size: 0.72rem; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 8px; margin-top: 12px;">
    <strong>The History Revision Hub</strong> &bull; Independent Practice Material (for Edexcel 1HI0 Paper 3) &bull; Not endorsed by Pearson Education Ltd.
  </footer>
</body>
</html>\n`;
}

async function renderPagedPdfCheck(page, htmlPath, pdfPath, expectedPages, screenshotPaths) {
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load', timeout: 30000 });
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) =>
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

  const diag = await page.evaluate(() => {
    const pages = Array.from(document.querySelectorAll('.page'));
    const hOverflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const frameOverflows = [];
    pages.forEach((p, idx) => {
      const f = p.querySelector('.pearson-frame');
      if (f && f.scrollHeight > f.clientHeight + 2) {
        frameOverflows.push({ page: idx + 1, excess: f.scrollHeight - f.clientHeight });
      }
      if (p.scrollHeight > p.clientHeight + 2) {
        frameOverflows.push({ page: idx + 1, pageExcess: p.scrollHeight - p.clientHeight });
      }
    });
    return { pageCount: pages.length, hOverflow, frameOverflows };
  });

  if (diag.hOverflow > 0 || diag.frameOverflows.length > 0) {
    throw new Error(`Layout overflow in ${path.basename(htmlPath)}: ${JSON.stringify(diag)}`);
  }

  if (screenshotPaths && screenshotPaths.length) {
    for (const s of screenshotPaths) {
      const el = await page.$(`.page:nth-of-type(${s.pageIndex})`);
      if (el) {
        fs.mkdirSync(path.dirname(s.outPath), { recursive: true });
        await el.screenshot({ path: s.outPath });
      }
    }
  }

  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });

  const buf = fs.readFileSync(pdfPath);
  if (buf.length >= 24 * 1024 * 1024) {
    throw new Error(`PDF exceeds 24 MiB cap: ${pdfPath} (${(buf.length / (1024 * 1024)).toFixed(2)} MiB)`);
  }
  const parsed = await pdfParse(buf);
  if (expectedPages && parsed.numpages !== expectedPages) {
    throw new Error(`Page count gate failed for ${path.basename(pdfPath)}: got ${parsed.numpages}p, expected ${expectedPages}p`);
  }
  if (!/not endorsed by pearson/i.test(parsed.text)) {
    throw new Error(`Missing Pearson non-endorsement footer in ${path.basename(pdfPath)}`);
  }
  return { pages: parsed.numpages, mb: (buf.length / (1024 * 1024)).toFixed(2) };
}

async function compilePaper3MockSuite(meta, mocks, previewDir) {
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
      const qbPages = buildQuestionBookletPages(meta, mock);
      const sbPages = buildSourcesBookletPages(meta, mock);

      const qbHtml = buildHtmlDocument(`${meta.optionTitle} (${mock.id}) - Question Booklet | The History Revision Hub`, qbPages);
      const sbHtml = buildHtmlDocument(`${meta.optionTitle} (${mock.id}) - Sources Booklet | The History Revision Hub`, sbPages);
      const fullHtml = buildHtmlDocument(`${meta.optionTitle} (${mock.id}) - Complete 20p Pack | The History Revision Hub`, qbPages + '\n' + sbPages);
      const msHtml = buildMarkSchemeHtml(meta, mock);

      const qbHtmlPath = path.join(pubUnitDir, `${mock.id}_question_booklet.html`);
      const sbHtmlPath = path.join(pubUnitDir, `${mock.id}_sources_booklet.html`);
      const fullHtmlPath = path.join(pubUnitDir, `${mock.id}.html`);
      const msHtmlPath = path.join(pubUnitDir, `${mock.id}_mark_scheme.html`);

      // Write both public/units/<unit>/ and units/<unit>/ HTML mirrors
      for (const [pubP, content] of [
        [qbHtmlPath, qbHtml],
        [sbHtmlPath, sbHtml],
        [fullHtmlPath, fullHtml],
        [msHtmlPath, msHtml],
      ]) {
        fs.writeFileSync(pubP, content, 'utf8');
        fs.writeFileSync(path.join(rootUnitDir, path.basename(pubP)), content, 'utf8');
      }

      const qbPdfPath = path.join(mockPdfDir, `${mock.id}_question_booklet.pdf`);
      const sbPdfPath = path.join(mockPdfDir, `${mock.id}_sources_booklet.pdf`);
      const packPdfPath = path.join(mockPdfDir, `${mock.id}.pdf`);
      const msPdfPath = path.join(mockPdfDir, `${mock.id}_mark_scheme.pdf`);

      const qbScreenshots =
        i === 0 && previewDir
          ? [
              { pageIndex: 1, outPath: path.join(previewDir, `${mock.id}_qb_p01.png`) },
              { pageIndex: 2, outPath: path.join(previewDir, `${mock.id}_qb_p02.png`) },
            ]
          : [];
      const sbScreenshots =
        previewDir
          ? [{ pageIndex: 2, outPath: path.join(previewDir, `${mock.id}_sb_p02.png`) }]
          : [];

      const qbInfo = await renderPagedPdfCheck(page, qbHtmlPath, qbPdfPath, 16, qbScreenshots);
      const sbInfo = await renderPagedPdfCheck(page, sbHtmlPath, sbPdfPath, 4, sbScreenshots);

      // Merge 16p QB + 4p SB into exact 20p Collated Pack
      const mergedPdf = await PDFDocument.create();
      const qbDoc = await PDFDocument.load(fs.readFileSync(qbPdfPath));
      const sbDoc = await PDFDocument.load(fs.readFileSync(sbPdfPath));
      (await mergedPdf.copyPages(qbDoc, qbDoc.getPageIndices())).forEach((p) => mergedPdf.addPage(p));
      (await mergedPdf.copyPages(sbDoc, sbDoc.getPageIndices())).forEach((p) => mergedPdf.addPage(p));
      const packBytes = await mergedPdf.save();
      fs.writeFileSync(packPdfPath, packBytes);

      const packParsed = await pdfParse(packBytes);
      if (packParsed.numpages !== 20) {
        throw new Error(`Collated Pack ${mock.id}.pdf has ${packParsed.numpages}p (expected 20p)`);
      }
      if (packBytes.length >= 24 * 1024 * 1024) {
        throw new Error(`Collated Pack ${mock.id}.pdf exceeds 24 MiB cap`);
      }

      // Render Teacher Mark Scheme PDF
      await page.goto(pathToFileURL(msHtmlPath).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 300));
      const msHOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
      if (msHOverflow > 0) {
        throw new Error(`Horizontal overflow (${msHOverflow}px) in ${mock.id}_mark_scheme.html`);
      }
      await page.pdf({
        path: msPdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '12mm', right: '12mm', bottom: '15mm', left: '12mm' },
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate:
          '<div style="width:100%;font-family:Arial,sans-serif;font-size:7pt;color:#475569;padding:0 12mm;display:flex;justify-content:space-between;align-items:center;"><span>The History Revision Hub &bull; Independent Practice Material &bull; Not endorsed by Pearson Education Ltd</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
      });
      const msBuf = fs.readFileSync(msPdfPath);
      if (msBuf.length >= 24 * 1024 * 1024) {
        throw new Error(`Mark Scheme PDF ${mock.id}_mark_scheme.pdf exceeds 24 MiB cap`);
      }
      const msParsed = await pdfParse(msBuf);
      if (!/not endorsed by pearson/i.test(msParsed.text)) {
        throw new Error(`Missing Pearson non-endorsement footer in ${mock.id}_mark_scheme.pdf`);
      }

      results.push({
        id: mock.id,
        qb: qbInfo,
        sb: sbInfo,
        pack: { pages: packParsed.numpages, mb: (packBytes.length / (1024 * 1024)).toFixed(2) },
        ms: { pages: msParsed.numpages, mb: (msBuf.length / (1024 * 1024)).toFixed(2) },
      });
      console.log(`✅ ${mock.id}: QB=${qbInfo.pages}p (${qbInfo.mb}M), SB=${sbInfo.pages}p (${sbInfo.mb}M), Pack=${packParsed.numpages}p (${(packBytes.length / 1048576).toFixed(2)}M), MS=${msParsed.numpages}p (${(msBuf.length / 1048576).toFixed(2)}M)`);
    }
  } finally {
    await browser.close();
  }
  return results;
}

module.exports = { compilePaper3MockSuite };
