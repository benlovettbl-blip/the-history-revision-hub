/**
 * scripts/components/render_cme_golden_booklet.cjs
 *
 * Shared Golden-Template HTML + Puppeteer PDF Compiler for Pearson Edexcel GCSE (9–1) History
 * Paper 2 (Option P5 / 1HI0/P5): Conflict in the Middle East, 1945–95 (KT1, KT2, KT3 — 16 Pages Each).
 *
 * Enforces:
 *  - Exact 16-page saddle-stitch imposition (mod 4 === 0) verified via pdf-parse.
 *  - Uncropped Front Cover archival/colour photography (zero interior/cover grayscale filter on photos).
 *  - Pure #000000 monochrome interior pages (Pages 2–15) for crisp school photocopier reproduction.
 *  - Full-width 5-stage Left-page notes + shuffled 2x5 spec vocabulary tick-bank + Textbook pp. badge + verified Lesson QR.
 *  - Right-page Mark boxes ([ / 4 ], [ / 8 ]), real stimulus ONLY on Q2 Narrative, 2-paragraph method strip on Q3 Importance.
 *  - Centrefold Pages 8–9 Timeline with numbered Boxes 1–8 + Page 9 Digital Mirror Micro-QR.
 *  - Pages 14–15 Cold 16-Mark End-of-Topic Mini-Mock (Closed Book, zero QR, unscaffolded Q3 + DIRT target box).
 *  - Page 16 Teacher Fast-Marking, Homework QR & Parent Sign-Off Back Cover.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const {
  renderStandardFrontCover,
  renderStandardBackCover,
  renderVersoLessonQr,
  generateQrSvg,
} = require('./render_standard_cover.cjs');
const { HUB_BASE } = require('../cme_workbook_master_data.cjs');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderClassicFooter(pageNum, booklet, totalPages = 16) {
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${booklet.runningFooterLeft}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${booklet.runningFooterRight}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

function renderLessonSpread(cfg, leftPageNum, rightPageNum, booklet, totalPages = 16) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=cme_new&lesson=${cfg.lessonSlug}`;
  const rx = cfg.extended;
  const isThematic = cfg.spineMode === 'thematic';

  const isKt3FirstEmpireVerso = true;

  const kt3RoadmapRowsHtml = cfg.stages
    .map((st, idx) => {
      const pillText = isThematic ? st.theme || st.date || st.dates || '' : st.date || st.dates || '';
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.24; border-bottom: ${idx < cfg.stages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${idx < cfg.stages.length - 1 ? '1.8px' : '0'};">
              <span style="font-weight: 900; font-size: 7.7pt; min-width: 18px; color: #000000;">Q${st.step}.</span>
              <span style="font-weight: 800; font-size: 7.4pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(pillText)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${st.questionHeading}</span>
            </div>`;
    })
    .join('\n');

  const kt3WorkedLine1Attr =
    isKt3FirstEmpireVerso && leftPageNum === 2
      ? booklet.keyTopicNum === 1
        ? `data-worked-cue="Q1. 1945–47" data-worked-note="[MODELLED Q1 NOTE] Post-WWII exhaustion → King David Hotel bombing (1946) → Britain hands Mandate to UN (1947)"`
        : booklet.keyTopicNum === 2
          ? `data-worked-cue="Q1. 1964–66" data-worked-note="[MODELLED Q1 NOTE] National Water Carrier (1964) → Arab Headwater Diversion &amp; Fatah raids → border clashes"`
          : `data-worked-cue="Q1. 1973–75" data-worked-note="[MODELLED Q1 NOTE] Oct 1973 oil shock → Kissinger shuttle flights → Sinai I/II &amp; Suez reopened (June 1975)"`
      : '';

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = isThematic ? st.theme || st.date || st.dates || '' : st.date || st.dates || '';
      const badgeHtml = pillText
        ? isThematic
          ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; background: #ffffff; border: 1.2px solid #000000; padding: 0.3px 4.5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
          : `<span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';
      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.5px 7px; display: flex; align-items: baseline; gap: 5.5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.3pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Georgia', serif; font-size: 7.9pt; font-weight: 700; color: #000000; line-height: 1.16; white-space: normal; flex: 1; min-width: 0;">
              ${st.questionHeading}
            </span>
          </div>
          <div data-auto-lines data-line-height="6.4" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: space-evenly; padding: 0 5px;">
            <div class="ruled-line"></div>
            <div class="ruled-line"></div>
            <div class="ruled-line"></div>
            <div class="ruled-line"></div>
          </div>
        </div>`;
    })
    .join('\n');

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.25pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${term}</span>
        </div>`,
    )
    .join('\n');

  const methodStripHtml =
    rx.type === 'narrative_8'
      ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2.5px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">1. Beginning</strong>
            <span>Opening event / trigger in chronological order</span>
          </div>
          <div style="padding: 2.5px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">2. Key Developments</strong>
            <span>How &amp; why this led to the main turning point</span>
          </div>
          <div style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">3. Outcome</strong>
            <span>Final result &amp; how the sequence ended</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; line-height: 1.16;">
          <strong>Causal Linkers:</strong> <em>This led directly to... &bull; Consequently... &bull; As a result of this... &bull; This prompted... &bull; Ultimately, this resulted in...</em>
        </div>`
      : `
        <div style="display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 1 &bull; First Way It Was Important</strong>
            <span>Point + specific dates/facts + explain <em>why</em> this mattered for the question focus</span>
          </div>
          <div style="padding: 2.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 2 &bull; Second Way It Was Important</strong>
            <span>Second distinct reason + specific evidence + direct link back to the question stem</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; line-height: 1.16;">
          <strong>Importance Linkers:</strong> <em>This was important for... because... &bull; Specifically, this meant that... &bull; Furthermore, it transformed... &bull; Without this...</em>
        </div>`;

  const stimulusHtml =
    rx.type === 'narrative_8' && Array.isArray(rx.stimulus) && rx.stimulus.length === 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 6.9pt; line-height: 1.18; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${rx.stimulus[0]} &bull; ${rx.stimulus[1]}<br>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <!-- ====================================================================
       PAGE ${leftPageNum} (LEFT / VERSO): ${cfg.code} LESSON NOTES
       ==================================================================== -->
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 4.5mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">

      <!-- Verso Header with Textbook Page Badge + Verified Lesson QR -->
      ${
        isKt3FirstEmpireVerso
          ? `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.8pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.15;">
            ${cfg.inquiryQuestion}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #000000; line-height: 1.15;">
            ${cfg.subTitle}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'cme_new',
            lessonId: cfg.lessonSlug,
            hubUrl: lessonUrl,
            label: 'Audio &bull; Quiz',
            sizeMm: 13.0,
          })}
        </div>
      </div>`
          : `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; ${isThematic ? `${cfg.stages.length}-STAGE ENQUIRY ROADMAP` : 'Enquiry Notes'}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.15;">
            ${cfg.inquiryQuestion}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #000000; line-height: 1.15;">
            ${cfg.subTitle}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'cme_new',
          lessonId: cfg.lessonSlug,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.5,
        })}
      </div>`
      }

      ${
        isKt3FirstEmpireVerso
          ? `
      <!-- Top Narrative Questions 1-5 Roadmap Box (Pure Monochrome) -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1–5</span>
          <span style="color: #ffffff;">Jot Q1–Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${kt3RoadmapRowsHtml}
        </div>
      </div>

      <!-- Clean Open Block of Blank Ruled Note-Taking Lines (~8.5mm Pitch, Borderless Exercise-Book Style) -->
      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${kt3WorkedLine1Attr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>`
          : `
      <!-- 5 Full-Width Chronological Stages -->
      <div class="spine-notes-container" style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>`
      }

      <!-- Shuffled 2x5 Specification Vocabulary Checklist -->
      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span style="color: #ffffff;">10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 6px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <!-- ====================================================================
       PAGE ${rightPageNum} (RIGHT / RECTO): ${cfg.code} EXAM PRACTICE
       ==================================================================== -->
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">

      <!-- Recto Running Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
          ${cfg.code} &bull; Paper 2 Exam Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          12 Marks Total &bull; 17 Minutes
        </span>
      </div>

      <!-- Question 1: One Consequence [4 marks] -->
      <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 2px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            Question 1 &bull; Explain One Consequence (5 mins)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 800; color: #000000; line-height: 1.2; margin-bottom: 2px;">
          ${cfg.q1.question}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>Method:</strong> State one clear consequence &rarr; add a specific date, name, or fact &rarr; explain what this directly led to.
        </div>
      </div>
      <div style="flex-shrink: 0; margin-bottom: 6px;">
        <div class="task-line" style="height: ${isKt3FirstEmpireVerso ? '8.5mm' : '7.0mm'};"></div>
        <div class="task-line" style="height: ${isKt3FirstEmpireVerso ? '8.5mm' : '7.0mm'};"></div>
        <div class="task-line" style="height: ${isKt3FirstEmpireVerso ? '8.5mm' : '7.0mm'};"></div>
        <div class="task-line" style="height: ${isKt3FirstEmpireVerso ? '8.5mm' : '7.0mm'};"></div>
        <div class="task-line" style="height: ${isKt3FirstEmpireVerso ? '8.5mm' : '7.0mm'};"></div>
      </div>

      <!-- Question 2 or Question 3 [8 marks] -->
      <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3.5px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: #000000;">
              ${rx.tariff}
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; font-weight: 800; color: #000000; line-height: 1.2;">
            ${rx.stem}
          </div>
          ${stimulusHtml}
        </div>
        ${methodStripHtml}
      </div>

      <!-- Full Remaining Page Auto-Calibrated Writing Lines (~8.5mm Pitch, Borderless Open Lines) -->
      <div data-auto-lines data-line-height="${isKt3FirstEmpireVerso ? '8.5' : '7.5'}" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 4px 0;"></div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderCentrefoldTimeline(booklet, leftPageNum = 8, rightPageNum = 9, totalPages = 16) {
  const cf = booklet.centrefold;
  const timelineQrSvg = generateQrSvg(cf.qrUrl);
  const mockLeftPage = totalPages - 2;
  const mockRightPage = totalPages - 1;
  const isKt3Colour = false;

  const renderNodes = (boxes) =>
    boxes
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 800; color: ${isKt3Colour ? '#0f284e' : '#000000'}; text-transform: uppercase; letter-spacing: 0.15px; line-height: 1.15;">
              &#9666; ${b.leftCue}
            </div>
            <div style="background: ${isKt3Colour ? '#0f284e' : '#000000'}; color: #ffffff; padding: 4px 10px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5.5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid ${isKt3Colour ? '#0f284e' : '#000000'}; flex-shrink: 0;">
              <span style="background: ${isKt3Colour ? '#d97706' : '#ffffff'}; color: ${isKt3Colour ? '#ffffff' : '#000000'}; padding: 1px 5.5px; border-radius: 10px; font-size: 6.5pt; font-weight: 900;">${b.date}</span>
              <span style="color: #ffffff;">${b.title}</span>
              <span style="font-size: 6.2pt; font-weight: 700; color: ${isKt3Colour ? '#dbeafe' : '#ffffff'};">(${b.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 800; color: ${isKt3Colour ? '#0f284e' : '#000000'}; text-transform: uppercase; letter-spacing: 0.15px; line-height: 1.15;">
              ${b.rightCue} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

  return `
  <!-- ====================================================================
       PAGE ${leftPageNum} (CENTREFOLD LEFT / VERSO): OPEN CENTER-SPINE MIND-MAP CANVAS (PART 1)
       ==================================================================== -->
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 4.5mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2.2px solid ${isKt3Colour ? '#0f284e' : '#000000'}; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: ${isKt3Colour ? '#0f284e' : '#000000'}; color: #ffffff; padding: 1.5px 7px; border-radius: 2.5px;">
            Centrefold Spread &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; text-transform: uppercase; color: ${isKt3Colour ? '#9a3412' : '#000000'};">
            ${cf.subtitle}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.0pt; color: ${isKt3Colour ? '#0f284e' : '#000000'}; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${cf.titleLeft}
        </h2>
        <div style="border: 1.2px solid ${isKt3Colour ? '#1e3a8a' : '#000000'}; border-radius: 2.5px; background: ${isKt3Colour ? '#eff6ff' : '#ffffff'}; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 7.0pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. ${leftPageNum}–${rightPageNum}):</strong> At the end of each lesson, use the app&rsquo;s <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Causes, Leaders &amp; Key Details to the left &bull; Direct Consequences to the right).
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: ${isKt3Colour ? '#1e3a8a' : '#000000'}; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.leftBoxes)}
      </div>

      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: ${isKt3Colour ? '#1e3a8a' : '#000000'}; text-transform: uppercase;">
          Specification Spine Continues Across Centrefold (Page ${rightPageNum}) &#10132;
        </span>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <!-- ====================================================================
       PAGE ${rightPageNum} (CENTREFOLD RIGHT / RECTO): OPEN CENTER-SPINE MIND-MAP CANVAS (PART 2)
       ==================================================================== -->
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2.2px solid ${isKt3Colour ? '#0f284e' : '#000000'}; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: ${isKt3Colour ? '#0f284e' : '#000000'}; color: #ffffff; padding: 1.5px 7px; border-radius: 2.5px;">
              Centrefold Spread &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: ${isKt3Colour ? '#1e3a8a' : '#000000'};">
              Interactive Timeline QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.0pt; color: ${isKt3Colour ? '#0f284e' : '#000000'}; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${cf.titleRight}
          </h2>
          <div style="border: 1.2px solid ${isKt3Colour ? '#1e3a8a' : '#000000'}; border-radius: 2.5px; background: ${isKt3Colour ? '#eff6ff' : '#ffffff'}; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 7.0pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Use your open mind-map branches across both centrefold pages to rehearse chronological chains before sitting the closed-book Mini-Mock on Pages ${mockLeftPage}–${mockRightPage}.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid ${isKt3Colour ? '#0f284e' : '#000000'}; padding: 1px; background: #ffffff;">
            ${timelineQrSvg}
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap; color: ${isKt3Colour ? '#0f284e' : '#000000'};">Timeline Hub</span>
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: ${isKt3Colour ? '#1e3a8a' : '#000000'}; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.rightBoxes)}
      </div>

      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: ${isKt3Colour ? '#1e3a8a' : '#000000'}; text-transform: uppercase;">
          Key Topic ${booklet.keyTopicNum} Chronological Spine Complete &#10132;
        </span>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderKt1WorkoutSpread(booklet, totalPages = 16) {
  const wk = booklet.kt1Workout;

  const seqRowsHtml = wk.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 9mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; border-right: 1px solid #000000; padding: 3px 2px;">
          ${item.letter}
        </td>
        <td style="padding: 3px 6px; font-family: 'Georgia', serif; font-size: 7.7pt; line-height: 1.18; border-right: 1px solid #000000;">
          ${item.event}
        </td>
        <td style="width: 22mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;">
          <div style="border-bottom: 1.2px solid #000000; height: 13px; width: 100%;"></div>
        </td>
        <td style="width: 16mm; text-align: center; padding: 2px 3px;">
          <span style="display: inline-block; width: 18px; height: 16px; border: 1.3px solid #000000; border-radius: 2px;"></span>
        </td>
      </tr>`,
    )
    .join('\n');

  const matrixRowsHtml = wk.causeConsequenceRows
    .map(
      (row) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000;">
            ${row.cause}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #000000;">
            ${row.prompt}
          </div>
        </div>
        <div data-auto-lines data-line-height="7.2" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-end; margin-top: 2px;"></div>
      </div>`,
    )
    .join('\n');

  const drills = [wk.drill1, wk.drill2, wk.drill3].filter(Boolean);
  const totalDrillMarks = drills.length * 4;
  const totalDrillMins = drills.length * 5;

  return `
  <!-- ====================================================================
       PAGE 12 (LEFT / VERSO): KT1 CHRONOLOGY & CAUSE-CONSEQUENCE WORKOUT
       ==================================================================== -->
  <div class="page page-container verso-page interior-monochrome" id="page-12" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
            Key Topic ${booklet.keyTopicNum} Consolidation &bull; Chronology &amp; Causation
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">
          ${wk.titleLeft}
        </h2>
      </div>

      <!-- Task A: 8-Event Chronological Sequencing -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Month/Year</span>
          <span>[8 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.3pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">Key Topic ${booklet.keyTopicNum} Specification Event (${booklet.dateRange})</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Date / Year</th>
              <th style="padding: 2px;">Order (1–8)</th>
            </tr>
          </thead>
          <tbody>
            ${seqRowsHtml}
          </tbody>
        </table>
      </div>

      <!-- Task B: 4-Row Cause -> Consequence Matrix -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">
          TASK B &bull; Cause &rarr; Direct Historical Consequence Chain
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">
        ${matrixRowsHtml}
      </div>

      ${renderClassicFooter(12, booklet, totalPages)}
    </div>
  </div>

  <!-- ====================================================================
       PAGE 13 (RIGHT / RECTO): KT1 OVERDUE CONSEQUENCE DRILLS [8 MARKS]
       ==================================================================== -->
  <div class="page page-container recto-page interior-monochrome" id="page-13" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
            Key Topic ${booklet.keyTopicNum} Exam Workout &bull; Unexamined Spec Focus
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">
            ${totalDrillMarks} Marks Total &bull; ${totalDrillMins} Minutes
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">
          ${wk.titleRight}
        </h2>
      </div>

      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 7px; margin-bottom: 4px;">
        ${drills
          .map(
            (dr, idx) => `
        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; background: #ffffff;">
          <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 2px; background: #ffffff; flex-shrink: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
                Consequence Drill ${idx + 1} (5 mins)
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
                Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
              </span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 800; color: #000000; line-height: 1.2; margin-bottom: 2px;">
              ${dr.question}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
              <strong>Checklist:</strong> &#9633; Clear consequence stated &nbsp;&bull;&nbsp; &#9633; Specific date/detail included &nbsp;&bull;&nbsp; &#9633; Direct historical outcome explained
            </div>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
        </div>`,
          )
          .join('\n')}
      </div>

      ${renderClassicFooter(13, booklet, totalPages)}
    </div>
  </div>`;
}

function renderContinuationSpread(booklet, leftPageNum = 14, rightPageNum = 15, totalPages = 16) {
  const renderPage = (pageNum, sideClass, headingRight) => `
  <!-- ====================================================================
       PAGE ${pageNum}: CONTINUATION & DIRT WRITING SPACE
       ==================================================================== -->
  <div class="page page-container ${sideClass} interior-monochrome" id="page-${pageNum}" style="padding: 4mm 4.5mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
          Continuation &amp; DIRT Writing Space
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          ${headingRight}
        </span>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 4px 10px; background: #ffffff; display: grid; grid-template-columns: 1fr 1.6fr; gap: 12px; align-items: center; margin-bottom: 4px; flex-shrink: 0; font-family: 'Inter', sans-serif;">
        <div style="display: flex; align-items: baseline; gap: 5px;">
          <span style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase; color: #000000;">Lesson:</span>
          <div style="flex: 1; height: 14px;"></div>
        </div>
        <div style="display: flex; align-items: baseline; gap: 5px;">
          <span style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase; color: #000000;">Question / Focus:</span>
          <div style="flex: 1; height: 14px;"></div>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px;">
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderClassicFooter(pageNum, booklet, totalPages)}
    </div>
  </div>`;

  return (
    renderPage(leftPageNum, 'verso-page', 'Extra Lines for Exam Answers &amp; Green-Pen Redrafts') +
    renderPage(rightPageNum, 'recto-page', 'Extra Lines for Exam Answers &amp; Green-Pen Redrafts')
  );
}

function renderColdMiniMockSpread(booklet, leftPageNum = 14, rightPageNum = 15, totalPages = 16) {
  const mm = booklet.miniMock;
  const isKt3Colour = false;

  return `
  <!-- ====================================================================
       PAGE ${leftPageNum} (LEFT / VERSO): COLD END-OF-TOPIC MINI-MOCK — PART 1 (Q1 [8m])
       ==================================================================== -->
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 4.5mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">

      <!-- Exam Conditions Masthead (Zero QR Code) -->
      <div style="border: 1.8px solid ${isKt3Colour ? '#0f284e' : '#000000'}; border-radius: ${isKt3Colour ? '5px' : '3px'}; padding: ${isKt3Colour ? '5.5px 9px' : '4px 8px'}; margin-bottom: 5px; background: ${isKt3Colour ? '#0f284e' : '#f4f4f5'}; color: ${isKt3Colour ? '#ffffff' : '#000000'}; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid ${isKt3Colour ? 'rgba(255,255,255,0.28)' : '#000000'}; padding-bottom: 2.5px; margin-bottom: 2.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; background: ${isKt3Colour ? '#d97706' : '#000000'}; color: #ffffff; padding: 1.2px 7px; border-radius: 2.5px;">
            End-of-Topic Mini-Mock &bull; Closed Book
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: ${isKt3Colour ? '#fde68a' : '#000000'};">
            25 Minutes &bull; Total Score (pp. ${leftPageNum}–${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16
          </span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 900; color: ${isKt3Colour ? '#ffffff' : '#000000'};">
            ${mm.title}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 700; color: ${isKt3Colour ? '#dbeafe' : '#000000'};">
            Answer BOTH Question 1 (p. ${leftPageNum}) and Question ${mm.extended.questionNum} (p. ${rightPageNum}) without notes.
          </span>
        </div>
      </div>

      <!-- Real-Exam Question 1(a) & 1(b): Explain ONE consequence each [2 x 4 = 8 marks] -->
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 7px; margin-bottom: 4px;">
        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; background: #ffffff;">
          <div style="border: 1.3px solid ${isKt3Colour ? '#1e3a8a' : '#000000'}; border-left: 3.5px solid ${isKt3Colour ? '#1e3a8a' : '#000000'}; border-radius: 3px; padding: 4px 8px; display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 900; color: ${isKt3Colour ? '#0f284e' : '#000000'}; line-height: 1.22;">
              <strong>1 (a)</strong> &nbsp;${mm.q1.stemA || mm.q1.stem}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: ${isKt3Colour ? '#0f284e' : '#000000'}; white-space: nowrap; flex-shrink: 0;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
            </span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
        </div>

        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; background: #ffffff;">
          <div style="border: 1.3px solid ${isKt3Colour ? '#1e3a8a' : '#000000'}; border-left: 3.5px solid ${isKt3Colour ? '#1e3a8a' : '#000000'}; border-radius: 3px; padding: 4px 8px; display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 2px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 900; color: ${isKt3Colour ? '#0f284e' : '#000000'}; line-height: 1.22;">
              <strong>1 (b)</strong> &nbsp;${mm.q1.stemB || mm.q1.stem}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: ${isKt3Colour ? '#0f284e' : '#000000'}; white-space: nowrap; flex-shrink: 0;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
            </span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
        </div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <!-- ====================================================================
       PAGE ${rightPageNum} (RIGHT / RECTO): COLD END-OF-TOPIC MINI-MOCK — PART 2 (8m + DIRT)
       ==================================================================== -->
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">

      <!-- Unscaffolded Exam Question Header -->
      <div style="border: 1.5px solid ${isKt3Colour ? '#9a3412' : '#000000'}; ${isKt3Colour ? 'border-left: 3.5px solid #9a3412;' : ''} border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: ${isKt3Colour ? '#9a3412' : '#000000'};">
            ${mm.extended.tariff} &bull; Unscaffolded Exam Practice (13–15 mins)
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: ${isKt3Colour ? '#9a3412' : '#000000'}; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; font-weight: 900; color: ${isKt3Colour ? '#0f284e' : '#000000'}; line-height: 1.22;">
          <strong>${mm.extended.questionNum}</strong> &nbsp;${mm.extended.stem}
        </div>
      </div>

      <!-- Full Exam Response Lines -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 4px 0;"></div>

      <!-- Compact Post-Mock Green-Pen DIRT Reflection & Redraft Box -->
      <div style="border: 1.4px solid ${isKt3Colour ? '#0f284e' : '#000000'}; border-radius: 3px; padding: 3.5px 8px; background: ${isKt3Colour ? '#eff6ff' : '#f4f4f5'}; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase; color: ${isKt3Colour ? '#0f284e' : '#000000'};">
            Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700; color: ${isKt3Colour ? '#1e3a8a' : '#000000'};">
            Record your total (/16) on the Back Cover (Page ${totalPages})
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Target / Missing Spec Detail to Add (EBI):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="border-bottom: 1.1px solid #000000; height: 6.2mm;"></div>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderCmeEditorialBackCover(booklet, totalPages = 16) {
  const rows = booklet.backCoverRows || [];
  const isDense = rows.length >= 5;
  const hasMiniMock = booklet.keyTopicNum !== 3;
  const timelinePages = totalPages === 12 ? 'pp. 6&ndash;7' : 'pp. 8&ndash;9';
  const unitHubQrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=cme_new`);

  const anchorDatesByKt = {
    1: [
      { date: 'July 1946', event: 'Irgun bombs King David Hotel; Britain refers Mandate to UN (1947)' },
      { date: 'Nov 1947', event: 'UN Resolution 181 proposes partition into Jewish &amp; Arab states' },
      { date: '14 May 1948', event: 'Ben-Gurion declares State of Israel; five Arab armies invade' },
      { date: '1948&ndash;49', event: 'Rhodes Armistices &amp; Green Line; ~700,000 Palestinian refugees (Nakba)' },
      { date: '1950&ndash;55', event: 'Law of Return (1950), US aid, Gaza Raid (1955) &amp; Czech arms deal' },
      { date: '1956&ndash;58', event: 'Suez Crisis (1956): S&egrave;vres plot, US pressure, UNEF &amp; UAR (1958)' },
    ],
    2: [
      { date: 'May 1964', event: 'Cairo Summit founds the PLO; Arab&ndash;Israeli water dispute escalates' },
      { date: 'May 1967', event: 'Soviet warning; Nasser expels UNEF &amp; closes Straits of Tiran' },
      { date: 'June 1967', event: 'Six Day War: Israel captures Sinai, Gaza, West Bank &amp; Golan Heights' },
      { date: 'Nov 1967', event: 'Khartoum &ldquo;Three Nos&rdquo; &amp; UN Resolution 242 (&ldquo;land for peace&rdquo;)' },
      { date: '1970&ndash;72', event: 'Black September (1970) expels PLO to Lebanon; Munich Olympics (1972)' },
      { date: 'Oct 1973', event: 'Yom Kippur War surprise attack; OPEC oil embargo shocks the West' },
    ],
    3: [
      { date: '1974&ndash;75', event: 'Arafat&rsquo;s UN speech (1974); Kissinger shuttle diplomacy reopens Suez (1975)' },
      { date: '1977&ndash;79', event: 'Sadat visits Israel (1977), Camp David (1978) &amp; Treaty of Washington (1979)' },
      { date: 'June 1982', event: 'Israel invades Lebanon; PLO exiled to Tunis; Sabra &amp; Shatila' },
      { date: 'Dec 1987', event: 'First Palestinian Intifada begins across Gaza &amp; the West Bank' },
      { date: '1988&ndash;91', event: 'Arafat renounces terror at UN (1988); Gulf War (1991) &amp; Cold War ends' },
      { date: '1993&ndash;95', event: 'Oslo I (1993) &amp; PNA; Jordan Treaty (1994); Oslo II &amp; Rabin slain (1995)' },
    ],
  };

  const anchorDates = anchorDatesByKt[booklet.keyTopicNum] || anchorDatesByKt[3];
  const cardPad = isDense ? '5.5px 9px' : '8px 10px';
  const stackGap = isDense ? '5.5px' : '8px';
  const qrMm = isDense ? '13.5mm' : '16.5mm';
  const qrColW = isDense ? '16.5mm' : '19mm';
  const titleSize = isDense ? '9.1pt' : '9.8pt';
  const questionSize = isDense ? '8.1pt' : '8.8pt';
  const scoreSize = isDense ? '7.3pt' : '7.8pt';
  const openLineH = isDense ? '7.2mm' : '8.4mm';
  const reflectionLines = isDense ? 2 : 3;

  const lessonCardsHtml = rows
    .map((row, idx) => {
      const matchingLesson = (booklet.lessons && booklet.lessons[idx]) || {};
      const code = row.code || `KT${booklet.keyTopicNum}.${idx + 1}`;
      const cleanTitle = String(row.title || '').replace(/^KT\d+\.\d+:\s*/i, '');
      const inquiry =
        row.enquiryQuestion || row.inquiry || row.question || matchingLesson.inquiryQuestion || '';
      const qrUrl =
        row.qrUrl || `${HUB_BASE}/?view=quiz&unit=cme_new&lesson=${row.lessonSlug || matchingLesson.lessonSlug || ''}`;
      const qrSvg = generateQrSvg(qrUrl);

      return `
      <div style="display: flex; align-items: center; gap: 10px; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3.5px; padding: ${cardPad}; background: #ffffff;">
        <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: ${isDense ? '2.5px' : '4.5px'};">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: ${isDense ? '7.3pt' : '7.8pt'}; font-weight: 900; padding: 1.5px 6.5px; border-radius: 2px; letter-spacing: 0.3px; flex-shrink: 0;">${esc(code)}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: ${titleSize}; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${cleanTitle}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 700; color: #475569; background: #f1f5f9; padding: 1px 5.5px; border-radius: 2px; flex-shrink: 0;">${esc(row.pages || '')}</span>
            </div>
            <div style="display: flex; gap: 9px; font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 700; color: #334155; flex-shrink: 0;">
              <span>Set: <span style="display: inline-block; width: 13mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
              <span>Due: <span style="display: inline-block; width: 13mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
            </div>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: ${questionSize}; color: #334155; line-height: 1.22;">
            ${inquiry}
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border-top: 0.9px solid #cbd5e1; border-bottom: 0.9px solid #cbd5e1; padding: ${isDense ? '3.5px 7px' : '5px 8px'}; margin-top: 1px; font-family: 'Inter', sans-serif;">
            <div style="display: flex; align-items: baseline; gap: 6px; font-size: ${scoreSize};"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.9pt; letter-spacing: 0.2px;">Do Now</span><span style="font-weight: 800; color: #0f172a; min-width: 12mm; text-align: right;">/ 10</span></div>
            <div style="width: 1px; height: 11px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 6px; font-size: ${scoreSize};"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.9pt; letter-spacing: 0.2px;">Q1 Exam</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ 4</span></div>
            <div style="width: 1px; height: 11px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 6px; font-size: ${scoreSize};"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 6.9pt; letter-spacing: 0.2px;">Q2 / Q3 Exam</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ 8</span></div>
            <div style="width: 1px; height: 11px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 6px; font-size: ${scoreSize};"><span style="font-weight: 800; text-transform: uppercase; color: #b91c1c; font-size: 6.9pt; letter-spacing: 0.2px;">10-Q Home Quiz</span><span style="font-weight: 800; color: #0f172a; min-width: 12mm; text-align: right;">/ 10</span></div>
          </div>
        </div>
        <div style="width: ${qrColW}; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px dashed #cbd5e1; padding-left: 7px;">
          <div style="width: ${qrMm}; height: ${qrMm}; padding: 1.5px; border: 1px solid #0f284e; background: #ffffff;">${qrSvg}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 5.7pt; font-weight: 900; letter-spacing: 0.4px; color: #0f284e; margin-top: 2px; text-align: center;">10-Q QUIZ</div>
        </div>
      </div>`;
    })
    .join('\n');

  const anchorDatesHtml = anchorDates
    .map(
      (d) => `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.24;">
        <span style="background: #f1f5f9; border: 0.9px solid #0f284e; color: #0f284e; font-weight: 900; font-size: 6.8pt; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">${d.date}</span>
        <span style="color: #1e293b; font-weight: 600;">${d.event}</span>
      </div>`,
    )
    .join('\n');

  const linesBlock = (n) =>
    Array.from({ length: n })
      .map(() => `<div style="height: ${openLineH}; border-bottom: 0.85px solid #475569;"></div>`)
      .join('');

  return `
  <!-- ====================================================================
       PAGE ${totalPages} (OUTSIDE BACK COVER / VERSO): EDITORIAL PROGRESS & HOME REVISION HUB
       ==================================================================== -->
  <div class="page page-container verso-page" id="page-${totalPages}" data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; font-family: 'Inter', sans-serif; color: #0f172a;">
      <div>
        <!-- Editorial Header Masthead -->
        <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f284e; padding-bottom: 5px; margin-bottom: ${isDense ? '6px' : '8px'};">
          <div>
            <div style="font-size: 7.4pt; font-weight: 800; letter-spacing: 1.1px; text-transform: uppercase; color: #b91c1c; margin-bottom: 2px;">
              Key Topic ${booklet.keyTopicNum} &bull; Progress, Homework &amp; Home Revision
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 16.5pt; font-weight: 900; color: #0f284e; margin: 0; line-height: 1.06;">
              ${booklet.title}
            </h1>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 10pt; font-weight: 900; letter-spacing: 0.8px; text-transform: uppercase; color: #0f284e;">
              <span class="school-brand-target">The History Department</span>
            </div>
            <div style="font-size: 7.4pt; font-weight: 600; color: #475569;">
              The History Revision Hub &bull; Edexcel GCSE (1HI0/P5)
            </div>
          </div>
        </div>

        <!-- Pupil Identity Bar -->
        <div style="display: grid; grid-template-columns: 2.2fr 1fr 0.9fr 0.9fr; gap: 12px; background: #f8fafc; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3px; padding: ${isDense ? '5.5px 10px' : '7px 11px'}; margin-bottom: ${isDense ? '7px' : '10px'};">
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Name:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 12px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Class:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 12px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Target:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 12px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>CWA:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 12px;"></span></div>
        </div>

        <!-- Section 1: Lesson Progress & Home Quiz Tracker -->
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px;">
          <h2 style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.55px; color: #0f284e; margin: 0;">
            Lesson Progress &amp; Home Quiz Tracker
          </h2>
          <span style="font-size: 7.4pt; font-weight: 600; color: #475569;">
            Scan any QR on a phone for a 2-minute 10-question quiz &amp; audio summary
          </span>
        </div>
        <div style="display: flex; flex-direction: column; gap: ${stackGap}; margin-bottom: ${isDense ? '7px' : '10px'};">
          ${lessonCardsHtml}
        </div>
      </div>

      <!-- Section 2: Whole-Topic Teacher Feedback & Green-Pen Action (DIRT) -->
      <div style="border: 1.3px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: ${isDense ? '7px' : '9px'}; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f284e; color: #ffffff; padding: 5px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
          <span style="font-size: 8.2pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase;">
            Whole-Topic Teacher Feedback &amp; Green-Pen Action (DIRT)
          </span>
          <div style="display: flex; gap: 14px; font-size: 7.6pt; font-weight: 800;">
            ${hasMiniMock ? `<span>Mini-Mock: <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span> / 16</span>` : `<span>Effort: <span style="display: inline-block; width: 13mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span></span>`}
            <span>Topic Grade: <span style="display: inline-block; width: 13mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span></span>
          </div>
        </div>
        <div style="padding: ${isDense ? '6px 10px' : '8px 10px'}; display: flex; flex-direction: column; justify-content: flex-start; gap: ${isDense ? '7px' : '10px'}; flex: 1; min-height: 0;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">What Went Well (WWW)</div>
              ${linesBlock(reflectionLines)}
            </div>
            <div>
              <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">Priority Next Step (EBI)</div>
              ${linesBlock(reflectionLines)}
            </div>
          </div>
          <div>
            <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">Pupil Green-Pen Response (What I will improve in my next exam answer)</div>
            ${linesBlock(reflectionLines + 1)}
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 0.7fr; gap: 12px; margin-top: auto; padding-top: 6px; border-top: 1px dashed #cbd5e1; font-size: 7.4pt; font-weight: 800; color: #334155; text-transform: uppercase;">
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Teacher:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Parent / Carer Sign:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Date:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
          </div>
        </div>
      </div>

      <div>
        <!-- Section 3: Six Anchor Dates to Know Cold -->
        <div style="border: 1.2px solid #cbd5e1; border-top: 2px solid #0f284e; border-radius: 3.5px; padding: ${isDense ? '5px 9px' : '6.5px 9px'}; background: #ffffff; margin-bottom: ${isDense ? '6px' : '8px'};">
          <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e; margin-bottom: 5px; display: flex; justify-content: space-between; align-items: baseline;">
            <span>Key Topic ${booklet.keyTopicNum} &bull; Six Anchor Dates to Know Cold</span>
            <span style="font-weight: 600; text-transform: none; letter-spacing: 0; color: #64748b; font-size: 7.0pt;">Cover the events and test yourself from the dates</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4.5px 12px;">
            ${anchorDatesHtml}
          </div>
        </div>

        <!-- Section 4: Calm Parent & Home Revision Banner -->
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f8fafc; border: 1.2px solid #0f284e; border-left: 4px solid #b91c1c; border-radius: 3.5px; padding: 6px 10px; margin-bottom: 5px;">
          <div style="flex: 1;">
            <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 2px;">How Parents &amp; Carers Can Help in 5 Minutes a Week</div>
            <p style="font-size: 7.2pt; line-height: 1.32; color: #334155; margin: 0;">Point any phone camera at a lesson QR above to open a <strong>10-question retrieval quiz</strong>, <strong>audio narration</strong>, and <strong>key-term flashcards</strong> &mdash; no login needed. Ask your child to talk through the centrefold timeline (${timelinePages}) before assessments.</p>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; padding-left: 10px; border-left: 1px solid #cbd5e1;">
            <div style="text-align: right; font-size: 6.7pt; line-height: 1.25; color: #0f284e;">
              <strong style="display: block; font-size: 7.4pt; text-transform: uppercase;">Full KT${booklet.keyTopicNum} Hub</strong>
              Audio &bull; Maps &bull; Quizzes<br/>
              historyrevisionhub.co.uk
            </div>
            <div style="width: 15mm; height: 15mm; border: 1px solid #0f284e; padding: 1.5px; background: #ffffff;">${unitHubQrSvg}</div>
          </div>
        </div>

        ${renderClassicFooter(totalPages, booklet, totalPages)}
      </div>
    </div>
  </div>`;
}

function buildCmeGoldenBookletHtml(booklet) {
  const isTwelvePage = booklet.lessons.length === 3;
  const totalPages = booklet.totalPages || (isTwelvePage ? 12 : 16);
  const coverAssetPath = path.join(
    __dirname,
    '..',
    '..',
    'public',
    'units',
    'cme_new',
    'assets',
    booklet.cover.assetFile,
  );
  let coverSrc = `/units/cme_new/assets/${booklet.cover.assetFile}`;
  if (fs.existsSync(coverAssetPath)) {
    const b64 = fs.readFileSync(coverAssetPath).toString('base64');
    coverSrc = `data:${booklet.cover.mime};base64,${b64}`;
  }

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Conflict in the Middle East (${booklet.dateRange}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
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
      body {
        padding: 18px 0;
      }
      .page {
        background: #ffffff;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
        margin: 0 auto 20px auto !important;
      }
    }
    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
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
      padding: 7mm 7.5mm;
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      background: #ffffff;
    }
    .page.verso-page {
      padding: 7mm 9mm 7mm 6mm !important;
    }
    .page.recto-page {
      padding: 7mm 6mm 7mm 9mm !important;
    }
    .page-body-full {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .archival-image {
      object-fit: contain !important;
    }
    .ruled-line {
      height: 7.0mm;
      border-bottom: 0.9px solid #000000;
      width: 100%;
      box-sizing: border-box;
    }
    .ruled-line:last-child {
      border-bottom: 0.9px solid #000000;
    }
    .task-line {
      border-bottom: 1.1px solid #000000;
      height: 7.2mm;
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
    .footer-page-num {
      font-weight: 900;
      white-space: nowrap;
    }
    .footer-quip {
      font-weight: 600;
      color: #000000;
    }
    /* Commercial School Brand Customizer */
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]):not([data-department-name="History Department"]) .school-brand-target {
      display: inline-block;
      font-size: 0 !important;
    }
    [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]):not([data-department-name="History Department"]) .school-brand-target::after {
      content: attr(data-department-name);
      font-size: 10.8pt !important;
      letter-spacing: 1.8px;
    }
  </style>
</head>
<body>
`;

  // PAGE 1: Front Cover
  html += renderStandardFrontCover({
    unitId: 'cme_new',
    keyTopicNum: booklet.keyTopicNum,
    dateRange: booklet.dateRange,
    title: booklet.title,
    subtitle: booklet.subtitle,
    heroImage: {
      src: coverSrc,
      alt: booklet.cover.alt,
      photographer: booklet.cover.photographer,
      date: booklet.cover.date,
      repository: booklet.cover.repository,
      title: booklet.cover.title,
      caption: booklet.cover.caption,
      clues: booklet.cover.clues,
      hingeQuestion: booklet.cover.hingeQuestion,
      overviewBadge: booklet.cover.overviewBadge,
      overviewPeriod: booklet.cover.overviewPeriod,
      overviewTitle: booklet.cover.overviewTitle,
      overviewParagraphs: booklet.cover.overviewParagraphs,
      overviewQuestion: booklet.cover.overviewQuestion,
      hubUrl: booklet.cover.hubUrl,
    },
    footerQuip: `${booklet.runningFooterLeft} • ${booklet.runningFooterRight}`,
    totalPageCount: totalPages,
    hideMiniMock: booklet.keyTopicNum === 3,
    renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
  });

  if (isTwelvePage) {
    // 12-PAGE SADDLE-STITCH ARCHITECTURE (3 Folded A3 Sheets = 3 Enquiries + Middle Centrefold + Mini-Mock)
    // Pages 2–3: Lesson 1 | Pages 4–5: Lesson 2
    html += renderLessonSpread(booklet.lessons[0], 2, 3, booklet, totalPages);
    html += renderLessonSpread(booklet.lessons[1], 4, 5, booklet, totalPages);
    // Pages 6–7: Exact Physical Middle Centrefold Timeline (Sheet 3 Inner Spread)
    html += renderCentrefoldTimeline(booklet, 6, 7, totalPages);
    // Pages 8–9: Lesson 3
    html += renderLessonSpread(booklet.lessons[2], 8, 9, booklet, totalPages);
    // Pages 10–11: Closed-Book 16-Mark End-of-Topic Mini-Mock
    html += renderColdMiniMockSpread(booklet, 10, 11, totalPages);
  } else {
    // 16-PAGE SADDLE-STITCH ARCHITECTURE (4 Folded A3 Sheets = 5 Enquiries + Middle Centrefold + Mini-Mock)
    html += renderLessonSpread(booklet.lessons[0], 2, 3, booklet, totalPages);
    html += renderLessonSpread(booklet.lessons[1], 4, 5, booklet, totalPages);
    html += renderLessonSpread(booklet.lessons[2], 6, 7, booklet, totalPages);
    // Pages 8–9: Exact Physical Middle Centrefold Timeline (Sheet 4 Inner Spread)
    html += renderCentrefoldTimeline(booklet, 8, 9, totalPages);
    html += renderLessonSpread(booklet.lessons[3], 10, 11, booklet, totalPages);
    if (booklet.lessons.length >= 5) {
      html += renderLessonSpread(booklet.lessons[4], 12, 13, booklet, totalPages);
    } else {
      html += renderKt1WorkoutSpread(booklet, totalPages);
    }
    if (booklet.keyTopicNum === 3) {
      html += renderContinuationSpread(booklet, 14, 15, totalPages);
    } else {
      html += renderColdMiniMockSpread(booklet, 14, 15, totalPages);
    }
  }

  // PAGE 12 or 16: Outside Back Cover (Editorial Progress, Feedback & Home Revision Hub)
  html += renderCmeEditorialBackCover(booklet, totalPages);

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '7.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var trimLines = parseInt(el.dataset.trimLines || '0', 10) || 0;
        var count = Math.max(2, Math.floor(availablePx / lineHPx) - trimLines);
        var isFixedPitch = el.dataset.fixedPitch === 'true';
        var isBorderedBox = el.dataset.borderedBox === 'true';
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          var isLastInBox = isBorderedBox && i === count - 1;
          var borderCss = isLastInBox ? 'border-bottom: none;' : 'border-bottom: 1.0px solid #000000;';
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; ' +
                borderCss +
                ' box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #404040;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.1pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 7.2pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>',
            );
          } else if (isFixedPitch) {
            rows.push(
              '<div class="task-line" style="height: ' +
                lineHMm +
                'mm; flex-shrink: 0; ' +
                borderCss +
                ' box-sizing: border-box;"></div>',
            );
          } else {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; ' +
                borderCss +
                ' box-sizing: border-box;"></div>',
            );
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>
`;

  return html;
}

async function compileAndVerifyCmeBooklet(ktId, booklet) {
  const rootDir = path.resolve(__dirname, '../..');
  const html = buildCmeGoldenBookletHtml(booklet);

  const publicHtml = path.join(rootDir, 'public', 'units', 'cme_new', `pupil_workbook_${ktId}.html`);
  const unitHtml = path.join(rootDir, 'units', 'cme_new', `pupil_workbook_${ktId}.html`);
  const publicLegacyHtml = path.join(rootDir, 'public', 'units', 'cme_new', `workbook_${ktId}.html`);
  const unitLegacyHtml = path.join(rootDir, 'units', 'cme_new', `workbook_${ktId}.html`);
  fs.mkdirSync(path.dirname(publicHtml), { recursive: true });
  fs.mkdirSync(path.dirname(unitHtml), { recursive: true });
  fs.writeFileSync(publicHtml, html, 'utf8');
  fs.writeFileSync(unitHtml, html, 'utf8');
  fs.writeFileSync(publicLegacyHtml, html, 'utf8');
  fs.writeFileSync(unitLegacyHtml, html, 'utf8');

  const pdfPath = path.join(rootDir, 'public', 'pdfs', `cme_new_pupil_workbook_${ktId}.pdf`);
  const unitPdfMirror = path.join(rootDir, 'public', 'units', 'cme_new', `workbook_${ktId}.pdf`);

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

  const expectedPages = booklet.totalPages || (booklet.lessons.length === 3 ? 12 : 16);

  try {
    const page = await browser.newPage();
    await page.goto('file:///' + publicHtml.replace(/\\/g, '/'), {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });
    await page.evaluateHandle('document.fonts.ready');

    // Ensure auto-lines ran cleanly
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') {
        window.autoFillWritingLines();
      }
    });

    // Mandatory Zero-Truncation DOM Gate across every page & element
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

  // Mandatory Skia PDF physical page count gate (strictly mod 4 === 0: 12p or 16p)
  const pdfParse = require('pdf-parse');
  const pdfBuf = fs.readFileSync(pdfPath);
  const parsed = await pdfParse(pdfBuf);
  if (parsed.numpages !== expectedPages) {
    throw new Error(
      `[Skia Spillover Gate Failed] ${ktId} compiled to ${parsed.numpages} physical pages (expected strictly ${expectedPages})!`,
    );
  }

  try {
    fs.copyFileSync(pdfPath, unitPdfMirror);
  } catch (_copyErr) {
    try {
      fs.writeFileSync(unitPdfMirror, fs.readFileSync(pdfPath));
    } catch (_writeErr) {
      // Ignore if secondary mirror is locked by viewer
    }
  }
  console.log(`✅ [${ktId}] Compiled & Verified: ${expectedPages}/${expectedPages} Skia pages, 0 truncations, 0px overflow -> ${pdfPath}`);
  return { publicHtml, pdfPath };
}

module.exports = {
  buildCmeGoldenBookletHtml,
  compileAndVerifyCmeBooklet,
};
